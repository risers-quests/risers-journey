// Stress test for the Holiday Learning Map content and engine:
// node tools/test-holiday.mjs   (no dependencies)
import fs from 'node:fs';
import vm from 'node:vm';
const dir = new URL('../term-3/holiday/', import.meta.url);
const ctx = { console, Math, Date, String, Number, Array, Object, JSON };
ctx.window = ctx; vm.createContext(ctx);
for (const f of ['holiday-ways.js', 'holiday-math.js', 'holiday-lang.js', 'holiday-engine.js']) vm.runInContext(fs.readFileSync(new URL(f, dir), 'utf8'), ctx, { filename: f });
const HL = ctx.HL; let bad = 0;
const fail = (...a) => { bad++; if (bad < 60) console.log('FAIL', ...a); };
const ids = new Set();
for (const t of HL.all()) {
  if (ids.has(t.id)) fail('dup id', t.id); ids.add(t.id);
  for (const k of ['name', 'icon', 'subject', 'band', 'video', 'mission', 'create', 'teach', 'mindmap']) if (!t[k]) fail(t.id, 'missing', k);
  if (!t.lesson || t.lesson.length < 3) fail(t.id, 'lesson');
  if (!t.ideas || t.ideas.yes.length < 4 || t.ideas.no.length < 2) fail(t.id, 'ideas');
  if (!t.flash || t.flash.length < 6) fail(t.id, 'flash');
  if (t.gen) {
    for (let i = 0; i < 3000; i++) {
      const q = t.gen();
      const txt = JSON.stringify(q);
      if (/NaN|undefined|Infinity|null/.test(txt)) { fail(t.id, 'bad text', txt); break; }
      if (!q.steps || !q.steps.length) { fail(t.id, 'no steps'); break; }
      if (!q.trap || q.trap.i >= q.steps.length || q.trap.text === q.steps[q.trap.i]) { fail(t.id, 'trap', txt); break; }
      if (q.kind === 'choice') {
        if (!q.opts.includes(q.a)) { fail(t.id, 'answer not in opts', txt); break; }
        if (new Set(q.opts).size !== q.opts.length || q.opts.length < 2) { fail(t.id, 'opts', txt); break; }
      } else if (q.kind === 'num') {
        if (!HL.parseNum(q.a)) { fail(t.id, 'unparseable', txt); break; }
        if (!HL.check(q, q.a).ok) { fail(t.id, 'key fails own check', txt); break; }
      } else if (q.kind === 'ratio') {
        if (!HL.check(q, q.a).ok) { fail(t.id, 'ratio', txt); break; }
      } else { fail(t.id, 'kind', q.kind); break; }
    }
  } else {
    if (!t.bank || t.bank.length < 7) fail(t.id, 'bank small', t.bank && t.bank.length);
    for (const b of t.bank || []) { if (!b.opts.includes(b.a)) fail(t.id, 'bank answer', b.q); if (!b.why) fail(t.id, 'why', b.q); if (new Set(b.opts).size !== b.opts.length) fail(t.id, 'dup opt', b.q); }
    for (const d of t.detective || []) if (!d.s.includes(d.bad)) fail(t.id, 'detective bad not in s', d.s);
    if ((t.detective || []).length < 5) fail(t.id, 'detective few');
    if (HL.cases(t.id, 5).length < 5) fail(t.id, 'cases');
  }
  if (HL.questions(t.id, 10).length !== 10) fail(t.id, 'questions(10)');
  if (HL.statements(t.id, 6).length !== 6) fail(t.id, 'statements', HL.statements(t.id, 6).length);
}
// Marking
const c = (a, inp, extra = {}) => HL.check({ kind: 'num', a, ...extra }, inp);
const exp = [[c('3/4', '0.75').ok, true], [c('3/4', '6/8').ok, true], [c('3/4', '6/8', { simplest: true }).ok, false], [c('7/3', '2 1/3', { simplest: true }).ok, true],
  [c('-12', '−12').ok, true], [c('7442', '7,442').ok, true], [c('2.5', '2.50').ok, true], [c('15', 'x = 15').ok, true], [c('28', '₹28').ok, true], [c('3/4', '').ok, false],
  [c('12', '13').ok, false], [HL.check({ kind: 'ratio', a: '2:3' }, '2 : 3').ok, true], [HL.check({ kind: 'ratio', a: '2:3' }, '4:6').near, true], [c('1/2', '2/4', { simplest: true }).near, true]];
exp.forEach(([g, w], i) => { if (g !== w) fail('marking case', i, g, w); });
// Meter
const assigned = { topics: [{ id: 'm-decimals', level: 'gap', must: true }, { id: 'l-tenses', level: 'nearly' }, { id: 'w-paragraphs', level: 'gap' }] };
let plan = HL.blankPlan();
let m = HL.meter(plan, assigned);
if (m.ready || m.pct !== 0) fail('empty plan ready?', m.pct);
plan.topics = ['m-decimals', 'l-tenses', 'w-paragraphs'];
const add = (d, topic, way) => plan.days[d].items.push({ id: HL.uid(), topic, way });
add(0, 'm-decimals', 'read'); add(0, 'm-decimals', 'practice'); add(1, 'm-decimals', 'game'); add(1, 'm-decimals', 'teach'); add(2, 'm-decimals', 'practice'); add(2, 'm-decimals', 'check');
add(0, 'l-tenses', 'watch'); add(1, 'l-tenses', 'practice'); add(1, 'l-tenses', 'create'); add(1, 'l-tenses', 'check');
add(0, 'w-paragraphs', 'read'); add(1, 'w-paragraphs', 'detective'); add(2, 'w-paragraphs', 'flash'); add(2, 'w-paragraphs', 'write'); add(2, 'w-paragraphs', 'practice'); add(2, 'w-paragraphs', 'check');
m = HL.meter(plan, assigned);
if (!m.ready) fail('good plan not ready', JSON.stringify(m.topics.map(t => [t.id, t.mins, t.todo]).concat(m.issues)));
m.topics.forEach(t => { if (t.ready && !HL.praise(t)) fail('praise'); });
// Mastery check on the wrong day
const p2 = JSON.parse(JSON.stringify(plan)); const ck = p2.days[2].items.findIndex(i => i.way === 'check' && i.topic === 'm-decimals');
p2.days[0].items.push(p2.days[2].items.splice(ck, 1)[0]);
if (HL.meter(p2, assigned).ready) fail('check before practice accepted');
// Over-long day
const p3 = JSON.parse(JSON.stringify(plan)); for (let i = 0; i < 9; i++) p3.days[0].items.push({ id: 'x' + i, topic: 'm-decimals', way: 'mission' });
if (HL.meter(p3, assigned).ready) fail('5h day accepted');
console.log(bad ? bad + ' problem(s)' : 'All holiday checks passed', '·', HL.all().length, 'topics');
process.exit(bad ? 1 : 0);
