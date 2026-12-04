import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const content = fs.readFileSync(new URL('../content.js', import.meta.url), 'utf8');
const common = fs.readFileSync(new URL('../common.js', import.meta.url), 'utf8');
const slice = (start, end) => content.slice(content.indexOf(start), content.indexOf(end, content.indexOf(start)));
const cliSource = slice('  function cliTranslator(', '  function getTranslator(');
const workSource = slice('  async function work(myGen)', '  // 이 노드에서 미룬 언어');
const drainSource = slice('  function onDrain()', '  function remember(');
const tick = () => new Promise(setImmediate);
const deferred = () => { let resolve; const p = new Promise((r) => { resolve = r; }); return { p, resolve }; };
const same = (actual, expected) => assert.deepEqual(JSON.parse(JSON.stringify(actual)), expected);

function context(reply = (m) => ({ ok: true, items: m.lines.map((line) => ({ t: `번역:${line}`, l: 'en' })) })) {
  const messages = [], timers = new Map(), warnings = [];
  let id = 0, token = 0;
  const c = vm.createContext({ settings: { engine: 'claude', site: { source: 'ja', target: 'ko' } },
    CLI_MAX_LINE: 4000, CACHE_MAX: 3000, cliLang: new Map(), cliLongWarned: false,
    cache: new Map(), on: true, gen: 1, releaseEpoch: 0, RE: /./,
    crypto: { getRandomValues: () => ({ join: () => `owner-${++token}` }) }, Uint32Array,
    chrome: { runtime: { sendMessage(m) { messages.push(m); return Promise.resolve(reply(m)); } } },
    setTimeout(fn, ms) { timers.set(++id, { fn, ms }); return id; },
    clearTimeout(n) { timers.delete(n); }, console: { warn: (...args) => warnings.push(args) },
    sourceOf: async () => ({ lang: 'ja', sure: true }),
    remember(k, v) { c.cache.set(k, v); },
  });
  vm.runInContext(slice('  const CLI_FATAL', '  const CLI_MAX_LINE').replace('const CLI_FATAL', 'var CLI_FATAL').replace('const CLI_MSG', 'var CLI_MSG') + common, c);
  c.translators = c.gwSlots();
  vm.runInContext(cliSource + slice('  function getTranslator(', '  function getDetector()'), c);
  return { c, messages, timers, warnings, async flush() {
    for (const [n, { fn }] of [...timers]) { timers.delete(n); fn(); }
    await tick();
  } };
}
function worker(c, text) {
  const node = { nodeValue: text, isConnected: true };
  Object.assign(c, { suspended: false, document: { hidden: false }, queue: [node], needClick: false,
    eligible: () => true, pageLang: '', langSeen: new Map(), done: new Map(),
    failed: [], lastErr: null, waitingDetect: [], waiting: [], settleHeld() {}, deferDetect() {},
    mark() {}, maybeShowGrant() {}, askClick() { assert.fail('CLI needs no gesture'); },
  });
  vm.runInContext(workSource, c);
  return node;
}

test('five translations within 80ms coalesce with the engine and owner contract', async () => {
  const h = context(), tl = h.c.cliTranslator('auto', 'ko');
  const results = Array.from({ length: 5 }, (_, i) => tl.translate(`line${i}`));
  assert.equal(h.messages.length, 0);
  assert.equal(h.timers.size, 1);
  assert.equal([...h.timers.values()][0].ms, 80);
  await h.flush();
  same(await Promise.all(results), Array.from({ length: 5 }, (_, i) => `번역:line${i}`));
  assert.equal(h.messages.length, 1);
  same(h.messages[0], { type: 'gw-cli-translate', engine: 'claude', source: 'auto', target: 'ko',
    lines: ['line0', 'line1', 'line2', 'line3', 'line4'], owner: tl.owner });
});

test('41 lines immediately flush the first 40 and timer flushes the remainder', async () => {
  const h = context(), tl = h.c.cliTranslator('ja', 'ko');
  const result = tl.translateMany(Array.from({ length: 41 }, (_, i) => `line${i}`));
  await tick();
  assert.equal(h.messages.length, 1); assert.equal(h.messages[0].lines.length, 40);
  await h.flush();
  assert.equal((await result).length, 41);
  same(h.messages.map((m) => m.lines.length), [40, 1]);
});

test('8000 characters flush immediately and overflow splits before sending', async () => {
  const h = context(), tl = h.c.cliTranslator('ja', 'ko');
  const result = tl.translateMany(['a'.repeat(4000), 'b'.repeat(4000), 'c'.repeat(3000), 'd'.repeat(3000), 'e'.repeat(3000)]);
  await tick();
  same(h.messages.map((m) => m.lines.join('').length), [8000, 6000]);
  await h.flush(); await result;
  same(h.messages.map((m) => m.lines.join('').length), [8000, 6000, 3000]);
});

