import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { spawnSync } from 'node:child_process';
const read = (file) => fs.readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
const common = read('common.js');
const installer = read('installer.js');
const options = read('options.js');
const ctx = vm.createContext({});
vm.runInContext(common + installer, ctx);
const ids = [ctx.GW_STORE_ID, 'a'.repeat(32), ctx.GW_STORE_ID];
const template = '__EXT_IDS__\n__HOST_PAYLOAD__';

test('assembly preserves host bytes, Unicode and shell replacement characters; IDs deduplicate', () => {
  const host = '# 日本語\nprintf \'$& $` $\'\n';
  const assembled = ctx.gwAssembleInstaller('mac', template, host, ids);
  assert.deepEqual(JSON.parse(assembled.split('\n')[0]), ids.slice(0, 2));
  assert.equal(assembled.slice(assembled.indexOf('\n') + 1), host);
  assert.doesNotMatch(assembled, /__HOST_PAYLOAD__|__EXT_IDS__/);
});
test('assembly rejects missing placeholders, unresolved markers and delimiter collisions', () => {
  for (const args of [
    ['linux', template, '', ids], ['mac', '__EXT_IDS__', '', ids],
    ['mac', template, '__HOST_PAYLOAD__', ids], ['mac', template, '', ['bad']],
    ['mac', template, '\n__TS_HOST_EOF__\n', ids],
    ['win', template, "\r\n'@\r\n", ids],
  ]) assert.throws(() => ctx.gwAssembleInstaller(...args));
});
for (const engine of ['builtin', 'claude', 'codex', 'invalid', undefined]) test(`local engine storage: ${engine}`, async () => {
  const saved = [];
  const c = vm.createContext({ chrome: { storage: { local: {
    get: async () => ({ engine }), set: async (value) => saved.push(value),
  } } } });
  vm.runInContext(common, c);
  assert.equal(await c.gwEngineGet(), ['claude', 'codex'].includes(engine) ? engine : 'builtin');
  await c.gwEngineSet('codex');
  assert.equal(saved[0].engine, 'codex');
  await assert.rejects(c.gwEngineSet('invalid'));
  assert.equal(saved.length, 1);
});

