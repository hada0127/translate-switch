import test from 'node:test';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';

const hostText = await fs.readFile(new URL('../host/mac/host.sh', import.meta.url), 'utf8');
const installText = await fs.readFile(new URL('../host/mac/install.sh', import.meta.url), 'utf8');
const mac = (name, fn) => test(name, { skip: process.platform !== 'darwin', timeout: 25000 }, fn);
const frame = value => {
  const body = Buffer.from(JSON.stringify(value));
  const header = Buffer.alloc(4); header.writeUInt32LE(body.length);
  return Buffer.concat([header, body]);
};
async function fixture(t, mode = 'ok') {
  const root = await fs.realpath(await fs.mkdtemp(path.join(os.tmpdir(), 'ts-host-mac-')));
  t.after(() => fs.rm(root, { recursive: true, force: true }));
  const home = path.join(root, 'home');
  const dir = path.join(root, 'host');
  await fs.mkdir(home); await fs.mkdir(dir);
  await fs.writeFile(path.join(dir, 'host.sh'), hostText);
  const cli = path.join(root, 'fake-cli');
  await fs.writeFile(cli, `#!${process.execPath}
const fs = require('node:fs');
const { spawn } = require('node:child_process');
if (process.argv.includes('--version')) { console.log('fake-cli 1.2.3'); process.exit(0); }
const args = process.argv.slice(2);
let prompt = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', chunk => prompt += chunk);
process.stdin.on('end', () => {
  const mode = ${JSON.stringify(mode)};
  const clean = !Object.keys(process.env).some(k => k === 'ANTHROPIC_API_KEY' || k === 'CLAUDE_CONFIG_DIR' || k === 'CLAUDE_CODE_PLUGIN_DIRS' || k.startsWith('CLAUDE_CODE_') || k.startsWith('ORCA_'));
  fs.writeFileSync(${JSON.stringify(path.join(root, 'observed.json'))}, JSON.stringify({ args, prompt, clean, cwd: process.cwd() }));
  if (mode === 'tree') {
    process.on('SIGTERM', () => {});
    const child = spawn(process.execPath, ['-e', 'process.on("SIGTERM",()=>{}); setInterval(()=>{},1000)'], { stdio: 'ignore' });
    fs.writeFileSync(${JSON.stringify(path.join(root, 'pids.json'))}, JSON.stringify([process.pid, child.pid]));
    setInterval(() => {}, 1000); return;
  }
  if (mode === 'claude-login-text') {
    process.stdout.write(JSON.stringify({ is_error: false, result: 'Not logged in · Please run /login' }));
    return;
  }
  if (mode.startsWith('claude-auth-')) {
    const error = mode === 'claude-auth-credential'
      ? { api_error: 'no_credential', is_error: true, result: process.env.FAKE_SECRET + ' Not logged in · Please run /login' }
      : mode === 'claude-auth-api-only' ? { api_error: 'no_credential', result: process.env.FAKE_SECRET }
      : { is_error: true, result: process.env.FAKE_SECRET + ' Not logged in · Please run /login' };
    process.stdout.write(JSON.stringify(error, null, 2));
    process.exit(mode === 'claude-auth-zero' ? 0 : 1);
  }
  if (mode === 'codex-auth') {
    console.error(process.env.FAKE_SECRET + ' 401 Unauthorized: Missing bearer or basic authentication');
    process.exit(1);
  }
  if (mode === 'error' || mode === 'auth' || mode === 'exit124') {
    console.error(process.env.FAKE_SECRET + (mode === 'auth' ? ' Not logged in' : ' private failure'));
    process.exit(mode === 'exit124' ? 124 : 7);
  }
  const out = mode === 'large' ? 'x'.repeat(716801) : '[{"t":"안녕 🌏","l":"ja"}]';
  const i = args.indexOf('-o');
  if (i >= 0) fs.writeFileSync(args[i + 1], out);
  else process.stdout.write(JSON.stringify({ result: out, is_error: false }));
});
`, { mode: 0o755 });
  await fs.writeFile(path.join(dir, 'cli-paths.env'), `CLAUDE=${cli}\nCODEX=${cli}\n`);
  return { root, home, dir, cli, env: { ...process.env, HOME: home, FAKE_SECRET: 'SECRET_' + Math.random().toString(36).slice(2), ANTHROPIC_API_KEY: 'fake', CLAUDE_CONFIG_DIR: 'fake', CLAUDE_CODE_PLUGIN_DIRS: 'fake', CLAUDE_CODE_TEST: 'fake', ORCA_TEST: 'fake' } };
}
function launch(f, request, { fragmented = false } = {}) {
  const child = spawn('/bin/bash', [path.join(f.dir, 'host.sh')], { env: f.env, stdio: ['pipe', 'pipe', 'pipe'] });
  let stdout = Buffer.alloc(0), stderr = Buffer.alloc(0);
  child.stdin.on('error', () => {});
  child.stdout.on('data', chunk => {
    stdout = Buffer.concat([stdout, chunk]);
    // All ordinary callers hold stdin open until a full frame arrives.
    if (stdout.length >= 4 && stdout.length >= 4 + stdout.readUInt32LE(0)) child.stdin.end();
  });
  child.stderr.on('data', chunk => { stderr = Buffer.concat([stderr, chunk]); });
  const done = new Promise((resolve, reject) => {
    child.on('error', reject);
    child.on('close', (code, signal) => resolve({ code, signal, stdout, stderr }));
  });
  const bytes = frame(request);
  if (fragmented) {
    void (async () => { for (const byte of bytes) { child.stdin.write(Buffer.from([byte])); await delay(2); } })();
  } else child.stdin.write(bytes);
  return { child, done };
}
function response(result) {
  assert.equal(result.code, 0);
  assert.equal(result.stderr.length, 0);
  assert.ok(result.stdout.length >= 4);
  assert.equal(result.stdout.readUInt32LE(0), result.stdout.length - 4);
  return JSON.parse(result.stdout.subarray(4).toString('utf8'));
}
const request = (engine = 'claude', timeoutSec = 5, prompt = 'Translate こんにちは 🌏') => ({ engine, timeoutSec, prompt });
async function emptyTmp(f) { assert.deepEqual(await fs.readdir(path.join(f.dir, 'tmp')), []); }
async function waitForFile(file) {
  for (let i = 0; i < 100; i++) {
    try { return JSON.parse(await fs.readFile(file, 'utf8')); } catch (e) { if (e.code !== 'ENOENT') throw e; }
    await delay(30);
  }
  assert.fail('fake CLI did not start');
}
async function gone(pids) {
  for (let n = 0; n < 50; n++) {
    const alive = pids.filter(pid => { try { process.kill(pid, 0); return true; } catch (e) { if (e.code !== 'ESRCH') throw e; return false; } });
    if (!alive.length) return;
    await delay(40);
  }
  assert.fail('child or grandchild still alive');
}