test('40-line node prefetch sends one batch and assembles in order with whitespace', async () => {
  const h = context();
  const lines = Array.from({ length: 40 }, (_, i) => `  line${i}  `);
  const node = worker(h.c, lines.join('\r\n'));
  await h.c.work(1);
  assert.equal(h.messages.length, 1); assert.equal(h.messages[0].lines.length, 40);
  assert.equal(node.nodeValue, lines.map((s) => `  번역:${s.trim()}  `).join('\r\n'));
  assert.equal(h.c.cache.size, 40);
});

test('CLI 4001-character line is not prefetched or changed, warning contains only length once', async () => {
  const h = context(), text = 'a'.repeat(4001), node = worker(h.c, text);
  await h.c.work(1);
  assert.equal(node.nodeValue, text); assert.equal(h.messages.length, 0);
  await h.c.prefetchCli([text], h.c.settings.site);
  same(h.warnings, [['[translate-switch] CLI line length', 4001]]);
});

test('missing engine in the existing slots context still translates a 4001-character line', async () => {
  const c = vm.createContext({ settings: { site: { target: 'ko' } }, on: true, gen: 1, releaseEpoch: 0,
    cache: new Map(), RE: /./, sourceOf: async () => ({ lang: 'ja', sure: true }),
    remember(k, v) { c.cache.set(k, v); }, getTranslator: async () => ({ translate: async (line) => {
      assert.equal(line.length, 4001); return '긴 줄 번역';
    } }),
  });
  const node = worker(c, 'a'.repeat(4001));
  await c.work(1);
  assert.equal(node.nodeValue, '긴 줄 번역');
});

for (const items of [[], [null], [{ t: 123, l: 'en' }], [{ t: 'x', l: 'invalid-language' }]]) {
  test(`invalid items reject the entire batch: ${JSON.stringify(items)}`, async () => {
    const h = context(() => ({ ok: true, items })), tl = h.c.cliTranslator('ja', 'ko');
    const results = Promise.allSettled([tl.translate('a'), tl.translate('b')]);
    await h.flush();
    for (const x of await results) {
      assert.equal(x.status, 'rejected'); assert.equal(x.reason.gwCliKind, 'badOutput');
    }
    assert.equal(h.c.cliLang.size, 0);
  });
}

for (const kind of ['noPermission', 'noHost', 'noCli', 'notLoggedIn', 'cliError', 'timeout', 'badOutput', 'badInput', 'cancelled']) {
  test(`${kind} preserves gwCliKind and fatal errors latch without a later send`, async () => {
    const h = context(() => ({ ok: false, kind })), tl = h.c.cliTranslator('ja', 'ko');
    const first = assert.rejects(tl.translate('first'), (e) => e.gwCliKind === kind);
    await h.flush(); await first;
    const next = assert.rejects(tl.translate('next'), (e) => e.gwCliKind === kind);
    await h.flush(); await next;
    assert.equal(h.messages.length, h.c.CLI_FATAL.has(kind) ? 1 : 2);
  });
}

test('work stores the background kind in lastErr', async () => {
  const h = context(() => ({ ok: false, kind: 'noCli' }));
  worker(h.c, Array.from({ length: 40 }, (_, i) => `line${i}`).join('\n'));
  await h.c.work(1);
  assert.equal(h.c.lastErr.kind, 'noCli'); assert.equal(h.c.failed.length, 1);
});

function drainContext(kind) {
  const h = context();
  const alerts = [];
  Object.assign(h.c, { torn: false, suspended: false, document: { hidden: false }, draining: false,
    failed: [{ isConnected: true }], retries: 0, released: 0, failedPairs: new Set(),
    lastErr: { kind, name: 'Error', message: kind }, isTop: true, waitingDetect: [], waiting: [],
    childNeedClick: false, done: new Map(), t: (k) => k, disable() { h.c.on = false; h.c.failed = []; },
    alertBox: (s) => alerts.push(s), enqueue() {},
  });
  vm.runInContext(drainSource, h.c);
  return { ...h, alerts };
}
for (const kind of ['noPermission', 'noHost', 'noCli', 'notLoggedIn']) test(`${kind} disables before retry and alerts top once`, () => {
  const h = drainContext(kind);
  h.c.onDrain();
  assert.equal(h.c.on, false); assert.equal(h.c.retries, 0); assert.equal(h.timers.size, 0);
  same(h.alerts, [h.c.CLI_MSG[kind]]); assert.equal(h.c.failed.length, 0);
});
for (const kind of ['cliError', 'timeout', 'badOutput', 'badInput']) test(`${kind} retains existing retry`, () => {
  const h = drainContext(kind); h.c.onDrain();
  assert.equal(h.c.on, true); assert.equal(h.c.retries, 1);
  assert.equal(h.timers.size, 1); assert.equal(h.alerts.length, 0);
});