function optionContext({ engine = 'builtin', granted = true, probe = { ok: false, kind: 'noHost' } } = {}) {
  const events = [], elements = new Map();
  const element = () => ({ _text: '', get textContent() { return this._text; }, set textContent(v) { this._text = v; this.children = []; }, hidden: false, children: [], append(x) { this.children.push(x); }, addEventListener(type, fn) { this[type] = fn; } });
  const get = (id) => { if (!elements.has(id)) elements.set(id, element()); return elements.get(id); };
  const radios = ['builtin', 'claude', 'codex'].map((value) => ({ ...element(), value, checked: value === engine }));
  const c = vm.createContext({
    document: { querySelectorAll: () => radios, createElement: element }, navigator: { platform: 'MacIntel' },
    $: get, t: (key) => key, self: {}, renderModels() {},
    flash: (msg) => events.push(msg),
    gwEngineGet: async () => engine,
    gwEngineSet: async (value) => { events.push(`set:${value}`); engine = value; },
    chrome: { permissions: {
      request: (permissions) => {
        assert.deepEqual(JSON.parse(JSON.stringify(permissions)), { permissions: ['nativeMessaging'] });
        events.push('request'); return typeof granted === 'function' ? granted() : Promise.resolve(granted);
      },
      remove: async () => { events.push('remove'); return true; },
    }, runtime: { sendMessage: async (message) => { events.push(message.type); return probe; } } },
  });
  vm.runInContext(`let engine = ${JSON.stringify(engine)}; let engineReady = true;\n` +
    options.slice(options.indexOf('// 권한 요청은'), options.lastIndexOf('loadEngine();')), c);
  return { c, events, get, radios };
}
test('CLI permission is requested in the click before storing; probe follows saving', async () => {
  const { events, radios, get } = optionContext();
  await Promise.resolve(); events.length = 0;
  radios[1].checked = true;
  const pending = radios[1].change();
  assert.equal(events[0], 'request');
  await pending;
  await new Promise(setImmediate);
  assert.deepEqual(events.slice(0, 3), ['request', 'set:claude', 'gw-cli-probe']);
  assert.equal(radios[1].checked, true);
  assert.equal(get('modelSection').hidden, true);
  assert.equal(get('preBtn').disabled, true);
  assert.equal(get('cliStatus').children.at(-1).textContent, 'cliNoHost');
});
test('permission refusal restores previous radio without storing or probing', async () => {
  const { events, radios } = optionContext({ granted: false });
  await Promise.resolve(); events.length = 0;
  radios[2].checked = true;
  await radios[2].change();
  assert.deepEqual(events, ['request', 'cliNoPermission']);
  assert.equal(radios[0].checked, true);
  assert.equal(radios[2].checked, false);
});
for (const engine of ['claude', 'codex']) test(`recheck requests permission synchronously before probing selected ${engine}`, async () => {
  const { events, get } = optionContext({ engine });
  const pending = get('cliRecheck').click();
  assert.deepEqual(events, ['request']);
  await pending;
  assert.deepEqual(events, ['request', 'gw-cli-probe']);
});
test('recheck permission refusal displays guidance without probing', async () => {
  const { events, get } = optionContext({ engine: 'claude', granted: false });
  await get('cliRecheck').click();
  assert.deepEqual(events, ['request']);
  assert.equal(get('cliStatus').textContent, 'cliNoPermission');
});
for (const failure of ['throw', 'reject']) test(`recheck permission ${failure} displays an error and allows retry`, async () => {
  let attempts = 0;
  const { events, get, radios } = optionContext({ engine: 'claude', granted: () => {
    if (++attempts > 1) return Promise.resolve(true);
    if (failure === 'throw') throw new Error('permission failed');
    return Promise.reject(new Error('permission failed'));
  } });
  await get('cliRecheck').click();
  assert.deepEqual(events, ['request']);
  assert.equal(get('cliStatus').textContent, 'cliError');
  assert.equal(get('cliRecheck').disabled, false);
  assert.ok(radios.every(r => !r.disabled));
  await get('cliRecheck').click();
  assert.deepEqual(events, ['request', 'request', 'gw-cli-probe']);
  assert.equal(get('cliStatus').children.at(-1).textContent, 'cliNoHost');
});
test('pending recheck permission blocks repeated clicks and engine changes, then unlocks before probe', async () => {
  let grant, finishProbe;
  const { events, get, radios } = optionContext({ engine: 'claude',
    granted: new Promise(resolve => { grant = resolve; }),
    probe: new Promise(resolve => { finishProbe = resolve; }) });
  const pending = get('cliRecheck').click();
  assert.deepEqual(events, ['request']);
  assert.equal(get('cliRecheck').disabled, true);
  assert.ok(radios.every(r => r.disabled));
  await get('cliRecheck').click();
  radios[0].checked = true;
  await radios[0].change();
  assert.deepEqual(events, ['request']);
  grant(true);
  await new Promise(setImmediate);
  assert.deepEqual(events, ['request', 'gw-cli-probe']);
  assert.equal(get('cliRecheck').disabled, false);
  assert.ok(radios.every(r => !r.disabled));
  radios[0].checked = true;
  await radios[0].change();
  assert.ok(events.includes('set:builtin'));
  finishProbe({ ok: false, kind: 'noHost' });
  await pending;
  assert.equal(get('cliStatus').textContent, 'cliWorking');
});
test('pending engine permission blocks recheck until the engine change completes', async () => {
  let grant;
  const { events, get, radios } = optionContext({ engine: 'claude',
    granted: new Promise(resolve => { grant = resolve; }) });
  radios[2].checked = true;
  const pending = radios[2].change();
  assert.equal(get('cliRecheck').disabled, true);
  await get('cliRecheck').click();
  assert.deepEqual(events, ['request']);
  grant(true);
  await pending;
  assert.deepEqual(events, ['request', 'set:codex', 'gw-cli-probe', 'saved']);
  assert.equal(get('cliRecheck').disabled, false);
});
test('recheck skips probing if the current engine became built-in during permission request', async () => {
  let grant;
  const { c, events, get } = optionContext({ engine: 'claude',
    granted: new Promise(resolve => { grant = resolve; }) });
  const pending = get('cliRecheck').click();
  vm.runInContext("engine = 'builtin'", c);
  grant(true);
  await pending;
  assert.deepEqual(events, ['request']);
});
for (const outcome of ['refuse', 'throw', 'reject']) test(`late probe cannot overwrite recheck permission ${outcome}`, async () => {
  let finishProbe;
  const { c, get } = optionContext({ engine: 'claude',
    granted: () => {
      if (outcome === 'throw') throw new Error('permission failed');
      return outcome === 'reject' ? Promise.reject(new Error('permission failed')) : Promise.resolve(false);
    }, probe: new Promise(resolve => { finishProbe = resolve; }) });
  const pending = c.checkCli();
  await get('cliRecheck').click();
  const expected = outcome === 'refuse' ? 'cliNoPermission' : 'cliError';
  assert.equal(get('cliStatus').textContent, expected);
  finishProbe({ ok: false, kind: 'noHost' });
  await pending;
  assert.equal(get('cliStatus').textContent, expected);
  assert.equal(get('cliStatus').children.length, 0);
});
test('recheck does nothing for the built-in engine', async () => {
  const { events, get } = optionContext();
  await get('cliRecheck').click();
  assert.deepEqual(events, []);
});
test('returning to built-in saves first, then releases nativeMessaging', async () => {
  const { events, radios, get } = optionContext({ engine: 'codex' });
  await Promise.resolve(); await Promise.resolve(); events.length = 0;
  radios[0].checked = true;
  await radios[0].change();
  assert.deepEqual(events, ['set:builtin', 'remove', 'saved']);
  assert.equal(get('cliPanel').hidden, true);
  assert.equal(get('modelSection').hidden, false);
});
test('probe renders host version and both CLI paths and versions as text', async () => {
  const { c, get } = optionContext({ engine: 'claude', probe: { ok: true, host: '1.0.0', os: 'darwin',
    claude: { path: '/test/<claude>', version: '2.1.336' }, codex: { path: '/test/codex', version: '0.172.0' } } });
  await c.checkCli();
  assert.deepEqual(get('cliStatus').children.map((e) => e.textContent), [
    'cliStatusHost: 1.0.0', 'engineClaude: /test/<claude> · 2.1.336', 'engineCodex: /test/codex · 0.172.0', 'cliStatusOk',
  ]);
});
test('warm-up skips built-in APIs for CLI engines', async () => {
  let calls = 0;
  const c = vm.createContext({ document: {}, t: (s) => s, gwEngineGet: async () => 'claude', self: { Translator: true },
    Translator: { availability: () => { calls++; } } });
  vm.runInContext(read('ui.js'), c);
  await c.gwWarmUp();
  assert.equal(calls, 0);
});

