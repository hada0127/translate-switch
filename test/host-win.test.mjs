import test from 'node:test';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';

const hostText = await fs.readFile(new URL('../host/win/host.ps1', import.meta.url), 'utf8');
const installText = await fs.readFile(new URL('../host/win/install.bat', import.meta.url), 'utf8');
const win = (name, fn) => test(name, { skip: process.platform !== 'win32', timeout: 30000 }, fn);

test('templates: standalone polyglot, collision-free payload and Chrome registration contract', () => {
  assert.equal((installText.match(/__HOST_PAYLOAD__/g) || []).length, 1);
  assert.equal((installText.match(/__EXT_IDS__/g) || []).length, 1);
  assert.doesNotMatch(hostText, /^'@/m);
  assert.match(installText, /^<# :\n@echo off\n/);
  assert.match(installText, /\n#>\nparam\(\[switch\]\$Uninstall\)/);
  assert.ok(installText.includes("$key = 'HKCU:\\Software\\Google\\Chrome\\NativeMessagingHosts\\com.translateswitch.cli'"));
  assert.ok(installText.includes('Set-Item -LiteralPath $key -Value $manifest'));
  assert.ok(installText.includes("name = 'com.translateswitch.cli'"));
  assert.ok(installText.includes("path = (Join-Path $dir 'host.bat'); type = 'stdio'; allowed_origins = $origins"));
  assert.ok(installText.includes("'chrome-extension://' + $_ + '/'"));
  assert.ok(installText.includes('Move-Item -LiteralPath (Join-Path $stage \'manifest.json\') -Destination $manifest -Force'));
  assert.ok(installText.includes("Get-Command ($name + '.exe'), ($name + '.cmd'), ($name + '.bat')"));
  const assembled = installText.replace('__EXT_IDS__', '["dchebakphhaeinoogimpjaledljpgbah"]').replace('__HOST_PAYLOAD__', () => hostText);
  assert.doesNotMatch(assembled, /__HOST_PAYLOAD__|__EXT_IDS__/);
  assert.ok(assembled.includes(hostText));
});

test('installer: uninstall removes the registry tree without prompts and reports the failed operation', () => {
  assert.ok(installText.includes('Remove-Item -LiteralPath $key -Recurse -Force'));
  assert.match(installText, /catch \{\s+if \(\$Uninstall\) \{\s+Write-Output 'Translate Switch removal failed\.'\s+\} else \{\s+Write-Output 'Translate Switch installation failed\.'\s+\}\s+exit 1/);
});

test('host: binary framing, EOF/tree cleanup and exact isolation template', () => {
  for (const text of ['OpenStandardInput()', 'OpenStandardOutput()', 'Read-Exact 4', 'ToUInt32($header, 0)', 'GetBytes([uint32]$body.Length)', 'ReadAsync($eofBuffer, 0, 1)', 'WaitForExit(1000)', '[CliJob]::Stop($script:job)', 'AssignProcessToJobObject(job, info.process)', 'ResumeThread(info.thread)', 'TerminateJobObject(job, 1)', 'finally {\n    Cleanup', "'ANTHROPIC_API_KEY', 'CLAUDE_CONFIG_DIR', 'CLAUDE_CODE_PLUGIN_DIRS'", "'CLAUDE_CODE_*'", "'ORCA_*'", '$psi.EnvironmentVariables.Remove($key)', "'.local\\bin'", "'npm'", "'Programs'", '"os=win32`n"']) {
    assert.ok(hostText.includes(text), text);
  }
  assert.ok(hostText.includes("@('-p', '--tools', '', '--setting-sources', '', '--strict-mcp-config', '--mcp-config', '{\"mcpServers\":{}}', '--disable-slash-commands', '--no-session-persistence', '--output-format', 'json', '--model', $CLAUDE_MODEL)"));
  assert.ok(hostText.includes("@('exec', '--sandbox', 'read-only', '--skip-git-repo-check', '--ephemeral', '--ignore-user-config', '--ignore-rules', '--disable', 'code_mode_host', '--disable', 'shell_tool', '--disable', 'unified_exec', '--disable', 'apps', '--disable', 'plugins', '--disable', 'hooks', '-m', $CODEX_MODEL, '-o', $outFile, '-')"));
  assert.doesNotMatch(hostText, /--bare|Invoke-Expression|Write-Error/);
  assert.match(hostText, /\$MAX_OUT = 716800/);
});

const parser = process.platform === 'win32' ? 'powershell.exe' : 'pwsh';
const parserAvailable = spawnSync(parser, ['-NoProfile', '-NonInteractive', '-Command', 'exit 0']).status === 0;
test('PowerShell parser accepts host and assembled installer', { skip: !parserAvailable }, () => {
  for (const source of [hostText, installText.replace('__EXT_IDS__', '["dchebakphhaeinoogimpjaledljpgbah"]').replace('__HOST_PAYLOAD__', () => hostText)]) {
    const script = '$s=[Console]::In.ReadToEnd(); $tokens=$null; $errors=$null; [void][Management.Automation.Language.Parser]::ParseInput($s,[ref]$tokens,[ref]$errors); if($errors.Count){Write-Output $errors.Count; exit 1}';
    const result = spawnSync(parser, ['-NoProfile', '-NonInteractive', '-Command', script], { input: source, encoding: 'utf8' });
    assert.equal(result.status, 0, 'PowerShell parser reported errors (source text withheld)');
  }
});
const frame = value => {
  const body = Buffer.from(JSON.stringify(value));
  const header = Buffer.alloc(4); header.writeUInt32LE(body.length);
  return Buffer.concat([header, body]);
};
async function fixture(t, mode = 'ok') {
  const root = await fs.realpath(await fs.mkdtemp(path.join(os.tmpdir(), 'ts-host-win-')));
  const children = [];
  t.after(async () => {
    for (const child of children) {
      if (child.exitCode === null) spawnSync('taskkill.exe', ['/PID', String(child.pid), '/T', '/F'], { stdio: 'ignore' });
    }
    await fs.rm(root, { recursive: true, force: true });
  });
  const home = path.join(root, 'home');
  const dir = path.join(root, 'host');
  await fs.mkdir(home); await fs.mkdir(dir);
  await fs.writeFile(path.join(dir, 'host.ps1'), hostText);
  const cli = path.join(root, 'fake-cli.cmd');
  await fs.writeFile(cli, `@echo off\r\n"${process.execPath}" "%~dp0fake-cli.cjs" %*\r\n`);
  await fs.writeFile(path.join(root, 'tree-child.cjs'), `require('node:fs').writeFileSync(${JSON.stringify(path.join(root, 'grandchild.json'))}, JSON.stringify(process.pid)); setInterval(()=>{},1000);`);
  await fs.writeFile(path.join(root, 'fake-cli.cjs'), `#!${process.execPath}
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
  if (mode === 'tree' || mode.startsWith('orphan-')) {
    process.on('SIGTERM', () => {});
    const child = spawn('cmd.exe', ['/d', '/s', '/c', '\"\"' + process.execPath + '\" \"' + ${JSON.stringify(path.join(root, 'tree-child.cjs'))} + '\"\"'], { stdio: mode === 'orphan-inherit' ? 'inherit' : 'ignore', windowsVerbatimArguments: true });
    fs.writeFileSync(${JSON.stringify(path.join(root, 'pids.json'))}, JSON.stringify([process.pid, child.pid]));
    if (mode.startsWith('orphan-')) {
      const ready = setInterval(() => {
        if (!fs.existsSync(${JSON.stringify(path.join(root, 'grandchild.json'))})) return;
        clearInterval(ready);
        process.stdout.write(JSON.stringify({ result: '[{"t":"ok","l":"ja"}]' }));
        process.exit(0);
      }, 10);
      return;
    }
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
  return { root, home, dir, cli, children, env: { ...process.env, HOME: home, USERPROFILE: home, APPDATA: path.join(home, 'Roaming'), LOCALAPPDATA: path.join(home, 'Local'), FAKE_SECRET: 'SECRET_' + Math.random().toString(36).slice(2), ANTHROPIC_API_KEY: 'fake', CLAUDE_CONFIG_DIR: 'fake', CLAUDE_CODE_PLUGIN_DIRS: 'fake', CLAUDE_CODE_TEST: 'fake', ORCA_TEST: 'fake' } };
}
function launch(f, request, { fragmented = false } = {}) {
  const child = spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', path.join(f.dir, 'host.ps1')], { env: f.env, stdio: ['pipe', 'pipe', 'pipe'] });
  f.children.push(child);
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
    const alive = pids.filter(pid => {
      const result = spawnSync('tasklist.exe', ['/FI', `PID eq ${pid}`, '/FO', 'CSV', '/NH'], { encoding: 'utf8' });
      assert.equal(result.status, 0);
      return result.stdout.includes(`"${pid}"`);
    });
    if (!alive.length) return;
    await delay(40);
  }
  assert.fail('child or grandchild still alive');
}

win('(a) both engines: output, exact isolation args, clean env and temporary cwd', async t => {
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
win('(b) timeout kills child and grandchild and removes tmp', async t => {
  const f = await fixture(t, 'tree');
  const run = launch(f, request('claude', 2));
  const pids = await waitForFile(path.join(f.root, 'pids.json'));
  pids.push(await waitForFile(path.join(f.root, 'grandchild.json')));
  const msg = response(await run.done);
  assert.equal(msg.kind, 'timeout'); await gone(pids); await emptyTmp(f);
});
win('(c) no CLI returns noCli', async t => {
  const f = await fixture(t);
  await fs.writeFile(path.join(f.dir, 'cli-paths.env'), 'CLAUDE=\nCODEX=\n');
  assert.equal(response(await launch(f, request()).done).kind, 'noCli');
  await emptyTmp(f);
});
win('(d) nonzero exits including 124 are cliError with no stderr disclosure', async t => {
  for (const mode of ['error', 'exit124']) {
    const f = await fixture(t, mode);
    const result = await launch(f, request()).done;
    assert.equal(response(result).kind, 'cliError');
    assert.equal(result.stdout.includes(Buffer.from(f.env.FAKE_SECRET)), false);
    await emptyTmp(f);
  }
});
win('(e) authentication error: no secret in response/log, private files removed', async t => {
  const f = await fixture(t, 'auth');
  const result = await launch(f, request()).done;
  assert.equal(response(result).kind, 'notLoggedIn');
  const log = await fs.readFile(path.join(f.dir, 'host.log'), 'utf8');
  assert.equal(log.includes(f.env.FAKE_SECRET), false);
  assert.equal(result.stdout.includes(Buffer.from(f.env.FAKE_SECRET)), false);
  assert.match(log, /^\S+ claude 7 notLoggedIn\n$/);
  // Windows uses inherited per-user NTFS permissions, not POSIX mode bits.
  await emptyTmp(f);
});
for (const [engine, mode, code] of [
  ['claude', 'claude-auth-credential', 1],
  ['claude', 'claude-auth-api-only', 1],
  ['claude', 'claude-auth-message', 1],
  ['claude', 'claude-auth-zero', 0],
  ['codex', 'codex-auth', 1],
]) win(`authentication signal ${mode}: notLoggedIn without output disclosure`, async t => {
  const f = await fixture(t, mode);
  const result = await launch(f, request(engine)).done;
  assert.deepEqual(response(result), { v: 1, ok: false, engine, kind: 'notLoggedIn', code });
  const log = await fs.readFile(path.join(f.dir, 'host.log'), 'utf8');
  assert.match(log, new RegExp('^\\S+ ' + engine + ' ' + code + ' notLoggedIn\\n$'));
  assert.equal(log.includes(f.env.FAKE_SECRET), false);
  assert.equal(result.stdout.includes(Buffer.from(f.env.FAKE_SECRET)), false);
  await emptyTmp(f);
});
win('successful Claude output with login words remains successful', async t => {
  const f = await fixture(t, 'claude-login-text');
  assert.equal(response(await launch(f, request()).done).ok, true);
  await emptyTmp(f);
});
win('(f) probe reports path/version, missing CLI is empty; stale tmp is reclaimed', async t => {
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
  assert.equal(parsed.ok, true); assert.equal(parsed.os, 'win32');
  assert.equal(parsed.claude.path, f.cli); assert.equal(parsed.claude.version, 'fake-cli 1.2.3');
  assert.equal(msg.host, '1.0.0'); assert.ok(info.includes(`claude=${f.cli}\nclaudeVersion=fake-cli 1.2.3`));
  assert.ok(info.includes(`codex=${f.cli}\ncodexVersion=fake-cli 1.2.3`));
  assert.deepEqual(await fs.readdir(path.join(f.dir, 'tmp')), ['recent']);
  await fs.rm(recent, { recursive: true });
  await fs.writeFile(path.join(f.dir, 'cli-paths.env'), 'CLAUDE=\nCODEX=\n');
  msg = response(await launch(f, request('probe', 60)).done);
  info = Buffer.from(msg.infoB64, 'base64').toString();
  assert.equal(info, 'os=win32\nclaude=\nclaudeVersion=\ncodex=\ncodexVersion=\n');
  await emptyTmp(f);
});
win('(g) multibyte request and fragmented header/body preserve byte lengths', async t => {
  const f = await fixture(t);
  assert.equal(response(await launch(f, request(), { fragmented: true }).done).ok, true);
  await emptyTmp(f);
});
win('(h) stdout contains exactly one native frame, no shell/job chatter', async t => {
  const f = await fixture(t);
  const result = await launch(f, request()).done;
  const msg = response(result);
  assert.deepEqual(Object.keys(msg), ['v', 'ok', 'engine', 'code', 'stdoutB64']);
  assert.equal(result.stdout.subarray(4).toString(), JSON.stringify(msg));
});
win('(i) output over 700 KiB returns tooLarge', async t => {
  const f = await fixture(t, 'large');
  assert.equal(response(await launch(f, request('codex')).done).kind, 'tooLarge');
  await emptyTmp(f);
});
win('(j) stdin EOF alone cancels within 8 seconds and removes process tree/tmp', async t => {
  const f = await fixture(t, 'tree');
  const run = launch(f, request('codex', 30));
  const pids = await waitForFile(path.join(f.root, 'pids.json'));
  pids.push(await waitForFile(path.join(f.root, 'grandchild.json')));
  const start = performance.now();
  run.child.stdin.end();
  const result = await run.done;
  // Host status first: a failed cleanup would otherwise surface only as a leftover tmp entry.
  assert.equal(result.code, 0); assert.equal(result.stdout.length, 0); assert.equal(result.stderr.length, 0);
  await gone(pids); await emptyTmp(f);
  assert.ok(performance.now() - start < 8000);
});
function command(cmd, args, env) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { env, windowsVerbatimArguments: cmd === 'cmd.exe' });
    let stdout = '', stderr = '';
    child.stdout.on('data', b => stdout += b); child.stderr.on('data', b => stderr += b);
    child.on('error', reject); child.on('close', code => resolve({ code, stdout, stderr }));
  });
}
win('(k) standalone BAT installs idempotently and uninstalls in isolated user folders', async t => {
  const f = await fixture(t);
  const ids = ['dchebakphhaeinoogimpjaledljpgbah', 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa'];
  const fakeRegistry = path.join(f.root, 'registry');
  // Never change the real registry, even on Windows: static tests cover the key.
  const template = installText
    .replace("$key = 'HKCU:\\Software\\Google\\Chrome\\NativeMessagingHosts\\com.translateswitch.cli'", "$key = '" + fakeRegistry.replaceAll("'", "''") + "'")
    .replace('New-Item -Path $key -Force', 'New-Item -Path $key -ItemType Directory -Force')
    .replace('Set-Item -LiteralPath $key -Value $manifest', "[IO.File]::WriteAllText((Join-Path $key 'default'), $manifest)");
  assert.equal(template.includes('HKCU:'), false);
  const assembled = template.replace('__EXT_IDS__', JSON.stringify(ids)).replace('__HOST_PAYLOAD__', () => hostText);
  const installer = path.join(f.root, 'downloaded.bat');
  await fs.writeFile(installer, assembled.replace(/\r?\n/g, '\r\n'));
  for (const name of ['claude', 'codex']) await fs.copyFile(f.cli, path.join(f.root, name + '.cmd'));
  const env = { ...f.env, PATH: f.root + ';' + process.env.PATH };
  const installed = path.join(env.LOCALAPPDATA, 'TranslateSwitch');
  const manifest = path.join(installed, 'com.translateswitch.cli.json');
  for (let i = 0; i < 2; i++) {
    const result = await command('cmd.exe', ['/d', '/s', '/c', '""' + installer + '""'], env);
    assert.equal(result.code, 0); assert.equal(result.stderr, '');
    assert.ok(result.stdout.includes('fake-cli 1.2.3'));
    const json = JSON.parse(await fs.readFile(manifest));
    assert.equal(json.path, path.join(installed, 'host.bat'));
    assert.deepEqual(json.allowed_origins, ids.map(id => `chrome-extension://${id}/`));
    assert.equal((await fs.readFile(path.join(installed, 'host.ps1'), 'utf8')).replaceAll('\r\n', '\n').trimEnd(), hostText.trimEnd());
    assert.equal(await fs.readFile(path.join(fakeRegistry, 'default'), 'utf8'), manifest);
    assert.deepEqual(await fs.readdir(path.join(installed, 'tmp')), []);
    const wrapper = await fs.readFile(path.join(installed, 'host.bat'), 'utf8');
    assert.ok(wrapper.includes('-NoProfile -NonInteractive -ExecutionPolicy Bypass -File "%~dp0host.ps1"'));
  }
  assert.equal((await command('cmd.exe', ['/d', '/s', '/c', '""' + installer + '" -Uninstall"'], env)).code, 0);
  await assert.rejects(fs.access(installed), { code: 'ENOENT' });
  await assert.rejects(fs.access(fakeRegistry), { code: 'ENOENT' });
});

for (const mode of ['orphan-inherit', 'orphan-ignore']) win(`parent exits first: ${mode} descendants are killed before response`, async t => {
  const f = await fixture(t, mode);
  const started = performance.now();
  const result = await launch(f, request('claude', 3)).done;
  assert.equal(response(result).ok, true);
  const pids = await waitForFile(path.join(f.root, 'pids.json'));
  pids.push(await waitForFile(path.join(f.root, 'grandchild.json')));
  await gone(pids); await emptyTmp(f);
  assert.ok(performance.now() - started < 8000);
});
