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
const batchSource = slice('  // 부모 요소 사각형', '  function enqueue(');
const enqueueSource = slice('  function enqueue(', '  // 큐가 비고 작업자도 없을 때');
const tick = () => new Promise(setImmediate);
const deferred = () => { let resolve; const p = new Promise((r) => { resolve = r; }); return { p, resolve }; };
const same = (actual, expected) => assert.deepEqual(JSON.parse(JSON.stringify(actual)), expected);

function context(reply = (m) => ({ ok: true, items: m.lines.map((line) => ({ t: `번역:${line}`, l: 'en' })) })) {
  const messages = [], timers = new Map(), warnings = [];
  let id = 0, token = 0;
  const c = vm.createContext({ settings: { engine: 'claude', site: { source: 'ja', target: 'ko' } },
    CLI_MAX_LINE: 4000, CACHE_MAX: 3000, cliLang: new Map(), cliLongWarned: false,
    cache: new Map(), on: true, gen: 1, releaseEpoch: 0, RE: /./, suspended: false, document: { hidden: false },
    crypto: { getRandomValues: () => ({ join: () => `owner-${++token}` }) }, Uint32Array,
    chrome: { runtime: { sendMessage(m) { messages.push(m); return Promise.resolve(reply(m)); } } },
    setTimeout(fn, ms) { timers.set(++id, { fn, ms }); return id; },
    clearTimeout(n) { timers.delete(n); }, console: { warn: (...args) => warnings.push(args) },
    syncCliBusy() {}, childCliBusy: new Set(),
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
  Object.assign(c, { suspended: false, document: { hidden: false }, queue: [node], needClick: false, TGT_RE: null,
    eligible: () => true, pageLang: '', langSeen: new Map(), done: new Map(),
    failed: [], lastErr: null, waitingDetect: [], waiting: [], settleHeld() {}, deferDetect() {},
    mark() {}, maybeShowGrant() {}, askClick() { assert.fail('CLI needs no gesture'); },
  });
  vm.runInContext(batchSource + workSource, c);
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

test('CLI keeps a Han-only line on auto after three kana lines; built-in still maps it to ja', async () => {
  // 실사용 회귀: 일본어 메일이 3줄 보인 뒤 중국어 제목이 auto(미리 받은 키) → ja 로 바뀌어 한 줄씩 다시 요청됐다.
  const h = context();
  Object.assign(h.c, { settings: { engine: 'claude', site: { source: 'auto', target: 'ko' } },
    TGT_RE: null, KANA: /[ぁ-ヿ]/, HANGUL: /[가-힣]/, HAN_ANY: /[一-鿿]/,
    pageLang: '', kanaSeen: new Set(['か1', 'か2', 'か3']), waitingDetect: [],
    getDetector() { assert.fail('must not use detector'); },
  });
  vm.runInContext(slice('  async function sourceOf(', '  // ── 번역 작업'), h.c);
  same(await h.c.sourceOf('产品上线时间调整'), { lang: 'auto', sure: true });
  h.c.settings.engine = 'builtin';
  same(await h.c.sourceOf('产品上线时间调整'), { lang: 'ja', sure: true });
});

// 실제 enqueue + work + prefetchCli + cliTranslator 를 잇고, 백그라운드 응답 시점을 테스트가 정한다.
function pipeline() {
  const replies = [];
  const h = context((m) => {
    if (m.type === 'gw-cli-cancel') {
      // 백그라운드처럼 그 owner 의 진행 중 요청을 cancelled 로 끝낸다.
      for (const x of replies.filter((x) => x.m.owner === m.owner)) { replies.splice(replies.indexOf(x), 1); x.d.resolve({ ok: false, kind: 'cancelled' }); }
      return { ok: true, dropped: 0 };
    }
    const d = deferred(); replies.push({ m, d }); return d.p;
  });
  Object.assign(h.c, { innerHeight: 800, innerWidth: 1200, wGen: -1, workers: 0, queue: [], suspended: false,
    document: { hidden: false }, needClick: false, releaseWanted: false, initializing: false, TGT_RE: null,
    pageLang: '', langSeen: new Map(), done: new Map(), failed: [], lastErr: null, waitingDetect: [], waiting: [],
    settleHeld() {}, deferDetect() {}, mark() {}, maybeShowGrant() {}, onDrain() {}, releaseAll() {},
    askClick() { assert.fail('CLI needs no gesture'); }, sourceOf: async () => ({ lang: 'auto', sure: true }),
    eligible: (n) => n.isConnected && !h.c.done.has(n),
  });
  vm.runInContext(batchSource + enqueueSource + workSource, h.c);
  const settle = async () => { for (let i = 0; i < 30; i++) await tick(); await h.flush(); for (let i = 0; i < 30; i++) await tick(); };
  const sent = () => h.messages.filter((m) => m.type === 'gw-cli-translate').map((m) => m.lines);
  async function answer() {
    await settle();
    const { m, d } = replies.shift();
    d.resolve({ ok: true, items: m.lines.map((line) => ({ t: `번역:${line}`, l: 'en' })) });
    await settle();
  }
  return { ...h, replies, settle, sent, answer };
}
const sameNodes = (a, b) => assert.ok(a.length === b.length && a.every((x, i) => x === b[i]));
const textNode = (text, top, height = 20) => ({ nodeValue: text, isConnected: true,
  parentElement: { getBoundingClientRect: () => ({ top, bottom: top + height, left: 0, right: height ? 100 : 0, width: height ? 100 : 0 }) } });

test('CLI batch: one request carries the batch and its response is applied to the nodes', async () => {
  // 실사용 회귀: 노드 하나씩 기다려 호출마다 몇 줄만 실렸고 화면 목록은 여러 호출 뒤에야 바뀌었다.
  const p = pipeline(), rows = [textNode('row0', 10), textNode('row1\nrow1b', 40), textNode('row2', 70)];
  p.c.enqueue(rows);
  await p.settle();
  same(p.sent(), [['row0', 'row1', 'row1b', 'row2']]);
  same(rows.map((n) => n.nodeValue), ['row0', 'row1\nrow1b', 'row2']);
  await p.answer();
  same(rows.map((n) => n.nodeValue), ['번역:row0', '번역:row1\n번역:row1b', '번역:row2']);
  assert.equal(p.sent().length, 1);
});

for (const state of ['hidden', 'suspended']) test(`CLI batch: mutation while ${state} sends nothing; resume sends the queued nodes`, async () => {
  const p = pipeline(), node = textNode('late', 10);
  if (state === 'hidden') p.c.document.hidden = true; else p.c.suspended = true;
  p.c.enqueue([node]);
  await p.settle();
  same(p.sent(), []);
  p.c.document.hidden = false; p.c.suspended = false;
  p.c.enqueue([]);
  await p.answer();
  same(p.sent(), [['late']]);
  assert.equal(node.nodeValue, '번역:late');
});

test('CLI batch: visible nodes added behind a queued off-screen backlog are sent before unsent off-screen nodes', async () => {
  const p = pipeline();
  const off = Array.from({ length: 100 }, (_, i) => textNode(`off${i}`, 0, 0));
  p.c.enqueue(off);
  await p.settle();
  // 작업자 2 = 동시에 나가는 묶음 2개(40줄씩). 나머지 화면 밖 20줄은 아직 안 보냈다.
  same(p.sent().map((x) => x.length), [40, 40]);
  const rows = [textNode('row0', 10), textNode('row1', 40)];
  p.c.enqueue(rows); // SPA 가 나중에 목록을 그렸다
  await p.settle();
  assert.equal(p.sent().length, 2);
  await p.answer();
  const third = p.sent()[2];
  same(third.slice(0, 2), ['row0', 'row1']);
  same(third.slice(2), Array.from({ length: 20 }, (_, i) => `off${80 + i}`));
  await p.answer();
  same(rows.map((n) => n.nodeValue), ['row0', 'row1']); // 셋째 묶음 응답 전
  await p.answer();
  same(rows.map((n) => n.nodeValue), ['번역:row0', '번역:row1']);
});

test('CLI sends at most two requests at once across translators; the rest wait in order', async () => {
  const replies = [], h = context((m) => { const d = deferred(); replies.push({ m, d }); return d.p; });
  const reply = ({ m, d }) => d.resolve({ ok: true, items: m.lines.map((line) => ({ t: line, l: 'en' })) });
  const lines = (p, n) => Array.from({ length: n }, (_, i) => `${p}${i}`);
  const ja = h.c.cliTranslator('ja', 'ko'), auto = h.c.cliTranslator('auto', 'ko');
  const all = Promise.all([ja.translateMany(lines('j', 80)), auto.translateMany(lines('a', 40))]);
  await tick();
  same(h.messages.map((m) => m.lines[0]), ['j0', 'j40']);
  reply(replies.shift()); await tick();
  same(h.messages.map((m) => m.lines[0]), ['j0', 'j40', 'a0']);
  reply(replies.shift()); reply(replies.shift());
  assert.equal((await all).flat().length, 120);
});

test('CLI: a long off-screen node goes one request at a time and a list added later is sent next', async () => {
  // 리뷰 F1: 화면 밖 텍스트 노드 하나(서로 다른 400줄)가 40줄 요청 10개를 한꺼번에 띄워 뒤에 그려진 목록을 밀어냈다.
  const p = pipeline(), mail = Array.from({ length: 400 }, (_, i) => `mail${i}`);
  const long = textNode(mail.join('\n'), 0, 0);
  p.c.enqueue([long]);
  await p.settle();
  same(p.sent().map((x) => x[0]), ['mail0']);
  const rows = [textNode('row0', 10), textNode('row1', 40)];
  p.c.enqueue(rows);
  await p.settle();
  same(p.sent().map((x) => x[0]), ['mail0', 'row0']);
  await p.answer(); // mail0~39
  same(p.sent().map((x) => x[0]), ['mail0', 'row0', 'mail40']);
  await p.answer(); // row0·row1
  same(rows.map((n) => n.nodeValue), ['번역:row0', '번역:row1']);
  assert.equal(long.nodeValue, mail.join('\n'));
  while (p.replies.length) { assert.ok(p.replies.length <= 2); await p.answer(); }
  same(p.sent().map((x) => x.length), [40, 2, ...Array(9).fill(40)]);
  assert.equal(long.nodeValue, mail.map((x) => `번역:${x}`).join('\n'));
});

test('CLI with the real sourceOf: a multilingual batch splits per language but only two requests run at once', async () => {
  const p = pipeline();
  Object.assign(p.c, { settings: { engine: 'claude', site: { source: 'auto', target: 'en' } },
    KANA: /[ぁ-ヿ]/, HANGUL: /[가-힣]/, HAN_ANY: /[一-鿿]/, kanaSeen: new Set(), retryOnce() {},
    getDetector() { assert.fail('CLI must not use detector'); } });
  vm.runInContext(slice('  async function sourceOf(', '  // ── 번역 작업'), p.c);
  const texts = ['お知らせです', '정기 점검 안내', 'Weekly report', '产品上线时间调整', 'プロジェクト会議'];
  const rows = texts.map((x, i) => textNode(x, 10 + 30 * i));
  p.c.enqueue(rows);
  await p.settle();
  const req = () => p.messages.filter((m) => m.type === 'gw-cli-translate').map((m) => [m.source, m.lines]);
  same(req(), [['ja', ['お知らせです', 'プロジェクト会議']], ['ko', ['정기 점검 안내']]]);
  await p.answer();
  same(req().slice(2), [['auto', ['Weekly report', '产品上线时间调整']]]);
  await p.answer(); await p.answer();
  same(rows.map((n) => n.nodeValue), texts.map((x) => `번역:${x}`));
  assert.equal(req().length, 3);
});

for (const state of ['hidden', 'suspended']) for (const end of ['response', 'cancel']) {
  test(`CLI batch: ${state} after the request, then ${end}; resume applies the nodes with nothing left over`, async () => {
    const p = pipeline(), rows = [textNode('row0', 10), textNode('row1', 40)];
    p.c.releaseAll = () => { p.c.releaseEpoch++; p.c.translators.releaseAll(); };
    p.c.enqueue(rows);
    await p.settle();
    same(p.sent(), [['row0', 'row1']]);
    if (state === 'hidden') p.c.document.hidden = true; else p.c.suspended = true;
    if (end === 'response') await p.answer();
    else { p.c.releaseAll(); await p.settle(); } // 숨김 60초·중단 때 번역기를 내려놓는 경로(백그라운드가 cancelled 로 응답)
    same(rows.map((n) => n.nodeValue), ['row0', 'row1']);
    assert.equal(p.c.workers, 0); assert.equal(p.c.queue.length, 2); assert.equal(p.c.failed.length, 0);
    p.c.document.hidden = false; p.c.suspended = false;
    p.c.enqueue([]);
    if (end === 'response') await p.settle(); else await p.answer();
    same(p.sent(), end === 'response' ? [['row0', 'row1']] : [['row0', 'row1'], ['row0', 'row1']]);
    same(rows.map((n) => n.nodeValue), ['번역:row0', '번역:row1']);
    assert.equal(p.c.queue.length, 0); assert.equal(p.c.failed.length, 0); assert.equal(p.replies.length, 0);
  });
}

test('CLI: hidden after the first chunk of a long node sends no further chunk; resume continues from the next one', async () => {
  const p = pipeline(), mail = Array.from({ length: 400 }, (_, i) => `mail${i}`);
  const long = textNode(mail.join('\n'), 0, 0);
  p.c.enqueue([long]);
  await p.settle();
  p.c.document.hidden = true;
  await p.answer(); // mail0~39 응답은 숨긴 뒤 도착
  same(p.sent().map((x) => x[0]), ['mail0']);
  assert.equal(p.c.workers, 0); sameNodes(p.c.queue, [long]); assert.equal(p.c.cache.size, 40);
  p.c.document.hidden = false;
  p.c.enqueue([]);
  await p.settle();
  while (p.replies.length) await p.answer();
  same(p.sent().map((x) => x[0]), mail.filter((_, i) => i % 40 === 0));
  assert.equal(long.nodeValue, mail.map((x) => `번역:${x}`).join('\n'));
  assert.equal(p.c.queue.length, 0); assert.equal(vm.runInContext('cliBusy', p.c), 0);
});

for (const cut of ['hidden', 'suspended', 'cancel', 'generation']) {
  test(`CLI: a request waiting for a slot is not sent after ${cut}; the slot comes back and the nodes recover`, async () => {
    const p = pipeline();
    Object.assign(p.c, { settings: { engine: 'claude', site: { source: 'auto', target: 'en' } },
      KANA: /[ぁ-ヿ]/, HANGUL: /[가-힣]/, HAN_ANY: /[一-鿿]/, kanaSeen: new Set(), retryOnce() {},
      getDetector() { assert.fail('CLI must not use detector'); },
      releaseAll() { p.c.releaseEpoch++; p.c.translators.releaseAll(); } });
    vm.runInContext(slice('  async function sourceOf(', '  // ── 번역 작업'), p.c);
    const texts = ['お知らせです', '정기 점검 안내', 'Weekly report'];
    const rows = texts.map((x, i) => textNode(x, 10 + 30 * i));
    const req = () => p.messages.filter((m) => m.type === 'gw-cli-translate').map((m) => m.source);
    p.c.enqueue(rows);
    await p.settle();
    same(req(), ['ja', 'ko']); // auto 는 자리를 기다린다
    if (cut === 'hidden') p.c.document.hidden = true;
    else if (cut === 'suspended') p.c.suspended = true;
    else if (cut === 'cancel') { p.c.suspended = true; p.c.releaseAll(); }
    else p.c.gen++;
    while (p.replies.length) await p.answer();
    await p.settle();
    same(req(), ['ja', 'ko']);
    assert.equal(vm.runInContext('cliBusy', p.c), 0); assert.equal(p.c.workers, 0); assert.equal(p.c.failed.length, 0);
    if (cut === 'generation') { assert.equal(p.c.queue.length, 0); p.c.enqueue(rows); } // 새 실행이 노드를 다시 모은다
    else { sameNodes(p.c.queue, rows); p.c.document.hidden = false; p.c.suspended = false; p.c.enqueue([]); }
    await p.settle();
    while (p.replies.length) await p.answer();
    same(req(), { hidden: ['ja', 'ko', 'auto'], suspended: ['ja', 'ko', 'auto'] }[cut] ?? ['ja', 'ko', 'ja', 'ko', 'auto']);
    same(rows.map((n) => n.nodeValue), texts.map((x) => `번역:${x}`));
    assert.equal(vm.runInContext('cliBusy', p.c), 0); assert.equal(p.c.queue.length, 0); assert.equal(p.c.failed.length, 0);
  });
}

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

// 실사용 회귀: 번역이 켜진 탭에서 엔진을 바꾸면 applySettings 가 끄기만 하고 다시 켜지 않아 알약이 KO(꺼짐)로 돌아갔다.
for (const [from, to, target, wasOn, expected] of [
  ['builtin', 'claude', 'ko', true, [[true, 'claude']]],
  ['claude', 'builtin', 'ko', true, [[true, 'builtin']]],
  ['claude', 'codex', 'ko', true, [[true, 'codex']]],
  ['claude', 'codex', 'ko', false, []],
  ['claude', 'claude', 'en', true, []], // 언어를 바꾸면 지금처럼 끈다
]) test(`settings ${from}→${to} ja>${target} with translation ${wasOn ? 'on' : 'off'} ${expected.length ? 'turns it back on with the new engine' : 'stays off'}`, () => {
  const h = context(), calls = [];
  Object.assign(h.c, { settings: { engine: from, site: { source: 'ja', target: 'ko' } }, torn: false,
    langKey: `${from}|ja>ko`, ruleKey: JSON.stringify({ source: 'ja', target: 'ko' }),
    wantOn: false, on: wasOn, RE: /./, ANY_LETTERS: /./, SCRIPT: {}, scriptOf: () => /./,
    autoDone: true, readySent: false, isTop: true, parentWants: false,
    releaseAll() {}, restyle() {}, restoreStatus() {}, applyPill() {}, announceReady() {}, syncVisibility() {},
    disable() { h.c.on = false; h.c.wantOn = false; },
    setState(v) { calls.push([v, h.c.settings.engine]); h.c.on = v; },
  });
  vm.runInContext(slice('  function applySettings(', '  function onStorage('), h.c);
  h.c.applySettings({ engine: to, site: { source: 'ja', target } });
  same(calls, expected);
  assert.equal(h.c.on, expected.length > 0); assert.equal(h.c.wantOn, false);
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

// 표시 테스트도 실제 CLI pipeline 을 쓰되 시간을 직접 진행해 300/250ms 경계를 확인한다.
function busyPipeline({ top = true, reduced = false } = {}) {
  const p = pipeline(), elements = [], posted = [];
  let now = 0, timerId = 10000;
  const element = () => ({ style: {}, dataset: {}, attrs: {}, children: [],
    setAttribute(k, v) { this.attrs[k] = v; },
    append(...children) { this.children.push(...children); },
    remove() { elements.splice(elements.indexOf(this), 1); },
    animate() { this.animated = true; return { cancel() {} }; },
  });
  const win = { frames: [], origin: 'https://example.test', location: { origin: 'https://example.test' }, postMessage: (m) => posted.push(m) };
  win.top = win; win.parent = win;
  const ownWindow = top ? win : { top: win, parent: win, frames: [] };
  Object.assign(p.c, { torn: false, isTop: top, btn: null, window: ownWindow, self: win,
    location: win.location, MSG: '__gwJa2Ko', t: (k) => k, matchMedia: () => ({ matches: reduced }),
    alive: () => true, childNeedClick: false, idle: () => true, applyPill() {}, restoreStatus() {},
    setTimeout(fn, ms) { const id = ++timerId; p.timers.set(id, { fn, ms, due: now + ms }); return id; },
  });
  Object.assign(p.c.document, { createElement: element, createTextNode: (text) => ({ text }),
    documentElement: { appendChild: (el) => elements.push(el) } });
  p.c.settings.position = 'bottom-right';
  vm.runInContext(slice('  // ── CLI 번역 중 표시', '  function applyPill()') +
    slice('  const sameOriginWin', '  function broadcast()') +
    slice('  function onMessage(e)', "  window.addEventListener('message', onMessage)"), p.c);
  const advance = async (ms) => {
    const end = now + ms;
    for (;;) {
      const next = [...p.timers].filter(([, x]) => x.due <= end).sort((a, b) => a[1].due - b[1].due)[0];
      if (!next) break;
      const [id, x] = next; p.timers.delete(id); now = x.due; x.fn(); await tick();
    }
    now = end; await tick();
  };
  const start = async () => { p.c.enqueue([textNode('busy row', 10)]); await tick(); await advance(80); };
  const answer = async () => {
    const { m, d } = p.replies.shift();
    d.resolve({ ok: true, items: m.lines.map((line) => ({ t: `번역:${line}`, l: 'en' })) });
    await tick();
  };
  const child = (parent = win) => ({ top: win, parent, location: win.location, frameElement: { isConnected: true } });
  const message = (source, busy, origin = win.location.origin) => p.c.onMessage({ source, origin, data: { __gwJa2KoBusy: busy } });
  return { ...p, elements, posted, advance, start, answer, child, message, win };
}

test('CLI busy chip appears after 300ms and hides 250ms after the response', async () => {
  const p = busyPipeline(); await p.start();
  assert.equal(p.replies.length, 1); assert.equal(p.elements.length, 0);
  await p.advance(299); assert.equal(p.elements.length, 0);
  await p.advance(1); assert.equal(p.elements.length, 1);
  const chip = p.elements[0];
  assert.equal(chip.attrs['aria-hidden'], 'true'); assert.equal(chip.style.pointerEvents, 'none');
  assert.equal(chip.children[0].animated, true); assert.equal(chip.children[1].text, 'translating');
  await p.answer(); await p.advance(249); assert.equal(p.elements.length, 1);
  await p.advance(1); assert.equal(p.elements.length, 0);
});

test('short CLI requests never show a chip; resumed work cancels the pending hide', async () => {
  const p = busyPipeline(); await p.start(); await p.answer();
  await p.advance(500); assert.equal(p.elements.length, 0);
  p.c.enqueue([textNode('second row', 10)]); await tick(); await p.advance(380);
  assert.equal(p.elements.length, 1);
  await p.answer(); await p.advance(100);
  p.c.enqueue([textNode('third row', 10)]); await tick(); await p.advance(380);
  assert.equal(p.elements.length, 1);
  await p.answer(); await p.advance(250); assert.equal(p.elements.length, 0);
});

// 실제 수명주기 진입점을 연결해 syncCliBusy 호출 누락도 검출한다.
function busyLifecycle(p) {
  Object.assign(p.c, { hideTimer: 0, scanTimer: 0, wantOn: false, failedPairs: new Set(),
    ranges: new Map(), highlight: null, hideTip() {}, unmark() {}, status() {}, pillLabel() {}, broadcast() {},
    releaseAll() { p.c.translators.releaseAll(); }, HIDE_RELEASE_MS: 60000, hiddenRelease() {}, unsuspend() {},
    langKey: 'claude|ja>ko', ruleKey: JSON.stringify(p.c.settings.site), ANY_LETTERS: /./,
    SCRIPT: {}, scriptOf: () => /./, autoDone: true, parentWants: false, restyle() {}, announceReady() {},
    setState(v) { p.c.on = v; }, observer: null, pruneTimer: 0, grantTimer: 0, aliveTimer: 0, raf: 0,
    clearInterval() {}, cancelAnimationFrame() {}, grantClose: null, tip: null, styles: new Set(), roots: new Set(),
    onKeydown() {}, onMousemove() {}, suspendNow() {}, onPageShow() {}, onInstanceBoot() {}, BOOT_EVENT: 'boot',
    instance: {}, grant() {}, popupToggle() {}, start() {}, diag() {},
  });
  p.c.window.removeEventListener = () => {};
  p.c.document.removeEventListener = () => {};
  vm.runInContext(slice('  function syncVisibility()', '  function suspendNow()') +
    slice('  function disable()', '  // ── 같은 출처 하위 프레임') +
    slice('  function applySettings(', '  function onStorage(') +
    slice('  function teardown()', '  const aliveTimer ='), p.c);
}

for (const state of ['builtin', 'hidden', 'teardown', 'disable']) {
  for (const visible of [false, true]) test(`CLI busy ${visible ? 'chip is removed' : 'show is cancelled'} via ${state} lifecycle`, async () => {
    const p = busyPipeline(); busyLifecycle(p);
    await p.start(); await p.advance(visible ? 300 : 100);
    assert.equal(p.elements.length, visible ? 1 : 0);
    if (state === 'builtin') p.c.applySettings({ ...p.c.settings, engine: 'builtin' });
    else if (state === 'hidden') { p.c.document.hidden = true; p.c.syncVisibility(); }
    else if (state === 'teardown') p.c.teardown();
    else p.c.disable();
    await p.advance(500);
    assert.equal(p.elements.length, 0);
    assert.equal(vm.runInContext('busyShowTimer', p.c), 0);
    assert.equal(vm.runInContext('busyHideTimer', p.c), 0);
    if (p.replies.length) await p.answer();
  });
}

test('builtin never displays the CLI busy chip', async () => {
  const p = busyPipeline(); p.c.settings.engine = 'builtin';
  // builtin 경로에서는 CLI 요청이 없지만 오래된 요청 수치가 남아도 표시하지 않는다.
  vm.runInContext('cliBusy = 1; syncCliBusy();', p.c);
  await p.advance(1000); assert.equal(p.elements.length, 0);
});

test('disable removes the chip and cancels pending CLI work', async () => {
  const p = busyPipeline(); await p.start(); await p.advance(300);
  Object.assign(p.c, { hideTimer: 0, scanTimer: 0, wantOn: false, failedPairs: new Set(), langSeen: new Map(),
    ranges: new Map(), highlight: null, hideTip() {}, unmark() {}, status() {}, pillLabel() {}, broadcast() {},
    releaseAll() { p.c.translators.releaseAll(); } });
  vm.runInContext(slice('  function disable()', '  // ── 같은 출처 하위 프레임'), p.c);
  p.c.disable(); await p.advance(1000);
  assert.equal(p.elements.length, 0); assert.equal(p.c.on, false); assert.equal(p.replies.length, 0);
});

test('child busy messages aggregate and reject foreign origins and unrelated windows', async () => {
  const p = busyPipeline(), a = p.child(), b = p.child();
  p.message(a, true, 'https://other.test'); p.message({ ...a, top: {} }, true);
  await p.advance(300); assert.equal(p.elements.length, 0);
  p.message(a, true); p.message(b, true); await p.advance(300);
  assert.equal(p.elements.length, 1);
  p.message(a, false); await p.advance(250); assert.equal(p.elements.length, 1);
  p.message(b, false); await p.advance(250); assert.equal(p.elements.length, 0);
});

test('detaching an ancestor frame clears a nested child busy state', async () => {
  const p = busyPipeline(), parent = p.child(), child = p.child(parent);
  p.message(child, true); await p.advance(300); assert.equal(p.elements.length, 1);
  parent.frameElement.isConnected = false;
  await p.advance(950); assert.equal(p.elements.length, 0);
});

for (const detached of ['child', 'ancestor']) test(`detaching ${detached} before show without a false message never creates a chip`, async () => {
  const p = busyPipeline(), parent = p.child(), child = p.child(parent);
  p.message(child, true); await p.advance(299);
  (detached === 'child' ? child : parent).frameElement.isConnected = false;
  await p.advance(1); assert.equal(p.elements.length, 0);
  assert.equal(vm.runInContext('childCliBusy.size', p.c), 0);
  await p.advance(1250); assert.equal(p.elements.length, 0);
});

test('child reports only busy transitions and never renders a chip', async () => {
  const p = busyPipeline({ top: false }); await p.start();
  p.c.syncCliBusy(); await p.advance(300);
  same(p.posted, [{ __gwJa2KoBusy: true }]); assert.equal(p.elements.length, 0);
  await p.answer(); same(p.posted, [{ __gwJa2KoBusy: true }, { __gwJa2KoBusy: false }]);
});

test('reduced motion uses a dot and centered positions follow the visible pill', async () => {
  const p = busyPipeline({ reduced: true });
  p.c.settings.position = 'bottom-center';
  p.c.btn = { style: { display: '' }, getBoundingClientRect: () => ({ top: 750, bottom: 784 }) };
  await p.start(); await p.advance(300);
  const chip = p.elements[0];
  assert.equal(chip.children[0].animated, undefined); assert.equal(chip.children[0].style.background, '#fff');
  assert.equal(chip.style.bottom, '56px'); assert.equal(chip.style.left, '50%');
  p.c.settings.position = 'top-center'; p.c.positionBusyChip();
  assert.equal(chip.style.top, '790px'); assert.equal(chip.style.bottom, '');
  p.c.btn.style.display = 'none'; p.c.positionBusyChip();
  assert.equal(chip.style.top, '16px'); assert.equal(chip.style.transform, 'translateX(-50%)');
  await p.answer();
});

for (const side of ['left', 'right']) test(`middle-${side} chip follows the pill after viewport height changes`, async () => {
  const p = busyPipeline();
  p.c.settings.position = `middle-${side}`;
  p.c.btn = { style: { display: '' }, getBoundingClientRect: () => ({
    top: p.c.innerHeight / 2 - 17, bottom: p.c.innerHeight / 2 + 17, height: 34,
  }) };
  await p.start(); await p.advance(300);
  const chip = p.elements[0];
  assert.equal(chip.style.top, 'calc(50% + 23px)');
  assert.equal(chip.style.transform, ''); assert.equal(chip.style[side], '16px');
  p.c.innerHeight = 1000;
  // 재배치 호출 없이도 CSS의 50% 기준으로 알약 바로 아래를 유지한다.
  assert.equal(chip.style.top, 'calc(50% + 23px)');
  p.c.positionBusyChip(); assert.equal(chip.style.top, 'calc(50% + 23px)');
  p.c.btn.style.display = 'none'; p.c.positionBusyChip();
  assert.equal(chip.style.top, '50%'); assert.equal(chip.style.transform, 'translateY(-50%)');
  await p.answer();
});