test('download reads packaged templates and produces a single OS-specific Blob', async () => {
  const requested = [], links = [], urls = [];
  const c = vm.createContext({ Blob, GW_STORE_ID: ids[0],
    chrome: { runtime: { id: ids[1], getURL: (s) => s } },
    fetch: async (url) => { requested.push(url); return { ok: true, text: async () => url.includes('install.') ? template : 'HOST' }; },
    URL: { createObjectURL(blob) { urls.push(blob); return 'blob:test'; }, revokeObjectURL() {} },
    document: { body: { append() {} }, createElement() { const a = { click() { this.clicked = true; }, remove() {} }; links.push(a); return a; } },
    setTimeout(fn) { fn(); },
  });
  vm.runInContext(installer, c);
  await c.gwDownloadInstaller('win');
  assert.deepEqual(requested, ['host/win/install.bat', 'host/win/host.ps1']);
  assert.equal(links[0].download, 'translate-switch-install-win.bat');
  assert.equal(links[0].clicked, true);
  assert.equal(await urls[0].text(), JSON.stringify(ids.slice(0, 2)) + '\nHOST');
});

for (const target of ['mac', 'win']) test(`real ${target} host template assembly`, (t) => {
  const suffix = target === 'mac' ? 'sh' : 'bat';
  const hostFile = target === 'mac' ? 'host.sh' : 'host.ps1';
  const files = [`host/${target}/install.${suffix}`, `host/${target}/${hostFile}`];
  if (files.some((f) => !fs.existsSync(new URL(`../${f}`, import.meta.url)))) {
    t.skip(`T1/T2 dependency missing: ${files.join(', ')}`); return;
  }
  const result = ctx.gwAssembleInstaller(target, read(files[0]), read(files[1]), ids);
  assert.doesNotMatch(result, /__HOST_PAYLOAD__|__EXT_IDS__/);
  assert.ok(result.includes(JSON.stringify(ids.slice(0, 2))));
});