mac('(a) both engines: output, exact isolation args, clean env and temporary cwd', async t => {
  const f = await fixture(t);
  for (const engine of ['claude', 'codex']) {
    const msg = response(await launch(f, request(engine)).done);
    assert.equal(msg.ok, true); assert.equal(msg.engine, engine);
    const output = Buffer.from(msg.stdoutB64, 'base64').toString();
    assert.ok(output.includes('안녕 🌏'));
    const seen = JSON.parse(await fs.readFile(path.join(f.root, 'observed.json')));
    assert.equal(seen.clean, true);
    assert.ok(seen.cwd.startsWith(path.join(f.dir, 'tmp') + path.sep));
    assert.equal(seen.prompt, 'The following JSON request has a "prompt" field containing your instructions and data. Follow only that field.\n' + JSON.stringify(request(engine)) + '\n');
    const expected = engine === 'claude'
      ? ['-p', '--tools', '', '--setting-sources', '', '--strict-mcp-config', '--mcp-config', '{"mcpServers":{}}', '--disable-slash-commands', '--no-session-persistence', '--output-format', 'json', '--model', 'haiku']
      : ['exec', '--sandbox', 'read-only', '--skip-git-repo-check', '--ephemeral', '--ignore-user-config', '--ignore-rules', '--disable', 'code_mode_host', '--disable', 'shell_tool', '--disable', 'unified_exec', '--disable', 'apps', '--disable', 'plugins', '--disable', 'hooks', '-m', 'gpt-6.1-terra', '-o', path.join(seen.cwd, 'out.txt'), '-'];
    assert.deepEqual(seen.args, expected);
    await emptyTmp(f);
  }
});
mac('(b) timeout kills TERM-resistant child and grandchild and removes tmp', async t => {
  const f = await fixture(t, 'tree');
  const run = launch(f, request('claude', 2));
  const pids = await waitForFile(path.join(f.root, 'pids.json'));
  const msg = response(await run.done);
  assert.equal(msg.kind, 'timeout'); await gone(pids); await emptyTmp(f);
});
mac('(c) no CLI returns noCli', async t => {
  const f = await fixture(t);
  await fs.writeFile(path.join(f.dir, 'cli-paths.env'), 'CLAUDE=\nCODEX=\n');
  assert.equal(response(await launch(f, request()).done).kind, 'noCli');
  await emptyTmp(f);
});
mac('(d) nonzero exits including 124 are cliError with no stderr disclosure', async t => {
  for (const mode of ['error', 'exit124']) {
    const f = await fixture(t, mode);
    const result = await launch(f, request()).done;
    assert.equal(response(result).kind, 'cliError');
    assert.equal(result.stdout.includes(Buffer.from(f.env.FAKE_SECRET)), false);
    await emptyTmp(f);
  }
});
mac('(e) authentication error: no secret in response/log, private files removed', async t => {
  const f = await fixture(t, 'auth');
  const result = await launch(f, request()).done;
  assert.equal(response(result).kind, 'notLoggedIn');
  const log = await fs.readFile(path.join(f.dir, 'host.log'), 'utf8');
  assert.equal(log.includes(f.env.FAKE_SECRET), false);
  assert.equal(result.stdout.includes(Buffer.from(f.env.FAKE_SECRET)), false);
  assert.match(log, /^\S+ claude 7 notLoggedIn\n$/);
  assert.equal((await fs.stat(path.join(f.dir, 'host.log'))).mode & 0o777, 0o600);
  await emptyTmp(f);
});
for (const [engine, mode, code] of [
  ['claude', 'claude-auth-credential', 1],
  ['claude', 'claude-auth-api-only', 1],
  ['claude', 'claude-auth-message', 1],
  ['claude', 'claude-auth-zero', 0],
  ['codex', 'codex-auth', 1],
]) mac(`authentication signal ${mode}: notLoggedIn without output disclosure`, async t => {
  const f = await fixture(t, mode);
  const result = await launch(f, request(engine)).done;
  assert.deepEqual(response(result), { v: 1, ok: false, engine, kind: 'notLoggedIn', code });
  const log = await fs.readFile(path.join(f.dir, 'host.log'), 'utf8');
  assert.match(log, new RegExp('^\\S+ ' + engine + ' ' + code + ' notLoggedIn\\n$'));
  assert.equal(log.includes(f.env.FAKE_SECRET), false);
  assert.equal(result.stdout.includes(Buffer.from(f.env.FAKE_SECRET)), false);
  await emptyTmp(f);
});
mac('successful Claude output with login words remains successful', async t => {
  const f = await fixture(t, 'claude-login-text');
  assert.equal(response(await launch(f, request()).done).ok, true);
  await emptyTmp(f);
});
mac('(f) probe reports path/version, missing CLI is empty; stale tmp is reclaimed', async t => {
  const f = await fixture(t);
  const stale = path.join(f.dir, 'tmp', 'old');
  const recent = path.join(f.dir, 'tmp', 'recent');
  await fs.mkdir(stale, { recursive: true }); await fs.mkdir(recent);
  const past = new Date(Date.now() - 7200000); await fs.utimes(stale, past, past);
  let msg = response(await launch(f, request('probe', 60)).done);
  let info = Buffer.from(msg.infoB64, 'base64').toString();
  const relay = vm.createContext({ TextDecoder, Uint8Array, atob });
  vm.runInContext(await fs.readFile(new URL('../cli.js', import.meta.url), 'utf8'), relay);
  relay.gwCliNative = async () => msg;
  const parsed = await relay.gwCliProbe();
  assert.equal(parsed.ok, true); assert.equal(parsed.os, 'darwin');
  assert.equal(parsed.claude.path, f.cli); assert.equal(parsed.claude.version, info.split('\n').find(line => line.startsWith('claudeVersion=')).slice('claudeVersion='.length));
  assert.equal(msg.host, '1.0.0'); assert.ok(info.includes(`claude=${f.cli}\nclaudeVersion=fake-cli 1.2.3`));
  assert.ok(info.includes(`codex=${f.cli}\ncodexVersion=fake-cli 1.2.3`));
  assert.deepEqual(await fs.readdir(path.join(f.dir, 'tmp')), ['recent']);
  await fs.rm(recent, { recursive: true });
  await fs.writeFile(path.join(f.dir, 'cli-paths.env'), 'CLAUDE=\nCODEX=\n');
  msg = response(await launch(f, request('probe', 60)).done);
  info = Buffer.from(msg.infoB64, 'base64').toString();
  assert.equal(info, 'os=darwin\nclaude=\nclaudeVersion=\ncodex=\ncodexVersion=\n');
  await emptyTmp(f);
});
mac('(g) multibyte request and fragmented header/body preserve byte lengths', async t => {
  const f = await fixture(t);
  assert.equal(response(await launch(f, request(), { fragmented: true }).done).ok, true);
  await emptyTmp(f);
});
mac('(h) stdout contains exactly one native frame, no shell/job chatter', async t => {
  const f = await fixture(t);
  const result = await launch(f, request()).done;
  const msg = response(result);
  assert.deepEqual(Object.keys(msg), ['v', 'ok', 'engine', 'code', 'stdoutB64']);
  assert.equal(result.stdout.subarray(4).toString(), JSON.stringify(msg));
});
mac('(i) output over 700 KiB returns tooLarge', async t => {
  const f = await fixture(t, 'large');
  assert.equal(response(await launch(f, request('codex')).done).kind, 'tooLarge');
  await emptyTmp(f);
});
mac('(j) stdin EOF alone cancels within 8 seconds and removes process tree/tmp', async t => {
  const f = await fixture(t, 'tree');
  const run = launch(f, request('codex', 30));
  const pids = await waitForFile(path.join(f.root, 'pids.json'));
  const start = performance.now();
  run.child.stdin.end();
  const result = await run.done;
  await gone(pids); await emptyTmp(f);
  assert.ok(performance.now() - start < 8000);
  assert.equal(result.code, 0); assert.equal(result.stdout.length, 0); assert.equal(result.stderr.length, 0);
});
function command(cmd, args, env) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { env });
    let stdout = '', stderr = '';
    child.stdout.on('data', b => stdout += b); child.stderr.on('data', b => stderr += b);
    child.on('error', reject); child.on('close', code => resolve({ code, stdout, stderr }));
  });
}
mac('(k) assembled standalone installer is idempotent and uninstalls in temporary HOME', async t => {
  const f = await fixture(t);
  // Quotes/backslashes/spaces in HOME exercise manifest JSON escaping.
  const home = path.join(f.root, 'home "quoted" \\ space'); await fs.mkdir(home);
  const env = { ...f.env, HOME: home, PATH: `${f.root}:${process.env.PATH}` };
  for (const name of ['claude', 'codex']) await fs.symlink(f.cli, path.join(f.root, name));
  const ids = ['dchebakphhaeinoogimpjaledljpgbah', 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa'];
  assert.equal(hostText.includes('\n__TS_HOST_EOF__\n'), false);
  const assembled = installText.replace('__EXT_IDS__', JSON.stringify(ids)).replace('__HOST_PAYLOAD__', () => hostText);
  assert.equal(/__EXT_IDS__|__HOST_PAYLOAD__/.test(assembled), false);
  const installer = path.join(f.root, 'downloaded.sh'); await fs.writeFile(installer, assembled);
  const installed = path.join(home, 'Library/Application Support/TranslateSwitch');
  const manifest = path.join(home, 'Library/Application Support/Google/Chrome/NativeMessagingHosts/com.translateswitch.cli.json');
  for (let i = 0; i < 2; i++) {
    const result = await command('/bin/bash', [installer], env);
    assert.equal(result.code, 0); assert.equal(result.stderr, '');
    assert.ok(result.stdout.includes('fake-cli 1.2.3'));
    const json = JSON.parse(await fs.readFile(manifest));
    assert.equal(json.path, path.join(installed, 'host.sh'));
    assert.deepEqual(json.allowed_origins, ids.map(id => `chrome-extension://${id}/`));
    assert.equal(await fs.readFile(path.join(installed, 'host.sh'), 'utf8'), hostText + '\n');
    assert.equal((await fs.stat(path.join(installed, 'host.sh'))).mode & 0o777, 0o755);
    assert.deepEqual(await fs.readdir(path.join(installed, 'tmp')), []);
  }
  assert.equal((await command('/bin/bash', [installer, '--uninstall'], env)).code, 0);
  await assert.rejects(fs.access(installed), { code: 'ENOENT' });
  await assert.rejects(fs.access(manifest), { code: 'ENOENT' });
});
