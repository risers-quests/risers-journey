/* Holiday Learning Map: question levels.

   No easy questions anywhere. Each topic here gets:
     gen        Medium (everyone): every question takes a step or two of
                thinking, never just recall.
     hard.gen   Hard (Risers a facilitator sets to Hard; never named to
                Risers or families): easy words, hard thinking. Reverse
                problems, ranges, multi-step puzzles, covering every idea
                in the topic.
   Loaded after holiday-more.js, before holiday-engine.js. Topic ids and
   everything else about a topic stay the same (Risers are mid-plan). */
(function () {
  var ALL = (window.HL_MATH || []).concat(window.HL_LANG || []);
  function byId(id) { return ALL.filter(function (t) { return t.id === id; })[0]; }
  function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function lcm(a, b) { return a / gcd(a, b) * b; }
  function comma(n) { var s = String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); return (n < 0 ? '−' : '') + s; }
  function indian(n) { var s = String(n); if (s.length <= 3) return s; return s.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + s.slice(-3); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function opts(right, wrongs) {
    var seen = {}, out = [];
    [right].concat(wrongs).forEach(function (o) { o = String(o); if (!seen[o]) { seen[o] = 1; out.push(o); } });
    return shuffle(out.slice(0, 4));
  }
  function perms(a) {
    if (a.length < 2) return [a.slice()];
    var out = [];
    a.forEach(function (x, i) { perms(a.slice(0, i).concat(a.slice(i + 1))).forEach(function (p) { out.push([x].concat(p)); }); });
    return out;
  }
  function digitsOf(k, noRepeat) { var d = []; while (d.length < k) { var x = ri(0, 9); if (!noRepeat || d.indexOf(x) === -1) d.push(x); } return d; }
  var PLACES = ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands', 'hundred thousands', 'millions'];
  function set(id, medium, hard) {
    var t = byId(id); if (!t) return;
    if (medium) t.gen = medium;
    if (hard) { t.hard = t.hard || {}; t.hard.gen = hard; }
  }
  // A gen that picks one of several question makers.
  function mix(list) { return function () { return pick(list)(); }; }

  /* ================= Place Value & Large Numbers ================= */
  set('m-place-value', mix([
    function () { // difference between the values of two equal digits
      var d = ri(2, 9), p1 = ri(3, 5), p2 = ri(0, p1 - 2), digs = digitsOf(6).map(function (x) { return x === d ? (d % 9) + 1 : x; });
      if (digs[0] === 0) digs[0] = d === 1 ? 2 : 1;
      digs[5 - p1] = d; digs[5 - p2] = d; var n = +digs.join('');
      var v1 = d * Math.pow(10, p1), v2 = d * Math.pow(10, p2);
      return { kind: 'num', q: 'In ' + comma(n) + ', what is the difference between the values of the two ' + d + 's?', a: String(v1 - v2),
        steps: ['The first ' + d + ' is in the ' + PLACES[p1] + ' place: worth ' + comma(v1) + '.', 'The other ' + d + ' is in the ' + PLACES[p2] + ' place: worth ' + comma(v2) + '.', comma(v1) + ' − ' + comma(v2) + ' = ' + comma(v1 - v2)],
        trap: { i: 2, text: d + ' − ' + d + ' = 0' } };
    },
    function () { // rounding that carries into the next place
      var to = pick([1000, 10000]), n = to === 1000 ? ri(1, 9) * 100000 + ri(0, 8) * 10000 + 9000 + ri(5, 9) * 100 + ri(0, 99) : ri(1, 8) * 100000 + 90000 + ri(5, 9) * 1000 + ri(0, 999);
      var r = Math.round(n / to) * to;
      return { kind: 'num', q: 'Round ' + comma(n) + ' to the nearest ' + comma(to) + '.', a: String(r),
        steps: ['The digit after the ' + comma(to) + 's place is ' + Math.floor(n % to / (to / 10)) + ': 5 or more, so round up.', 'Rounding up turns the 9 into 10, so 1 carries into the next place.', 'The answer is ' + comma(r) + '.'],
        trap: { i: 1, text: 'Rounding down is safer: ' + comma(Math.floor(n / to) * to) + '.' } };
    },
    function () { // expanded form, jumbled, with gaps
      var vals = [ri(1, 9) * 100000, ri(1, 9) * 1000, ri(1, 9) * 10, ri(1, 9)], s = vals.reduce(function (a, b) { return a + b; }, 0);
      if (Math.random() < 0.5) { vals.push(ri(1, 9) * 10000); s += vals[4]; }
      var parts = shuffle(vals);
      return { kind: 'num', q: 'Write as one number: ' + parts.map(comma).join(' + '), a: String(s),
        steps: ['Sort the parts from biggest to smallest place.', 'Any place that is missing gets a 0.', '= ' + comma(s)],
        trap: { i: 1, text: 'Write the digits in the order they are given: ' + parts.map(function (v) { return String(v).charAt(0); }).join('') } };
    },
    function () { // more or less, crossing places
      var more = Math.random() < 0.5, step = pick([1000, 10000, 100]), n;
      n = more ? ri(1, 8) * 100000 + 99 * step + ri(0, step - 1) : ri(2, 9) * 100000 + ri(0, step - 1);
      var r = more ? n + step : n - step;
      return { kind: 'num', q: 'What is ' + comma(step) + (more ? ' more than ' : ' less than ') + comma(n) + '?', a: String(r),
        steps: [(more ? 'Add 1 to the ' : 'Take 1 from the ') + comma(step) + 's place.', more ? 'It is 9, so it becomes 0 and 1 carries left.' : 'It is 0, so borrow from the places on the left.', '= ' + comma(r)],
        trap: { i: 2, text: '= ' + comma(more ? n + step / 10 : n - step / 10) } };
    },
    function () { // largest / smallest with these digits
      var d = digitsOf(6, true); if (d.indexOf(0) === -1) d[ri(0, 5)] = 0;
      var big = Math.random() < 0.5, s = d.slice().sort(function (a, b) { return big ? b - a : a - b; });
      if (!big) { var nz = s.filter(function (x) { return x; })[0]; s.splice(s.indexOf(nz), 1); s.unshift(nz); }
      var v = +s.join('');
      return { kind: 'num', q: 'Using each of the digits ' + shuffle(d).join(', ') + ' once, what is the ' + (big ? 'largest' : 'smallest') + ' 6-digit number you can make?', a: String(v),
        steps: [big ? 'Put the biggest digits in the biggest places.' : 'Put the smallest digits in the biggest places.', big ? 'Order the digits from biggest to smallest.' : 'But a number can’t start with 0, so start with the smallest digit that isn’t 0, then the 0.', '= ' + comma(v)],
        trap: { i: 1, text: big ? 'Order the digits from smallest to biggest.' : 'Start with 0: ' + d.slice().sort().join('') } };
    },
    function () { // order four close numbers
      var base = digitsOf(6, true); if (base[0] === 0) base[0] = 7;
      var ns = [], tries = 0;
      while (ns.length < 4 && tries++ < 50) { var p = shuffle(base); if (p[0] === 0) continue; var v = +p.join(''); if (ns.indexOf(v) === -1) ns.push(v); }
      var sm = Math.min.apply(null, ns);
      return { kind: 'choice', q: 'Which of these is the smallest?', opts: shuffle(ns.map(comma)), a: comma(sm),
        steps: ['Compare the hundred thousands digits first.', 'If they tie, move one place right, and so on.', comma(sm) + ' is the smallest.'],
        trap: { i: 1, text: 'Compare the last digits: the smallest last digit wins.' } };
    }
  ]), mix([
    function () { // the range that rounds to a number
      var to = pick([100, 1000, 10000]), X = ri(3, 98) * to, large = Math.random() < 0.5;
      var a = large ? X + to / 2 - 1 : X - to / 2;
      return { kind: 'num', q: 'A whole number rounds to ' + comma(X) + ' when rounded to the nearest ' + comma(to) + '. What is the ' + (large ? 'largest' : 'smallest') + ' it could be?', a: String(a),
        steps: ['Numbers from halfway below to just under halfway above round to ' + comma(X) + '.', 'Halfway is ' + comma(to / 2) + ' away.', large ? comma(X) + ' + ' + comma(to / 2) + ' would round up, so the largest is ' + comma(a) + '.' : comma(X) + ' − ' + comma(to / 2) + ' = ' + comma(a) + ', which still rounds up to ' + comma(X) + '.'],
        trap: { i: 2, text: large ? 'The largest is ' + comma(X + to / 2) + '.' : 'The smallest is ' + comma(X - to / 2 + 1) + '.' } };
    },
    function () { // rounding twice is not rounding once
      var k = ri(11, 98), n = k * 1000 + 400 + ri(50, 99);
      var h = Math.round(n / 100) * 100, r = Math.round(h / 1000) * 1000;
      return { kind: 'num', q: 'Round ' + comma(n) + ' to the nearest hundred. Then round that answer to the nearest thousand. What do you get?', a: String(r),
        steps: ['To the nearest hundred: the tens digit is ' + Math.floor(n % 100 / 10) + ', so ' + comma(n) + ' → ' + comma(h) + '.', 'Now ' + comma(h) + ' to the nearest thousand: the hundreds digit is 5, so round up.', '= ' + comma(r) + ' (rounding ' + comma(n) + ' straight to the nearest thousand would give ' + comma(Math.round(n / 1000) * 1000) + ')'],
        trap: { i: 1, text: 'Now ' + comma(h) + ' to the nearest thousand: keep ' + comma(k * 1000) + '.' } };
    },
    function () { // largest even / odd / multiple of 5 from digits
      var d = digitsOf(6, true), kind = pick(['even', 'odd', 'a multiple of 5']);
      if (kind === 'a multiple of 5' && d.indexOf(0) === -1 && d.indexOf(5) === -1) d[ri(1, 5)] = 5;
      if (kind === 'even' && !d.some(function (x) { return x % 2 === 0; })) d[0] = 4;
      if (kind === 'odd' && !d.some(function (x) { return x % 2; })) d[0] = 3;
      var best = -1;
      perms(d).forEach(function (p) {
        if (p[0] === 0) return; var v = +p.join(''), last = p[5];
        if ((kind === 'even' && last % 2 === 0) || (kind === 'odd' && last % 2) || (kind === 'a multiple of 5' && last % 5 === 0)) if (v > best) best = v;
      });
      var plain = +d.slice().sort(function (a, b) { return b - a; }).join('');
      return { kind: 'num', q: 'Use each digit ' + shuffle(d).join(', ') + ' once. What is the largest 6-digit number you can make that is ' + kind + '?', a: String(best),
        steps: ['The largest number of all would be ' + comma(plain) + '.', 'But the last digit must make it ' + kind + ', so choose the best digit for the ones place first.', 'Put the rest in order from biggest to smallest: ' + comma(best)],
        trap: { i: 2, text: 'Keep it as ' + comma(plain) + '.' } };
    },
    function () { // how many times bigger
      var d = ri(2, 9), p1 = ri(3, 5), p2 = ri(0, p1 - 1), digs = digitsOf(6).map(function (x) { return x === d ? (d % 9) + 1 : x; });
      if (digs[0] === 0) digs[0] = d === 1 ? 2 : 1;
      digs[5 - p1] = d; digs[5 - p2] = d; var n = +digs.join(''), f = Math.pow(10, p1 - p2);
      return { kind: 'num', q: 'In ' + comma(n) + ', the value of the left ' + d + ' is how many times the value of the right ' + d + '?', a: String(f),
        steps: ['Left ' + d + ': ' + PLACES[p1] + ', worth ' + comma(d * Math.pow(10, p1)) + '.', 'Right ' + d + ': ' + PLACES[p2] + ', worth ' + comma(d * Math.pow(10, p2)) + '.', comma(d * Math.pow(10, p1)) + ' ÷ ' + comma(d * Math.pow(10, p2)) + ' = ' + comma(f)],
        trap: { i: 2, text: 'They are ' + (p1 - p2) + ' places apart, so ' + (p1 - p2) + ' times.' } };
    },
    function () { // how many hundreds / thousands in all
      var place = pick([100, 1000]), n = ri(100000, 999999), a = Math.floor(n / place);
      return { kind: 'num', q: 'How many whole ' + (place === 100 ? 'hundreds' : 'thousands') + ' are there in ' + comma(n) + ' altogether?', a: String(a),
        steps: ['Not just the ' + (place === 100 ? 'hundreds' : 'thousands') + ' digit: every bigger place is made of them too.', 'Divide by ' + comma(place) + ' and ignore the remainder.', comma(n) + ' ÷ ' + comma(place) + ' = ' + comma(a) + ' remainder ' + comma(n % place)],
        trap: { i: 0, text: 'Read the ' + (place === 100 ? 'hundreds' : 'thousands') + ' digit: ' + Math.floor(n / place) % 10 + '.' } };
    },
    function () { // unusual expanded form that needs regrouping
      var a = ri(1, 9), b = ri(11, 29), c = ri(11, 39), e = ri(10, 19), v = a * 100000 + b * 1000 + c * 10 + e;
      return { kind: 'num', q: 'What number is ' + a + ' hundred thousands + ' + b + ' thousands + ' + c + ' tens + ' + e + ' ones?', a: String(v),
        steps: [b + ' thousands = ' + comma(b * 1000) + ', ' + c + ' tens = ' + c * 10 + '.', 'Add them all: ' + comma(a * 100000) + ' + ' + comma(b * 1000) + ' + ' + c * 10 + ' + ' + e + '.', '= ' + comma(v)],
        trap: { i: 2, text: '= ' + a + b + c + e } };
    },
    function () { // difference of largest and smallest
      var d = digitsOf(5, true); if (d.indexOf(0) === -1) d[ri(1, 4)] = 0;
      var s = d.slice().sort(function (x, y) { return x - y; }), nz = s.filter(function (x) { return x; })[0];
      var small = s.slice(); small.splice(small.indexOf(nz), 1); small.unshift(nz);
      var L = +s.slice().reverse().join(''), S = +small.join('');
      return { kind: 'num', q: 'Make the largest and the smallest 5-digit numbers using each of ' + shuffle(d).join(', ') + ' once. What is their difference?', a: String(L - S),
        steps: ['Largest: ' + comma(L) + '.', 'Smallest (it can’t start with 0): ' + comma(S) + '.', comma(L) + ' − ' + comma(S) + ' = ' + comma(L - S)],
        trap: { i: 1, text: 'Smallest: ' + s.join('') + '.' } };
    }
  ]));

  /* ================= Roman Numerals ================= */
  var RV = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  function roman(n) { var s = ''; RV.forEach(function (v) { while (n >= v[0]) { s += v[1]; n -= v[0]; } }); return s; }
  function unroman(s) {
    var L = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 }, t = 0;
    for (var i = 0; i < s.length; i++) { var a = L[s[i]], b = L[s[i + 1]] || 0; t += a < b ? -a : a; }
    return t;
  }
  function validRoman(s) { var n = unroman(s); return n > 0 && n < 4000 && roman(n) === s; }
  function hardNum() { return pick([ri(40, 99), ri(140, 499), ri(400, 999), ri(1400, 3999)]); }
  function tricky() { var n; do { n = hardNum(); } while (!/IV|IX|XL|XC|CD|CM/.test(roman(n))); return n; }
  set('m-roman', mix([
    function () { var n = tricky(), r = roman(n);
      return { kind: 'num', q: 'What number is ' + r + '?', a: String(n),
        steps: ['A smaller letter before a bigger one is taken away: look for pairs like IV, IX, XL, XC, CD, CM.', 'Split it: ' + r.match(/CM|CD|XC|XL|IX|IV|[MDCLXVI]/g).join(' · ') + '.', 'Add the parts: ' + n],
        trap: { i: 2, text: 'Add every letter: ' + r.split('').map(function (c) { return unroman(c); }).reduce(function (a, b) { return a + b; }, 0) } }; },
    function () { var n = tricky(), r = roman(n);
      var wrong = r.replace('CM', 'DCCCC').replace('CD', 'CCCC').replace('XC', 'LXXXX').replace('XL', 'XXXX').replace('IX', 'VIIII').replace('IV', 'IIII');
      return { kind: 'choice', q: 'Write ' + n + ' in Roman numerals.', opts: opts(r, [wrong, roman(n + 10), roman(n - 9 > 0 ? n - 9 : n + 2)]), a: r,
        steps: ['Break ' + n + ' into thousands, hundreds, tens and ones.', 'A 4 or 9 in any place uses taking away (IV, IX, XL, XC, CD, CM).', '= ' + r],
        trap: { i: 2, text: '= ' + wrong } }; },
    function () { var a = ri(20, 300), b = ri(20, 300), add = Math.random() < 0.5; if (!add && b > a) { var t = a; a = b; b = t; } if (a === b) a += 7;
      var v = add ? a + b : a - b;
      return { kind: 'num', q: roman(a) + (add ? ' + ' : ' − ') + roman(b) + ' = ? (answer as a number)', a: String(v),
        steps: [roman(a) + ' = ' + a + ', ' + roman(b) + ' = ' + b + '.', a + (add ? ' + ' : ' − ') + b + ' = ' + v + '.', 'The answer is ' + v + '.'],
        trap: { i: 1, text: a + (add ? ' − ' : ' + ') + b + ' = ' + (add ? a - b : a + b) + '.' } }; },
    function () { var a = tricky(), b = tricky(); while (b === a) b = tricky();
      var big = Math.max(a, b);
      return { kind: 'choice', q: 'Which is larger?', opts: shuffle([roman(a), roman(b)]), a: roman(big),
        steps: [roman(a) + ' = ' + a + '.', roman(b) + ' = ' + b + '.', roman(big) + ' is larger.'],
        trap: { i: 2, text: 'The one with more letters is larger.' } }; }
  ]), mix([
    function () { var a = ri(400, 2500), b = ri(100, 1400), add = Math.random() < 0.5; if (!add && b >= a) b = a - ri(50, 300);
      var v = add ? a + b : a - b; if (v >= 4000 || v < 1) { add = false; v = a - b; }
      var r = roman(v);
      return { kind: 'choice', q: roman(a) + (add ? ' + ' : ' − ') + roman(b) + ' = ? (in Roman numerals)', opts: opts(r, [roman(v + 10), roman(v + 100 < 4000 ? v + 100 : v - 100), roman(v > 2 ? v - 1 : v + 2)]), a: r,
        steps: ['Change both to numbers: ' + a + ' and ' + b + '.', a + (add ? ' + ' : ' − ') + b + ' = ' + v + '.', 'Back to Roman numerals: ' + r],
        trap: { i: 2, text: 'Back to Roman numerals: ' + roman(v + 10) } }; },
    function () { var bad = pick(['IC', 'XM', 'VX', 'IIII', 'LL', 'DD', 'VL', 'IL', 'XD', 'CCCC', 'VV', 'IM', 'LC', 'XXXX', 'DM']);
      var goods = []; while (goods.length < 3) { var g = roman(hardNum()); if (goods.indexOf(g) === -1) goods.push(g); }
      return { kind: 'choice', q: 'Which of these is NOT a correct Roman numeral?', opts: shuffle(goods.concat([bad])), a: bad,
        steps: ['Rules: no letter more than 3 times in a row; V, L and D never repeat.', 'Only I, X and C can go before a bigger letter, and only before the next two sizes up (I before V or X, X before L or C, C before D or M).', bad + ' breaks a rule, so it is not correct.'],
        trap: { i: 2, text: goods[0] + ' breaks a rule, so it is not correct.' } }; },
    function () { var y1 = ri(1500, 1990), y2 = ri(y1 + 15, 2026);
      return { kind: 'num', q: 'A building says it was built in ' + roman(y1) + '. A plaque says it was repaired in ' + roman(y2) + '. How many years apart are these?', a: String(y2 - y1),
        steps: [roman(y1) + ' = ' + y1 + '.', roman(y2) + ' = ' + y2 + '.', y2 + ' − ' + y1 + ' = ' + (y2 - y1) + ' years.'],
        trap: { i: 0, text: roman(y1) + ' = ' + (y1 + (roman(y1).indexOf('CM') !== -1 ? 200 : 20)) + '.' } }; },
    function () { var a = ri(11, 49), b = ri(3, 19), v = a * b; while (v >= 4000) { b--; v = a * b; }
      return { kind: 'num', q: roman(a) + ' × ' + roman(b) + ' = ? (answer as a number)', a: String(v),
        steps: [roman(a) + ' = ' + a + ', ' + roman(b) + ' = ' + b + '.', a + ' × ' + b + ' = ' + v + '.', 'The answer is ' + v + '.'],
        trap: { i: 0, text: roman(a) + ' = ' + a + ', ' + roman(b) + ' = ' + (b + 2) + '.' } }; },
    function () { // largest number from given letters, each used once
      var sets = [['X', 'L', 'I'], ['C', 'X', 'V'], ['M', 'C', 'D'], ['X', 'C', 'I'], ['C', 'L', 'X', 'I'], ['M', 'C', 'X', 'I'], ['D', 'C', 'L', 'X'], ['C', 'M', 'X', 'V']];
      var L = pick(sets), best = 0, bestS = '', all = [];
      perms(L).forEach(function (p) { var s = p.join(''); if (validRoman(s)) { all.push(unroman(s)); if (unroman(s) > best) { best = unroman(s); bestS = s; } } });
      all.sort(function (a, b) { return b - a; });
      var second = all.filter(function (v) { return v !== best; })[0] || best - 2 * Math.min.apply(null, L.map(unroman));
      if (!best) return byId('m-roman').hard.gen();
      return { kind: 'num', q: 'Use each of the letters ' + shuffle(L).join(', ') + ' exactly once to make a correct Roman numeral. What is the largest number you can make?', a: String(best),
        steps: ['Bigger letters first gives the most, as long as every taking-away pair is allowed.', 'Try the orders that follow the rules; the biggest is ' + bestS + '.', bestS + ' = ' + best],
        trap: { i: 2, text: roman(second) + ' = ' + second } }; },
    function () { var n = ri(1, 3999), r = roman(n), letters = r.length;
      return { kind: 'num', q: 'How many letters does it take to write ' + n + ' in Roman numerals?', a: String(letters),
        steps: ['Break ' + n + ' into its places.', 'Write each place: ' + (r.match(/CM|CD|XC|XL|IX|IV|M+|D?C{0,3}|L?X{0,3}|V?I{0,3}/g) || []).filter(Boolean).join(' · ') + '.', r + ' has ' + letters + ' letters.'],
        trap: { i: 2, text: r + ' has ' + String(n).length + ' letters (one for each digit).' } }; }
  ]));

  /* ================= Indian & International Number Systems ================= */
  var ONES = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function u99(n) { return n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : ''); }
  function u999(n) { var h = Math.floor(n / 100), r = n % 100; return (h ? ONES[h] + ' hundred' + (r ? ' ' : '') : '') + (r ? u99(r) : ''); }
  function wIndian(n) {
    var cr = Math.floor(n / 1e7), la = Math.floor(n / 1e5) % 100, th = Math.floor(n / 1000) % 100, rest = n % 1000, out = [];
    if (cr) out.push(u99(cr) + ' crore'); if (la) out.push(u99(la) + ' lakh'); if (th) out.push(u99(th) + ' thousand'); if (rest) out.push(u999(rest));
    return out.join(' ');
  }
  var INPL = [[1e7, 'crore'], [1e6, 'ten lakh'], [1e5, 'lakh'], [1e4, 'ten thousand'], [1e3, 'thousand'], [100, 'hundred'], [10, 'ten'], [1, 'one']];
  set('m-indian-system', mix([
    function () { var n = ri(1, 9) * 1e7 + ri(0, 99) * 1e5 + ri(0, 99) * 1000 + ri(0, 999), good = indian(n), intl = comma(n);
      var asIntl = Math.random() < 0.5;
      return { kind: 'choice', q: 'The number ' + (asIntl ? good + ' is written the Indian way. Which is the same number written the international way?' : intl + ' is written the international way. Which is the same number written the Indian way?'),
        opts: opts(asIntl ? intl : good, asIntl ? [good, comma(n * 10), comma(Math.floor(n / 10))] : [intl, indian(n * 10), indian(Math.floor(n / 10))]), a: asIntl ? intl : good,
        steps: ['Take the commas out: ' + n + '.', asIntl ? 'International: a comma every 3 digits from the right.' : 'Indian: first comma after 3 digits from the right, then every 2.', '= ' + (asIntl ? intl : good)],
        trap: { i: 1, text: asIntl ? 'International: a comma every 2 digits.' : 'Indian: a comma every 3 digits.' } }; },
    function () { var t = ri(0, 3), v, q, a, st;
      if (t === 0) { v = pick([1.5, 2.5, 3.6, 4.2, 7.5, 12.5, 25]); q = 'How many lakh is ' + v + ' million?'; a = v * 10; st = ['1 million = 10 lakh.', v + ' × 10 = ' + a + ' lakh.']; }
      else if (t === 1) { v = pick([25, 45, 120, 350, 75, 600]); q = 'How many crore is ' + v + ' million?'; a = v / 10; st = ['10 million = 1 crore.', v + ' ÷ 10 = ' + a + ' crore.']; }
      else if (t === 2) { v = pick([2.5, 1.2, 3.4, 0.8, 6.5]); q = 'How many million is ' + v + ' crore?'; a = v * 10; st = ['1 crore = 10 million.', v + ' × 10 = ' + a + ' million.']; }
      else { v = pick([350, 125, 80, 45, 1200]); q = 'How many million is ' + v + ' lakh?'; a = v / 10; st = ['10 lakh = 1 million.', v + ' ÷ 10 = ' + a + ' million.']; }
      a = +a.toFixed(2);
      return { kind: 'num', q: q, a: String(a), steps: st, trap: { i: 1, text: q.replace(/How many (\w+) is /, '').replace('?', '') + ' is the same number of ' + q.split(' ')[2] + '.' } }; },
    function () { var n = ri(1, 99) * 1e5 + ri(0, 99) * 1000 * (Math.random() < 0.7 ? 1 : 0) + ri(0, 999) + (Math.random() < 0.5 ? ri(1, 9) * 1e7 : 0);
      return { kind: 'num', q: 'Write in figures: ' + wIndian(n) + '.', a: String(n),
        steps: ['Write each group: crore, lakh, thousand, then hundreds-tens-ones.', 'A missing group is written as 0s, so every place stays right.', '= ' + indian(n)],
        trap: { i: 1, text: 'A missing group can just be left out.' } }; },
    function () { var n = ri(1, 9) * 1e7 + ri(10, 99) * 1e5 + ri(10, 99) * 1000 + ri(100, 999), s = String(n), i = ri(0, s.length - 4), d = +s[i];
      if (!d) { i = 0; d = +s[0]; }
      var pv = d * Math.pow(10, s.length - 1 - i), name = INPL.filter(function (x) { return x[0] === Math.pow(10, s.length - 1 - i); })[0][1];
      return { kind: 'num', q: 'In ' + indian(n) + ', what is the value of the digit ' + d + ' in the ' + name + 's place?', a: String(pv),
        steps: ['Count the places from the right: ones, tens, hundreds, thousands, ten thousands, lakhs, ten lakhs, crores.', 'The ' + d + ' is in the ' + name + 's place.', 'Its value is ' + indian(pv) + '.'],
        trap: { i: 2, text: 'Its value is ' + d + '.' } }; }
  ]), mix([
    function () { var parts = [[ri(1, 20), 1e7, 'crore'], [ri(1, 9), 1e5, 'lakh'], [ri(1, 99), 1, '']], n = parts[0][0] * 1e7 + parts[1][0] * 1e5 + parts[2][0];
      if (Math.random() < 0.5) n = parts[0][0] * 1e7 + parts[2][0] * 1000 + ri(1, 9);
      return { kind: 'num', q: 'Write in figures: ' + wIndian(n) + '.', a: String(n),
        steps: ['Make the groups: crore | lakh | thousand | hundreds-tens-ones.', 'Fill every empty group with zeros.', '= ' + indian(n)],
        trap: { i: 1, text: 'Leave the empty groups out: ' + wIndian(n).replace(/[a-z\- ]+/g, ' ').trim().split(' ').join('') } }; },
    function () { var t = ri(0, 2), q, a, st;
      if (t === 0) { var c = pick([2.35, 1.4, 3.75, 0.65, 12.5]); q = 'A city has ' + c + ' crore people. How many million is that?'; a = +(c * 10).toFixed(2); st = ['1 crore = 10 million.', c + ' × 10 = ' + a + ' million.']; }
      else if (t === 1) { var m = pick([450, 1250, 75, 2300, 980]); q = 'A film earned ₹' + m + ' million. How many crore rupees is that?'; a = m / 10; st = ['10 million = 1 crore.', m + ' ÷ 10 = ' + a + ' crore.']; }
      else { var l = pick([2.5, 0.75, 1.25, 4.8]); q = 'A company has ' + l + ' million customers. How many lakh customers is that?'; a = +(l * 10).toFixed(2); st = ['1 million = 10 lakh.', l + ' × 10 = ' + a + ' lakh.']; }
      return { kind: 'num', q: q, a: String(a), steps: st, trap: { i: 1, text: 'It is the same number: ' + q.match(/[\d.]+/)[0] + '.' } }; },
    function () { var vals = [[ri(3, 6) * 1e7, null], [ri(30, 65) * 1e6, 'million'], [ri(300, 650) * 1e5, 'lakh'], [ri(30, 65) * 1e6 + ri(1, 9) * 1e5, 'fig']];
      var txt = vals.map(function (v) { return v[1] === null ? v[0] / 1e7 + ' crore' : v[1] === 'million' ? v[0] / 1e6 + ' million' : v[1] === 'lakh' ? v[0] / 1e5 + ' lakh' : indian(v[0]); });
      var mx = Math.max.apply(null, vals.map(function (v) { return v[0]; })); if (vals.filter(function (v) { return v[0] === mx; }).length > 1) return byId('m-indian-system').hard.gen();
      var ans = txt[vals.map(function (v) { return v[0]; }).indexOf(mx)];
      return { kind: 'choice', q: 'Which is the greatest?', opts: shuffle(txt), a: ans,
        steps: ['Change them all to figures: ' + vals.map(function (v) { return comma(v[0]); }).join(', ') + '.', 'Compare the figures.', ans + ' is the greatest.'],
        trap: { i: 1, text: 'The one with the biggest number in front is the greatest.' } }; },
    function () { var c = ri(1, 9), m = ri(1, 9), big = c * 1e7, small = m * 1e6;
      return { kind: 'num', q: 'How much more is ' + c + ' crore than ' + m + ' million? Answer in figures.', a: String(big - small),
        steps: [c + ' crore = ' + comma(big) + '.', m + ' million = ' + comma(small) + '.', comma(big) + ' − ' + comma(small) + ' = ' + comma(big - small)],
        trap: { i: 0, text: c + ' crore = ' + comma(c * 1e6) + '.' } }; },
    function () { var unit = pick([[1e6, 'ten-lakhs'], [1e5, 'lakhs'], [1e4, 'ten-thousands']]), c = ri(1, 9), whole = pick([[1e7, 'crore'], [1e6, 'million']]);
      if (unit[0] >= whole[0]) unit = [1e5, 'lakhs'];
      var a = c * whole[0] / unit[0];
      return { kind: 'num', q: 'How many ' + unit[1] + ' make ' + c + ' ' + whole[1] + '?', a: String(a),
        steps: [c + ' ' + whole[1] + ' = ' + comma(c * whole[0]) + '.', 'One ' + unit[1].replace(/s$/, '') + ' = ' + comma(unit[0]) + '.', comma(c * whole[0]) + ' ÷ ' + comma(unit[0]) + ' = ' + comma(a)],
        trap: { i: 2, text: comma(c * whole[0]) + ' ÷ ' + comma(unit[0]) + ' = ' + comma(a / 10) } }; },
    function () { var l = ri(2, 9), th = ri(150, 950), a = l * 1e5 + th * 1000;
      return { kind: 'num', q: l + ' lakh + ' + th + ' thousand = ? (in figures)', a: String(a),
        steps: [l + ' lakh = ' + comma(l * 1e5) + '.', th + ' thousand = ' + comma(th * 1000) + '.', 'Together: ' + comma(a) + ' (' + indian(a) + ')'],
        trap: { i: 2, text: 'Together: ' + comma(l * 1e5 + th * 100) } }; }
  ]));

  /* ================= Factors, Multiples, HCF & LCM ================= */
  function nFactors(n) { var c = 0; for (var i = 1; i <= n; i++) if (n % i === 0) c++; return c; }
  function primeFactors(n) { var out = [], p = 2; while (n > 1) { while (n % p === 0) { out.push(p); n /= p; } p++; } return out; }
  function isPrime(n) { if (n < 2) return false; for (var i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; }
  set('m-factors', mix([
    function () { var g = pick([4, 6, 8, 9, 12, 14, 15, 16, 18]), a = g * ri(2, 9), b = g * ri(2, 9); while (b === a || gcd(a, b) !== g) b = g * ri(2, 9);
      var H = gcd(a, b);
      return { kind: 'num', q: 'What is the HCF of ' + a + ' and ' + b + '?', a: String(H),
        steps: [a + ' = ' + primeFactors(a).join(' × ') + ', ' + b + ' = ' + primeFactors(b).join(' × ') + '.', 'Multiply the prime factors they share.', 'HCF = ' + H],
        trap: { i: 2, text: 'HCF = ' + Math.min(a, b) } }; },
    function () { var x = ri(4, 15), y = ri(4, 15), z = ri(2, 10); while (y === x) y = ri(4, 15); while (z === x || z === y) z = ri(2, 10);
      var L = lcm(lcm(x, y), z);
      if (L > 400) { z = 2; L = lcm(lcm(x, y), z); }
      return { kind: 'num', q: 'What is the LCM of ' + x + ', ' + y + ' and ' + z + '?', a: String(L),
        steps: ['LCM of ' + x + ' and ' + y + ' is ' + lcm(x, y) + '.', 'Now the LCM of ' + lcm(x, y) + ' and ' + z + '.', 'LCM = ' + L],
        trap: x * y !== lcm(x, y) ? { i: 0, text: 'LCM of ' + x + ' and ' + y + ' is ' + x * y + '.' } : { i: 2, text: 'LCM = ' + (L + lcm(x, y)) } }; },
    function () { var n = pick([91, 119, 133, 143, 161, 187, 209, 221, 247, 253, 101, 103, 107, 109, 113, 127, 131, 137, 139, 149, 151, 157, 163, 167, 173, 179, 181, 191, 193, 197, 199, 87, 57, 51]), p = isPrime(n);
      var f = 0; for (var i = 2; i < n; i++) if (n % i === 0) { f = i; break; }
      return { kind: 'choice', q: 'Is ' + n + ' a prime number?', opts: ['Yes, it’s prime', 'No, it’s not prime'], a: p ? 'Yes, it’s prime' : 'No, it’s not prime',
        steps: ['Test the primes up to the square root of ' + n + ' (about ' + Math.floor(Math.sqrt(n)) + '): 2, 3, 5, 7, 11, 13.', p ? 'None of them divides ' + n + '.' : n + ' = ' + f + ' × ' + n / f + '.', p ? 'So ' + n + ' is prime.' : 'So ' + n + ' is not prime.'],
        trap: { i: 1, text: p ? n + ' is odd and not in the 3 or 5 times table, so that’s enough to check.' : 'It isn’t even and isn’t in the 3 or 5 times table, so it’s prime.' } }; },
    function () { var n = pick([36, 48, 60, 72, 84, 90, 96, 100, 64, 80, 120]), pf = primeFactors(n), good = pf.join(' × ');
      var w1 = pf.slice(0, -2).concat([pf[pf.length - 2] * pf[pf.length - 1]]).join(' × '), w2 = pf.concat([2]).join(' × '), w3 = pf.slice(1).join(' × ');
      return { kind: 'choice', q: 'Which is ' + n + ' written as a product of prime numbers?', opts: opts(good, [w1, w2, w3]), a: good,
        steps: ['Keep dividing by the smallest prime that works.', 'Stop when every factor is prime.', n + ' = ' + good],
        trap: { i: 2, text: n + ' = ' + w1 } }; },
    function () { var n = pick([24, 30, 36, 40, 42, 48, 54, 56, 60, 64, 72, 80, 84, 90, 96, 100]), c = nFactors(n);
      return { kind: 'num', q: 'How many factors does ' + n + ' have?', a: String(c),
        steps: ['List them in pairs that multiply to ' + n + '.', 'Pairs: ' + (function () { var p = []; for (var i = 1; i * i <= n; i++) if (n % i === 0) p.push(i + '×' + n / i); return p.join(', '); })() + '.', 'Count every number once: ' + c + ' factors.'],
        trap: { i: 2, text: 'Count the pairs: ' + Math.ceil(c / 2) + ' factors.' } }; }
  ]), mix([
    function () { var a = pick([6, 8, 10, 12, 15, 18, 20]), b = pick([9, 12, 14, 16, 24, 25, 30]), three = Math.random() < 0.4, c = pick([4, 5, 6, 10]);
      while (b === a) b = pick([9, 14, 16, 25]);
      var L = three ? lcm(lcm(a, b), c) : lcm(a, b), h = 8 + Math.floor(L / 60), m = L % 60;
      return { kind: 'num', q: (three ? 'Three bells ring every ' + a + ', ' + b + ' and ' + c + ' minutes.' : 'Two buses leave every ' + a + ' and ' + b + ' minutes.') + ' They start together at 8:00. After how many minutes do they next start together?', a: String(L),
        steps: ['They meet again at a common multiple of ' + (three ? a + ', ' + b + ' and ' + c : a + ' and ' + b) + '.', 'The first time is the LCM.', 'LCM = ' + L + ' minutes (that is ' + h + ':' + (m < 10 ? '0' : '') + m + ').'],
        trap: { i: 2, text: 'Multiply them: ' + (three ? a * b * c : a * b) + ' minutes.' } }; },
    function () { var g = pick([6, 8, 9, 12, 15, 18]), b = g * ri(3, 8), gi = g * ri(3, 8); while (gi === b || gcd(b, gi) !== g) gi = g * ri(3, 9);
      return { kind: 'num', q: 'A class has ' + b + ' boys and ' + gi + ' girls. They make teams with only boys or only girls, and every team is the same size. What is the largest possible team size?', a: String(g),
        steps: ['The team size must divide both ' + b + ' and ' + gi + '.', 'The largest such number is the HCF.', 'HCF(' + b + ', ' + gi + ') = ' + g],
        trap: { i: 1, text: 'The team size is the LCM: ' + lcm(b, gi) + '.' } }; },
    function () { var x = pick([4, 6, 8, 9]), y = pick([10, 12, 15]), r = ri(1, Math.min(x, y) - 1), L = lcm(x, y);
      return { kind: 'num', q: 'What is the smallest number bigger than ' + r + ' that leaves a remainder of ' + r + ' when divided by ' + x + ' and also when divided by ' + y + '?', a: String(L + r),
        steps: ['Take away the remainder: the number − ' + r + ' must be a multiple of both ' + x + ' and ' + y + '.', 'The smallest such multiple is LCM(' + x + ', ' + y + ') = ' + L + '.', 'So the number is ' + L + ' + ' + r + ' = ' + (L + r) + '.'],
        trap: { i: 2, text: 'So the number is ' + L + '.' } }; },
    function () { var H = pick([4, 6, 7, 8, 9, 12]), m = ri(2, 7), n = ri(2, 7); while (gcd(m, n) !== 1 || m === n) n = ri(2, 9);
      var A = H * m, B = H * n, L = H * m * n;
      return { kind: 'num', q: 'Two numbers have an HCF of ' + H + ' and an LCM of ' + L + '. One number is ' + A + '. What is the other?', a: String(B),
        steps: ['For any two numbers: HCF × LCM = first number × second number.', H + ' × ' + L + ' = ' + H * L + '.', H * L + ' ÷ ' + A + ' = ' + B],
        trap: { i: 2, text: L + ' ÷ ' + A + ' = ' + L / A } }; },
    function () { var a = pick([3, 4, 6]), b = pick([5, 8, 9, 10]), N = pick([100, 150, 200, 250, 300]), L = lcm(a, b);
      return { kind: 'num', q: 'How many numbers from 1 to ' + N + ' can be divided exactly by both ' + a + ' and ' + b + '?', a: String(Math.floor(N / L)),
        steps: ['Divisible by both means divisible by LCM(' + a + ', ' + b + ') = ' + L + '.', 'Count the multiples of ' + L + ' up to ' + N + '.', N + ' ÷ ' + L + ' = ' + Math.floor(N / L) + ' (ignore the remainder)'],
        trap: { i: 0, text: 'Divisible by both means divisible by ' + a + ' × ' + b + ' = ' + a * b + '.' } }; },
    function () { var H = pick([6, 8, 9, 12, 15]), r = ri(1, 5), X = H * ri(4, 12) + r, Y = H * ri(4, 12) + r; while (Y === X || gcd(X - r, Y - r) !== H) Y = H * ri(4, 13) + r;
      return { kind: 'num', q: 'What is the largest number that divides ' + X + ' and ' + Y + ', leaving a remainder of ' + r + ' each time?', a: String(H),
        steps: ['Take the remainder away: ' + X + ' − ' + r + ' = ' + (X - r) + ', ' + Y + ' − ' + r + ' = ' + (Y - r) + '.', 'The number must divide both of these exactly.', 'HCF(' + (X - r) + ', ' + (Y - r) + ') = ' + H],
        trap: { i: 0, text: 'Use ' + X + ' and ' + Y + ' as they are: HCF = ' + gcd(X, Y) + '.' } }; },
    function () { var n = pick([72, 96, 120, 144, 180, 200, 210, 240, 360]), pf = primeFactors(n), c = nFactors(n), cnt = {};
      pf.forEach(function (p) { cnt[p] = (cnt[p] || 0) + 1; });
      var pw = Object.keys(cnt).map(function (p) { return p + (cnt[p] > 1 ? '^' + cnt[p] : ''); }).join(' × ');
      return { kind: 'num', q: 'How many factors does ' + n + ' have?', a: String(c),
        steps: [n + ' = ' + pw + '.', 'Add 1 to each power and multiply: ' + Object.keys(cnt).map(function (p) { return '(' + cnt[p] + ' + 1)'; }).join(' × ') + '.', '= ' + c + ' factors'],
        trap: { i: 1, text: 'Multiply the powers: ' + Object.keys(cnt).map(function (p) { return cnt[p]; }).reduce(function (a, b) { return a * b; }, 1) + ' factors.' } }; }
  ]));
})();