test('real mac single-file installation and removal in temporary HOME', { skip: process.platform !== 'darwin' }, (t) => {
  if (!fs.existsSync(new URL('../host/mac/install.sh', import.meta.url)) || !fs.existsSync(new URL('../host/mac/host.sh', import.meta.url))) {
    t.skip('T1 dependency missing: host/mac/install.sh and host/mac/host.sh'); return;
  }
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ts-installer-'));
  try {
    const home = path.join(tmp, 'home'); fs.mkdirSync(home);
    const file = path.join(tmp, 'translate-switch-install-mac.sh');
    fs.writeFileSync(file, ctx.gwAssembleInstaller('mac', read('host/mac/install.sh'), read('host/mac/host.sh'), ids));
    const run = (args) => {
      const result = spawnSync('/bin/bash', [file, ...args], { cwd: tmp, env: { HOME: home, PATH: '/usr/bin:/bin:/usr/sbin:/sbin' }, timeout: 30000, encoding: 'utf8' });
      // stderr/stdout may contain CLI text: assert status only, never print their raw contents.
      assert.equal(result.error?.code, undefined); assert.equal(result.status, 0);
    };
    run([]); run([]);
    const base = path.join(home, 'Library/Application Support');
    const manifest = path.join(base, 'Google/Chrome/NativeMessagingHosts/com.translateswitch.cli.json');
    const data = JSON.parse(fs.readFileSync(manifest, 'utf8'));
    assert.deepEqual(data.allowed_origins, ids.slice(0, 2).map((id) => `chrome-extension://${id}/`));
    assert.ok(fs.existsSync(path.join(base, 'TranslateSwitch/host.sh')));
    run(['--uninstall']);
    assert.equal(fs.existsSync(manifest), false);
    assert.equal(fs.existsSync(path.join(base, 'TranslateSwitch')), false);
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
});

test('engine selection unlocks while probe is pending and ignores its late result', async () => {
  let resolve;
  const probe = new Promise(r => { resolve = r; });
  const { events, radios, get } = optionContext({ probe });
  radios[1].checked = true;
  await radios[1].change();
  assert.ok(events.includes('gw-cli-probe'));
  assert.ok(radios.every(r => !r.disabled));
  radios[0].checked = true;
  await radios[0].change();
  assert.ok(events.includes('set:builtin'));
  assert.ok(events.includes('remove'));
  resolve({ ok: false, kind: 'noHost' });
  await new Promise(setImmediate);
  assert.equal(get('cliPanel').hidden, true);
  assert.equal(get('cliStatus').textContent, 'cliWorking');
  assert.equal(get('cliStatus').children.length, 0);
});