test('destroy cancels pending and active waiters, clears timer, and ignores late output', async () => {
  const response = deferred(), h = context(() => response.p), tl = h.c.cliTranslator('auto', 'ko');
  const active = Promise.allSettled([tl.translate('active')]);
  await h.flush();
  const pending = Promise.allSettled([tl.translate('pending')]);
  assert.equal(h.timers.size, 1);
  tl.destroy(); tl.destroy();
  assert.equal(h.timers.size, 0);
  for (const result of [...await active, ...await pending]) assert.equal(result.reason.gwCliKind, 'cancelled');
  same(h.messages.filter((m) => m.type === 'gw-cli-cancel'), [{ type: 'gw-cli-cancel', owner: tl.owner }]);
  await assert.rejects(tl.translate('later'), (e) => e.gwCliKind === 'cancelled');
  response.resolve({ ok: true, items: [{ t: 'late', l: 'en' }] });
  await tick(); assert.equal(h.c.cliLang.size, 0);
  assert.equal(h.messages.length, 2);
});

test('CLI sourceOf keeps heuristics and falls back to auto without LanguageDetector', async () => {
  const h = context();
  Object.assign(h.c, { settings: { engine: 'claude', site: { source: 'auto', target: 'ko' } },
    TGT_RE: null, KANA: /[ぁ-ヿ]/, HANGUL: /[가-힣]/, HAN_ANY: /[一-鿿]/,
    pageLang: '', kanaSeen: new Set(), waitingDetect: [],
    getDetector() { assert.fail('CLI must not use detector'); },
  });
  vm.runInContext(slice('  async function sourceOf(', '  // ── 번역 작업'), h.c);
  same(await h.c.sourceOf('hello world'), { lang: 'auto', sure: true });
  same(await h.c.sourceOf('こんにちは'), { lang: 'ja', sure: true });
  same(await h.c.sourceOf('한국어'), { lang: 'ko', sure: true });
});

test('auto output language is used in the original-text tooltip', async () => {
  const h = context(); h.c.sourceOf = async () => ({ lang: 'auto', sure: true });
  const node = worker(h.c, Array.from({ length: 40 }, (_, i) => `line${i}`).join('\n'));
  await h.c.work(1);
  assert.ok(h.c.done.get(node).lines.every((x) => x.lang === 'en'));
});

test('prefetch ignores cache hits and target language and groups source pairs', async () => {
  const h = context();
  h.c.cache.set('ja>ko|cached', '저장');
  h.c.sourceOf = async (line) => ({ lang: line === 'target' ? 'ko' : line === 'english' ? 'auto' : 'ja', sure: true });
  const run = h.c.prefetchCli(['cached', 'target', 'japanese', 'english', 'japanese'], h.c.settings.site);
  await tick(); await h.flush(); await run;
  same(h.messages.map((m) => [m.source, m.lines]), [['ja', ['japanese']], ['auto', ['english']]]);
});

test('loadSettings reads the engine from local and listens to local changes', async () => {
  const calls = [], applied = [];
  const c = vm.createContext({ torn: false, self: { origin: 'https://example.test' }, URL, GW_DEFAULTS: {},
    gwResolve: () => ({ source: 'ja', target: 'ko' }), applySettings: (s) => applied.push(s),
    chrome: { storage: { sync: { get: async () => ({ pill: true }) }, local: { get: async (defaults) => {
      same(defaults, { engine: 'builtin' }); calls.push('local'); return { engine: 'codex' };
    } } } },
  });
  vm.runInContext(slice('  async function loadSettings()', '  function applySettings(') +
    slice('  function onStorage(', '  // ── 단축키'), c);
  await c.loadSettings();
  assert.equal(applied[0].engine, 'codex');
  c.onStorage({}, 'local'); await tick();
  assert.equal(calls.length, 2);
  c.onStorage({}, 'session'); await tick();
  assert.equal(calls.length, 2);
});

