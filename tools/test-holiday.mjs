// Stress test for the Holiday Learning Map content and engine:
// node tools/test-holiday.mjs   (no dependencies)
import fs from 'node:fs';
import vm from 'node:vm';
const dir = new URL('../term-3/holiday/', import.meta.url);
const ctx = { console, Math, Date, String, Number, Array, Object, JSON };
ctx.window = ctx; vm.createContext(ctx);
for (const f of ['holiday-ways.js', 'holiday-math.js', 'holiday-lang.js', 'holiday-more.js', 'holiday-levels.js', 'holiday-videos.js', 'holiday-engine.js', 'holiday-words.js', 'holiday-quality.js']) vm.runInContext(fs.readFileSync(new URL(f, dir), 'utf8'), ctx, { filename: f });
const HL = ctx.HL; let bad = 0;
const fail = (...a) => { bad++; if (bad < 60) console.log('FAIL', ...a); };
const ids = new Set();
for (const t of HL.all()) {
  if (ids.has(t.id)) fail('dup id', t.id); ids.add(t.id);
  for (const k of ['name', 'icon', 'subject', 'band', 'video', 'mission', 'create', 'teach', 'mindmap']) if (!t[k]) fail(t.id, 'missing', k);
  if (!t.lesson || t.lesson.length < 3) fail(t.id, 'lesson');
  const vids = (ctx.window.HL_VIDEOS || {})[t.id] || [];
  if (!vids.length) fail(t.id, 'no video');
  for (const v of vids) if (!/^[A-Za-z0-9_-]{11}$/.test(v.id) || !v.title || !v.ch) fail(t.id, 'bad video', JSON.stringify(v));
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
    const pool = HL.pool(t.id);
    if (pool.length < 15) fail(t.id, 'question pool small', pool.length);
    for (const b of pool) { if (!b.opts.includes(b.a)) fail(t.id, 'pool answer', b.q); if (new Set(b.opts).size !== b.opts.length || b.opts.length < 2) fail(t.id, 'pool opts', b.q); }
    for (const c of HL.cases(t.id, 6)) if (c.kind === 'words' && c.parts[c.wrong].t !== (t.detective.find(d => d.s === c.s) || {}).bad) fail(t.id, 'detective marks the wrong bit', c.s);
  }
  if (HL.questions(t.id, 10).length !== 10) fail(t.id, 'questions(10)');
  if (HL.statements(t.id, 6).length !== 6) fail(t.id, 'statements', HL.statements(t.id, 6).length);
}
// Every Maths topic says what its typed working must show, with an example that passes.
for (const t of HL.all().filter((x) => x.subject === 'math' && x.gen)) {
  const n = HL.CALC_NEED[t.id];
  if (!n || !n.ex) { fail(t.id, 'no CALC_NEED'); continue; }
  if (!HL.calc(n.ex, n).ok) fail(t.id, 'CALC_NEED example fails', n.ex, HL.calc(n.ex, n).note);
  if (HL.calc('2 + 2 = 4', n).ok && !/[+]/.test(n.ex.split('=')[0]) && !['m-add-sub', 'm-bar-models'].includes(t.id)) fail(t.id, 'need too loose');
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
if (m.ready) fail('plan without dates accepted');
plan.days[0].date = '2026-12-20'; plan.days[1].date = '2026-12-23'; plan.days[2].date = '2027-01-02';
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
// “Fill in my plan for me”: any mix of topics ends up ready once dates are picked
{
  const allIds = HL.all().filter(t => !t.custom).map(t => t.id);
  for (let r = 0; r < 300; r++) {
    const n = 1 + Math.floor(Math.random() * 6), pick = HL.shuffle(allIds).slice(0, n);
    const asg = { topics: pick.map(id => ({ id, level: Math.random() < 0.5 ? 'gap' : 'nearly' })) };
    const pl = HL.blankPlan(); pl.topics = pick.slice();
    if (r % 3 === 0) pl.days[1].items.push({ id: 'pre', topic: pick[0], way: 'check' }); // a check placed too early
    if (r % 4 === 0) pl.days[0].items.push({ id: 'pre2', topic: pick[0], way: 'flash' });
    HL.autofill(pl, asg);
    pl.days = pl.days.filter(d => d.items.length);
    pl.days.forEach((d, i) => { d.date = HL.iso(new Date(2026, 11, 19 + i)); });
    const mm = HL.meter(pl, asg);
    if (!mm.ready) { fail('autofill not ready', JSON.stringify(mm.topics.map(t => [t.id, t.todo]).concat(mm.issues, mm.plan.filter(x => !x.ok)))); break; }
    const again = HL.autofill(pl, asg);
    if (again) { fail('autofill adds to a ready plan', again); break; }
  }
  // Every line added moves the meter up
  const asg = { topics: [{ id: 'm-decimals', level: 'gap' }, { id: 'l-tenses', level: 'gap' }, { id: 'w-paragraphs', level: 'nearly' }] };
  const pl = HL.blankPlan(); pl.topics = ['m-decimals', 'l-tenses', 'w-paragraphs'];
  let last = HL.meter(pl, asg).pct;
  for (const [d, t, w] of [[0, 'm-decimals', 'read'], [0, 'm-decimals', 'practice'], [1, 'm-decimals', 'game'], [1, 'm-decimals', 'teach'], [1, 'm-decimals', 'check']]) {
    pl.days[d].items.push({ id: HL.uid(), topic: t, way: w });
    const now = HL.meter(pl, asg).pct; if (now <= last) fail('meter did not move', t, w, last, now); last = now;
  }
}
// Typed working (exact)
const calcs = [['3/4 + 1/2 = 5/4', true], ['3/4 + 1/2 = 4/6', false], ['35% of 80 = 28', true], ['1 1/2 × 4 = 6', true], ['(12 + 8) ÷ 4 = 5', true],
  ['2^5 = 32', true], ['₹1,200 - 15% of 1200 = ₹1,020', true], ['3/4+1/2=6/8+4/8=10/6', false], ['10 ÷ 3 = 3.33', true], ['10 ÷ 3 = 3.4', false],
  ['-8 + 5 = -3', true], ['-8 + 5 = 3', false], ['3x4=12', true], ['5 = 5', false], ['hello = 2', false], ['2 1/4 - 3/4 = 1 1/2', true], ['7 ÷ 0 = 0', false], ['0.6 × 4.5 = 2.7', true], ['0.6 × 4.5 = 27', false]];
calcs.forEach(([l, want]) => { if (HL.calc(l).ok !== want) fail('calc', l, JSON.stringify(HL.calc(l))); });
if (HL.calc('2 + 3 = 5', HL.CALC_NEED['m-frac-addsub']).ok) fail('calc ignores topic');
// Random generated sums: the checker agrees with plain arithmetic
for (let i = 0; i < 2000; i++) {
  const a = 1 + Math.floor(Math.random() * 50), b = 1 + Math.floor(Math.random() * 12), q = 2 + Math.floor(Math.random() * 9);
  if (!HL.calc(`${a}/${q} + ${b}/${q} = ${a + b}/${q}`).ok) fail('calc random add', a, b, q);
  if (!HL.calc(`${a} × ${b} = ${a * b}`).ok || HL.calc(`${a} × ${b} = ${a * b + 1}`).ok) fail('calc random mul', a, b);
  if (!HL.calc(`${a * 4}% of ${b * 25} = ${a * b}`).ok) fail('calc random %', a, b);
}
// Plan vs progress
const work = { items: {} };
plan.days[0].items.forEach(it => { work.items[it.id] = { done: true }; });
let tr = HL.track(plan, work, '2026-12-24');
if (tr.overall.key !== 'behind' && tr.overall.key !== 'slightly') fail('track: missed day not flagged', tr.overall.key);
plan.days[1].items.forEach(it => { work.items[it.id] = { done: true }; });
tr = HL.track(plan, work, '2026-12-24');
if (tr.overall.key !== 'ontrack') fail('track: on track', tr.overall.key);
plan.days[2].items.slice(0, 1).forEach(it => { work.items[it.id] = { done: true }; });
if (HL.track(plan, work, '2026-12-24').overall.key !== 'ahead') fail('track: ahead');
// ---- the app's own quality checks (no AI) ----
{
  const T = id => HL.all().find(t => t.id === id);
  const q = (txt, o) => HL.quality(txt, Object.assign({ min: 60, form: 'story' }, o));
  const good = 'One day, Meera went to the market with her grandmother. They walked along the busy road and stopped beside a small fruit stall. Under a big umbrella, an old man was selling mangoes and bananas. Meera picked a mango from the top of the pile, but it slipped through her fingers and rolled into a puddle! Her grandmother laughed and bought two more. After lunch, they sat on the bench near the temple and shared the sweet fruit. Finally, they walked home before the rain started.';
  if (!q(good, { topic: T('l-prepositions') }).ready) fail('quality: a good story is refused');
  if (q('The cat sat on the mat and it was very happy. '.repeat(20), { topic: T('l-prepositions') }).ready) fail('quality: one sentence repeated passes');
  if (q('asdf jkl qwer tyui zxcv bnm. Plop zorg wibble. '.repeat(8), {}).ready) fail('quality: gibberish passes');
  if (q('I like maths. Maths is good. I like maths a lot. Maths is very good. I like it. Maths is fun. I like maths so much. Maths is very very good. I like maths and maths is good. Maths is good and I like it. I like maths very much.', { topic: T('m-frac-equiv'), min: 40 }).ready) fail('quality: padding passes');
  const lesson = JSON.stringify(T('l-prepositions').lesson);
  if (q(lesson.replace(/[[\]"{}]/g, ' ').slice(0, 700), { topic: T('l-prepositions'), source: lesson }).checks.find(c => /own words/.test(c.label)).ok) fail('quality: copied lesson passes');
  const typos = q('Yesterday me and my frend went to the park. We plaid cricket near the big tree and my frend hit the ball over the wall. It was realy funny. Then we ate samosas at the shop beside the gate. I liked it becuase the samosas were hot and spicy. After that we went home on our cycles before it got dark.', { topic: T('l-prepositions') });
  if (!typos.ready) fail('quality: a few spelling slips block a real piece');
  if (!typos.unknown.includes('becuase')) fail('quality: misspelling not pointed out');
  if (!q('Riya: Can I sit beside you on the bus?\nArjun: Yes, the seat near the window is free.\nRiya: Look, a kite is flying over the river!\nArjun: It landed between the two trees.', { topic: T('l-prepositions'), form: 'comic', min: 30 }).ready) fail('quality: a good comic is refused');
  if (q('Riya: hi\nArjun: hi\nRiya: hi\nArjun: hi', { form: 'comic', min: 30 }).ready) fail('quality: an empty comic passes');
  if (!q('Fractions here and fractions there,\nHalves and quarters everywhere.\nCut a pizza into four,\nOne slice each and then no more.\nThree over four is more than half,\nCount the pieces, do the maths.\nTwo eighths make a quarter too,\nSimplify and see it through.', { topic: T('m-frac-equiv'), form: 'song', min: 40 }).ready) fail('quality: a good song is refused');
  if (q('I like maths. Maths is good. I like maths a lot. Maths is very good. I like it. Maths is fun. I like maths so much. Maths is very very good. I like maths and maths is good. Maths is good and I like it. I like maths very much.', { topic: T('m-frac-equiv'), min: 40 }).near) fail('quality: padding can be sent anyway');
  if (q('The cat sat on the mat and it was very happy. '.repeat(20), {}).near) fail('quality: repeats can be sent anyway');
  for (const c of q('x', {}).checks) if (!HL.qualityHelp(c, T('l-prepositions')).what) fail('quality: no help for', c.label);
  for (const t of HL.all()) if (!q(good, { topic: t }).checks.length) fail('quality: no checks for', t.id);
}
// Learning order: every topic placed, after everything it builds on; no must-do left.
{
  for (const t of HL.all()) if (!HL.BUILDS[t.id] || HL.SEQ.indexOf(t.id) === -1) fail('order: topic not placed', t.id);
  for (const [id, b] of Object.entries(HL.BUILDS)) for (const x of b) if (HL.SEQ.indexOf(x) > HL.SEQ.indexOf(id)) fail('order:', id, 'comes before', x, 'which it builds on');
  const o = HL.inOrder(['m-frac-addsub', 'm-place-value', 'm-frac-equiv', 'm-multiply']);
  if (o.map(x => x.id).join() !== 'm-place-value,m-multiply,m-frac-equiv,m-frac-addsub') fail('order: wrong order', o.map(x => x.id));
  if (o[3].after.join() !== 'm-frac-equiv') fail('order: builds-on should be the nearest only', o[3].after);
  if (HL.meter({ topics: ['m-decimals'], days: [] }, { topics: [{ id: 'm-frac-addsub', level: 'gap', must: true }, { id: 'm-decimals', level: 'gap' }] }).issues.some(x => /must/i.test(x.text))) fail('order: a must-do is still enforced');
}
// Challenge level: every topic still works, and the hard parts are sound.
{
  HL.setChallenge(true);
  for (const base of HL.all()) {
    const t = HL.topic(base.id);
    if (!t.challenge) fail(base.id, 'challenge view missing');
    if (base.hard && base.hard.gen) for (let i = 0; i < 3000; i++) {
      const q = base.hard.gen(), txt = JSON.stringify(q);
      if (/NaN|undefined|Infinity|null/.test(txt)) { fail(base.id, 'hard: bad text', txt); break; }
      if (!q.steps || !q.trap || q.trap.i >= q.steps.length || q.trap.text === q.steps[q.trap.i]) { fail(base.id, 'hard: steps/trap', txt); break; }
      if (q.kind === 'choice' && (!q.opts.includes(q.a) || new Set(q.opts).size !== q.opts.length || q.opts.length < 2)) { fail(base.id, 'hard: opts', txt); break; }
      if (q.kind === 'num' && !HL.check(q, q.a).ok) { fail(base.id, 'hard: key fails own check', txt); break; }
    }
    if (base.hard && base.hard.bank) for (const b of base.hard.bank) { if (!b.opts.includes(b.a) || !b.why || new Set(b.opts).size !== b.opts.length) fail(base.id, 'hard bank', b.q); }
    if (base.hard && base.hard.detective) for (const d of base.hard.detective) if (!d.s.includes(d.bad)) fail(base.id, 'hard detective', d.s);
    if (!t.gen) { if (HL.pool(t.id).length < 15) fail(base.id, 'hard pool small', HL.pool(t.id).length); if (HL.cases(t.id, 5).length < 5) fail(base.id, 'hard cases'); }
    if (HL.questions(t.id, 10).length !== 10) fail(base.id, 'hard questions(10)');
    if (base.subject === 'math' && !(base.hard && base.hard.boss && base.hard.boss.length >= 3)) fail(base.id, 'no brain-busters');
    if (base.hard && base.hard.boss) base.hard.boss.forEach((f, bi) => { for (let i = 0; i < 2000; i++) {
      const q = f(), txt = JSON.stringify(q);
      if (/NaN|undefined|Infinity|null/.test(txt)) { fail(base.id, 'boss ' + bi + ': bad text', txt); break; }
      if (!q.steps || !q.trap || q.trap.i >= q.steps.length || q.trap.text === q.steps[q.trap.i]) { fail(base.id, 'boss ' + bi + ': steps/trap', txt); break; }
      if (q.kind === 'choice' && (!q.opts.includes(q.a) || new Set(q.opts).size !== q.opts.length || q.opts.length < 2)) { fail(base.id, 'boss ' + bi + ': opts', txt); break; }
      if (q.kind === 'num' && !HL.check(q, q.a).ok) { fail(base.id, 'boss ' + bi + ': key fails own check', txt); break; }
    } });
    if (base.hard && base.hard.boss) { const m = HL.mastery(t.id), p = HL.withBosses(t.id, 15, 3); if (m.length !== HL.MASTERY.n || m.filter(q => q.boss !== undefined).length !== 2) fail(base.id, 'mastery bosses'); if (p.length !== 15) fail(base.id, 'practice 15'); const a2 = HL.another(t.id, p[14]); if (a2.boss !== p[14].boss) fail(base.id, 'boss retry'); }
    if (HL.statements(t.id, 6).length !== 6) fail(base.id, 'hard statements');
    if (base.task && !(t.task.min > base.task.min)) fail(base.id, 'hard task not longer');
  }
  HL.setChallenge(false);
  if (HL.topic('m-exponents').challenge) fail('challenge did not switch off');
}
console.log(bad ? bad + ' problem(s)' : 'All holiday checks passed', '·', HL.all().length, 'topics');
process.exit(bad ? 1 : 0);