test('engine change releases the previous translator owner and clears caches', async () => {
  const h = context();
  const tl = await h.c.getTranslator('ja', 'ko');
  const pending = assert.rejects(tl.translate('pending'), (e) => e.gwCliKind === 'cancelled');
  Object.assign(h.c, { torn: false, langKey: 'claude|ja>ko', ruleKey: JSON.stringify(h.c.settings.site),
    wantOn: false, on: false, RE: /./, ANY_LETTERS: /./, SCRIPT: {}, scriptOf: () => /./,
    autoDone: false, readySent: false, isTop: true, parentWants: false,
    releaseAll() { h.c.translators.releaseAll(); }, restyle() {}, restoreStatus() {}, applyPill() {},
    announceReady() {}, syncVisibility() {},
  });
  h.c.cache.set('ja>ko|old', 'old'); h.c.cliLang.set('old', 'ja');
  vm.runInContext(slice('  function applySettings(', '  function onStorage('), h.c);
  h.c.applySettings({ engine: 'codex', site: { source: 'ja', target: 'ko' } });
  await pending;
  assert.equal(h.c.langKey, 'codex|ja>ko');
  assert.equal(h.c.cache.size, 0); assert.equal(h.c.cliLang.size, 0); assert.equal(h.timers.size, 0);
  same(h.messages, [{ type: 'gw-cli-cancel', owner: tl.owner }]);
});

test('prefetch cannot populate cache after the generation changes', async () => {
  const response = deferred(), h = context(() => response.p);
  const run = h.c.prefetchCli(['old'], h.c.settings.site);
  await tick(); await h.flush();
  h.c.gen++;
  response.resolve({ ok: true, items: [{ t: 'stale', l: 'ja' }] });
  await run;
  assert.equal(h.c.cache.size, 0);
});

test('destroy immediately after a full flush prevents its deferred send', async () => {
  const h = context(), tl = h.c.cliTranslator('ja', 'ko');
  const result = assert.rejects(tl.translateMany(Array.from({ length: 40 }, (_, i) => `line${i}`)),
    (e) => e.gwCliKind === 'cancelled');
  tl.destroy(); await result; await tick();
  same(h.messages, [{ type: 'gw-cli-cancel', owner: tl.owner }]);
});

for (const [kind, key] of Object.entries({ cliError: 'cliError', timeout: 'cliTimeout', badOutput: 'cliBadOutput', badInput: 'cliBadOutput' })) {
  test(`${kind} exhaustion displays the localized CLI message and preserves built-in errors`, () => {
    const h = drainContext(kind);
    h.c.t = k => `localized:${k}`;
    h.c.retries = 2;
    h.c.onDrain();
    same(h.alerts, [`localized:${key}`]);
    h.c.settings.engine = 'builtin';
    h.c.failed = [{ isConnected: true }];
    h.c.onDrain();
    same(h.alerts, [`localized:${key}`, `Error: ${kind}`]);
  });
}

for (const kind of ['noHost', 'noCli', 'notLoggedIn']) {
  for (const switchEngine of [false, true]) test(`${kind} recovery survives enable/work/drain${switchEngine ? ' after engine change' : ''}`, async () => {
    let failing = true;
    const h = context(m => m.type === 'gw-cli-cancel' ? { ok: true, dropped: 0 }
      : failing ? { ok: false, kind } : { ok: true, items: m.lines.map(() => ({ t: '번역', l: 'ja' })) });
    const node = worker(h.c, Array.from({ length: 40 }, (_, i) => `line${i}`).join('\n'));
    const alerts = [];
    Object.assign(h.c, { on: false, torn: false, draining: false, observer: {}, roots: new Set(), workers: 0, releaseWanted: false,
      hideTimer: 0, scanTimer: 0, failedPairs: new Set(), held: [], highlight: null, ranges: new Map(),
      isTop: true, retries: 0, released: 0, t: k => k, syncVisibility() {}, status() {},
      applyPill() {}, broadcast() {}, scanShadows() {}, hideTip() {}, unmark() {}, pillLabel() { return ''; },
      collect() { return [node]; }, enqueue(nodes) { h.c.queue.push(...nodes); },
      releaseAll() { h.c.translators.releaseAll(); }, alertBox: s => alerts.push(s),
    });
    vm.runInContext(drainSource + slice('  async function enable()', '  // ── 같은 출처 하위 프레임'), h.c);
    await h.c.enable();
    await h.c.work(h.c.gen);
    assert.equal(h.c.lastErr.kind, kind);
    h.c.onDrain();
    assert.equal(h.c.on, false);
    same(alerts, [h.c.CLI_MSG[kind]]);
    failing = false;
    if (switchEngine) h.c.settings.engine = 'codex';
    // Also exercise enable's reset independently of disable's reset.
    h.c.lastErr = { kind };
    await h.c.enable();
    assert.equal(h.c.lastErr, null);
    await h.c.work(h.c.gen);
    h.c.onDrain();
    assert.equal(h.c.on, true);
    assert.equal(node.nodeValue, Array(40).fill('번역').join('\n'));
    assert.equal(h.c.done.size, 1);
    assert.equal(alerts.length, 1);
    h.c.disable();
  });
}
