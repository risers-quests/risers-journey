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

  /* ---------- fractions ---------- */
  function fr(p, q) { if (q < 0) { p = -p; q = -q; } var g = gcd(p, q); return { p: p / g, q: q / g }; }
  function fs(f) { return f.q === 1 ? String(f.p) : f.p + '/' + f.q; }
  function fm(f) { return f.q === 1 ? String(f.p) : (f.p < 0 ? '−' : '') + '{' + Math.abs(f.p) + '/' + f.q + '}'; }
  function fq(p, q) { return '{' + p + '/' + q + '}'; }
  function rs(n) { return '₹' + comma(n); }

  /* ================= Multiplication ================= */
  set('m-multiply', mix([
    function () { var a = ri(126, 899), b = ri(23, 89);
      return { kind: 'num', q: a + ' × ' + b + ' = ?', a: String(a * b),
        steps: [a + ' × ' + b % 10 + ' = ' + comma(a * (b % 10)) + '.', a + ' × ' + (b - b % 10) + ' = ' + comma(a * (b - b % 10)) + '.', 'Add the rows: ' + comma(a * b)],
        trap: { i: 1, text: a + ' × ' + Math.floor(b / 10) + ' = ' + comma(a * Math.floor(b / 10)) + ' (forgetting the 0).' } }; },
    function () { var a = ri(1, 9) * 1000 + ri(5, 9) * 100 + ri(5, 9) * 10 + ri(5, 9), b = ri(6, 9);
      return { kind: 'num', q: comma(a) + ' × ' + b + ' = ?', a: String(a * b),
        steps: ['Multiply each place from the ones, carrying as you go.', 'Every column carries, so add the carried digits each time.', '= ' + comma(a * b)],
        trap: { i: 1, text: 'Forget to add the carries: ' + comma(String(a).split('').map(function (d) { return (d * b) % 10; }).join('')) } }; },
    function () { var a = ri(12, 90) * 10, b = pick([20, 30, 40, 50, 60, 70, 80, 300, 400]);
      return { kind: 'num', q: comma(a) + ' × ' + comma(b) + ' = ?', a: String(a * b),
        steps: ['Take the zeros off: ' + a / 10 + ' × ' + String(b).replace(/0+$/, '') + ' = ' + comma(a / 10 * +String(b).replace(/0+$/, '')) + '.', 'Count the zeros you took off: ' + (1 + String(b).match(/0+$/)[0].length) + '.', 'Put them back: ' + comma(a * b)],
        trap: { i: 2, text: 'Put one zero back: ' + comma(a * b / Math.pow(10, String(b).match(/0+$/)[0].length)) } }; },
    function () { var per = ri(24, 75), n = ri(18, 64), thing = pick([['box', 'pencils'], ['crate', 'bottles'], ['row', 'chairs'], ['packet', 'stickers']]);
      return { kind: 'num', q: 'One ' + thing[0] + ' holds ' + per + ' ' + thing[1] + '. How many ' + thing[1] + ' are in ' + n + ' ' + thing[0] + (thing[0] === 'box' ? 'es' : 's') + '?', a: String(per * n),
        steps: ['Equal groups: multiply.', per + ' × ' + n + '.', '= ' + comma(per * n)],
        trap: { i: 0, text: 'Add them: ' + per + ' + ' + n + ' = ' + (per + n) + '.' } }; }
  ]), mix([
    function () { var c = ri(32, 58), ad = ri(3, 8), pc = pick([45, 55, 65, 75]), pa = pick([95, 120, 150, 185]), tot = c * pc + ad * pa;
      return { kind: 'num', q: 'A museum charges ' + rs(pc) + ' for a child and ' + rs(pa) + ' for an adult. A school brings ' + c + ' children and ' + ad + ' teachers. What is the total cost in rupees?', a: String(tot),
        steps: ['Children: ' + c + ' × ' + pc + ' = ' + comma(c * pc) + '.', 'Adults: ' + ad + ' × ' + pa + ' = ' + comma(ad * pa) + '.', 'Total: ' + comma(c * pc) + ' + ' + comma(ad * pa) + ' = ' + rs(tot)],
        trap: { i: 2, text: 'Total: (' + c + ' + ' + ad + ') × ' + pc + ' = ' + rs((c + ad) * pc) } }; },
    function () { var r = ri(18, 36), k = ri(24, 45), e = ri(40, 150), seated = r * k - e;
      return { kind: 'num', q: 'A hall has ' + r + ' rows with ' + k + ' chairs in each row. ' + e + ' chairs are empty. How many people are sitting?', a: String(seated),
        steps: ['Chairs in all: ' + r + ' × ' + k + ' = ' + comma(r * k) + '.', 'Take away the empty ones.', comma(r * k) + ' − ' + e + ' = ' + comma(seated)],
        trap: { i: 2, text: comma(r * k) + ' + ' + e + ' = ' + comma(r * k + e) } }; },
    function () { var a = pick([25, 125, 50, 20]), m = a === 25 ? 4 : a === 125 ? 8 : a === 50 ? 2 : 5, b = ri(13, 97);
      var ord = shuffle([a, b, m]);
      return { kind: 'num', q: 'Work it out in your head: ' + ord.join(' × ') + ' = ?', a: String(a * b * m),
        steps: ['You can multiply in any order.', a + ' × ' + m + ' = ' + a * m + ' first.', a * m + ' × ' + b + ' = ' + comma(a * m * b)],
        trap: { i: 2, text: a * m + ' × ' + b + ' = ' + comma(a * m * b / 10) } }; },
    function () { var a = ri(31, 79), b = ri(31, 79); while (Math.abs(a - b) < 2) b = ri(31, 79);
      var x = a * b, y = (a + 1) * (b - 1), q = (a + 1) + ' × ' + (b - 1);
      var big = x > y ? a + ' × ' + b : x < y ? q : null; if (!big) return byId('m-multiply').hard.gen();
      return { kind: 'choice', q: 'Which is bigger: ' + a + ' × ' + b + ' or ' + q + '? (Try to reason, not just multiply.)', opts: shuffle([a + ' × ' + b, q]), a: big,
        steps: [a + ' × ' + b + ' = ' + comma(x) + '.', q + ' = ' + comma(y) + '.', big + ' is bigger (by ' + Math.abs(x - y) + ').'],
        trap: { i: 2, text: 'They are equal: one number went up 1 and the other went down 1.' } }; },
    function () { var a = ri(12, 99), b = ri(12, 99), p = a * b, s = String(a), hide = ri(0, 1), shown = s.split(''); var d = shown[hide]; shown[hide] = '□';
      return { kind: 'num', q: 'A digit is missing: ' + shown.join('') + ' × ' + b + ' = ' + comma(p) + '. What is the missing digit?', a: d,
        steps: ['The first number must be ' + comma(p) + ' ÷ ' + b + '.', comma(p) + ' ÷ ' + b + ' = ' + a + '.', 'So the missing digit is ' + d + '.'],
        trap: { i: 1, text: comma(p) + ' ÷ ' + b + ' = ' + (a + 10) + '.' } }; },
    function () { var a = ri(1100, 4999), b = ri(21, 68);
      return { kind: 'num', q: comma(a) + ' × ' + b + ' = ?', a: String(a * b),
        steps: [comma(a) + ' × ' + b % 10 + ' = ' + comma(a * (b % 10)) + '.', comma(a) + ' × ' + (b - b % 10) + ' = ' + comma(a * (b - b % 10)) + '.', 'Add: ' + comma(a * b)],
        trap: { i: 2, text: 'Add: ' + comma(a * (b % 10) + a * Math.floor(b / 10)) } }; }
  ]));

  /* ================= Division & Remainders ================= */
  set('m-divide', mix([
    function () { var d = ri(3, 9), q = ri(150, 999), r = ri(1, d - 1), n = d * q + r, askR = Math.random() < 0.5;
      return { kind: 'num', q: comma(n) + ' ÷ ' + d + ': what is the ' + (askR ? 'remainder' : 'quotient (the whole-number answer)') + '?', a: String(askR ? r : q),
        steps: ['Long division: divide, multiply, subtract, bring down.', comma(n) + ' ÷ ' + d + ' = ' + q + ' remainder ' + r + '.', 'Check: ' + q + ' × ' + d + ' + ' + r + ' = ' + comma(n) + ' ✓'],
        trap: { i: 1, text: comma(n) + ' ÷ ' + d + ' = ' + (q + 1) + ' remainder ' + r + '.' } }; },
    function () { var d = ri(12, 25), q = ri(12, 45), n = d * q;
      return { kind: 'num', q: comma(n) + ' ÷ ' + d + ' = ?', a: String(q),
        steps: ['How many ' + d + 's in ' + String(n).slice(0, 2) + '? Then bring down the next digit.', 'Check by multiplying: ' + q + ' × ' + d + ' = ' + comma(n) + '.', '= ' + q],
        trap: { i: 2, text: '= ' + (q + 10) } }; },
    function () { var cap = pick([35, 40, 45, 48, 52]), kids = cap * ri(3, 8) + ri(1, cap - 1), need = Math.ceil(kids / cap);
      return { kind: 'num', q: kids + ' children are going on a trip. Each bus holds ' + cap + '. How many buses are needed?', a: String(need),
        steps: [kids + ' ÷ ' + cap + ' = ' + Math.floor(kids / cap) + ' remainder ' + kids % cap + '.', 'The ' + kids % cap + ' children left over still need a bus.', 'So ' + need + ' buses.'],
        trap: { i: 2, text: 'So ' + Math.floor(kids / cap) + ' buses.' } }; }
  ]), mix([
    function () { var d = ri(6, 9), q = ri(35, 99), r = ri(1, d - 1);
      return { kind: 'num', q: 'When a number is divided by ' + d + ', the answer is ' + q + ' with a remainder of ' + r + '. What is the number?', a: String(d * q + r),
        steps: ['Number = quotient × divisor + remainder.', q + ' × ' + d + ' = ' + d * q + '.', d * q + ' + ' + r + ' = ' + (d * q + r)],
        trap: { i: 2, text: d * q + ' − ' + r + ' = ' + (d * q - r) } }; },
    function () { var d = ri(6, 13), r = ri(1, d - 1), top = Math.floor((999 - r) / d) * d + r;
      return { kind: 'num', q: 'What is the largest 3-digit number that leaves a remainder of ' + r + ' when divided by ' + d + '?', a: String(top),
        steps: ['999 ÷ ' + d + ' = ' + Math.floor(999 / d) + ' remainder ' + 999 % d + '.', 'Numbers with remainder ' + r + ' are ' + d + ' × something + ' + r + '.', 'The largest that still has 3 digits: ' + Math.floor((999 - r) / d) + ' × ' + d + ' + ' + r + ' = ' + top],
        trap: { i: 2, text: 'The largest: 999 − ' + r + ' = ' + (999 - r) } }; },
    function () { var per = pick([6, 8, 12, 15]), items = per * ri(20, 60) + ri(1, per - 1), full = Math.floor(items / per), boxes = Math.ceil(items / per), askFull = Math.random() < 0.5;
      return { kind: 'num', q: 'A factory packs ' + items + ' eggs into trays of ' + per + '. ' + (askFull ? 'How many trays can be completely filled?' : 'How many trays are needed so that every egg is packed?'), a: String(askFull ? full : boxes),
        steps: [items + ' ÷ ' + per + ' = ' + full + ' remainder ' + items % per + '.', askFull ? 'Only full trays count, so the remainder is left out.' : 'The ' + items % per + ' extra eggs need one more tray.', '= ' + (askFull ? full : boxes) + ' trays'],
        trap: { i: 2, text: '= ' + (askFull ? boxes : full) + ' trays' } }; },
    function () { var d = ri(13, 48), q = ri(21, 199), r = ri(1, d - 1), n = d * q + r;
      return { kind: 'num', q: comma(n) + ' ÷ ' + d + ': what is the remainder?', a: String(r),
        steps: ['Estimate: ' + d + ' goes into ' + comma(n) + ' about ' + q + ' times.', q + ' × ' + d + ' = ' + comma(d * q) + '.', comma(n) + ' − ' + comma(d * q) + ' = ' + r],
        trap: { i: 2, text: comma(n) + ' − ' + comma(d * q) + ' = ' + (r + d) } }; },
    function () { var people = ri(6, 9), money = ri(850, 2500), each = Math.floor(money / people), left = money % people;
      if (!left) money += 1, each = Math.floor(money / people), left = money % people;
      return { kind: 'num', q: rs(money) + ' is shared equally among ' + people + ' children in whole rupees. How many rupees are left over?', a: String(left),
        steps: [money + ' ÷ ' + people + ' = ' + each + ' remainder ' + left + '.', 'Each child gets ' + rs(each) + '.', rs(left) + ' is left over.'],
        trap: { i: 1, text: 'Each child gets ' + rs(each + 1) + '.' } }; }
  ]));

  /* ================= Equivalent Fractions & Simplifying ================= */
  set('m-frac-equiv', mix([
    function () { var f = fr(ri(1, 11), ri(2, 13)); while (f.p >= f.q || f.q < 3) f = fr(ri(1, 11), ri(3, 13)); var k = ri(6, 14);
      return { kind: 'num', simplest: true, q: 'Write ' + fq(f.p * k, f.q * k) + ' in its simplest form.', a: fs(f),
        steps: ['The HCF of ' + f.p * k + ' and ' + f.q * k + ' is ' + gcd(f.p * k, f.q * k) + '.', 'Divide the top and bottom by ' + gcd(f.p * k, f.q * k) + '.', '= ' + fm(f)],
        trap: { i: 1, text: 'Divide the top and bottom by 2: ' + fq(f.p * k / 2, f.q * k / 2) } }; },
    function () { var f = fr(ri(2, 9), ri(5, 12)); while (f.p >= f.q) f = fr(ri(2, 9), ri(5, 12)); var k = ri(4, 9), top = Math.random() < 0.5;
      return { kind: 'num', q: fm(f) + ' = ' + (top ? '{?/' + f.q * k + '}' : '{' + f.p * k + '/?}') + '. What is the missing number?', a: String(top ? f.p * k : f.q * k),
        steps: [top ? f.q + ' × ' + k + ' = ' + f.q * k + ', so the bottom was multiplied by ' + k + '.' : f.p + ' × ' + k + ' = ' + f.p * k + ', so the top was multiplied by ' + k + '.', 'Do the same to the other part.', (top ? f.p : f.q) + ' × ' + k + ' = ' + (top ? f.p * k : f.q * k)],
        trap: { i: 2, text: (top ? f.p : f.q) + ' + ' + (top ? f.q * k - f.q : f.p * k - f.p) + ' = ' + (top ? f.p + f.q * k - f.q : f.q + f.p * k - f.p) } }; },
    function () { var a = fr(ri(1, 7), ri(3, 9)), b = fr(ri(1, 7), ri(3, 9)); while (a.p >= a.q || b.p >= b.q || a.p * b.q === b.p * a.q) { a = fr(ri(1, 7), ri(3, 9)); b = fr(ri(2, 8), ri(3, 11)); }
      var L = lcm(a.q, b.q), big = a.p * b.q > b.p * a.q ? a : b;
      return { kind: 'choice', q: 'Which is bigger: ' + fm(a) + ' or ' + fm(b) + '?', opts: shuffle([fm(a), fm(b)]), a: fm(big),
        steps: ['Use a common denominator: ' + L + '.', fm(a) + ' = ' + fq(a.p * L / a.q, L) + ', ' + fm(b) + ' = ' + fq(b.p * L / b.q, L) + '.', fm(big) + ' is bigger.'],
        trap: { i: 2, text: (a.q > b.q ? fm(a) : fm(b)) + ' is bigger because its bottom number is bigger.' } }; },
    function () { var f = fr(ri(1, 5), ri(3, 8)); while (f.p >= f.q) f = fr(ri(1, 5), ri(3, 8));
      var goods = [2, 3, 5].map(function (k) { return fq(f.p * k, f.q * k); }), bad = fq(f.p + 2, f.q + 2);
      return { kind: 'choice', q: 'Which fraction is NOT equal to ' + fm(f) + '?', opts: shuffle(goods.concat([bad])), a: bad,
        steps: ['Equal fractions come from multiplying the top and bottom by the same number.', 'Adding the same number to both does not keep the value.', bad + ' is not equal.'],
        trap: { i: 1, text: 'Adding the same number to the top and bottom keeps the value.' } }; }
  ]), mix([
    function () { var f = fr(ri(2, 7), ri(5, 11)); while (f.p >= f.q) f = fr(ri(2, 7), ri(5, 11)); var k1 = ri(3, 6), k2 = ri(7, 12);
      return { kind: 'num', q: fm(f) + ' = {' + f.p * k1 + '/A} = {B/' + f.q * k2 + '}. What is A + B?', a: String(f.q * k1 + f.p * k2),
        steps: ['A: the top went ' + f.p + ' → ' + f.p * k1 + ' (× ' + k1 + '), so A = ' + f.q + ' × ' + k1 + ' = ' + f.q * k1 + '.', 'B: the bottom went ' + f.q + ' → ' + f.q * k2 + ' (× ' + k2 + '), so B = ' + f.p + ' × ' + k2 + ' = ' + f.p * k2 + '.', 'A + B = ' + (f.q * k1 + f.p * k2)],
        trap: { i: 1, text: 'B: the bottom went up by ' + (f.q * k2 - f.q) + ', so B = ' + (f.p + f.q * k2 - f.q) + '.' } }; },
    function () { var cands = [], tries = 0; while (cands.length < 4 && tries++ < 100) { var q = ri(3, 12), p = ri(1, q - 1), v = fr(p, q); if (!cands.some(function (c) { return c.p * v.q === v.p * c.q; })) cands.push(v); }
      var dist = cands.map(function (c) { return Math.abs(c.p / c.q - 0.5); }), mn = Math.min.apply(null, dist);
      if (dist.filter(function (d) { return Math.abs(d - mn) < 1e-9; }).length > 1 || mn === 0) return byId('m-frac-equiv').hard.gen();
      var best = cands[dist.indexOf(mn)];
      return { kind: 'choice', q: 'Which fraction is closest to ' + fq(1, 2) + '?', opts: shuffle(cands.map(fm)), a: fm(best),
        steps: ['Compare each with ' + fq(1, 2) + ': how far is it?', cands.map(function (c) { return fm(c) + ' is ' + fm(fr(Math.abs(2 * c.p - c.q), 2 * c.q)) + ' away'; }).join(', ') + '.', fm(best) + ' is closest.'],
        trap: { i: 2, text: fm(cands.filter(function (c) { return c !== best; })[0]) + ' is closest.' } }; },
    function () { var pairs = [[1, 3, 1, 2], [1, 4, 1, 3], [2, 5, 1, 2], [1, 2, 2, 3], [2, 3, 3, 4], [1, 5, 1, 4], [3, 5, 2, 3], [1, 6, 1, 4]], P = pick(pairs);
      var L = lcm(P[1], P[3]), D = L * pick([2, 3, 4]), lo = P[0] * D / P[1], hi = P[2] * D / P[3], count = hi - lo - 1;
      if (count < 1) return byId('m-frac-equiv').hard.gen();
      return { kind: 'num', q: 'How many fractions with a denominator of ' + D + ' are bigger than ' + fq(P[0], P[1]) + ' but smaller than ' + fq(P[2], P[3]) + '?', a: String(count),
        steps: ['Write both with denominator ' + D + ': ' + fq(lo, D) + ' and ' + fq(hi, D) + '.', 'The tops in between are ' + (lo + 1) + ' to ' + (hi - 1) + '.', 'That is ' + count + ' fraction' + (count > 1 ? 's' : '') + '.'],
        trap: { i: 2, text: 'That is ' + (hi - lo + 1) + ' fractions (counting both ends).' } }; },
    function () { var f = fr(ri(2, 7), ri(3, 11)); while (f.p >= f.q) f = fr(ri(2, 7), ri(3, 11)); var k = ri(3, 9), S = (f.p + f.q) * k;
      return { kind: 'num', q: 'A fraction is equal to ' + fm(f) + '. Its top and bottom add up to ' + S + '. What is its bottom number (denominator)?', a: String(f.q * k),
        steps: ['The top is ' + f.p + ' parts and the bottom is ' + f.q + ' parts: ' + (f.p + f.q) + ' parts in all.', S + ' ÷ ' + (f.p + f.q) + ' = ' + k + ' for each part.', 'Bottom = ' + f.q + ' × ' + k + ' = ' + f.q * k + ' (the fraction is ' + fq(f.p * k, f.q * k) + ').'],
        trap: { i: 2, text: 'Bottom = ' + S + ' − ' + f.p + ' = ' + (S - f.p) + '.' } }; },
    function () { var base = [], tries = 0; while (base.length < 4 && tries++ < 100) { var q = ri(4, 12), p = ri(1, q - 1), v = fr(p, q); if (!base.some(function (c) { return c.p * v.q === v.p * c.q; })) base.push(v); }
      var shown = base.map(function (b) { var k = ri(3, 8); return { f: b, t: fq(b.p * k, b.q * k) }; });
      var mx = shown.reduce(function (m, x) { return x.f.p / x.f.q > m.f.p / m.f.q ? x : m; });
      return { kind: 'choice', q: 'Simplify each one first. Which is the largest?', opts: shuffle(shown.map(function (x) { return x.t; })), a: mx.t,
        steps: ['Simplify: ' + shown.map(function (x) { return x.t + ' = ' + fm(x.f); }).join(', ') + '.', 'Compare the simple fractions (use a common bottom if you need to).', mx.t + ' is the largest.'],
        trap: { i: 2, text: shown.reduce(function (m, x) { return +x.t.match(/\d+/)[0] > +m.t.match(/\d+/)[0] ? x : m; }).t + ' is the largest (it has the biggest top).' } }; }
  ]));

  /* ================= Word Problems with Bar Models ================= */
  set('m-bar-models', mix([
    function () { var k = ri(2, 5), u = ri(12, 45), tot = (k + 1) * u, ask = Math.random() < 0.5;
      return { kind: 'num', q: 'Ali has ' + k + ' times as many marbles as Ben. Together they have ' + tot + '. How many does ' + (ask ? 'Ali' : 'Ben') + ' have?', a: String(ask ? k * u : u),
        steps: ['Ben: 1 unit. Ali: ' + k + ' units. Together: ' + (k + 1) + ' units = ' + tot + '.', '1 unit = ' + tot + ' ÷ ' + (k + 1) + ' = ' + u + '.', ask ? 'Ali = ' + k + ' × ' + u + ' = ' + k * u : 'Ben = ' + u],
        trap: { i: 1, text: '1 unit = ' + tot + ' ÷ ' + k + ' = ' + Math.round(tot / k) + '.' } }; },
    function () { var b = ri(40, 260), d = ri(15, 90), S = 2 * b + d;
      return { kind: 'num', q: 'Two numbers add up to ' + S + '. One is ' + d + ' more than the other. What is the bigger number?', a: String(b + d),
        steps: ['Take away the extra ' + d + ': ' + S + ' − ' + d + ' = ' + (S - d) + '. Now the two bars are equal.', 'Smaller = ' + (S - d) + ' ÷ 2 = ' + b + '.', 'Bigger = ' + b + ' + ' + d + ' = ' + (b + d)],
        trap: { i: 1, text: 'Smaller = ' + S + ' ÷ 2 = ' + S / 2 + '.' } }; },
    function () { var tot = ri(300, 900), a = ri(80, 200), b = ri(50, 150), c = tot - a - b;
      return { kind: 'num', q: 'A shop had ' + tot + ' notebooks. It sold ' + a + ' on Monday and ' + b + ' on Tuesday. How many are left?', a: String(c),
        steps: ['Sold altogether: ' + a + ' + ' + b + ' = ' + (a + b) + '.', 'Left: ' + tot + ' − ' + (a + b) + '.', '= ' + c],
        trap: { i: 1, text: 'Left: ' + tot + ' − ' + a + ' + ' + b + ' = ' + (tot - a + b) } }; },
    function () { var g = ri(30, 90), more = ri(12, 40), t = g + g + more;
      return { kind: 'num', q: 'There are ' + t + ' children in a club. There are ' + more + ' more girls than boys. How many boys are there?', a: String(g),
        steps: ['Remove the extra girls: ' + t + ' − ' + more + ' = ' + (t - more) + '.', 'Now boys and girls are equal: ' + (t - more) + ' ÷ 2.', 'Boys = ' + g],
        trap: { i: 2, text: 'Boys = ' + (t - more) } }; }
  ]), mix([
    function () { var d1 = pick([3, 4, 5]), d2 = pick([2, 3, 4]), k = ri(5, 20), T = d1 * d2 * k * 2, s1 = T / d1, rest = T - s1, s2 = rest / d2, left = rest - s2;
      return { kind: 'num', q: 'Maya spent ' + fq(1, d1) + ' of her money on a book. Then she spent ' + fq(1, d2) + ' of what was left on a pen. She has ' + rs(left) + ' left. How much did she have at first?', a: String(T),
        steps: ['After the book, ' + fq(d1 - 1, d1) + ' is left. The pen takes ' + fq(1, d2) + ' of that, so ' + fq(d2 - 1, d2) + ' of it remains.', 'What remains is ' + fq(d1 - 1, d1) + ' × ' + fq(d2 - 1, d2) + ' = ' + fm(fr((d1 - 1) * (d2 - 1), d1 * d2)) + ' of her money = ' + rs(left) + '.', 'All her money = ' + rs(left) + ' ÷ ' + fm(fr((d1 - 1) * (d2 - 1), d1 * d2)) + ' = ' + rs(T)],
        trap: { i: 0, text: 'She spent ' + fq(1, d1) + ' + ' + fq(1, d2) + ' of all her money.' } }; },
    function () { var k = pick([2, 3, 4, 5]), t = (k - 1) * ri(3, 12) / 2; if (t !== Math.floor(t) || t < 3) t = (k - 1) * ri(2, 9);
      var u = 2 * t / (k - 1);
      return { kind: 'num', q: 'Sam has ' + k + ' times as many cards as Tia. Sam gives Tia ' + t + ' cards. Now they have the same number. How many cards did Sam have at first?', a: String(k * u),
        steps: ['Tia: 1 unit, Sam: ' + k + ' units. The difference is ' + (k - 1) + ' units.', 'Giving ' + t + ' closes a gap of 2 × ' + t + ' = ' + 2 * t + ', so ' + (k - 1) + ' units = ' + 2 * t + ' and 1 unit = ' + u + '.', 'Sam had ' + k + ' × ' + u + ' = ' + k * u],
        trap: { i: 1, text: 'Giving ' + t + ' closes a gap of ' + t + ', so ' + (k - 1) + ' units = ' + t + '.' } }; },
    function () { var k = pick([3, 4, 5]), y = (k - 2) * ri(4, 12), s = y / (k - 2);
      return { kind: 'num', q: 'A mother is ' + k + ' times as old as her son. In ' + y + ' years she will be twice as old as him. How old is the son now?', a: String(s),
        steps: ['Now: son 1 unit, mother ' + k + ' units.', 'In ' + y + ' years: ' + k + ' units + ' + y + ' = 2 × (1 unit + ' + y + '), so ' + (k - 2) + ' unit' + (k > 3 ? 's' : '') + ' = ' + y + '.', 'The son is ' + s + ' now (mother ' + k * s + ').'],
        trap: { i: 1, text: 'In ' + y + ' years the gap doubles, so 1 unit = ' + y / 2 + '.' } }; },
    function () { var n = ri(30, 120), x = ri(5, Math.floor(n / 2) - 1);
      return { kind: 'num', q: 'Riya has ' + n + ' more stickers than Dev. She gives Dev ' + x + ' stickers. How many more does Riya have than Dev now?', a: String(n - 2 * x),
        steps: ['Riya’s bar gets ' + x + ' shorter.', 'Dev’s bar gets ' + x + ' longer.', 'The gap shrinks by 2 × ' + x + ': ' + n + ' − ' + 2 * x + ' = ' + (n - 2 * x)],
        trap: { i: 2, text: 'The gap shrinks by ' + x + ': ' + (n - x) } }; },
    function () { var c = ri(20, 80), b = c + ri(10, 40), a = b + ri(10, 40), tot = a + b + c;
      return { kind: 'num', q: 'A, B and C share ' + tot + ' beads. A has ' + (a - b) + ' more than B, and B has ' + (b - c) + ' more than C. How many does A have?', a: String(a),
        steps: ['Make all three bars as short as C’s: take away ' + (b - c) + ' from B and ' + (a - b) + ' + ' + (b - c) + ' = ' + (a - c) + ' from A.', tot + ' − ' + (b - c) + ' − ' + (a - c) + ' = ' + 3 * c + ', so C = ' + 3 * c + ' ÷ 3 = ' + c + '.', 'A = ' + c + ' + ' + (a - c) + ' = ' + a],
        trap: { i: 0, text: 'Take away ' + (a - b) + ' and ' + (b - c) + ' once: ' + (tot - (a - b) - (b - c)) + ', then divide by 3.' } }; }
  ]));

  /* ================= Data: Mean, Median, Mode & Range ================= */
  function sum(a) { return a.reduce(function (x, y) { return x + y; }, 0); }
  function median(a) { var s = a.slice().sort(function (x, y) { return x - y; }), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; }
  set('m-data', mix([
    function () { var n = ri(5, 7), m = ri(12, 60), list = []; for (var i = 0; i < n - 1; i++) list.push(m + ri(-12, 12)); list.push(n * m - sum(list)); if (list[n - 1] < 1) return byId('m-data').gen();
      return { kind: 'num', q: 'Find the mean of: ' + shuffle(list).join(', ') + '.', a: String(m),
        steps: ['Add them: ' + sum(list) + '.', 'There are ' + n + ' values.', sum(list) + ' ÷ ' + n + ' = ' + m],
        trap: { i: 2, text: sum(list) + ' ÷ ' + (n - 1) + ' = ' + +(sum(list) / (n - 1)).toFixed(2) } }; },
    function () { var list = [], len = pick([6, 8]); for (var i = 0; i < len; i++) list.push(ri(3, 40)); var md = median(list);
      return { kind: 'num', q: 'Find the median of: ' + list.join(', ') + '.', a: String(md),
        steps: ['Put them in order: ' + list.slice().sort(function (a, b) { return a - b; }).join(', ') + '.', 'There are ' + list.length + ' values, so there are two middle ones.', 'Halfway between them: ' + md],
        trap: { i: 0, text: 'Use the list as it is: the middle values are ' + list[list.length / 2 - 1] + ' and ' + list[list.length / 2] + '.' } }; },
    function () { var n = 5, m = ri(10, 30), known = []; for (var i = 0; i < 4; i++) known.push(m + ri(-8, 8)); var x = n * m - sum(known); if (x < 1) return byId('m-data').gen();
      return { kind: 'num', q: 'Five numbers have a mean of ' + m + '. Four of them are ' + known.join(', ') + '. What is the fifth?', a: String(x),
        steps: ['Total of all five = ' + m + ' × 5 = ' + 5 * m + '.', 'Total of the four = ' + sum(known) + '.', 'Fifth = ' + 5 * m + ' − ' + sum(known) + ' = ' + x],
        trap: { i: 0, text: 'Total of all five = ' + m + ' + 5 = ' + (m + 5) + '.' } }; },
    function () { var list = []; for (var i = 0; i < 7; i++) list.push(ri(2, 30)); var mx = Math.max.apply(null, list), mn = Math.min.apply(null, list);
      return { kind: 'num', q: 'Marks: ' + list.join(', ') + '. What is the range?', a: String(mx - mn),
        steps: ['Highest: ' + mx + '.', 'Lowest: ' + mn + '.', 'Range = ' + mx + ' − ' + mn + ' = ' + (mx - mn)],
        trap: { i: 2, text: 'Range = ' + mx + ' + ' + mn + ' = ' + (mx + mn) } }; }
  ]), mix([
    function () { var n = ri(4, 7), m1 = ri(10, 40), m2 = m1 + pick([-3, -2, 2, 3, 4, 5]), x = (n + 1) * m2 - n * m1; if (x < 1) return byId('m-data').hard.gen();
      return { kind: 'num', q: 'The mean of ' + n + ' numbers is ' + m1 + '. One more number is added and the mean becomes ' + m2 + '. What number was added?', a: String(x),
        steps: ['Total before: ' + n + ' × ' + m1 + ' = ' + n * m1 + '.', 'Total after: ' + (n + 1) + ' × ' + m2 + ' = ' + (n + 1) * m2 + '.', 'Added: ' + (n + 1) * m2 + ' − ' + n * m1 + ' = ' + x],
        trap: { i: 2, text: 'Added: ' + m2 + ' − ' + m1 + ' = ' + (m2 - m1) } }; },
    function () { var b = ri(10, 20), g = ri(10, 20), mb = ri(55, 80), mg = ri(55, 85), tot = b * mb + g * mg, mean = +(tot / (b + g)).toFixed(2);
      if (Math.abs(mean * (b + g) - tot) > 1e-6) { g = b; tot = b * mb + g * mg; mean = +(tot / (b + g)).toFixed(2); }
      if (Math.abs(mean * (b + g) - tot) > 1e-6) return byId('m-data').hard.gen();
      return { kind: 'num', q: 'In a test, ' + b + ' boys scored a mean of ' + mb + ' and ' + g + ' girls scored a mean of ' + mg + '. What is the mean score of the whole class?', a: String(mean),
        steps: ['Boys’ total: ' + b + ' × ' + mb + ' = ' + b * mb + '. Girls’ total: ' + g + ' × ' + mg + ' = ' + g * mg + '.', 'Class total: ' + tot + ', for ' + (b + g) + ' children.', tot + ' ÷ ' + (b + g) + ' = ' + mean],
        trap: { i: 2, text: '(' + mb + ' + ' + mg + ') ÷ 2 = ' + (mb + mg) / 2 } }; },
    function () { var n = pick([10, 20, 5, 8]), m = ri(30, 60), right = ri(12, 49), wrong = +String(right).split('').reverse().join(''); if (wrong === right || String(right).length < 2) return byId('m-data').hard.gen();
      var fixed = +(m + (right - wrong) / n).toFixed(2);
      return { kind: 'num', q: 'The mean of ' + n + ' values was worked out as ' + m + '. Then someone noticed that ' + right + ' had been copied as ' + wrong + '. What is the correct mean?', a: String(fixed),
        steps: ['Wrong total: ' + n + ' × ' + m + ' = ' + n * m + '.', 'Correct total: ' + n * m + ' − ' + wrong + ' + ' + right + ' = ' + (n * m - wrong + right) + '.', 'Correct mean: ' + (n * m - wrong + right) + ' ÷ ' + n + ' = ' + fixed],
        trap: { i: 1, text: 'Correct total: ' + n * m + ' + ' + wrong + ' − ' + right + ' = ' + (n * m + wrong - right) + '.' } }; },
    function () { var sizes = [3, 4, 5, 6], f = sizes.map(function () { return ri(2, 8); }), list = []; sizes.forEach(function (s, i) { for (var k = 0; k < f[i]; k++) list.push(s); });
      var md = median(list);
      return { kind: 'num', q: 'Shoe sizes in a class: size 3 → ' + f[0] + ' children, size 4 → ' + f[1] + ', size 5 → ' + f[2] + ', size 6 → ' + f[3] + '. What is the median shoe size?', a: String(md),
        steps: ['There are ' + list.length + ' children. The middle ' + (list.length % 2 ? 'one is number ' + (list.length + 1) / 2 : 'two are numbers ' + list.length / 2 + ' and ' + (list.length / 2 + 1)) + '.', 'Count along the sizes in order until you reach the middle.', 'Median = ' + md],
        trap: { i: 1, text: 'The median is the middle size of 3, 4, 5, 6: 4.5.' } }; },
    function () { var n = ri(4, 6), m1 = ri(15, 40), out = ri(5, 60), m2 = (n * m1 - out) / (n - 1); if (m2 !== Math.floor(m2) || m2 < 1) { out = n * m1 - (n - 1) * (m1 + pick([-2, 2, 3])); m2 = (n * m1 - out) / (n - 1); }
      if (out < 1) return byId('m-data').hard.gen();
      return { kind: 'num', q: 'The mean of ' + n + ' numbers is ' + m1 + '. When one number is taken away, the mean of the rest is ' + m2 + '. Which number was taken away?', a: String(out),
        steps: ['Total before: ' + n + ' × ' + m1 + ' = ' + n * m1 + '.', 'Total after: ' + (n - 1) + ' × ' + m2 + ' = ' + (n - 1) * m2 + '.', 'Taken away: ' + n * m1 + ' − ' + (n - 1) * m2 + ' = ' + out],
        trap: { i: 1, text: 'Total after: ' + n + ' × ' + m2 + ' = ' + n * m2 + '.' } }; }
  ]));
  /* ================= Batch 3 helpers ================= */
  function dp(x, d) { return String(+x.toFixed(d === undefined ? 4 : d)); }
  function hm(H, M) { H = ((H % 24) + 24) % 24; return (H < 10 ? '0' : '') + H + ':' + (M < 10 ? '0' : '') + M; }
  function ampm(t) { var H = Math.floor(t / 60) % 24, M = t % 60, h12 = H % 12 || 12; return h12 + ':' + (M < 10 ? '0' : '') + M + (H < 12 ? ' a.m.' : ' p.m.'); }
  var NGON = { 3: 'triangle', 4: 'square', 5: 'pentagon', 6: 'hexagon', 7: 'heptagon', 8: 'octagon', 9: 'nonagon', 10: 'decagon', 12: 'dodecagon' };
  var NGONADJ = { 3: 'triangular', 4: 'square', 5: 'pentagonal', 6: 'hexagonal', 7: 'heptagonal', 8: 'octagonal' };

  /* ================= Points, Lines, Shapes & Circles ================= */
  function solid(n, pyr) { return pyr ? { f: n + 1, e: 2 * n, v: n + 1, name: NGONADJ[n] + ' pyramid' } : { f: n + 2, e: 3 * n, v: 2 * n, name: NGONADJ[n] + ' prism' }; }
  set('m-shapes', mix([
    function () { var n = ri(3, 8), pyr = Math.random() < 0.5, s = solid(n, pyr), w = pick(['faces', 'edges', 'vertices']), k = { faces: 'f', edges: 'e', vertices: 'v' }[w];
      return { kind: 'num', q: 'How many ' + w + ' does a ' + s.name + ' have?', a: String(s[k]),
        steps: ['The base is a ' + NGON[n] + ' with ' + n + ' sides.', pyr ? 'A pyramid has 1 base, ' + n + ' triangle faces meeting at the top, ' + n + ' base edges + ' + n + ' slanting edges, and ' + n + ' base corners + 1 top.' : 'A prism has 2 bases + ' + n + ' side faces, ' + n + ' edges on each base + ' + n + ' joining edges, and ' + n + ' corners on each base.', 'So ' + s[k] + ' ' + w + '.'],
        trap: { i: 1, text: pyr ? 'A pyramid has 2 bases like a prism.' : 'A prism has 1 base and ' + n + ' side faces.' } }; },
    function () { var a = ri(2, 5), b = ri(2, 5), c = ri(1, 4);
      return { kind: 'num', q: 'Sam counts all the edges on ' + a + ' cubes, ' + b + ' square pyramids and ' + c + ' triangular prisms. How many edges in total?', a: String(12 * a + 8 * b + 9 * c),
        steps: ['A cube has 12 edges, a square pyramid 8, a triangular prism 9.', a + ' × 12 + ' + b + ' × 8 + ' + c + ' × 9', '= ' + 12 * a + ' + ' + 8 * b + ' + ' + 9 * c + ' = ' + (12 * a + 8 * b + 9 * c)],
        trap: { i: 0, text: 'A cube has 8 edges, a square pyramid 5, a triangular prism 6.' } }; },
    function () { var r = ri(2, 12), n = ri(3, 6);
      return { kind: 'num', q: n + ' coins, each with a radius of ' + r + ' cm, are placed in a straight row, each touching the next. How long is the row (in cm)?', a: String(2 * r * n),
        steps: ['Each coin is one diameter wide: 2 × ' + r + ' = ' + 2 * r + ' cm.', n + ' coins: ' + n + ' × ' + 2 * r + ' = ' + 2 * r * n + ' cm'],
        trap: { i: 0, text: 'Each coin is one radius wide: ' + r + ' cm.' } }; },
    function () { var n = pick([5, 6, 8, 10]), s = ri(3, 15);
      return { kind: 'num', q: 'A regular ' + NGON[n] + ' has a perimeter of ' + n * s + ' cm. How long is one side (in cm)?', a: String(s),
        steps: ['A regular ' + NGON[n] + ' has ' + n + ' equal sides.', n * s + ' ÷ ' + n + ' = ' + s + ' cm'],
        trap: { i: 0, text: 'A ' + NGON[n] + ' has ' + (n - 1) + ' sides.' } }; }
  ]), mix([
    function () { var n = ri(4, 9);
      return { kind: 'num', q: n + ' dots are drawn on a page, with no three of them in a straight line. How many different line segments can you draw that join two dots?', a: String(n * (n - 1) / 2),
        steps: ['Each dot joins to the ' + (n - 1) + ' others: ' + n + ' × ' + (n - 1) + ' = ' + n * (n - 1) + '.', 'But that counts every segment twice (A to B and B to A).', n * (n - 1) + ' ÷ 2 = ' + n * (n - 1) / 2],
        trap: { i: 1, text: 'Every segment has been counted once, so the answer is ' + n * (n - 1) + '.' } }; },
    function () { var n = pick([5, 6, 7, 8, 9, 10, 12]);
      return { kind: 'num', q: 'A diagonal joins two corners of a polygon that are not next to each other. How many diagonals does ' + (n === 8 ? 'an ' : 'a ') + NGON[n] + ' (' + n + ' sides) have?', a: String(n * (n - 3) / 2),
        steps: ['From each corner you can’t go to itself or its 2 neighbours, so ' + (n - 3) + ' diagonals start there.', n + ' corners × ' + (n - 3) + ' = ' + n * (n - 3) + ', but each diagonal is counted from both ends.', n * (n - 3) + ' ÷ 2 = ' + n * (n - 3) / 2],
        trap: { i: 0, text: 'From each corner you can go to every other corner: ' + (n - 1) + ' diagonals.' } }; },
    function () { var n = ri(4, 8), pyr = Math.random() < 0.5, s = solid(n, pyr), want = pick(['faces', 'vertices']);
      return { kind: 'num', q: 'A ' + (pyr ? 'pyramid' : 'prism') + ' has ' + s.e + ' edges. How many ' + want + ' does it have?', a: String(want === 'faces' ? s.f : s.v),
        steps: [pyr ? 'A pyramid with an n-sided base has 2n edges, so n = ' + s.e + ' ÷ 2 = ' + n + '.' : 'A prism with an n-sided base has 3n edges, so n = ' + s.e + ' ÷ 3 = ' + n + '.', 'It is a ' + s.name + '.', want === 'faces' ? 'Faces: ' + (pyr ? n + ' + 1' : n + ' + 2') + ' = ' + s.f : 'Vertices: ' + (pyr ? n + ' + 1' : '2 × ' + n) + ' = ' + s.v],
        trap: { i: 0, text: pyr ? 'n = ' + s.e + ' ÷ 3' : 'n = ' + s.e + ' ÷ 2' } }; },
    function () { var n = ri(3, 8), pyr = Math.random() < 0.5, s = solid(n, pyr);
      return { kind: 'num', q: 'A solid has ' + s.f + ' flat faces and ' + s.v + ' vertices. How many edges does it have? (Hint: faces + vertices − edges = 2.)', a: String(s.e),
        steps: ['Faces + vertices − edges = 2.', s.f + ' + ' + s.v + ' − edges = 2, so edges = ' + (s.f + s.v) + ' − 2.', 'Edges = ' + s.e],
        trap: { i: 1, text: 'Edges = ' + s.f + ' + ' + s.v + ' + 2 = ' + (s.f + s.v + 2) } }; },
    function () { var r = ri(2, 9), n = ri(2, 5);
      return { kind: 'num', q: n + ' circles of radius ' + r + ' cm sit in a row inside a rectangle. They touch each other and the sides of the rectangle. What is the perimeter of the rectangle (in cm)?', a: String(2 * (2 * r * n + 2 * r)),
        steps: ['Length = ' + n + ' diameters = ' + n + ' × ' + 2 * r + ' = ' + 2 * r * n + ' cm.', 'Width = 1 diameter = ' + 2 * r + ' cm.', 'Perimeter = 2 × (' + 2 * r * n + ' + ' + 2 * r + ') = ' + 2 * (2 * r * n + 2 * r) + ' cm'],
        trap: { i: 0, text: 'Length = ' + n + ' radii = ' + r * n + ' cm.' } }; }
  ]));

  /* ================= Measurement & Time ================= */
  set('m-measure-time', mix([
    function () { var a = ri(1, 6), ag = ri(1, 19) * 50, b = ri(1, 4), bg = ri(1, 19) * 50, u = pick([['kg', 'g'], ['L', 'mL']]), tot = (a + b) * 1000 + ag + bg;
      return { kind: 'num', q: 'Add ' + a + ' ' + u[0] + ' ' + ag + ' ' + u[1] + ' and ' + b + ' ' + u[0] + ' ' + bg + ' ' + u[1] + '. Give your answer in ' + u[1] + '.', a: String(tot),
        steps: ['Change each to ' + u[1] + ': ' + (a * 1000 + ag) + ' and ' + (b * 1000 + bg) + '.', 'Add: ' + comma(a * 1000 + ag) + ' + ' + comma(b * 1000 + bg) + '.', '= ' + comma(tot) + ' ' + u[1]],
        trap: { i: 0, text: 'Change each to ' + u[1] + ': ' + (a * 100 + ag) + ' and ' + (b * 100 + bg) + '.' } }; },
    function () { var sh = ri(8, 15), sm = ri(1, 11) * 5, dur = ri(65 - sm, 170), st = sh * 60 + sm, en = st + dur;
      return { kind: 'num', q: 'A class starts at ' + hm(sh, sm) + ' and finishes at ' + hm(Math.floor(en / 60), en % 60) + '. How many minutes long is it?', a: String(dur),
        steps: ['Count on to the next hour: ' + hm(sh, sm) + ' → ' + hm(sh + 1, 0) + ' is ' + (60 - sm) + ' min.', 'From ' + hm(sh + 1, 0) + ' to ' + hm(Math.floor(en / 60), en % 60) + ' is ' + (en - (sh + 1) * 60) + ' min.', (60 - sm) + ' + ' + (en - (sh + 1) * 60) + ' = ' + dur + ' min'],
        trap: { i: 0, text: 'Subtract like normal numbers: ' + (Math.floor(en / 60) * 100 + en % 60) + ' − ' + (sh * 100 + sm) + ' = ' + (Math.floor(en / 60) * 100 + en % 60 - sh * 100 - sm) + '.' } }; },
    function () { var st = ri(7, 10) * 60 + ri(0, 11) * 5, dur = ri(70, 260), en = st + dur, w = ampm(en), wr = [ampm(en + 40), ampm(en - 40), ampm(en + 60)];
      return { kind: 'choice', q: 'A bus leaves at ' + ampm(st) + ' and the trip takes ' + Math.floor(dur / 60) + ' h ' + dur % 60 + ' min. When does it arrive?', opts: opts(w, wr.filter(function (x) { return x !== w; })), a: w,
        steps: ['Add the hours first: ' + ampm(st) + ' + ' + Math.floor(dur / 60) + ' h = ' + ampm(st + Math.floor(dur / 60) * 60) + '.', 'Then add ' + dur % 60 + ' min, crossing the hour if you need to.', 'It arrives at ' + w + '.'],
        trap: { i: 1, text: 'Add the minutes as if an hour had 100 minutes.' } }; },
    function () { var u = pick([['km', 'm', 1000], ['kg', 'g', 1000], ['L', 'mL', 1000]]), x = ri(101, 4999) / 1000, y = ri(150, 950); if (Math.round(x * 1000) === y) return byId('m-measure-time').gen();
      return { kind: 'num', q: 'Which is more, and by how many ' + u[1] + '? ' + dp(x, 3) + ' ' + u[0] + ' or ' + comma(y) + ' ' + u[1] + '. Give the difference in ' + u[1] + '.', a: String(Math.abs(Math.round(x * 1000) - y)),
        steps: ['Change ' + dp(x, 3) + ' ' + u[0] + ' to ' + u[1] + ': × 1,000 = ' + comma(Math.round(x * 1000)) + ' ' + u[1] + '.', 'Compare ' + comma(Math.round(x * 1000)) + ' and ' + comma(y) + '.', 'Difference = ' + Math.abs(Math.round(x * 1000) - y) + ' ' + u[1]],
        trap: { i: 0, text: 'Change ' + dp(x, 3) + ' ' + u[0] + ' to ' + u[1] + ': × 100 = ' + Math.round(x * 100) + ' ' + u[1] + '.' } }; }
  ]), mix([
    function () { var st = ri(19, 23) * 60 + ri(0, 11) * 5, dur = ri(1500 - st, 1920 - st), en = (st + dur) % 1440;
      return { kind: 'num', q: 'A night train leaves at ' + hm(Math.floor(st / 60), st % 60) + ' and arrives at ' + hm(Math.floor(en / 60), en % 60) + ' the next morning. How many minutes is the journey?', a: String(dur),
        steps: ['From ' + hm(Math.floor(st / 60), st % 60) + ' to midnight (24:00) is ' + (1440 - st) + ' min.', 'From midnight to ' + hm(Math.floor(en / 60), en % 60) + ' is ' + en + ' min.', (1440 - st) + ' + ' + en + ' = ' + dur + ' min'],
        trap: { i: 0, text: 'From ' + hm(Math.floor(st / 60), st % 60) + ' to midnight is ' + (2400 - (Math.floor(st / 60) * 100 + st % 60)) + ' min.' } }; },
    function () { var r = pick([200, 250, 400, 500]), s = pick([10, 12, 15, 20, 30]), k = 60 / gcd(s, 60) * ri(1, 4), L = k * r / 1000;
      if (L !== Math.round(L * 10) / 10) return byId('m-measure-time').hard.gen();
      return { kind: 'num', q: 'A tap drips ' + r + ' mL of water every ' + s + ' seconds. How many minutes will it take to fill a ' + dp(L, 1) + ' L bucket?', a: String(k * s / 60),
        steps: [dp(L, 1) + ' L = ' + comma(L * 1000) + ' mL.', comma(L * 1000) + ' ÷ ' + r + ' = ' + k + ' lots of ' + s + ' seconds = ' + k * s + ' seconds.', k * s + ' ÷ 60 = ' + k * s / 60 + ' minutes'],
        trap: { i: 0, text: dp(L, 1) + ' L = ' + comma(L * 100) + ' mL.' } }; },
    function () { var g = ri(2, 6), hrs = ri(5, 12), st = ri(6, 9) * 60, shown = st + hrs * 60 + g * hrs, w = ampm(shown), right = ampm(st + hrs * 60);
      return { kind: 'choice', q: 'A clock gains ' + g + ' minutes every hour. Riya sets it to the right time at ' + ampm(st) + ' and looks at it again when the real time is ' + right + '. What time does the clock show then?', opts: opts(w, [right, ampm(shown - g * hrs + g), ampm(st + hrs * 60 - g * hrs)]), a: w,
        steps: ['From ' + ampm(st) + ' to ' + right + ' is ' + hrs + ' hours.', 'It gains ' + g + ' × ' + hrs + ' = ' + g * hrs + ' minutes.', right + ' + ' + g * hrs + ' min = ' + w],
        trap: { i: 2, text: right + ' − ' + g * hrs + ' min, because it gains time' } }; },
    function () { var cap = ri(3, 9) * 1000 + pick([0, 500]), pk = pick([300, 350, 400, 450, 600, 650, 700, 750, 800]), n = Math.floor(cap / pk), left = cap - n * pk;
      if (!left) return byId('m-measure-time').hard.gen();
      return { kind: 'num', q: 'A box can hold ' + dp(cap / 1000, 1) + ' kg. Rice packets weigh ' + pk + ' g each. After packing as many whole packets as fit, how many grams of space are left?', a: String(left),
        steps: [dp(cap / 1000, 1) + ' kg = ' + comma(cap) + ' g.', comma(cap) + ' ÷ ' + pk + ' = ' + n + ' packets (' + comma(n * pk) + ' g).', comma(cap) + ' − ' + comma(n * pk) + ' = ' + left + ' g left'],
        trap: { i: 2, text: 'The answer is the number of packets: ' + n } }; },
    function () { var MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
      var m = ri(0, 10), d1 = ri(DAYS[m] - 14, DAYS[m]), d2 = ri(1, 20), total = DAYS[m] - d1 + 1 + d2;
      return { kind: 'num', q: 'A holiday camp runs from ' + d1 + ' ' + MON[m] + ' to ' + d2 + ' ' + MON[m + 1] + ', counting both the first and last day. How many days is that? (' + MON[m] + ' has ' + DAYS[m] + ' days.)', a: String(total),
        steps: ['Days in ' + MON[m] + ' from the ' + E_ord(d1) + ': ' + DAYS[m] + ' − ' + d1 + ' + 1 = ' + (DAYS[m] - d1 + 1) + '.', 'Days in ' + MON[m + 1] + ': ' + d2 + '.', (DAYS[m] - d1 + 1) + ' + ' + d2 + ' = ' + total],
        trap: { i: 0, text: 'Days in ' + MON[m] + ': ' + DAYS[m] + ' − ' + d1 + ' = ' + (DAYS[m] - d1) + '.' } }; }
  ]));

  /* ================= Perimeter & Area ================= */
  set('m-perimeter-area', mix([
    function () { var s = ri(4, 20);
      return { kind: 'num', q: 'A square has a perimeter of ' + 4 * s + ' cm. What is its area (in cm²)?', a: String(s * s),
        steps: ['All 4 sides are equal: side = ' + 4 * s + ' ÷ 4 = ' + s + ' cm.', 'Area = ' + s + ' × ' + s, '= ' + s * s + ' cm²'],
        trap: { i: 0, text: 'Side = ' + 4 * s + ' ÷ 2 = ' + 2 * s + ' cm.' } }; },
    function () { var l = ri(8, 30), w = ri(3, l - 1);
      return { kind: 'num', q: 'A rectangle has a perimeter of ' + 2 * (l + w) + ' m. Its length is ' + l + ' m. What is its width (in m)?', a: String(w),
        steps: ['Length + width = half the perimeter = ' + (l + w) + ' m.', 'Width = ' + (l + w) + ' − ' + l + ' = ' + w + ' m'],
        trap: { i: 0, text: 'Width = ' + 2 * (l + w) + ' − ' + l + ' = ' + (2 * (l + w) - l) + ' m.' } }; },
    function () { var L = ri(8, 16), W = ri(6, 12), a = ri(2, L - 3), b = ri(2, W - 3);
      return { kind: 'num', q: 'A ' + L + ' m × ' + W + ' m rectangle of land has a ' + a + ' m × ' + b + ' m rectangular piece cut out of one corner, leaving an L-shape. What is the area of the L-shape (in m²)?', a: String(L * W - a * b),
        steps: ['Whole rectangle: ' + L + ' × ' + W + ' = ' + L * W + ' m².', 'Cut-out: ' + a + ' × ' + b + ' = ' + a * b + ' m².', L * W + ' − ' + a * b + ' = ' + (L * W - a * b) + ' m²'],
        trap: { i: 2, text: L * W + ' + ' + a * b + ' = ' + (L * W + a * b) + ' m²' } }; },
    function () { var t = pick([20, 25, 50]), a = ri(2, 6) * 100, b = ri(2, 5) * 100; if (a % t || b % t) return byId('m-perimeter-area').gen();
      return { kind: 'num', q: 'A floor is ' + a / 100 + ' m by ' + b / 100 + ' m. It is covered with square tiles of side ' + t + ' cm. How many tiles are needed?', a: String(a / t * b / t),
        steps: ['Change to cm: ' + a + ' cm by ' + b + ' cm.', 'Tiles along: ' + a + ' ÷ ' + t + ' = ' + a / t + '; tiles across: ' + b + ' ÷ ' + t + ' = ' + b / t + '.', a / t + ' × ' + b / t + ' = ' + a / t * b / t + ' tiles'],
        trap: { i: 0, text: 'Keep metres and centimetres as they are: ' + a / 100 + ' ÷ ' + t + '.' } }; }
  ]), mix([
    function () { var L = ri(6, 20), W = ri(4, 12), p = ri(1, 3), big = (L + 2 * p) * (W + 2 * p);
      return { kind: 'num', q: 'A garden is ' + L + ' m by ' + W + ' m. A path ' + p + ' m wide goes all the way round the outside. What is the area of the path (in m²)?', a: String(big - L * W),
        steps: ['The big rectangle (garden + path) is ' + (L + 2 * p) + ' m by ' + (W + 2 * p) + ' m, because the path adds ' + p + ' m on BOTH sides.', 'Big area: ' + big + ' m². Garden: ' + L * W + ' m².', 'Path = ' + big + ' − ' + L * W + ' = ' + (big - L * W) + ' m²'],
        trap: { i: 0, text: 'The big rectangle is ' + (L + p) + ' m by ' + (W + p) + ' m.' } }; },
    function () { var L = ri(9, 20), W = ri(7, 14), a = ri(2, L - 4), b = ri(2, W - 4);
      return { kind: 'num', q: 'An L-shape is made by cutting a ' + a + ' cm × ' + b + ' cm rectangle out of one corner of a ' + L + ' cm × ' + W + ' cm rectangle. What is the perimeter of the L-shape (in cm)?', a: String(2 * (L + W)),
        steps: ['The two new inside edges (' + a + ' cm and ' + b + ' cm) replace the two missing outside pieces of the same length.', 'So the perimeter is the same as the whole rectangle.', '2 × (' + L + ' + ' + W + ') = ' + 2 * (L + W) + ' cm'],
        trap: { i: 1, text: 'So take away the cut sides: ' + 2 * (L + W) + ' − ' + a + ' − ' + b + ' = ' + (2 * (L + W) - a - b) + ' cm.' } }; },
    function () { var s = ri(7, 25), P = 2 * s, x = Math.floor(s / 2), y = s - x;
      return { kind: 'num', q: 'A rectangle has a perimeter of ' + P + ' cm, and its sides are whole numbers of cm. What is the biggest area it can have (in cm²)?', a: String(x * y),
        steps: ['Length + width = ' + s + ' cm.', 'The area is biggest when the sides are as close as possible: ' + x + ' and ' + y + '.', x + ' × ' + y + ' = ' + x * y + ' cm²'],
        trap: { i: 1, text: 'The area is biggest when it is long and thin: 1 and ' + (s - 1) + '.' } }; },
    function () { var n = ri(3, 9), s = ri(2, 9);
      return { kind: 'num', q: n + ' squares, each with sides of ' + s + ' cm, are placed side by side in a row to make one long rectangle. What is the perimeter of the rectangle (in cm)?', a: String(2 * (n * s + s)),
        steps: ['The rectangle is ' + n + ' × ' + s + ' = ' + n * s + ' cm long and ' + s + ' cm wide.', 'The sides where squares touch are inside, so they don’t count.', '2 × (' + n * s + ' + ' + s + ') = ' + 2 * (n * s + s) + ' cm'],
        trap: { i: 1, text: 'Add up all the squares’ perimeters: ' + n + ' × ' + 4 * s + ' = ' + 4 * n * s + ' cm.' } }; },
    function () { var k = ri(2, 5), w = ri(2, 9), P = 2 * (k * w + w);
      return { kind: 'num', q: 'A rectangle’s length is ' + k + ' times its width. Its perimeter is ' + P + ' cm. What is its area (in cm²)?', a: String(k * w * w),
        steps: ['Perimeter = 2 × (' + k + ' widths + 1 width) = ' + 2 * (k + 1) + ' widths.', 'Width = ' + P + ' ÷ ' + 2 * (k + 1) + ' = ' + w + ' cm, length = ' + k * w + ' cm.', 'Area = ' + k * w + ' × ' + w + ' = ' + k * w * w + ' cm²'],
        trap: { i: 0, text: 'Perimeter = ' + k + ' widths + 1 width = ' + (k + 1) + ' widths.' } }; }
  ]));

  /* ================= Area of Shapes & Volume ================= */
  set('m-area-volume', mix([
    function () { var b = ri(4, 20), h = ri(3, 15);
      return { kind: 'num', q: 'A triangle has an area of ' + b * h / 2 + ' cm² and a base of ' + b + ' cm. What is its height (in cm)?', a: String(h),
        steps: ['Area = ½ × base × height, so base × height = 2 × ' + b * h / 2 + ' = ' + b * h + '.', 'Height = ' + b * h + ' ÷ ' + b + ' = ' + h + ' cm'],
        trap: { i: 0, text: 'Height = ' + b * h / 2 + ' ÷ ' + b + ' (forget the ½).' } }; },
    function () { var l = ri(3, 15), w = ri(2, 10), h = ri(2, 12), v = l * w * h;
      return { kind: 'num', q: 'A box has a volume of ' + v + ' cm³. It is ' + l + ' cm long and ' + w + ' cm wide. How tall is it (in cm)?', a: String(h),
        steps: ['Volume = length × width × height.', 'Length × width = ' + l + ' × ' + w + ' = ' + l * w + '.', 'Height = ' + v + ' ÷ ' + l * w + ' = ' + h + ' cm'],
        trap: { i: 1, text: 'Length + width = ' + (l + w) + ', so height = ' + v + ' ÷ ' + (l + w) + '.' } }; },
    function () { var w = ri(4, 12) * 2, h1 = ri(3, 10), h2 = ri(2, 8);
      return { kind: 'num', q: 'A house shape is a rectangle ' + w + ' cm wide and ' + h1 + ' cm tall with a triangle roof on top. The roof has the same base and is ' + h2 + ' cm tall. What is the total area (in cm²)?', a: String(w * h1 + w * h2 / 2),
        steps: ['Rectangle: ' + w + ' × ' + h1 + ' = ' + w * h1 + ' cm².', 'Triangle: ½ × ' + w + ' × ' + h2 + ' = ' + w * h2 / 2 + ' cm².', 'Total: ' + (w * h1 + w * h2 / 2) + ' cm²'],
        trap: { i: 1, text: 'Triangle: ' + w + ' × ' + h2 + ' = ' + w * h2 + ' cm².' } }; },
    function () { var l = ri(2, 6) * 10, w = ri(1, 5) * 10, h = ri(1, 4) * 10, v = l * w * h;
      return { kind: 'num', q: 'A fish tank is ' + l + ' cm long, ' + w + ' cm wide and ' + h + ' cm tall. How many litres of water does it hold when full? (1 litre = 1,000 cm³)', a: dp(v / 1000),
        steps: ['Volume = ' + l + ' × ' + w + ' × ' + h + ' = ' + comma(v) + ' cm³.', '1 L = 1,000 cm³.', comma(v) + ' ÷ 1,000 = ' + dp(v / 1000) + ' L'],
        trap: { i: 1, text: '1 L = 100 cm³.' } }; }
  ]), mix([
    function () { var s = pick([2, 3, 4, 5]), a = ri(2, 6), b = ri(2, 5), c = ri(1, 4);
      return { kind: 'num', q: 'A box is ' + a * s + ' cm by ' + b * s + ' cm by ' + c * s + ' cm. How many cubes with ' + s + ' cm sides can be packed inside it?', a: String(a * b * c),
        steps: ['Along each edge: ' + a * s + ' ÷ ' + s + ' = ' + a + ', ' + b * s + ' ÷ ' + s + ' = ' + b + ', ' + c * s + ' ÷ ' + s + ' = ' + c + '.', a + ' × ' + b + ' × ' + c + ' = ' + a * b * c + ' cubes'],
        trap: { i: 0, text: 'Divide the box’s volume ' + a * b * c * s * s * s + ' by ' + s + ' (the side, not the cube’s volume).' } }; },
    function () { var l = ri(2, 6) * 10, w = ri(2, 5) * 10, rise = ri(1, 6), v = l * w * rise;
      return { kind: 'num', q: 'A tank has a base ' + l + ' cm long and ' + w + ' cm wide. When a stone is dropped in, the water rises by ' + rise + ' cm. What is the volume of the stone (in cm³)?', a: String(v),
        steps: ['The stone pushes up a layer of water the same size as itself.', 'That layer is ' + l + ' × ' + w + ' × ' + rise + '.', '= ' + comma(v) + ' cm³'],
        trap: { i: 1, text: 'That layer is ' + l + ' × ' + w + ' = ' + l * w + ', ignore the rise.' } }; },
    function () { var r = pick([7, 14]), R = r + pick([7, 14]);
      return { kind: 'num', q: 'A round table top has a radius of ' + R + ' cm. A circle of radius ' + r + ' cm is cut from its middle. Using π = 22/7, what area is left (in cm²)?', a: String(22 * (R * R - r * r) / 7),
        steps: ['Big circle: {22/7} × ' + R + ' × ' + R + ' = ' + 22 * R * R / 7 + ' cm².', 'Hole: {22/7} × ' + r + ' × ' + r + ' = ' + 22 * r * r / 7 + ' cm².', 'Left: ' + 22 * R * R / 7 + ' − ' + 22 * r * r / 7 + ' = ' + 22 * (R * R - r * r) / 7 + ' cm²'],
        trap: { i: 2, text: 'Left: {22/7} × (' + R + ' − ' + r + ') × (' + R + ' − ' + r + ') = ' + 22 * (R - r) * (R - r) / 7 + ' cm²' } }; },
    function () { var r = pick([14, 28]);
      return { kind: 'num', q: 'A square card has sides of ' + r + ' cm. A quarter circle with radius ' + r + ' cm, centred on one corner, is cut away. Using π = 22/7, what area of card is left (in cm²)?', a: String(3 * r * r / 14),
        steps: ['Square: ' + r + ' × ' + r + ' = ' + r * r + ' cm².', 'Quarter circle: ¼ × {22/7} × ' + r + ' × ' + r + ' = ' + 22 * r * r / 28 + ' cm².', r * r + ' − ' + 22 * r * r / 28 + ' = ' + 3 * r * r / 14 + ' cm²'],
        trap: { i: 1, text: 'Quarter circle: {22/7} × ' + r + ' × ' + r + ' = ' + 22 * r * r / 7 + ' cm².' } }; },
    function () { var l = ri(4, 12), w = ri(3, 9), h = ri(2, 8), lid = Math.random() < 0.5, A = lid ? 2 * (l * w + l * h + w * h) : l * w + 2 * l * h + 2 * w * h;
      return { kind: 'num', q: 'A box ' + (lid ? 'with a lid' : 'with NO lid') + ' is ' + l + ' cm long, ' + w + ' cm wide and ' + h + ' cm tall. How much card (in cm²) is needed to make it?', a: String(A),
        steps: [lid ? 'Top and bottom: 2 × ' + l + ' × ' + w + ' = ' + 2 * l * w + '.' : 'Bottom only: ' + l + ' × ' + w + ' = ' + l * w + '.', 'Front and back: 2 × ' + l + ' × ' + h + ' = ' + 2 * l * h + '. Two ends: 2 × ' + w + ' × ' + h + ' = ' + 2 * w * h + '.', 'Total = ' + A + ' cm²'],
        trap: { i: 0, text: 'Multiply length × width × height: ' + l * w * h + '.' } }; },
    function () { var s = ri(2, 6), k = pick([2, 3]);
      return { kind: 'num', q: 'A cube has a volume of ' + s * s * s + ' cm³. A second cube has sides ' + k + ' times as long. What is the volume of the second cube (in cm³)?', a: String(Math.pow(k * s, 3)),
        steps: ['First cube’s side: ' + s + ' cm (because ' + s + ' × ' + s + ' × ' + s + ' = ' + s * s * s + ').', 'Second cube’s side: ' + k * s + ' cm.', k * s + ' × ' + k * s + ' × ' + k * s + ' = ' + Math.pow(k * s, 3) + ' cm³'],
        trap: { i: 2, text: k + ' × ' + s * s * s + ' = ' + k * s * s * s + ' cm³' } }; },
    function () { var a = ri(3, 12), b = a + ri(2, 10), h = ri(2, 8) * 2, A = (a + b) * h / 2;
      return { kind: 'num', q: 'A trapezium has an area of ' + A + ' cm² and a height of ' + h + ' cm. One parallel side is ' + a + ' cm. How long is the other parallel side (in cm)?', a: String(b),
        steps: ['Area = ½ × (a + b) × h, so a + b = 2 × ' + A + ' ÷ ' + h + ' = ' + (a + b) + '.', 'Other side = ' + (a + b) + ' − ' + a + ' = ' + b + ' cm'],
        trap: { i: 0, text: 'a + b = ' + A + ' ÷ ' + h + ' (forget the ½).' } }; }
  ]));

  /* ================= Decimals ================= */
  set('m-decimals', mix([
    function () { var a = ri(120, 990) / 100, b = ri(11, 99) / 10, c = ri(101, 999) / 1000, ans = a + b - c;
      return { kind: 'num', q: 'Work out ' + dp(a) + ' + ' + dp(b) + ' − ' + dp(c) + '.', a: dp(ans, 3),
        steps: ['Line up the points; write them all with 3 places: ' + a.toFixed(3) + ', ' + b.toFixed(3) + ', ' + c.toFixed(3) + '.', a.toFixed(3) + ' + ' + b.toFixed(3) + ' = ' + (a + b).toFixed(3) + '.', (a + b).toFixed(3) + ' − ' + c.toFixed(3) + ' = ' + dp(ans, 3)],
        trap: { i: 0, text: 'Line up the last digits on the right.' } }; },
    function () { var d = ri(1, 9), e = ri(1, 9); while (e === d) e = ri(1, 9);
      var list = [d / 10, d / 100, (d * 10 + d) / 100, (d * 100 + e) / 1000, (d * 10 + e) / 100].map(function (x) { return dp(x, 3); }), want = pick(['biggest', 'smallest']);
      var sorted = list.slice().sort(function (x, y) { return +x - +y; }), ans = want === 'biggest' ? sorted[sorted.length - 1] : sorted[0];
      return { kind: 'choice', q: 'Which of these is the ' + want + '?', opts: opts(ans, shuffle(list.filter(function (x) { return x !== ans; })).slice(0, 3)), a: ans,
        steps: ['Write them all with 3 decimal places.', 'Compare the tenths first, then hundredths, then thousandths.', 'The ' + want + ' is ' + ans + '.'],
        trap: { i: 0, text: 'The one with the most digits is the biggest.' } }; },
    function () { var digs = digitsOf(5, true); if (!digs[0] || !digs[2] || !digs[3] || !digs[4]) return byId('m-decimals').gen(); var k = ri(2, 4), n = (digs[0] * 10 + digs[1]) + (digs[2] * 100 + digs[3] * 10 + digs[4]) / 1000, d = digs[k], val = d / Math.pow(10, k - 1);
      var nm = ['', '', 'tenths', 'hundredths', 'thousandths'][k];
      return { kind: 'num', q: 'In ' + n.toFixed(3) + ', what is the value of the digit ' + d + '?', a: dp(val, 3),
        steps: ['The digit ' + d + ' is in the ' + nm + ' place.', 'Its value is ' + d + ' ' + nm + ' = ' + dp(val, 3) + '.'],
        trap: { i: 0, text: 'The digit ' + d + ' is in the ' + (k === 2 ? 'tens' : k === 3 ? 'hundreds' : 'thousands') + ' place.' } }; },
    function () { var x = ri(5000, 25000) / 100, y = ri(2000, 15000) / 100, note = x + y < 400 ? 500 : 1000;
      return { kind: 'num', q: 'Meera buys a bag for ₹' + x.toFixed(2) + ' and a book for ₹' + y.toFixed(2) + '. She pays with a ₹' + note + ' note. How much change does she get (in ₹)?', a: dp(note - x - y, 2),
        steps: ['Total: ' + x.toFixed(2) + ' + ' + y.toFixed(2) + ' = ' + (x + y).toFixed(2) + '.', note + '.00 − ' + (x + y).toFixed(2) + ' = ' + (note - x - y).toFixed(2) + '.', 'Change: ₹' + (note - x - y).toFixed(2)],
        trap: { i: 1, text: note + ' − ' + (x + y).toFixed(2) + ': take the paise away from 0, giving ' + (note - Math.floor(x + y)).toFixed(2) + '.' } }; }
  ]), mix([
    function () { var w = ri(1, 9), t = ri(1, 8), gap = pick([1, 2, 3]), lo = w + t / 10, hi = lo + gap / 10;
      return { kind: 'num', q: 'How many numbers with exactly 2 decimal places are bigger than ' + dp(lo) + ' but smaller than ' + dp(hi) + '?', a: String(gap * 10 - 1),
        steps: ['Write the ends with 2 places: ' + lo.toFixed(2) + ' and ' + hi.toFixed(2) + '.', 'Count the hundredths between them: ' + (lo + 0.01).toFixed(2) + ' up to ' + (hi - 0.01).toFixed(2) + '.', 'That is ' + (gap * 10 - 1) + ' numbers.'],
        trap: { i: 1, text: 'Count from ' + lo.toFixed(2) + ' to ' + hi.toFixed(2) + ', including both ends: ' + (gap * 10 + 1) + '.' } }; },
    function () { var w = ri(10, 99), t = ri(0, 9), want = pick(['smallest', 'largest']), x = w + t / 10, ans = want === 'smallest' ? x - 0.05 : x + 0.04;
      return { kind: 'num', q: 'A number with 2 decimal places rounds to ' + x.toFixed(1) + ' (to 1 decimal place). What is the ' + want + ' it could be?', a: ans.toFixed(2),
        steps: ['Numbers from ' + (x - 0.05).toFixed(2) + ' up to ' + (x + 0.04).toFixed(2) + ' round to ' + x.toFixed(1) + '.', want === 'smallest' ? (x - 0.05).toFixed(2) + ' rounds UP to ' + x.toFixed(1) + '.' : (x + 0.05).toFixed(2) + ' would round up to ' + (x + 0.1).toFixed(1) + ', so stop one before.', 'The ' + want + ' is ' + ans.toFixed(2) + '.'],
        trap: { i: 0, text: 'Numbers from ' + x.toFixed(2) + ' up to ' + (x + 0.09).toFixed(2) + ' round to ' + x.toFixed(1) + '.' } }; },
    function () { var a = ri(100, 999), b = ri(100, 999), s = a + b, hide = ri(1, 2), d = Math.floor(a / Math.pow(10, 2 - hide)) % 10;
      var A = String(a), shown = A.slice(0, hide) + '?' + A.slice(hide + 1);
      return { kind: 'num', q: 'Find the missing digit: ' + shown.charAt(0) + '.' + shown.slice(1) + ' + ' + (b / 100).toFixed(2) + ' = ' + (s / 100).toFixed(2), a: String(d),
        steps: ['Undo the adding: ' + (s / 100).toFixed(2) + ' − ' + (b / 100).toFixed(2) + ' = ' + (a / 100).toFixed(2) + '.', 'Match it to ' + shown.charAt(0) + '.' + shown.slice(1) + '.', 'The missing digit is ' + d + '.'],
        trap: { i: 0, text: 'Undo the adding: ' + (s / 100).toFixed(2) + ' + ' + (b / 100).toFixed(2) + ' = ' + ((s + b) / 100).toFixed(2) + '.' } }; },
    function () { var d = ri(1, 9), other = function () { var x; do { x = ri(1, 9); } while (x === d); return x; }, inOnes = Math.random() < 0.5;
      var s1 = inOnes ? other() + '' + d + '.' + other() : other() + '' + other() + '.' + d, s2 = other() + '.' + other() + other() + d, v1 = inOnes ? 1 : 0.1, ratio = inOnes ? 1000 : 100;
      return { kind: 'num', q: 'The digit ' + d + ' is in both ' + s1 + ' and ' + s2 + '. How many times bigger is its value in the first number than in the second?', a: String(ratio),
        steps: ['In ' + s1 + ', the ' + d + ' is worth ' + dp(d * v1, 3) + ' (' + (inOnes ? 'ones' : 'tenths') + ').', 'In ' + s2 + ', the ' + d + ' is worth ' + dp(d / 1000, 3) + ' (thousandths).', 'Each place to the left is 10 times bigger: ' + dp(d * v1, 3) + ' ÷ ' + dp(d / 1000, 3) + ' = ' + ratio],
        trap: { i: 2, text: 'They are the same digit, so the same value: 1 time.' } }; },
    function () { var a = ri(150, 400) / 100, step = pick([0.15, 0.25, 0.35, 0.45]), n = ri(6, 10), ans = a + (n - 1) * step;
      return { kind: 'num', q: 'A pattern goes ' + [0, 1, 2, 3].map(function (i) { return dp(a + i * step, 2); }).join(', ') + ', … What is the ' + E_ord(n) + ' number?', a: dp(ans, 2),
        steps: ['Each step adds ' + step + '.', 'From the 1st to the ' + E_ord(n) + ' number is ' + (n - 1) + ' steps: ' + (n - 1) + ' × ' + step + ' = ' + dp((n - 1) * step, 2) + '.', dp(a, 2) + ' + ' + dp((n - 1) * step, 2) + ' = ' + dp(ans, 2)],
        trap: { i: 1, text: 'From the 1st to the ' + E_ord(n) + ' is ' + n + ' steps: ' + dp(n * step, 2) + '.' } }; },
    function () { var L = ri(80, 200) / 10, p1 = ri(150, 400) / 100, p2 = ri(150, 400) / 100, p3 = L - p1 - p2, ps = [p1, p2, p3], lo = Math.min.apply(null, ps), hi = Math.max.apply(null, ps);
      if (p3 < 1) return byId('m-decimals').hard.gen();
      return { kind: 'num', q: 'A ' + dp(L) + ' m rope is cut into 3 pieces. Two of them are ' + p1.toFixed(2) + ' m and ' + p2.toFixed(2) + ' m. How much longer is the longest piece than the shortest (in m)?', a: dp(hi - lo, 2),
        steps: ['Third piece: ' + L.toFixed(2) + ' − ' + p1.toFixed(2) + ' − ' + p2.toFixed(2) + ' = ' + p3.toFixed(2) + ' m.', 'Longest ' + hi.toFixed(2) + ', shortest ' + lo.toFixed(2) + '.', hi.toFixed(2) + ' − ' + lo.toFixed(2) + ' = ' + dp(hi - lo, 2) + ' m'],
        trap: { i: 1, text: 'Compare only the two pieces given: ' + Math.max(p1, p2).toFixed(2) + ' and ' + Math.min(p1, p2).toFixed(2) + '.' } }; }
  ]));
  function E_ord(n) { var s = ['th', 'st', 'nd', 'rd'], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); }

  /* ================= Angles & Triangles ================= */
  set('m-angles', mix([
    function () { var apex = pick([ri(10, 85) * 2, ri(10, 80) * 2]), base = (180 - apex) / 2, giveApex = Math.random() < 0.5;
      return giveApex ? { kind: 'num', q: 'In an isosceles triangle, the angle between the two equal sides is ' + apex + '°. What is each of the other two angles (in degrees)?', a: String(base),
          steps: ['The other two angles are equal.', 'Together they make 180 − ' + apex + ' = ' + (180 - apex) + '°.', 'Each is ' + (180 - apex) + ' ÷ 2 = ' + base + '°'],
          trap: { i: 1, text: 'Together they make 360 − ' + apex + ' = ' + (360 - apex) + '°.' } }
        : { kind: 'num', q: 'In an isosceles triangle, the two equal angles are each ' + base + '°. What is the third angle (in degrees)?', a: String(apex),
          steps: ['The two equal angles add to 2 × ' + base + ' = ' + 2 * base + '°.', '180 − ' + 2 * base + ' = ' + apex + '°'],
          trap: { i: 0, text: 'The two equal angles add to ' + base + '° (count it once).' } }; },
    function () { var a = ri(25, 155);
      return { kind: 'num', q: 'Two straight lines cross. One of the four angles is ' + a + '°. What is the angle right next to it (in degrees)?', a: String(180 - a),
        steps: ['Angles next to each other on a straight line add up to 180°.', '180 − ' + a + ' = ' + (180 - a) + '°'],
        trap: { i: 0, text: 'The angle next to it is vertically opposite, so it is equal: ' + a + '°.' } }; },
    function () { var x1 = ri(60, 120), x2 = ri(60, 120), x3 = ri(50, 110), last = 360 - x1 - x2 - x3; if (last < 30 || last > 170) return byId('m-angles').gen();
      return { kind: 'num', q: 'A quadrilateral has angles of ' + x1 + '°, ' + x2 + '° and ' + x3 + '°. What is the fourth angle (in degrees)?', a: String(last),
        steps: ['A quadrilateral splits into 2 triangles, so its angles add to 360°.', '360 − ' + x1 + ' − ' + x2 + ' − ' + x3 + ' = ' + last + '°'],
        trap: { i: 0, text: 'Its angles add up to 180°, like a triangle.' } }; },
    function () { var a = ri(30, 80), b = ri(30, 90); if (a + b > 160) return byId('m-angles').gen();
      return { kind: 'num', q: 'One side of a triangle is extended. The two inside angles NOT next to the new outside angle are ' + a + '° and ' + b + '°. What is the outside (exterior) angle (in degrees)?', a: String(a + b),
        steps: ['The third inside angle is 180 − ' + a + ' − ' + b + ' = ' + (180 - a - b) + '°.', 'It sits on a straight line with the outside angle: 180 − ' + (180 - a - b) + '.', '= ' + (a + b) + '° (the two far angles added together).'],
        trap: { i: 1, text: 'The outside angle equals the third inside angle: ' + (180 - a - b) + '°.' } }; }
  ]), mix([
    function () { var r; do { r = [ri(1, 9), ri(1, 9), ri(1, 9)]; } while (180 % (r[0] + r[1] + r[2]) || r[0] === r[1] && r[1] === r[2]);
      var s = r[0] + r[1] + r[2], u = 180 / s, mx = Math.max.apply(null, r) * u;
      return { kind: 'num', q: 'The angles of a triangle are in the ratio ' + r.join(' : ') + '. What is the largest angle (in degrees)?', a: String(mx),
        steps: ['Total parts: ' + r.join(' + ') + ' = ' + s + '.', 'One part = 180 ÷ ' + s + ' = ' + u + '°.', 'Largest = ' + Math.max.apply(null, r) + ' × ' + u + ' = ' + mx + '°'],
        trap: { i: 1, text: 'One part = 360 ÷ ' + s + ' = ' + 360 / s + '°.' } }; },
    function () { var n = pick([5, 6, 8, 9, 10, 12]), ang = (n - 2) * 180 / n, back = Math.random() < 0.5;
      return back ? { kind: 'num', q: 'Each inside angle of a regular polygon is ' + ang + '°. How many sides does it have?', a: String(n),
          steps: ['Each outside angle = 180 − ' + ang + ' = ' + (180 - ang) + '°.', 'The outside angles of any polygon add up to 360°.', '360 ÷ ' + (180 - ang) + ' = ' + n + ' sides'],
          trap: { i: 1, text: 'The outside angles add up to 180°.' } }
        : { kind: 'num', q: 'What is the size of each inside angle of ' + (n === 8 ? 'an' : 'a') + ' regular ' + NGON[n] + ' (' + n + ' sides)?', a: String(ang),
          steps: ['All the inside angles add up to (' + n + ' − 2) × 180 = ' + (n - 2) * 180 + '°.', 'There are ' + n + ' equal angles.', (n - 2) * 180 + ' ÷ ' + n + ' = ' + ang + '°'],
          trap: { i: 0, text: 'All the inside angles add up to 360°.' } }; },
    function () { var h = ri(1, 11), m = pick([0, 10, 20, 30, 40, 50]), d = Math.abs(30 * h - 5.5 * m); if (d > 180) d = 360 - d; if (!d || d % 1) return byId('m-angles').hard.gen();
      return { kind: 'num', q: 'What is the smaller angle between the hour hand and the minute hand of a clock at ' + h + ':' + (m < 10 ? '0' : '') + m + '? (in degrees)', a: String(d),
        steps: ['The minute hand moves 6° a minute: at ' + m + ' min it is at ' + 6 * m + '°.', 'The hour hand moves 30° an hour AND 0.5° a minute: 30 × ' + h + ' + 0.5 × ' + m + ' = ' + (30 * h + 0.5 * m) + '°.', 'Gap: ' + Math.abs(30 * h + 0.5 * m - 6 * m) + '°' + (Math.abs(30 * h - 5.5 * m) > 180 ? ', and the smaller way round is 360 − that = ' + d + '°' : '') + '.'],
        trap: { i: 1, text: 'The hour hand stays exactly on the ' + h + ' until the hour ends: ' + 30 * h + '°.' } }; },
    function () { var n = ri(5, 14);
      return { kind: 'num', q: 'The inside angles of a polygon add up to ' + comma((n - 2) * 180) + '°. How many sides does it have?', a: String(n),
        steps: ['Sum = (sides − 2) × 180.', comma((n - 2) * 180) + ' ÷ 180 = ' + (n - 2) + '.', 'Sides = ' + (n - 2) + ' + 2 = ' + n],
        trap: { i: 2, text: 'Sides = ' + (n - 2) + '.' } }; },
    function () { var k = ri(2, 4), x = ri(10, 40), c = 180 - x - k * x; if (c < 15) return byId('m-angles').hard.gen();
      return { kind: 'num', q: 'Three angles sit together on a straight line. One is ' + c + '°. Of the other two, one is ' + k + ' times the other. What is the bigger of those two (in degrees)?', a: String(k * x),
        steps: ['Together the two angles make 180 − ' + c + ' = ' + (180 - c) + '°.', 'That is 1 part + ' + k + ' parts = ' + (k + 1) + ' parts, so 1 part = ' + (180 - c) / (k + 1) + '°.', 'The bigger one = ' + k + ' × ' + x + ' = ' + k * x + '°'],
        trap: { i: 1, text: 'That is ' + k + ' parts, so 1 part = ' + dp((180 - c) / k, 1) + '°.' } }; },
    function () { var d = ri(5, 25), x = 60 - d;
      return { kind: 'num', q: 'The three angles of a triangle each grow by the same amount: the second is ' + d + '° more than the first, and the third is ' + d + '° more than the second. What is the smallest angle (in degrees)?', a: String(x),
        steps: ['Angles: x, x + ' + d + ', x + ' + 2 * d + '. Together: 3x + ' + 3 * d + ' = 180.', '3x = ' + (180 - 3 * d) + '.', 'x = ' + x + '°'],
        trap: { i: 0, text: 'Together: 3x + ' + d + ' = 180.' } }; }
  ]));

  /* ================= Batch 4 helpers ================= */
  function sg(n) { return n < 0 ? '−' + Math.abs(n) : String(n); }
  function br(n) { return n < 0 ? '(−' + Math.abs(n) + ')' : String(n); }
  function nz(a, b) { var x; do { x = ri(a, b); } while (!x); return x; }
  function mixd(f) { if (f.q === 1) return sg(f.p); var neg = f.p < 0, p = Math.abs(f.p), w = Math.floor(p / f.q), r = p % f.q; return (neg ? '−' : '') + (w ? w : '') + '{' + r + '/' + f.q + '}'; }
  function fadd(a, b) { return fr(a.p * b.q + b.p * a.q, a.q * b.q); }
  function fsub(a, b) { return fr(a.p * b.q - b.p * a.q, a.q * b.q); }
  function fmul(a, b) { return fr(a.p * b.p, a.q * b.q); }
  function fdiv(a, b) { return fr(a.p * b.q, a.q * b.p); }
  function fsame(a, b) { return a.p * b.q === b.p * a.q; }
  function fval(f) { return f.p / f.q; }
  function rfrac(maxQ) { var q = ri(2, maxQ || 9), p = ri(1, q - 1); return fr(p, q); }
  function fneg(f) { return fr(-f.p, f.q); }
  function fbr(f) { return f.p < 0 ? '(' + fm(f) + ')' : fm(f); }

  /* ================= Integers ================= */
  set('m-integers', mix([
    function () { var a = nz(-15, 15), b = ri(2, 15), c = nz(-12, 12), ans = a + b + c;
      return { kind: 'num', q: 'Work out ' + sg(a) + ' − (−' + b + ') + ' + br(c) + '.', a: String(ans),
        steps: ['Taking away a negative is adding: ' + sg(a) + ' + ' + b + ' = ' + sg(a + b) + '.', sg(a + b) + ' + ' + br(c) + ' = ' + sg(ans), '= ' + sg(ans)],
        trap: { i: 0, text: 'Taking away a negative is taking away: ' + sg(a) + ' − ' + b + ' = ' + sg(a - b) + '.' } }; },
    function () { var t0 = ri(-12, -2), up = ri(8, 20), down = ri(10, 25), ans = t0 + up - down;
      return { kind: 'num', q: 'At 6 a.m. the temperature in a hill town was ' + sg(t0) + '°C. By noon it had risen by ' + up + '°C. By midnight it had fallen ' + down + '°C from noon. What was the temperature at midnight (in °C)?', a: String(ans),
        steps: ['Noon: ' + sg(t0) + ' + ' + up + ' = ' + sg(t0 + up) + '°C.', 'Midnight: ' + sg(t0 + up) + ' − ' + down + ' = ' + sg(ans) + '°C.'],
        trap: { i: 0, text: 'Noon: ' + sg(t0) + ' − ' + up + ' = ' + sg(t0 - up) + '°C (rising makes a negative more negative).' } }; },
    function () { var a = ri(2, 9), b = ri(2, 9), c = pick([2, 3, 6]), s1 = pick([-1, 1]), s2 = pick([-1, 1]), s3 = pick([-1, 1]); if ((a * b) % c) return byId('m-integers').gen();
      var A = s1 * a, B = s2 * b, C = s3 * c, ans = A * B / C;
      return { kind: 'num', q: 'Work out ' + br(A) + ' × ' + br(B) + ' ÷ ' + br(C) + '.', a: String(ans),
        steps: [br(A) + ' × ' + br(B) + ' = ' + sg(A * B) + ' (' + (s1 === s2 ? 'same signs → positive' : 'different signs → negative') + ').', sg(A * B) + ' ÷ ' + br(C) + ' = ' + sg(ans) + '.', 'Answer: ' + sg(ans)],
        trap: { i: 0, text: br(A) + ' × ' + br(B) + ' = ' + sg(-A * B) + ' (' + (s1 === s2 ? 'two negatives make a negative' : 'the bigger number decides the sign') + ').' } }; },
    function () { var xs = [], w = pick(['smallest', 'biggest']); while (xs.length < 4) { var x = ri(-30, 15); if (xs.indexOf(x) === -1) xs.push(x); } if (xs.filter(function (v) { return v < 0; }).length < 3) return byId('m-integers').gen();
      var srt = xs.slice().sort(function (p, q) { return p - q; }), ans = w === 'smallest' ? srt[0] : srt[3];
      return { kind: 'choice', q: 'Which is the ' + w + '?', opts: opts(sg(ans), xs.filter(function (v) { return v !== ans; }).map(sg)), a: sg(ans),
        steps: ['Picture a number line: the further left, the smaller.', 'Order: ' + srt.map(sg).join(' < ') + '.', 'The ' + w + ' is ' + sg(ans) + '.'],
        trap: { i: 0, text: 'With negatives, the bigger digit is the bigger number.' } }; }
  ]), mix([
    function () { var a = ri(2, 12), b = ri(2, 12), c = ri(2, 12), d = ri(2, 12), ans = a * b + c * d;
      return { kind: 'num', q: 'Work out (−' + a + ') × (−' + b + ') − ' + c + ' × (−' + d + ').', a: String(ans),
        steps: ['(−' + a + ') × (−' + b + ') = ' + a * b + ' (two negatives → positive).', c + ' × (−' + d + ') = −' + c * d + ', and taking away −' + c * d + ' means adding ' + c * d + '.', a * b + ' + ' + c * d + ' = ' + ans],
        trap: { i: 1, text: c + ' × (−' + d + ') = −' + c * d + ', so ' + a * b + ' − ' + c * d + ' = ' + (a * b - c * d) + '.' } }; },
    function () { var x = nz(-12, 12), b = nz(-9, 9); if (Math.abs(b) < 2 || Math.abs(x) < 2) return byId('m-integers').hard.gen();
      if (x > 0 && b > 0) b = -b;
      var mult = Math.random() < 0.5;
      return mult ? { kind: 'num', q: 'What number goes in the box? □ × ' + br(b) + ' = ' + sg(x * b), a: String(x),
          steps: ['□ = ' + sg(x * b) + ' ÷ ' + br(b) + '.', 'Signs: ' + (x * b < 0 === b < 0 ? 'same → positive' : 'different → negative') + '.', '□ = ' + sg(x)],
          trap: { i: 1, text: 'Signs: the answer takes the sign of the bigger number.' } }
        : { kind: 'num', q: 'What number goes in the box? ' + sg(x * b) + ' ÷ □ = ' + sg(x), a: String(b),
          steps: ['□ = ' + sg(x * b) + ' ÷ ' + br(x) + '.', 'Signs: ' + ((x * b < 0) === (x < 0) ? 'same → positive' : 'different → negative') + '.', '□ = ' + sg(b)],
          trap: { i: 1, text: 'Signs: a negative divided by anything stays negative.' } }; },
    function () { var n = ri(5, 30), m = ri(n + 3, n + 30), ans = (n + 1 + m) * (m - n) / 2;
      return { kind: 'num', q: 'Add up every integer from −' + n + ' to ' + m + ' (−' + n + ' + (−' + (n - 1) + ') + … + ' + (m - 1) + ' + ' + m + ').', a: String(ans),
        steps: ['Pair them up: −' + n + ' with ' + n + ', −' + (n - 1) + ' with ' + (n - 1) + ' … each pair makes 0 (and 0 adds nothing).', 'What is left: ' + (n + 1) + ' + … + ' + m + '.', 'That is ' + (m - n) + ' numbers, average ' + (n + 1 + m) / 2 + ': ' + (m - n) + ' × ' + (n + 1 + m) / 2 + ' = ' + ans],
        trap: { i: 1, text: 'Nothing cancels, so add all ' + (n + m + 1) + ' numbers as if they were positive.' } }; },
    function () { var n = pick([20, 25, 30]), c = ri(Math.ceil(n / 3), n - 2), w = n - c, S = 4 * c - w;
      return { kind: 'num', q: 'In a quiz, a right answer scores +4 and a wrong answer scores −1. Ali answered all ' + n + ' questions and scored ' + S + '. How many did Ali get right?', a: String(c),
        steps: ['If all ' + n + ' were right: ' + 4 * n + ' points.', 'Each wrong answer changes +4 into −1: a loss of 5. Lost: ' + 4 * n + ' − ' + S + ' = ' + (4 * n - S) + ', so ' + (4 * n - S) + ' ÷ 5 = ' + w + ' wrong.', 'Right: ' + n + ' − ' + w + ' = ' + c],
        trap: { i: 1, text: 'Each wrong answer loses 1 point: ' + (4 * n - S) + ' wrong.' } }; },
    function () { var d = ri(40, 120), up = ri(3, 9), t = ri(3, 8), dn = ri(10, 60), ans = -d + up * t - dn;
      return { kind: 'num', q: 'A submarine is at −' + d + ' m (below sea level). It rises ' + up + ' m every minute for ' + t + ' minutes, then dives ' + dn + ' m. Where is it now (in m)?', a: String(ans),
        steps: ['It rises ' + up + ' × ' + t + ' = ' + up * t + ' m: −' + d + ' + ' + up * t + ' = ' + sg(-d + up * t) + ' m.', 'Then dives: ' + sg(-d + up * t) + ' − ' + dn + ' = ' + sg(ans) + ' m.'],
        trap: { i: 0, text: 'It rises ' + up * t + ' m: −' + d + ' − ' + up * t + ' = −' + (d + up * t) + ' m.' } }; },
    function () { var neg = ri(3, 16), pos = ri(1, 9), z = Math.random() < 0.25, ans = z ? 'zero' : (neg % 2 ? 'negative' : 'positive');
      return { kind: 'choice', q: 'You multiply ' + neg + ' negative numbers and ' + pos + ' positive numbers' + (z ? ', and one 0' : '') + '. Is the answer positive, negative or zero?', opts: opts(ans, ['positive', 'negative', 'zero'].filter(function (x) { return x !== ans; })), a: ans,
        steps: [z ? 'Anything times 0 is 0.' : 'Positive numbers never change the sign.', z ? 'The signs don’t matter any more.' : 'Every PAIR of negatives makes a positive. ' + neg + ' negatives = ' + Math.floor(neg / 2) + ' pairs' + (neg % 2 ? ' + 1 left over' : '') + '.', 'So it is ' + ans + '.'],
        trap: { i: 1, text: z ? 'Zero doesn’t change a product.' : 'There are more negatives than positives, so it is negative.' } }; }
  ]));

  /* ================= Fraction operations ================= */
  var fracOld = byId('m-frac-ops') && byId('m-frac-ops').gen;
  set('m-frac-ops', mix([
    function () { return fracOld.call(byId('m-frac-ops')); },
    function () { var srv = fr(1, pick([3, 4, 6, 8])), n = ri(5, 20), tot = fmul(srv, fr(n, 1));
      return { kind: 'num', q: 'A jug holds ' + mixd(tot) + ' litres of juice. Each glass takes ' + fm(srv) + ' litre. How many glasses can be filled?', a: String(n),
        steps: ['Write as an improper fraction: ' + fm(tot) + '.', fm(tot) + ' ÷ ' + fm(srv) + ' = ' + fm(tot) + ' × ' + srv.q + '.', '= ' + n + ' glasses'],
        trap: { i: 1, text: fm(tot) + ' × ' + fm(srv) + '.' } }; },
    function () { var a = rfrac(5), b = rfrac(6), base = a.q * b.q * ri(2, 6) * 10, ans = base * a.p * b.p / (a.q * b.q);
      return { kind: 'num', q: 'What is ' + fm(a) + ' of ' + fm(b) + ' of ₹' + comma(base) + '?', a: String(ans),
        steps: [fm(b) + ' of ₹' + comma(base) + ' = ₹' + comma(base * b.p / b.q) + '.', fm(a) + ' of ₹' + comma(base * b.p / b.q) + ' = ₹' + comma(ans) + '.', 'Answer: ₹' + comma(ans)],
        trap: { i: 0, text: '“Of” means add: ' + fm(a) + ' + ' + fm(b) + '.' } }; }
  ]), mix([
    function () { var f1, f2, d; do { f1 = rfrac(6); f2 = rfrac(6); d = fsub(f1, f2); } while (d.p <= 0); var cap = d.q * ri(2, 12) * 10, used = cap * d.p / d.q;
      return { kind: 'num', q: 'A water tank is ' + fm(f1) + ' full. After ' + used + ' litres are used, it is ' + fm(f2) + ' full. How many litres does the full tank hold?', a: String(cap),
        steps: ['The water used is ' + fm(f1) + ' − ' + fm(f2) + ' = ' + fm(d) + ' of the tank.', fm(d) + ' of the tank = ' + used + ' L, so ' + (d.p > 1 ? '1/' + d.q + ' = ' + used / d.p + ' L' : 'the whole tank = ' + used + ' × ' + d.q) + '.', 'Full tank = ' + cap + ' L'],
        trap: { i: 1, text: fm(d) + ' of the tank = ' + used + ' L, so the full tank = ' + used + ' × ' + fm(d) + '.' } }; },
    function () { var a = rfrac(6), b = rfrac(5), c = rfrac(5), ans = fadd(a, fmul(b, c)), wrong = fmul(fadd(a, b), c);
      if (fsame(ans, wrong)) return byId('m-frac-ops').hard.gen();
      return { kind: 'num', simplest: true, q: 'Work out ' + fm(a) + ' + ' + fm(b) + ' × ' + fm(c) + '. Give your answer in its simplest form.', a: fs(ans),
        steps: ['Multiply first: ' + fm(b) + ' × ' + fm(c) + ' = ' + fm(fmul(b, c)) + '.', 'Then add: ' + fm(a) + ' + ' + fm(fmul(b, c)) + '.', '= ' + fm(ans) + (ans.p > ans.q ? ' = ' + mixd(ans) : '')],
        trap: { i: 0, text: 'Go left to right: ' + fm(a) + ' + ' + fm(b) + ' = ' + fm(fadd(a, b)) + ', then × ' + fm(c) + '.' } }; },
    function () { var a = fr(ri(4, 19), ri(2, 6)), x = fr(ri(2, 15), ri(2, 5)), p = fmul(a, x);
      if (a.q === 1 || x.q === 1 || p.q === 1) return byId('m-frac-ops').hard.gen();
      return { kind: 'num', simplest: true, q: 'What number, multiplied by ' + mixd(a) + ', gives ' + mixd(p) + '? Give your answer in its simplest form.', a: fs(x),
        steps: ['Undo the multiplying: divide. ' + fm(p) + ' ÷ ' + fm(a) + '.', 'Flip and multiply: ' + fm(p) + ' × {' + a.q + '/' + a.p + '}.', '= ' + fm(x) + (x.p > x.q ? ' = ' + mixd(x) : '')],
        trap: { i: 0, text: 'Undo the multiplying: take away. ' + fm(p) + ' − ' + fm(a) + '.' } }; },
    function () { var L = fr(ri(13, 47), pick([2, 4])), pc = fr(ri(1, 3), pick([3, 4, 5])); if (pc.p >= pc.q) return byId('m-frac-ops').hard.gen();
      var n = Math.floor(fval(L) / fval(pc)), left = fsub(L, fmul(pc, fr(n, 1)));
      if (left.p <= 0 || n < 3) return byId('m-frac-ops').hard.gen();
      return { kind: 'num', simplest: true, q: 'A ribbon is ' + mixd(L) + ' m long. You cut as many ' + fm(pc) + ' m pieces as you can. How many metres are left over? (simplest form)', a: fs(left),
        steps: [fm(L) + ' ÷ ' + fm(pc) + ' = ' + mixd(fdiv(L, pc)) + ', so ' + n + ' whole pieces.', n + ' pieces use ' + n + ' × ' + fm(pc) + ' = ' + mixd(fmul(pc, fr(n, 1))) + ' m.', 'Left: ' + mixd(L) + ' − ' + mixd(fmul(pc, fr(n, 1))) + ' = ' + fm(left) + ' m'],
        trap: { i: 2, text: 'Left: the fraction part of ' + mixd(fdiv(L, pc)) + ' pieces, in metres.' } }; },
    function () { var a = fr(ri(3, 11), 2), b = rfrac(4), c = fr(ri(5, 13), ri(3, 4)); if (c.q === 1) return byId('m-frac-ops').hard.gen();
      var ans = fdiv(fadd(a, b), c);
      return { kind: 'num', simplest: true, q: 'Work out (' + mixd(a) + ' + ' + fm(b) + ') ÷ ' + mixd(c) + '. Give your answer in its simplest form.', a: fs(ans),
        steps: ['Brackets first: ' + fm(a) + ' + ' + fm(b) + ' = ' + fm(fadd(a, b)) + '.', 'Divide: ' + fm(fadd(a, b)) + ' × {' + c.q + '/' + c.p + '}.', '= ' + fm(ans) + (ans.p > ans.q && ans.q > 1 ? ' = ' + mixd(ans) : '')],
        trap: { i: 1, text: 'Divide: ' + fm(fadd(a, b)) + ' × ' + fm(c) + '.' } }; }
  ]));

  /* ================= Rational numbers ================= */
  set('m-rational', mix([
    function () { var f = rfrac(9), k = ri(2, 7), s = pick([[-1, 1], [1, -1], [-1, -1]]), P = s[0] * f.p * k, Q = s[1] * f.q * k, ans = fr(P, Q);
      return { kind: 'num', simplest: true, q: 'Write {' + sg(P) + '/' + sg(Q) + '} in standard form (positive denominator, fully simplified).', a: fs(ans),
        steps: ['Make the denominator positive' + (Q < 0 ? ': multiply top and bottom by −1 → {' + sg(-P) + '/' + -Q + '}.' : ': it already is.'), 'Divide top and bottom by their HCF, ' + k + '.', '= ' + fm(ans)],
        trap: { i: 1, text: 'Divide only the top by ' + k + '.' } }; },
    function () { var a = fneg(rfrac(9)), b = fneg(rfrac(9)); if (fsame(a, b)) return byId('m-rational').gen();
      var big = fval(a) > fval(b) ? a : b, L = lcm(a.q, b.q);
      return { kind: 'choice', q: 'Which is bigger: ' + fm(a) + ' or ' + fm(b) + '?', opts: shuffle([fm(a), fm(b)]), a: fm(big),
        steps: ['Same denominator: ' + fm(a) + ' = −{' + -a.p * L / a.q + '/' + L + '}, ' + fm(b) + ' = −{' + -b.p * L / b.q + '/' + L + '}.', 'For negatives, the one closer to 0 is bigger.', fm(big) + ' is bigger.'],
        trap: { i: 1, text: 'For negatives, the bigger top number is bigger.' } }; },
    function () { var a = fneg(rfrac(8)), b = rfrac(8), ans = fadd(a, b); if (!ans.p) return byId('m-rational').gen();
      return { kind: 'num', simplest: true, q: 'Work out ' + fm(a) + ' + ' + fm(b) + '. Give your answer in simplest form.', a: fs(ans),
        steps: ['Common denominator: ' + lcm(a.q, b.q) + '.', '{' + sg(a.p * lcm(a.q, b.q) / a.q) + '/' + lcm(a.q, b.q) + '} + {' + b.p * lcm(a.q, b.q) / b.q + '/' + lcm(a.q, b.q) + '}', '= ' + fm(ans)],
        trap: { i: 1, text: 'Add the tops and the bottoms: {' + sg(a.p + b.p) + '/' + (a.q + b.q) + '}.' } }; },
    function () { var f = fneg(rfrac(9)), k = ri(2, 6) * pick([-1, 1]), top = Math.random() < 0.5;
      return top ? { kind: 'num', q: fm(f) + ' = {?/' + sg(f.q * k) + '}. What is the missing number?', a: String(f.p * k),
          steps: ['The bottom was multiplied by ' + br(k) + ' (' + f.q + ' × ' + br(k) + ' = ' + sg(f.q * k) + ').', 'Do the same to the top: ' + sg(f.p) + ' × ' + br(k) + '.', '= ' + sg(f.p * k)],
          trap: { i: 1, text: 'Multiply the top by ' + Math.abs(k) + ' and keep its sign: ' + sg(f.p * Math.abs(k)) + '.' } }
        : { kind: 'num', q: fm(f) + ' = {' + sg(f.p * k) + '/?}. What is the missing number?', a: String(f.q * k),
          steps: ['The top was multiplied by ' + br(k) + ' (' + sg(f.p) + ' × ' + br(k) + ' = ' + sg(f.p * k) + ').', 'Do the same to the bottom: ' + f.q + ' × ' + br(k) + '.', '= ' + sg(f.q * k)],
          trap: { i: 1, text: 'Multiply the bottom by ' + Math.abs(k) + ': ' + f.q * Math.abs(k) + '.' } }; }
  ]), mix([
    function () { var a = fr(-ri(5, 40), ri(2, 7)), b = fr(ri(5, 40), ri(2, 7)), lo = Math.floor(fval(a)) + 1, hi = Math.ceil(fval(b)) - 1, n = hi - lo + 1;
      if (a.q === 1 || b.q === 1) return byId('m-rational').hard.gen();
      return { kind: 'num', q: 'How many integers are there between ' + fm(a) + ' and ' + fm(b) + '?', a: String(n),
        steps: [fm(a) + ' = ' + mixd(a) + ', so the first integer above it is ' + sg(lo) + '.', fm(b) + ' = ' + mixd(b) + ', so the last integer below it is ' + hi + '.', 'From ' + sg(lo) + ' to ' + hi + ' (0 included): ' + n],
        trap: { i: 2, text: 'From ' + sg(lo) + ' to ' + hi + ': ' + hi + ' − ' + br(lo) + ' = ' + (hi - lo) + ' (forgetting one end).' } }; },
    function () { var a = fneg(rfrac(8)), b = rfrac(8), m = fmul(fadd(a, b), fr(1, 2));
      return { kind: 'num', simplest: true, q: 'What rational number is exactly halfway between ' + fm(a) + ' and ' + fm(b) + '? (simplest form)', a: fs(m),
        steps: ['Halfway = (first + second) ÷ 2.', fm(a) + ' + ' + fm(b) + ' = ' + fm(fadd(a, b)) + '.', fm(fadd(a, b)) + ' ÷ 2 = ' + fm(m)],
        trap: { i: 0, text: 'Halfway = (second − first) ÷ 2.' } }; },
    function () { var a = fneg(rfrac(7)), b = fr(-ri(2, 9), ri(2, 9)); if (b.p % b.q === 0) return byId('m-rational').hard.gen();
      var addInv = fneg(a), mulInv = fr(b.q, b.p), ans = fadd(addInv, mulInv);
      return { kind: 'num', simplest: true, q: 'Add the additive inverse of ' + fm(a) + ' to the multiplicative inverse (reciprocal) of ' + fm(b) + '. (simplest form)', a: fs(ans),
        steps: ['Additive inverse of ' + fm(a) + ' (what adds to make 0): ' + fm(addInv) + '.', 'Multiplicative inverse of ' + fm(b) + ' (what multiplies to make 1): ' + fm(mulInv) + '.', fm(addInv) + ' + ' + fbr(mulInv) + ' = ' + fm(ans)],
        trap: { i: 1, text: 'Multiplicative inverse of ' + fm(b) + ': ' + fm(fr(-b.q, b.p)) + ' (flip it AND change the sign).' } }; },
    function () { var a = fr(-ri(1, 9), ri(2, 9)), b = rfrac(9), ans = fsub(b, a); if (a.q === 1) return byId('m-rational').hard.gen();
      return { kind: 'num', simplest: true, q: 'What must be added to ' + fm(a) + ' to get ' + fm(b) + '? (simplest form)', a: fs(ans),
        steps: ['Missing number = target − start.', fm(b) + ' − ' + fbr(a) + ' = ' + fm(b) + ' + ' + fm(fneg(a)) + '.', '= ' + fm(ans)],
        trap: { i: 1, text: fm(b) + ' − ' + fbr(a) + ' = ' + fm(b) + ' − ' + fm(fneg(a)) + ' = ' + fm(fsub(b, fneg(a))) + '.' } }; },
    function () { var a = fneg(rfrac(6)), b = rfrac(6), c = fneg(rfrac(6)), ans = fdiv(fmul(a, b), c); if (fsame(a, c) || fsame(fneg(c), b)) return byId('m-rational').hard.gen();
      return { kind: 'num', simplest: true, q: 'Work out ' + fbr(a) + ' × ' + fm(b) + ' ÷ ' + fbr(c) + '. (simplest form)', a: fs(ans),
        steps: [fbr(a) + ' × ' + fm(b) + ' = ' + fm(fmul(a, b)) + '.', 'Dividing by ' + fbr(c) + ' means multiplying by ' + fbr(fr(c.q, c.p)) + '.', '= ' + fm(ans) + ' (two negatives → positive)'],
        trap: { i: 1, text: 'Dividing by ' + fbr(c) + ' means multiplying by ' + fm(fr(-c.q, c.p)) + '.' } }; },
    function () { var xs = [], k = 0; while (xs.length < 4 && k++ < 50) { var f = fr(ri(-9, 9), ri(2, 9)); if (f.p && !xs.some(function (y) { return fsame(y, f); })) xs.push(f); }
      var srt = xs.slice().sort(function (p, q) { return fval(p) - fval(q); }); if (xs.length < 4 || Math.abs(fval(srt[2]) - fval(srt[3])) < 0.02 || Math.abs(fval(srt[1]) - fval(srt[2])) < 0.02) return byId('m-rational').hard.gen();
      var F = function (f) { return f.q === 1 ? sg(f.p) : fm(f); }, ans = F(srt[2]);
      return { kind: 'choice', q: 'Which is the SECOND biggest: ' + xs.map(F).join(', ') + '?', opts: opts(ans, xs.filter(function (f) { return F(f) !== ans; }).map(F)), a: ans,
        steps: ['Negatives are smaller than positives.', 'Compare by turning each into a decimal or using a common denominator.', 'In order: ' + srt.map(F).join(' < ') + ', so the second biggest is ' + ans + '.'],
        trap: { i: 2, text: 'The second biggest is the second one on the list.' } }; }
  ]));

  /* ================= Multiplying & Dividing Decimals ================= */
  var decOld = byId('m-decimal-ops') && byId('m-decimal-ops').gen;
  set('m-decimal-ops', mix([
    function () { return decOld.call(byId('m-decimal-ops')); },
    function () { var kg = pick([1.5, 2.5, 3.5, 0.5, 1.25, 2.25, 0.75]), per = ri(40, 180), tot = kg * per;
      return { kind: 'num', q: kg + ' kg of grapes costs ₹' + tot.toFixed(2) + '. What does 1 kg cost (in ₹)?', a: String(per),
        steps: ['1 kg costs ₹' + tot.toFixed(2) + ' ÷ ' + kg + '.', 'Make the divisor whole: multiply both by 100 → ' + dp(tot * 100, 2) + ' ÷ ' + kg * 100 + '.', '= ₹' + per],
        trap: { i: 0, text: '1 kg costs ₹' + tot.toFixed(2) + ' × ' + kg + '.' } }; },
    function () { var b = pick([0.12, 0.15, 0.25, 0.4, 0.6, 0.8, 1.2, 2.5]), q = ri(6, 60), a = +(b * q).toFixed(4), sc = b < 1 ? 100 : 10;
      return { kind: 'num', q: 'Work out ' + dp(a) + ' ÷ ' + b + '.', a: String(q),
        steps: ['Multiply both by ' + sc + ' so you divide by a whole number.', dp(a * sc) + ' ÷ ' + dp(b * sc) + '.', '= ' + q],
        trap: { i: 0, text: 'Multiply only ' + b + ' by ' + sc + '.' } }; }
  ]), mix([
    function () { var x = ri(12, 99), y = ri(12, 99), p = x * y, d1 = ri(1, 2), d2 = ri(1, 3), A = x / Math.pow(10, d1), B = y / Math.pow(10, d2);
      return { kind: 'num', q: 'Given ' + x + ' × ' + y + ' = ' + comma(p) + ', what is ' + dp(A) + ' × ' + dp(B) + '?', a: dp(A * B, 6),
        steps: [dp(A) + ' has ' + d1 + ' decimal place' + (d1 === 1 ? '' : 's') + ', ' + dp(B) + ' has ' + d2 + '.', 'So the answer has ' + d1 + ' + ' + d2 + ' = ' + (d1 + d2) + ' decimal places.', comma(p) + ' → ' + dp(A * B, 6)],
        trap: { i: 1, text: 'Line up the points, so the answer has only ' + Math.max(d1, d2) + ' decimal place' + (Math.max(d1, d2) > 1 ? 's' : '') + '.' } }; },
    function () { var per100 = pick([5.5, 6.5, 7.5, 8, 4.5]), km = pick([120, 160, 240, 280, 320, 360]), price = pick([95.5, 98, 102.5, 104, 106.5]), L = per100 * km / 100, cost = L * price;
      return { kind: 'num', q: 'A car uses ' + per100 + ' litres of petrol for every 100 km. Petrol costs ₹' + price + ' a litre. What does the petrol cost for a ' + km + ' km trip (in ₹)?', a: dp(cost, 2),
        steps: ['Litres: ' + per100 + ' × ' + km + ' ÷ 100 = ' + dp(L) + ' L.', 'Cost: ' + dp(L) + ' × ' + price + '.', '= ₹' + dp(cost, 2)],
        trap: { i: 0, text: 'Litres: ' + per100 + ' × ' + km + ' = ' + dp(per100 * km) + ' L.' } }; },
    function () { var b = pick([0.25, 0.4, 0.75, 1.5, 0.8, 0.05]), x = ri(12, 99) / 10, p = +(x * b).toFixed(4);
      return { kind: 'num', q: 'What number goes in the box? □ × ' + b + ' = ' + dp(p), a: dp(x),
        steps: ['□ = ' + dp(p) + ' ÷ ' + b + '.', 'Multiply both by 100: ' + dp(p * 100) + ' ÷ ' + dp(b * 100) + '.', '□ = ' + dp(x)],
        trap: { i: 0, text: '□ = ' + dp(p) + ' × ' + b + ' = ' + dp(p * b) + '.' } }; },
    function () { var a = ri(2, 9) / 10, b = ri(2, 9) / 10; if (a === b) return byId('m-decimal-ops').hard.gen();
      var vals = [['a × b', a * b], ['a ÷ b', a / b], ['a + b', a + b], ['b ÷ a', b / a]], srt = vals.slice().sort(function (p, q) { return q[1] - p[1]; }), lab = function (v) { return v[0].replace(/a/g, a).replace(/b/g, b); };
      if (Math.abs(srt[0][1] - srt[1][1]) < 0.01) return byId('m-decimal-ops').hard.gen();
      return { kind: 'choice', q: 'Without a calculator: which is the biggest?', opts: shuffle(vals.map(lab)), a: lab(srt[0]),
        steps: ['Multiplying by a number less than 1 makes it smaller: ' + a + ' × ' + b + ' = ' + dp(a * b) + '.', 'Dividing by a number less than 1 makes it bigger: ' + a + ' ÷ ' + b + ' ≈ ' + dp(a / b, 2) + ', ' + b + ' ÷ ' + a + ' ≈ ' + dp(b / a, 2) + '. And ' + a + ' + ' + b + ' = ' + dp(a + b) + '.', 'Biggest: ' + lab(srt[0]) + '.'],
        trap: { i: 0, text: 'Multiplying always makes a number bigger.' } }; },
    function () { var n = ri(3, 7), avg = ri(3000, 8000), ps = [], t = 0; for (var i = 0; i < n - 1; i++) { var x = avg + ri(-2500, 2500); ps.push(x); t += x; } var last = n * avg - t; if (last < 800) return byId('m-decimal-ops').hard.gen(); ps.push(last);
      var tot = n * avg, R = function (x) { return (x / 100).toFixed(2); };
      return { kind: 'num', q: n + ' friends spent ₹' + ps.map(R).join(', ₹') + ' on snacks. If they split the total equally, how much does each pay (in ₹)?', a: dp(avg / 100, 2),
        steps: ['Total: ₹' + R(tot) + '.', 'Split ' + n + ' ways: ' + R(tot) + ' ÷ ' + n + '.', '= ₹' + R(avg)],
        trap: { i: 1, text: 'Split ' + (n - 1) + ' ways: ' + R(tot) + ' ÷ ' + (n - 1) + '.' } }; }
  ]));

  /* ================= Ratio & Proportion ================= */
  set('m-ratio', mix([
    function () { var r = [ri(1, 5), ri(1, 5), ri(1, 5)], s = r[0] + r[1] + r[2], u = ri(5, 40) * 5, who = ri(0, 2), nm = ['Anu', 'Ben', 'Chitra'];
      return { kind: 'num', q: '₹' + comma(s * u) + ' is shared between Anu, Ben and Chitra in the ratio ' + r.join(' : ') + '. How much does ' + nm[who] + ' get (in ₹)?', a: String(r[who] * u),
        steps: ['Total parts: ' + r.join(' + ') + ' = ' + s + '.', '1 part = ' + comma(s * u) + ' ÷ ' + s + ' = ₹' + u + '.', nm[who] + ': ' + r[who] + ' × ' + u + ' = ₹' + r[who] * u],
        trap: { i: 1, text: '1 part = ' + comma(s * u) + ' ÷ 3 people = ₹' + dp(s * u / 3, 2) + '.' } }; },
    function () { var n1 = ri(3, 9), each = ri(6, 45), n2 = ri(10, 25);
      return { kind: 'num', q: n1 + ' notebooks cost ₹' + n1 * each + '. How much do ' + n2 + ' notebooks cost (in ₹)?', a: String(n2 * each),
        steps: ['1 notebook: ' + n1 * each + ' ÷ ' + n1 + ' = ₹' + each + '.', n2 + ' notebooks: ' + n2 + ' × ' + each + '.', '= ₹' + n2 * each],
        trap: { i: 0, text: '1 notebook: ' + n1 * each + ' − ' + n1 + ' = ₹' + (n1 * each - n1) + '.' } }; },
    function () { var u = pick([['cm', 'm', 100], ['g', 'kg', 1000], ['min', 'h', 60], ['paise', '₹', 100]]), a, b, g;
      do { a = ri(1, 9) * (u[2] === 60 ? 5 : 10); b = ri(1, 4); g = gcd(a, b * u[2]); } while (a >= b * u[2]);
      var lab = u[1] === '₹' ? '₹' + b : b + ' ' + u[1];
      return { kind: 'ratio', q: 'Write the ratio ' + a + ' ' + u[0] + ' : ' + lab + ' in its simplest form. (Type it like 2:3)', a: a / g + ':' + b * u[2] / g,
        steps: ['Use the same units: ' + lab + ' = ' + b * u[2] + ' ' + u[0] + '.', a + ' : ' + b * u[2] + '. HCF = ' + g + '.', '= ' + a / g + ' : ' + b * u[2] / g],
        trap: { i: 0, text: 'Units don’t matter: ' + a + ' : ' + b + '.' } }; }
  ]), mix([
    function () { var a = ri(2, 6), b = ri(a + 1, a + 5), k = ri(2, 8), d = (b - a) * k; if (gcd(a, b) > 1) return byId('m-ratio').hard.gen();
      return { kind: 'num', q: 'In a club, boys and girls are in the ratio ' + a + ' : ' + b + '. When ' + d + ' more boys join, there are equal numbers of boys and girls. How many girls are there?', a: String(b * k),
        steps: ['The gap is ' + (b - a) + ' parts, and ' + d + ' boys fill it.', '1 part = ' + d + ' ÷ ' + (b - a) + ' = ' + k + '.', 'Girls = ' + b + ' × ' + k + ' = ' + b * k],
        trap: { i: 1, text: '1 part = ' + d + ' ÷ ' + (a + b) + ' (all the parts) = ' + dp(d / (a + b), 2) + '.' } }; },
    function () { var a = ri(2, 7), b = ri(a + 1, 12), k = ri(3, 15); if (gcd(a, b) > 1) return byId('m-ratio').hard.gen();
      return { kind: 'num', q: 'Two numbers are in the ratio ' + a + ' : ' + b + '. Their difference is ' + (b - a) * k + '. What is their sum?', a: String((a + b) * k),
        steps: ['The difference is ' + (b - a) + ' parts = ' + (b - a) * k + ', so 1 part = ' + k + '.', 'The numbers are ' + a * k + ' and ' + b * k + '.', 'Sum = ' + (a + b) * k],
        trap: { i: 0, text: 'The difference is ' + (b - a) + ' parts, so 1 part = ' + (b - a) * k + ' ÷ ' + (a + b) + '.' } }; },
    function () { var a = ri(1, 5), b = ri(2, 7), c = ri(2, 7), d = ri(2, 9); if (gcd(a, b) > 1 || gcd(c, d) > 1) return byId('m-ratio').hard.gen();
      var A = a * c, C = b * d, g = gcd(A, C);
      return { kind: 'ratio', q: 'A : B = ' + a + ' : ' + b + ' and B : C = ' + c + ' : ' + d + '. What is A : C in simplest form? (Type it like 2:3)', a: A / g + ':' + C / g,
        steps: ['Make B the same in both: B = ' + b * c + ' (LCM-style: × ' + c + ' and × ' + b + ').', 'A : B : C = ' + a * c + ' : ' + b * c + ' : ' + b * d + '.', 'A : C = ' + A + ' : ' + C + ' = ' + A / g + ' : ' + C / g],
        trap: { i: 0, text: 'Just put A and C together: ' + a + ' : ' + d + '.' } }; },
    function () { var w1 = pick([4, 6, 8, 10, 12]), d1 = pick([6, 9, 10, 12, 15]), w2 = pick([2, 3, 4, 5, 6, 8, 9, 10, 12, 15, 18, 20]); if (w2 === w1 || (w1 * d1) % w2) return byId('m-ratio').hard.gen();
      return { kind: 'num', q: w1 + ' workers take ' + d1 + ' days to paint a school. How many days would ' + w2 + ' workers take, working at the same speed?', a: String(w1 * d1 / w2),
        steps: ['The whole job is ' + w1 + ' × ' + d1 + ' = ' + w1 * d1 + ' worker-days.', 'More workers → fewer days (inverse proportion).', w1 * d1 + ' ÷ ' + w2 + ' = ' + w1 * d1 / w2 + ' days'],
        trap: { i: 1, text: 'More workers → more days: ' + d1 + ' × ' + w2 + ' ÷ ' + w1 + ' = ' + dp(d1 * w2 / w1, 2) + '.' } }; },
    function () { var sc = pick([25000, 50000, 100000, 200000]), cm = pick([2.5, 3, 4.5, 6, 7.5, 8, 12]), km = cm * sc / 100000;
      return { kind: 'num', q: 'A map has a scale of 1 : ' + comma(sc) + '. Two towns are ' + cm + ' cm apart on the map. How far apart are they really (in km)?', a: dp(km),
        steps: ['1 cm on the map = ' + comma(sc) + ' cm in real life.', cm + ' × ' + comma(sc) + ' = ' + comma(cm * sc) + ' cm.', comma(cm * sc) + ' cm ÷ 100,000 = ' + dp(km) + ' km'],
        trap: { i: 2, text: comma(cm * sc) + ' cm ÷ 1,000 = ' + dp(cm * sc / 1000) + ' km' } }; },
    function () { var a = 1, b = ri(2, 4), c = ri(b + 1, b + 3), u = ri(1, 6) * 50, conc = a * u, water = b * u, need = c * conc - water;
      return { kind: 'num', q: 'A drink is made of juice and water in the ratio 1 : ' + b + '. There are ' + (conc + water) + ' mL of it. How much more water (in mL) must be added to make the ratio 1 : ' + c + '?', a: String(need),
        steps: ['Total parts now: 1 + ' + b + ' = ' + (b + 1) + ', so juice = ' + (conc + water) + ' ÷ ' + (b + 1) + ' = ' + conc + ' mL, water = ' + water + ' mL.', 'The juice stays the same. For 1 : ' + c + ', water must be ' + c + ' × ' + conc + ' = ' + c * conc + ' mL.', 'Add ' + c * conc + ' − ' + water + ' = ' + need + ' mL'],
        trap: { i: 1, text: 'Keep the total the same and re-share it 1 : ' + c + '.' } }; }
  ]));

  /* ================= Language: drop easy items, add medium, add hard ================= */
  function lang(id, keep, med, hard, hardDet) {
    var t = byId(id); if (!t) return;
    t.bank = t.bank.filter(function (b, i) { return keep.indexOf(i) !== -1; }).concat(med);
    t.hard = t.hard || {};
    t.hard.bank = hard;
    t.hard.detective = hardDet;
  }
  function Q(q, opts, why) { return { q: q, opts: opts, a: opts[0], why: why }; }
  function D(s, bad, good, why) { return { s: s, bad: bad, good: good, why: why }; }

  lang('l-parts-of-speech', [7, 8, 9, 11], [
    Q('How many adjectives are in “The tall, quiet girl wore a red scarf”?', ['3', '2', '4', '1'], 'Tall, quiet and red each describe a noun.'),
    Q('Which word is an abstract noun (an idea you can’t touch)?', ['honesty', 'table', 'river', 'teacher'], 'Honesty is an idea, not a thing you can touch.'),
    Q('In “The fast train arrived late”, what is “fast”?', ['an adjective', 'an adverb', 'a verb', 'a noun'], '“Fast” describes the train, a noun, so here it is an adjective.'),
    Q('In “She runs fast”, what is “fast”?', ['an adverb', 'an adjective', 'a verb', 'a noun'], '“Fast” tells us how she runs, so here it is an adverb.'),
    Q('Which sentence uses “light” as a verb?', ['Please light the lamp.', 'The bag is light.', 'Turn on the light.', 'The light was bright.'], 'In “light the lamp”, light is the action.'),
    Q('What part of speech is “Wow” in “Wow, what a goal!”?', ['an interjection', 'an adverb', 'a noun', 'a conjunction'], 'A word that shows a sudden feeling on its own is an interjection.'),
    Q('Which word is a conjunction? “I will come if you call me.”', ['if', 'will', 'you', 'me'], '“If” joins the two parts of the sentence.'),
    Q('Which word is a verb? “Her smile was a gift to everyone.”', ['was', 'smile', 'gift', 'everyone'], '“Was” is a verb of being. Here “smile” names a thing, so it is a noun.'),
    Q('Which group has only adjectives?', ['brave, shiny, gentle', 'brave, slowly, gentle', 'run, shiny, happy', 'kindness, shiny, soft'], 'Slowly is an adverb, run is a verb and kindness is a noun.')
  ], [
    Q('In “I will book a table for dinner”, what is “book”?', ['a verb', 'a noun', 'an adjective', 'an adverb'], 'Here “book” means to reserve: it is what I will do, so it is a verb.'),
    Q('In “He felt well again after resting”, what is “well”?', ['an adjective', 'an adverb', 'a noun', 'a verb'], 'Here “well” means healthy and describes “he” after “felt”, so it is an adjective.'),
    Q('In “Swimming is good exercise”, what is “Swimming”?', ['a noun', 'a verb', 'an adjective', 'an adverb'], 'It names an activity and is what the sentence is about, so it works as a noun.'),
    Q('In “The swimming pool was closed”, what is “swimming”?', ['an adjective', 'a verb', 'a noun', 'an adverb'], 'It tells us which kind of pool, so it works as an adjective.'),
    Q('In “Look before you leap”, what is “before”?', ['a conjunction', 'a preposition', 'an adverb', 'a noun'], '“Before” joins two clauses (“look” and “you leap”), so it is a conjunction.'),
    Q('In “Come back before lunch”, what is “before”?', ['a preposition', 'a conjunction', 'an adverb', 'a verb'], '“Before” comes in front of a noun (lunch), so it is a preposition.'),
    Q('In “I have seen that film before”, what is “before”?', ['an adverb', 'a preposition', 'a conjunction', 'an adjective'], 'Nothing follows it: it just tells us when, so it is an adverb.'),
    Q('Which sentence uses “round” as a preposition?', ['They walked round the lake.', 'The table is round.', 'She won the first round.', 'Round the number to the nearest ten.'], '“Round the lake” shows where they walked, in front of a noun.'),
    Q('Which word in “Her quiet courage inspired everyone” is an abstract noun?', ['courage', 'quiet', 'everyone', 'inspired'], 'Courage is an idea, a quality you can’t touch.'),
    Q('How many verbs are in “She laughed, shut the door and ran upstairs”?', ['3', '2', '4', '1'], 'Laughed, shut and ran are three actions.'),
    Q('In “That is mine”, what is “That”?', ['a pronoun', 'an adjective', 'a verb', 'a preposition'], 'It stands on its own in place of a noun. In “That book is mine” it would point to a noun instead.'),
    Q('Which sentence uses “like” as a verb?', ['I like mangoes.', 'She sings like a bird.', 'It looks like rain.', 'He runs like the wind.'], 'In “I like mangoes”, like is what I do. In the others it means “similar to”.'),
    Q('In which sentence is “early” an adverb?', ['We left early.', 'It was an early start.', 'The early bus was full.', 'Early mornings are cold.'], 'In “left early” it tells us when we left. In the others it describes a noun.'),
    Q('In “He hardly slept”, what does “hardly” tell us?', ['He almost didn’t sleep.', 'He slept with great effort.', 'He slept very deeply.', 'He slept on a hard bed.'], '“Hardly” is an adverb meaning “almost not”. It is not the same as “hard”.')
  ], [
    D('The soup smells badly.', 'badly', 'bad', '“Smells” here links the soup to how it is, so it needs an adjective: bad.'),
    D('He feels terribly about the mistake.', 'terribly', 'terrible', '“Feels” links “he” to a feeling, so it needs an adjective.'),
    D('Please drive careful on wet roads.', 'careful', 'carefully', 'We need an adverb to say how to drive.'),
    D('Between you and I, the test was hard.', 'I', 'me', 'After a preposition like “between”, use the object pronoun “me”.'),
    D('Our team played bad in the final.', 'bad', 'badly', 'We need an adverb to say how the team played.'),
    D('I could of finished it sooner.', 'of', 'have', '“Could have” sounds like “could of”, but the verb “have” is needed.')
  ]);

  lang('l-punctuation', [2, 3, 4, 9], [
    Q('Which is correct?', ['The children’s shoes were muddy.', 'The childrens’ shoes were muddy.', 'The childrens shoes were muddy.', 'The children’s’ shoes were muddy.'], '“Children” is already plural, so add ’s.'),
    Q('Which is punctuated correctly?', ['Yes, I will help you.', 'Yes I, will help you.', 'Yes I will, help you.', 'Yes I will help, you.'], 'Put a comma after an opening word like “Yes”.'),
    Q('Two girls share one cat. Which is correct?', ['the girls’ cat', 'the girl’s cat', 'the girls cat', 'the girls’s cat'], 'More than one owner ending in s: put the apostrophe after the s.'),
    Q('Which is correct?', ['“Can you help me?” she asked.', '“Can you help me?,” she asked.', '“Can you help me,” she asked?', '“Can you help me”? she asked.'], 'The question mark goes inside the speech marks, with no extra comma.'),
    Q('Which list is punctuated correctly?', ['We need eggs, flour, sugar and milk.', 'We need eggs flour, sugar, and, milk.', 'We need, eggs, flour, sugar and milk.', 'We need eggs, flour sugar and milk.'], 'Commas go between the items, not after “need”.'),
    Q('Which is correct?', ['It’s been a long day, and the dog wants its dinner.', 'Its been a long day, and the dog wants it’s dinner.', 'It’s been a long day, and the dog wants it’s dinner.', 'Its been a long day, and the dog wants its dinner.'], 'It’s = it has (or it is). Its = belonging to it.'),
    Q('Which is the short form of “we would”?', ['we’d', 'wed', 'we’ld', 'w’ed'], 'The apostrophe takes the place of the missing letters “woul”.')
  ], [
    Q('I have only one sister. Which is correct?', ['My sister, who lives in Delhi, is a nurse.', 'My sister who lives in Delhi is a nurse.', 'My sister, who lives in Delhi is a nurse.', 'My sister who lives, in Delhi, is a nurse.'], 'With only one sister, “who lives in Delhi” is extra information, so it needs a comma on BOTH sides.'),
    Q('Which sentence means you are talking TO Grandma?', ['Let’s eat, Grandma.', 'Let’s eat Grandma.', 'Lets eat Grandma.', 'Let’s, eat Grandma.'], 'A comma before a name shows you are speaking to that person.'),
    Q('Which is correct?', ['The women’s team and the men’s team trained together.', 'The womens’ team and the mens’ team trained together.', 'The women’s team and the mens’ team trained together.', 'The womens team and the mens team trained together.'], '“Women” and “men” are already plural, so each takes ’s.'),
    Q('Which is correct?', ['“I can’t find my bag,” said Rohan. “Has anyone seen it?”', '“I can’t find my bag” said Rohan, “has anyone seen it?”', '“I can’t find my bag,” said Rohan, “Has anyone seen it?”', '“I can’t find my bag,” said Rohan. “has anyone seen it?”'], 'He says two separate sentences, so a full stop after “Rohan” and a capital H.'),
    Q('Which is correct?', ['“When we get home,” said Mum, “we will have dinner.”', '“When we get home,” said Mum. “We will have dinner.”', '“When we get home” said Mum “we will have dinner.”', '“When we get home,” said Mum, “We will have dinner.”'], 'One sentence is split in two: use commas, and carry on with a small letter.'),
    Q('Which uses a semicolon correctly?', ['I was tired; I went to bed early.', 'I was tired; and I went to bed early.', 'I was; tired so I went to bed.', 'Because I was tired; I went to bed.'], 'A semicolon joins two complete sentences that are closely linked, without “and”.'),
    Q('Which uses a colon correctly?', ['Bring three things: a hat, water and a snack.', 'Bring: a hat, water and a snack.', 'Bring three: things a hat, water and a snack.', 'Bring three things a hat: water and a snack.'], 'A colon comes after a complete sentence to introduce a list.'),
    Q('The Sharma family owns one car. Which is correct?', ['The Sharmas’ car is new.', 'The Sharma’s car is new.', 'The Sharmas car is new.', 'The Sharmas’s car is new.'], 'The whole family is “the Sharmas” (plural), so the apostrophe goes after the s.'),
    Q('Which is correct?', ['Whose turn is it? It’s yours.', 'Who’s turn is it? It’s your’s.', 'Whose turn is it? Its yours.', 'Who’s turn is it? Its your’s.'], 'Whose = belonging to whom. It’s = it is. Yours never has an apostrophe.'),
    Q('Which sentence wrongly joins two sentences with just a comma?', ['The bell rang, we packed our bags.', 'When the bell rang, we packed our bags.', 'The bell rang, so we packed our bags.', 'The bell rang and we packed our bags.'], 'Two complete sentences need a full stop, a semicolon or a joining word, not just a comma.'),
    Q('How many apostrophes are missing? “Its Tinas turn, but shes not here.”', ['3', '2', '4', '1'], 'It’s (it is), Tina’s (belongs to Tina) and she’s (she is).'),
    Q('One brother has several friends, and each friend has a bike. Which is correct?', ['My brother’s friends’ bikes were outside.', 'My brothers friend’s bikes were outside.', 'My brother’s friend’s bikes’ were outside.', 'My brothers’ friends bikes were outside.'], 'One brother → brother’s. Many friends own the bikes → friends’.'),
    Q('Which is punctuated correctly?', ['“Stop!” shouted the guard.', '“Stop” ! shouted the guard.', '“Stop!,” shouted the guard.', '“Stop,” ! shouted the guard.'], 'The ! goes inside the speech marks and replaces the comma.'),
    Q('Which shows that you are talking TO Asha?', ['I know, Asha, you can do it.', 'I know Asha, you can do it.', 'I, know Asha you can do it.', 'I know Asha you, can do it.'], 'Commas on both sides of a name show you are speaking to that person.')
  ], [
    D('“Are you coming?”, asked Meera.', 'coming?”,', 'coming?”', 'The question mark already ends the speech. No comma after it.'),
    D('The two boy’s bikes were stolen.', 'boy’s', 'boys’', 'Two boys own the bikes, so the apostrophe goes after the s.'),
    D('My uncle, who is a doctor works in Chennai.', 'doctor', 'doctor,', 'Extra information needs a comma on both sides.'),
    D('I wanted to play, it was raining.', 'play, it', 'play, but it', 'Two sentences can’t be joined by a comma alone. Add a joining word.'),
    D('Its been a year since we moved.', 'Its', 'It’s', 'It’s = it has. Its means belonging to it.'),
    D('We had dinner at the Patels house.', 'Patels', 'Patels’', 'The house belongs to the Patels, so it needs an apostrophe after the s.')
  ]);

  lang('l-pronouns', [3, 8, 9], [
    Q('Choose: “Neither Ravi nor ___ was picked.”', ['I', 'me', 'myself', 'mine'], 'Take Ravi out: “Neither … I was picked.” It is a subject, so “I”.'),
    Q('Choose: “Every plant has ___ own pot.”', ['its', 'it’s', 'their', 'theirs'], 'One plant: belonging to it is “its”, with no apostrophe.'),
    Q('Choose: “The girl ___ won the race is my cousin.”', ['who', 'which', 'whom', 'whose'], 'She won the race: use “who” for the person doing it.'),
    Q('Choose: “The book ___ cover is torn is mine.”', ['whose', 'who’s', 'which', 'that'], '“Whose” shows belonging: the book’s cover.'),
    Q('Choose: “We cooked the dinner ___.”', ['ourselves', 'ourself', 'us', 'we'], 'For “we”, the -self word is “ourselves”.'),
    Q('Choose: “___ students must sign up today.”', ['We', 'Us', 'Our', 'Ours'], 'Take “students” out: “We must sign up.”'),
    Q('Choose: “The prize went to ___ girls.”', ['us', 'we', 'our', 'ours'], 'Take “girls” out: “went to us.”')
  ], [
    Q('Choose: “___ do you think will win?”', ['Who', 'Whom', 'Whose', 'Which'], 'Answer it: “HE will win.” He → who.'),
    Q('Choose: “The man ___ we met yesterday was a pilot.”', ['whom', 'who', 'whose', 'which'], 'We met HIM. Him → whom.'),
    Q('Choose: “Give it to ___ needs it most.”', ['whoever', 'whomever', 'whose', 'who’s'], 'Whoever is the one who needs it: it is the subject of “needs”.'),
    Q('Choose: “Mr Das asked Anil and ___ to stay back.”', ['me', 'I', 'myself', 'mine'], 'Take Anil out: “asked me to stay back.”'),
    Q('Which sentence is correct?', ['Dad drove Kiran and me to school.', 'Dad drove Kiran and I to school.', 'Dad drove Kiran and myself to school.', 'Dad drove Kiran and mine to school.'], 'Take Kiran out: “Dad drove me.”'),
    Q('Which sentence is correct?', ['Is this bag yours or theirs?', 'Is this bag your’s or their’s?', 'Is this bag yours or their’s?', 'Is this bag your’s or theirs?'], 'Yours and theirs never take an apostrophe.'),
    Q('In “The team lost its first match”, why is “its” right?', ['“Team” is one group, and “its” shows belonging.', '“Its” is short for “it is”.', '“Its” is used for people.', 'Because “team” is plural.'], 'One team, belonging to it: its.'),
    Q('Choose: “She and ___ have finished.”', ['I', 'me', 'myself', 'mine'], 'Take “she” out: “I have finished.”'),
    Q('Which sentence is correct?', ['The secret stayed between him and her.', 'The secret stayed between he and she.', 'The secret stayed between him and she.', 'The secret stayed between he and her.'], 'After “between”, both pronouns are object pronouns: him and her.'),
    Q('Choose: “That is the girl ___ bicycle was stolen.”', ['whose', 'who’s', 'who', 'whom'], 'The bicycle belongs to the girl: whose.'),
    Q('Which sentence uses “myself” correctly?', ['I made the card myself.', 'Riya and myself made the card.', 'The card was for Riya and myself.', 'Myself made the card.'], 'Use “myself” only when “I” is already in the sentence.'),
    Q('Why is “us” right in “The coach praised us players”?', ['Take “players” out: “praised us”.', '“Us” is always right before a noun.', '“We” is only used in questions.', '“Us” shows belonging.'], 'Remove the noun and listen: “praised us”.'),
    Q('Choose: “Nobody except ___ knew the answer.”', ['her', 'she', 'hers', 'herself'], '“Except” works like a preposition here, so the object pronoun “her”.'),
    Q('Choose: “Is it ___ or Meena who is coming?”', ['you', 'your', 'yours', 'yourself'], 'The person is “you”: it names who, not what belongs to them.')
  ], [
    D('The prize was shared between Arun and I.', 'I', 'me', 'After “between”, use the object pronoun “me”.'),
    D('Us girls won the relay.', 'Us', 'We', 'Take “girls” out: “We won the relay.”'),
    D('Whom is at the door?', 'Whom', 'Who', 'Answer it: “HE is at the door.” He → who.'),
    D('Me and him built the fort.', 'Me and him', 'He and I', 'Both are doing the building, so use subject pronouns: he and I.'),
    D('Is that pencil your’s?', 'your’s', 'yours', '“Yours” never has an apostrophe.'),
    D('She is the girl who’s bag I found.', 'who’s', 'whose', 'Who’s means “who is”. For belonging, use “whose”.')
  ]);

  lang('l-vocabulary', [3, 7, 8, 9, 10], [
    Q('What does “cautious” mean? “The cautious driver slowed down at every corner.”', ['careful', 'fast', 'angry', 'lazy'], 'Slowing down at every corner shows care.'),
    Q('Which is an antonym of “expand”?', ['shrink', 'grow', 'stretch', 'widen'], 'Expand means get bigger; shrink means get smaller.'),
    Q('What does “pre-” mean in “preview”?', ['before', 'after', 'again', 'not'], 'A preview is a look before something comes out.'),
    Q('What does “-less” mean in “hopeless”?', ['without', 'full of', 'again', 'able to'], 'Hopeless means without hope.'),
    Q('Which word fits best? “The thief ___ through the window without a sound.”', ['crept', 'stomped', 'marched', 'thundered'], '“Without a sound” tells us he moved quietly: crept.'),
    Q('What does “abundant” mean? “Mangoes were abundant in May; every stall was full of them.”', ['plentiful', 'rare', 'rotten', 'expensive'], 'Every stall full of them means there were lots.'),
    Q('Which is a synonym of “brave”?', ['courageous', 'timid', 'careless', 'proud'], 'Courageous means brave. Timid is the opposite.'),
    Q('What does “unbreakable” mean?', ['cannot be broken', 'broken again', 'easy to break', 'broken before'], 'un- (not) + break + -able (can be).')
  ], [
    Q('Which word shows the STRONGEST feeling?', ['furious', 'annoyed', 'cross', 'upset'], 'Furious is the angriest of these.'),
    Q('Which list goes from weakest to strongest?', ['warm, hot, scorching', 'scorching, hot, warm', 'hot, warm, scorching', 'warm, scorching, hot'], 'Warm is a little heat, scorching is the most.'),
    Q('What does “meticulous” mean? “Ira was meticulous: she checked every sum twice and lined up every margin.”', ['very careful about details', 'very quick', 'very messy', 'very loud'], 'Checking everything twice shows great care with details.'),
    Q('“He reluctantly handed over his phone.” What does “reluctantly” tell us?', ['He did not want to do it.', 'He did it happily.', 'He did it quickly.', 'He did it by mistake.'], 'Reluctant means unwilling.'),
    Q('The root “port” means “carry”. Which word means “able to be carried”?', ['portable', 'export', 'report', 'porter'], 'port (carry) + -able (can be).'),
    Q('The root “aud” means “hear”. What is an “audible” sound?', ['one that can be heard', 'one that is too loud', 'one that hurts', 'one that is recorded'], 'aud (hear) + -ible (can be).'),
    Q('“Bright” can mean shiny or clever. In which sentence does it mean clever?', ['She is a bright student.', 'The sun is bright today.', 'He wore a bright red shirt.', 'The room was bright and airy.'], 'Only a person can be clever.'),
    Q('What does “inevitable” mean? “With dark clouds and thunder all morning, rain seemed inevitable.”', ['sure to happen', 'impossible', 'unlikely', 'unwanted'], 'All the signs point to rain: it is sure to happen.'),
    Q('“Thrifty” and “stingy” both mean careful with money. Which is the KINDER word?', ['thrifty', 'stingy', 'both are equally kind', 'neither'], '“Thrifty” sounds sensible; “stingy” sounds mean.'),
    Q('Which is closest in meaning to “abandon”?', ['leave behind', 'pick up', 'look after', 'hide'], 'To abandon something is to leave it and not come back.'),
    Q('What does “illegible” mean?', ['impossible to read', 'against the law', 'very small', 'written in ink'], 'il- (not) + leg (read) + -ible (can be).'),
    Q('Which prefix makes the opposite of “patient”?', ['im-', 'un-', 'dis-', 'in-'], 'Impatient. Before p, b or m we often use im-.'),
    Q('Which prefix makes the opposite of “regular”?', ['ir-', 'un-', 'dis-', 'im-'], 'Irregular. Before r we often use ir-.'),
    Q('What does “sceptical” mean? “Arun was sceptical when his friend said he had seen a ghost.”', ['doubtful', 'scared', 'excited', 'certain'], 'He doubted the story was true.'),
    Q('“Bene” means good. What is a “benefit”?', ['something good you get', 'something you lose', 'a kind of tax', 'a mistake'], 'bene (good): something that helps you.')
  ], [
    D('The meticulous boy left his room in a terrible mess.', 'meticulous', 'careless', 'Meticulous means very careful, which doesn’t match a terrible mess.'),
    D('We were sceptical, so we believed every word.', 'sceptical', 'trusting', 'Sceptical means doubtful, so they wouldn’t believe every word.'),
    D('Sweets were scarce at the party; they were everywhere.', 'scarce', 'plentiful', 'Scarce means hard to find, but they were everywhere.'),
    D('The audible whisper was too quiet to hear.', 'audible', 'faint', 'Audible means can be heard, but it was too quiet to hear.'),
    D('Her handwriting was so illegible that we read it easily.', 'illegible', 'neat', 'Illegible means impossible to read.'),
    D('The thrifty boy spent all his money in one day.', 'thrifty', 'wasteful', 'Thrifty means careful with money.')
  ]);

  lang('l-capitals', [4, 8, 9, 11], [
    Q('Which is correct?', ['We drove north to visit Aunt Leela.', 'We drove North to visit aunt Leela.', 'We drove north to visit aunt leela.', 'We drove North to visit Aunt Leela.'], 'A direction is not a name. “Aunt” before a name is part of it.'),
    Q('Which is correct?', ['My favourite subject is English, but I also like science.', 'My favourite subject is english, but I also like Science.', 'My favourite Subject is English, but I also like Science.', 'My favourite subject is English, but I also like Science.'], 'Languages always take a capital. Other school subjects don’t.'),
    Q('Which is correct?', ['The Prime Minister spoke on Independence Day.', 'The prime minister spoke on independence day.', 'The Prime minister spoke on Independence day.', 'The prime Minister spoke on Independence Day.'], 'A particular office and a named day both take capitals on every main word.'),
    Q('Which is correct?', ['I asked my mum for help.', 'I asked my Mum for help.', 'I asked My mum for help.', 'i asked my mum for help.'], 'With “my”, “mum” is not being used as a name.'),
    Q('Which needs capital letters?', ['the pacific ocean', 'the deep ocean', 'a calm sea', 'the sandy beach'], 'The Pacific Ocean is the name of one particular ocean.'),
    Q('Which title is written correctly?', ['The Lion and the Mouse', 'The Lion And The Mouse', 'the lion and the mouse', 'The lion and the mouse'], 'Capitals for the first word and main words; small words like “and”, “the” stay small.')
  ], [
    Q('Which is correct?', ['Turn left and walk east to the East Gate.', 'Turn Left and walk East to the east gate.', 'Turn left and walk East to the East Gate.', 'Turn left and walk east to the east gate.'], 'Directions stay small. “East Gate” is a name, so capitals.'),
    Q('Which is correct?', ['The river flows past Mount Abu into the Arabian Sea.', 'The River flows past mount Abu into the Arabian sea.', 'The river flows past Mount abu into the arabian Sea.', 'The river flows past mount abu into the Arabian Sea.'], 'Every word of a place name takes a capital; “river” on its own doesn’t.'),
    Q('Which is correct?', ['Dr Mehta, the principal, met Principal Rao.', 'Dr Mehta, the Principal, met principal Rao.', 'dr Mehta, the principal, met Principal Rao.', 'Dr Mehta, The Principal, met Principal Rao.'], 'A title right before a name is part of the name. As a plain job, it stays small.'),
    Q('How many capital letters does this need? “on friday, uncle ravi and i watched a match in chennai.”', ['6', '5', '7', '4'], 'On, Friday, Uncle, Ravi, I, Chennai.'),
    Q('Which is correct?', ['“The bus,” she said, “is late.”', '“The bus,” she said, “Is late.”', '“the bus,” she said, “is late.”', '“The bus,” She said, “is late.”'], 'One sentence split in two: the second part carries on with a small letter.'),
    Q('Which is correct?', ['We watched the Olympic Games in August.', 'We watched the olympic games in August.', 'We watched the Olympic games in august.', 'We watched the olympic Games in August.'], 'A named event and a month both take capitals.'),
    Q('Which is correct?', ['My grandmother is Bengali and speaks three languages.', 'My Grandmother is bengali and speaks three Languages.', 'My grandmother is bengali and speaks three languages.', 'My Grandmother is Bengali and speaks three languages.'], 'Bengali is a people and a language, so it takes a capital. “Grandmother” after “my” doesn’t.'),
    Q('Which word should NOT have a capital? “Last Spring, Aunt Mira visited the Taj Mahal.”', ['Spring', 'Aunt', 'Taj', 'Mahal'], 'Seasons are not names, so “spring” stays small.'),
    Q('Which word should NOT have a capital? “The Doctor said Mr Khan must rest until Monday.”', ['Doctor', 'Mr', 'Khan', 'Monday'], 'Here “doctor” is just a job, not a title before a name.'),
    Q('Which sentence uses capitals correctly?', ['We sailed on the Hooghly River.', 'We sat by the River.', 'The River was deep.', 'A River runs through the town.'], '“River” takes a capital only when it is part of a name.'),
    Q('Which is correct?', ['My dad and Uncle Sam are cousins.', 'My Dad and uncle Sam are cousins.', 'My dad and uncle Sam are cousins.', 'My Dad and Uncle Sam are cousins.'], '“My dad” is not a name. “Uncle Sam” is.'),
    Q('Which is correct?', ['We had a holiday for Christmas and New Year’s Day.', 'We had a holiday for christmas and new year’s day.', 'We had a holiday for Christmas and New year’s day.', 'We had a Holiday for Christmas and New Year’s Day.'], 'Every main word of a festival or named day takes a capital.'),
    Q('Which ending of a letter is correct?', ['Yours sincerely,', 'Yours Sincerely,', 'yours sincerely,', 'Yours sincerely'], 'Only the first word takes a capital, and a comma follows.')
  ], [
    D('We crossed the Howrah bridge at sunset.', 'bridge', 'Bridge', 'Howrah Bridge is the name of one bridge, so every word takes a capital.'),
    D('Our Principal, Mrs Sen, gave a speech.', 'Principal', 'principal', 'Here it is a job, not a title in front of a name.'),
    D('My favourite subjects are maths and hindi.', 'hindi', 'Hindi', 'Languages always take a capital.'),
    D('In the Summer we visit Shimla.', 'Summer', 'summer', 'Seasons are not names.'),
    D('“Let’s go,” said Uncle Tom, “Before it rains.”', 'Before', 'before', 'One sentence split in two: carry on with a small letter.'),
    D('We took photos at the Gateway Of India.', 'Of', 'of', 'Small words inside a name, like “of”, stay small.')
  ]);

  lang('l-sentences', [2, 5, 8, 9], [
    Q('Which is a fragment (not a full sentence)?', ['Running down the hill with a kite.', 'She ran down the hill.', 'The kite flew high.', 'We laughed.'], 'It doesn’t say who did the running, and has no main verb.'),
    Q('Which is a run-on?', ['The shop was shut we went home.', 'The shop was shut, so we went home.', 'Because the shop was shut, we went home.', 'The shop was shut. We went home.'], 'Two sentences run together with nothing between them.'),
    Q('Choose the best joining word: “I wanted to go out, ___ I had homework.”', ['but', 'so', 'because', 'and'], 'The two ideas pull in opposite directions: but.'),
    Q('Which sentence has two main clauses joined by a joining word?', ['I called, and she answered.', 'When I called, she answered.', 'I called her.', 'Calling her loudly.'], '“I called” and “she answered” can each stand alone.'),
    Q('Fix the fragment: “Because the road was flooded.”', ['We stayed home because the road was flooded.', 'Because the road. Was flooded.', 'Because the road was flooded and.', 'The road because was flooded.'], 'Add a main clause that says what happened.'),
    Q('Choose the best joining word: “___ you hurry, you will miss the train.”', ['Unless', 'Because', 'Although', 'So'], '“Unless” means “if … not”: if you don’t hurry, you will miss it.')
  ], [
    Q('Which is NOT a complete sentence?', ['The boy who won the prize.', 'The boy won the prize.', 'The prize was won.', 'Who won the prize?'], '“Who won the prize” only describes the boy. We never find out what the boy did.'),
    Q('Which is a complete sentence?', ['Stop!', 'When the rain stopped.', 'Although she tried hard.', 'The girl with the red umbrella.'], 'An order is complete: “you” is understood (You stop!).'),
    Q('Which is a run-on?', ['I finished my work, then I went out to play.', 'I finished my work; then I went out to play.', 'After I finished my work, I went out to play.', 'I finished my work, and then I went out to play.'], '“Then” is not a joining word, so a comma before it is not enough.'),
    Q('Which joins the ideas best? “The test was hard. Most of us passed.”', ['Although the test was hard, most of us passed.', 'Because the test was hard, most of us passed.', 'The test was hard, so most of us passed.', 'The test was hard, most of us passed.'], 'Passing is a surprise after a hard test: although.'),
    Q('Which joins the ideas best? “It rained all night. The match was cancelled.”', ['It rained all night, so the match was cancelled.', 'It rained all night, but the match was cancelled.', 'Although it rained all night, the match was cancelled.', 'It rained all night, the match was cancelled.'], 'The rain caused the cancelling: so.'),
    Q('Which is correct?', ['Walking home, I saw a rainbow.', 'Walking home, a rainbow appeared.', 'Walking home, the rainbow was seen by me.', 'A rainbow, walking home, I saw.'], 'The person walking must come right after the comma. Rainbows don’t walk!'),
    Q('How many sentences are hiding in this? “We reached the station the train had left we took a taxi.”', ['3', '2', '1', '4'], 'We reached the station. The train had left. We took a taxi.'),
    Q('Which is the best fix? “My brother loves football he plays every day.”', ['My brother loves football, and he plays every day.', 'My brother loves football, he plays every day.', 'My brother loves football and, he plays every day.', 'My brother, loves football he plays every day.'], 'Use a comma AND a joining word.'),
    Q('Which sentence has a clause that cannot stand alone?', ['If you water the plant, it will grow.', 'Water the plant, and it will grow.', 'The plant grew tall.', 'Water the plant.'], '“If you water the plant” can’t stand on its own.'),
    Q('Which is a fragment?', ['Such as apples, mangoes and bananas.', 'I like fruit, such as apples and mangoes.', 'Apples are fruit.', 'Eat an apple.'], 'It gives examples but never says of what.'),
    Q('Which is correct?', ['Before we left, we locked the door.', 'Before we left we, locked the door.', 'Before we left. We locked the door.', 'Before, we left we locked the door.'], 'The comma goes after the opening clause.'),
    Q('Which joining word fits? “She kept practising ___ she could play the song perfectly.”', ['until', 'unless', 'although', 'because'], 'She practised up to the time she could play it: until.'),
    Q('Which joining word fits? “___ he was the smallest player, he scored the most goals.”', ['Even though', 'Because', 'So', 'Unless'], 'Scoring the most is a surprise for the smallest player: even though.')
  ], [
    D('I was tired, I went to bed early.', 'tired, I', 'tired, so I', 'Two sentences need a joining word, not just a comma.'),
    D('We waited for an hour, then the bus came.', 'hour, then', 'hour, and then', '“Then” is not a joining word. Add “and”.'),
    D('Which is why we left early.', 'Which is why', 'That is why', 'Starting with “Which” makes it a fragment.'),
    D('Although it was cold, but we swam.', 'but we', 'we', 'Use “although” or “but”, not both.'),
    D('The girl who sang so well.', 'who sang', 'sang', 'With “who” it only describes the girl and never finishes.'),
    D('She studied hard, because of this she passed.', 'hard, because of this she', 'hard, so she', 'A comma can’t join two sentences. “So” does the job.')
  ]);

  (function () { var t = byId('l-figurative'); if (!t || !t.hard || !t.hard.bank) return;
    t.hard.bank = t.hard.bank.concat([
      Q('“The wind howled like a hungry wolf.” Which TWO devices are used?', ['simile and personification', 'metaphor and hyperbole', 'alliteration and pun', 'idiom and oxymoron'], '“Like a … wolf” is a simile, and wind that howls is given a living action.'),
      Q('Which sentence turns the simile “He was as fast as a cheetah” into a metaphor?', ['He was a cheetah on the track.', 'He ran like a cheetah.', 'He was faster than a cheetah.', 'He saw a cheetah on the track.'], 'A metaphor says something IS something else, with no “like” or “as”.'),
      Q('“My backpack weighs a ton!” Why does the writer say this?', ['To show the bag feels very heavy.', 'To give the exact weight.', 'To compare it to a car.', 'To show the bag is empty.'], 'It is hyperbole: a big exaggeration for effect.'),
      Q('Which is NOT figurative language?', ['The cat sat on the mat.', 'The stars winked at us.', 'Her heart was a stone.', 'I could eat a horse.'], 'It means exactly what it says. The others mean something more than the literal words.'),
      Q('What does the idiom “break the ice” mean?', ['start a friendly conversation', 'smash something frozen', 'stop a fight', 'cool down a drink'], 'It means making people feel relaxed enough to start talking.'),
      Q('“The leaves danced in the breeze.” What does this personification suggest?', ['The leaves moved lightly and happily.', 'The leaves were falling heavily.', 'The leaves were dead and dry.', 'The wind was very cold.'], 'Dancing is light and lively, so the leaves seem joyful.')
    ]);
  })();

  /* ================= Writing: drop easy items, add medium, add hard ================= */
  function writing(id, keep, med, hard, hardDet, task) {
    lang(id, keep, med, hard, hardDet);
    var t = byId(id); if (t && task) t.hard.task = task;
  }

  writing('w-paragraphs', [6, 7, 8], [
    Q('Which topic sentence is too narrow (one detail, not a main idea)?', ['My dog has brown ears.', 'Dogs make loyal pets.', 'Pets teach children to be responsible.', 'Having a pet changes family life.'], 'Brown ears is one small detail. A topic sentence states a main idea the paragraph can explain.'),
    Q('Which is the best supporting example for “Mobile phones can be distracting”?', ['Last week I missed my bus stop because I was watching a video.', 'Phones were invented a long time ago.', 'Some phones are expensive.', 'My phone is blue.'], 'It is a real example that proves phones distract.'),
    Q('Which linking words show a result?', ['As a result', 'For instance', 'However', 'Meanwhile'], '“As a result” shows that one thing caused another.'),
    Q('Topic sentence: “Gardening is a great hobby.” Which concluding sentence is best?', ['So, if you want a calm and useful hobby, pick up a trowel.', 'Gardening is a great hobby.', 'I like gardens.', 'The end.'], 'It wraps up the idea in new words and leaves the reader with a thought.'),
    Q('In a story about a school trip, which sentence should start a NEW paragraph?', ['The next morning, we set off for the caves.', 'We also saw some bats.', 'The bats were tiny.', 'Some of them hung upside down.'], 'A change of time starts a new paragraph.'),
    Q('Put in order: (A) For example, they stop bites at night. (B) Mosquito nets are useful. (C) So, every home in a rainy town should have one. (D) This helps prevent illness.', ['B, A, D, C', 'A, B, C, D', 'B, C, A, D', 'C, B, A, D'], 'Topic sentence, example, why it matters, conclusion.'),
    Q('Which linking word adds another point?', ['Furthermore', 'However', 'Instead', 'Although'], '“Furthermore” means “and also”.')
  ], [
    Q('Which is the strongest topic sentence for a paragraph arguing for longer lunch breaks?', ['Longer lunch breaks would help students learn better in the afternoon.', 'Lunch is at 12:30.', 'I am going to write about lunch.', 'Some people eat lunch, and some do not.'], 'It states a clear opinion the paragraph can prove.'),
    Q('Which sentence breaks the paragraph? “Bicycles are the best way to travel in a city. They beat traffic jams. They cost nothing to run. My uncle has a car. They keep riders fit.”', ['My uncle has a car.', 'They beat traffic jams.', 'They cost nothing to run.', 'They keep riders fit.'], 'Every other sentence gives a reason bicycles are best.'),
    Q('Which supporting sentence gives EVIDENCE, not just an opinion?', ['Our class recycled 40 kg of paper in one month.', 'Recycling is really, really good.', 'Everyone should love recycling.', 'Recycling is the best thing ever.'], 'A fact with a number can be checked: it is evidence.'),
    Q('Which linking word fits? “The road was closed. ___, we took the longer route.”', ['Therefore', 'For example', 'Similarly', 'In contrast'], 'The closed road caused the longer route: a result.'),
    Q('Which linking word fits? “Lions hunt in groups. ___, tigers usually hunt alone.”', ['In contrast', 'Therefore', 'Furthermore', 'For example'], 'The two sentences show a difference.'),
    Q('A paragraph has a topic sentence and three examples, but never says how the examples prove the point. What is missing?', ['Explaining why each example matters', 'More examples', 'A title', 'A question at the end'], 'Examples need a sentence that links them back to the main idea.'),
    Q('Where should this be split into two paragraphs? “Mangoes are juicy and sweet. They come in many kinds. On the other hand, they are only around in summer. They also stain clothes.”', ['At “On the other hand”', 'At “They come in many kinds”', 'At “They also stain clothes”', 'It should not be split'], 'The good points end there and the problems begin.'),
    Q('Which concluding sentence adds a final thought instead of just repeating?', ['If every family planted one tree, our streets would be cooler within ten years.', 'Trees are good.', 'That is why trees are good, as I said.', 'Trees, trees, trees.'], 'It leaves the reader with something new to think about.'),
    Q('Best order? (A) It also lets you hear new ideas. (B) Talking to grandparents is worth your time. (C) For example, my grandmother taught me to make pickle. (D) First, they know skills we are losing.', ['B, D, C, A', 'B, A, C, D', 'D, B, C, A', 'A, B, D, C'], 'Topic sentence, first reason, its example, then the next reason (“also”).'),
    Q('Which topic sentence makes the reader want to read on?', ['Imagine a school where homework doesn’t exist.', 'This paragraph is about homework.', 'Homework is a thing.', 'I will now talk about homework.'], 'It sparks the reader’s imagination instead of announcing the topic.'),
    Q('In a paragraph about why exercise helps sleep, which detail goes off track?', ['Football was invented in England.', 'Exercise tires the body.', 'Active children fall asleep faster.', 'Daylight helps set your body clock.'], 'The history of football has nothing to do with sleep.'),
    Q('What does a link sentence at the end of a paragraph do?', ['It leads into the idea of the next paragraph', 'It repeats the title', 'It lists all the examples again', 'It tells the reader to stop'], 'It helps the writing flow from one paragraph to the next.'),
    Q('Which supporting sentence is the most SPECIFIC?', ['Walking for 20 minutes a day can lower stress.', 'Walking is good in lots of ways.', 'Walking is nice.', 'Many things are good for you.'], 'It says exactly how much and exactly what it does.'),
    Q('Which pair of linking words shows an order of steps?', ['Firstly … Next', 'However … Although', 'For example … For instance', 'Therefore … As a result'], 'Firstly and next put ideas in order.'),
    Q('A paragraph argues that books are better than films. Which sentence is the OTHER side, which the writer could then answer?', ['Some people say films bring stories to life faster.', 'Books let you imagine the characters.', 'Books can be read anywhere.', 'Reading builds vocabulary.'], 'It gives the opposite view, which a strong writer answers.')
  ], [
    D('Libraries matter. They lend books for free. My favourite colour is green. They also run clubs for children.', 'My favourite colour is green.', 'They give us quiet places to study.', 'That sentence has nothing to do with libraries.'),
    D('Rainwater can be saved at home. Therefore, many homes waste it.', 'Therefore,', 'However,', 'The second sentence is a contrast, not a result.'),
    D('Plastic harms the sea. For example, it is bad.', 'For example, it is bad.', 'For example, turtles mistake plastic bags for jellyfish.', 'An example must be specific, not another opinion.'),
    D('In conclusion, there are three reasons why sport matters.', 'In conclusion,', 'To begin with,', 'This introduces the reasons, so it belongs at the start.'),
    D('Zoos protect rare animals. Also, they help scientists. Also, they teach visitors.', 'Also, they teach visitors.', 'In addition, they teach visitors.', 'Vary your linking words so the paragraph doesn’t sound like a list.'),
    D('Cooking is a useful skill, I think, maybe, because it might help.', 'I think, maybe, because it might help', 'because it helps you look after yourself', 'Say it with confidence and give a clear reason.')
  ], { prompt: 'Write TWO linked paragraphs on “Should children choose what they learn?” Paragraph 1: your view with 2 reasons, each backed by evidence or an example. Paragraph 2: give the other side (“Some people say…”), then explain why you still hold your view. End with a strong final thought.',
    checklist: ['A topic sentence for each paragraph', '2 reasons, each with evidence or an example', 'The other side answered (“Some people say…”)', 'At least 4 different linking words', 'A link from the first paragraph to the second', 'A concluding sentence with a final thought'], min: 160 });

  writing('w-narrative', [0, 1, 4, 7, 8, 11, 13], [
    Q('Which sentence shows a character is excited, without saying “excited”?', ['Meera bounced on her toes, grinning at the gate.', 'Meera was very excited.', 'Meera felt excitement.', 'Meera was happy and excited.'], 'Bouncing and grinning let the reader work out the feeling.'),
    Q('Which is the best start to a climax?', ['Just as the boat reached the rocks, the rope snapped.', 'The boat was a nice boat.', 'Once upon a time there was a boat.', 'The end came.'], 'The problem suddenly gets worse at the most tense moment.'),
    Q('Which dialogue moves the story forward?', ['“If we don’t find the key by sunset, we’re locked out for the night!”', '“Hello.” “Hi.”', '“How are you?” “Fine.”', '“Nice weather.”'], 'It tells us the problem and raises the stakes.'),
    Q('Which phrase is best for jumping ahead in time?', ['Three days later,', 'And then,', 'Then then,', 'Next and then,'], 'It tells the reader exactly how much time has passed.'),
    Q('Which sentence is in the first person?', ['I pushed the door, and it groaned open.', 'He pushed the door.', 'They pushed the door.', 'She pushed the door.'], 'First person uses “I”.')
  ], [
    Q('Which opening puts a question in the reader’s mind?', ['Nobody had opened the attic door in forty years, until tonight.', 'It was a normal day.', 'My name is Ravi and I am ten.', 'This is a story about an attic.'], 'Why tonight? What is in the attic? The reader has to read on.'),
    Q('Which sentence uses a flashback well?', ['As she held the old medal, she remembered the race five years ago, when her legs had burned like fire.', 'She held the medal, and then the race happened now.', 'Yesterday tomorrow she ran.', 'She will remember the race she is running.'], 'It moves clearly from now to a memory, with a time clue.'),
    Q('What makes a story’s problem stronger?', ['The character has something important to lose', 'The problem is solved straight away', 'There is no problem', 'Everything goes right'], 'High stakes make the reader care what happens.'),
    Q('Which shows character through ACTION?', ['Arun quietly gave his last biscuit to the hungry dog.', 'Arun was a kind boy.', 'Everyone said Arun was kind.', 'Arun was the kindest boy ever.'], 'We see the kindness instead of being told about it.'),
    Q('The story opens: “The parcel had my name on it, but no stamp.” Which ending ties back to it?', ['I never found out who sent it, but every year a parcel with no stamp arrives on the same day.', 'Then I went to sleep.', 'And it was all a dream.', 'The end.'], 'It returns to the parcel and the mystery of the missing stamp.'),
    Q('Which builds suspense best?', ['The footsteps stopped. Right outside my door.', 'There were footsteps and I was scared.', 'The footsteps were loud and scary and big.', 'I heard some footsteps.'], 'Short sentences and a pause make the reader hold their breath.'),
    Q('A story is told by “I”, but the narrator describes what another character is secretly thinking. What is wrong?', ['An “I” narrator can’t know other people’s secret thoughts', 'The story is too short', 'It needs more dialogue', 'Nothing is wrong'], 'In first person, you only know what “I” can see, hear and guess.'),
    Q('Which dialogue tag suits a whisper?', ['“Stay still,” she breathed.', '“Stay still,” she said loudly.', '“Stay still,” she screamed.', '“Stay still,” she said said.'], '“Breathed” tells us how softly she spoke.'),
    Q('Why do writers use short sentences at a tense moment?', ['They speed up the pace and make the reader feel the tension', 'They save paper', 'They are easier to spell', 'They slow everything down'], 'Quick sentences feel like a racing heartbeat.'),
    Q('Tara is scared to sing on stage. Which is the best resolution?', ['Tara’s voice shook on the first line, then grew strong, and the hall went silent to listen.', 'Tara never sang.', 'Tara stopped being scared for no reason.', 'A wizard sang for Tara.'], 'Tara solves her own problem, and we see it happen.'),
    Q('Which detail best SHOWS that it is a hot afternoon?', ['The tar on the road was soft and sticky under our sandals.', 'It was hot.', 'It was a very hot day.', 'The weather was not cold.'], 'Melting tar lets the reader feel the heat.'),
    Q('Which sentence uses a strong verb and adds new information?', ['He whispered urgently, glancing at the clock.', 'He said quietly.', 'He walked walkingly.', 'He ran quickly fast.'], 'Whispered, urgently and the glance all tell us more about the moment.'),
    Q('What is the main job of the rising action?', ['To build problems and tension up to the climax', 'To end the story', 'To introduce the author', 'To list the characters'], 'Each new problem makes the climax more exciting.'),
    Q('Which is the best title for a story about a girl who finds a parrot that knows a secret?', ['The Parrot Who Knew Too Much', 'A Story', 'My Story About a Parrot and a Girl', 'Birds'], 'It hints at the mystery without giving it away.'),
    Q('Which change makes “The monster was scary” show, not tell?', ['The monster’s breath fogged the window, and its claws scraped slowly down the glass.', 'The monster was very scary.', 'The monster was really, really scary.', 'The monster was scary and frightening.'], 'The details let the reader feel the fear for themselves.')
  ], [
    D('The ghost was scary. I was scared. It was a scary night.', 'I was scared.', 'My knees locked, and I couldn’t breathe.', 'Show the fear with what the body does, instead of naming it.'),
    D('“Where are you going” asked Mum.', 'going”', 'going?”', 'A question needs a question mark inside the speech marks.'),
    D('Inside the box was a dragon and it flew away and I chased it and then I got home.', 'and it flew away and I chased it and then I got home.', 'that burst out, so I chased it all the way home.', 'Too many “and”s rush the most exciting part.'),
    D('Suddenly, suddenly the lights went out.', 'Suddenly, suddenly', 'Suddenly,', 'Saying it twice weakens the surprise.'),
    D('It was all a dream, so nothing really happened.', 'It was all a dream, so nothing really happened.', 'The muddy footprints by my bed told me it had been real.', 'A “just a dream” ending cheats the reader.'),
    D('Tomorrow I walked into the forest.', 'Tomorrow', 'Yesterday', '“Walked” is past tense, so the time word must be in the past too.')
  ], { prompt: 'Write a story (250–350 words) that begins at the END with this line: “I never thought a borrowed umbrella could cause so much trouble.” Then go back and tell how it happened.',
    checklist: ['Starts with the given line, then goes back in time', 'A problem that gets worse before it gets better', 'At least 4 lines of dialogue that move the story on', 'Shows two feelings without naming them', 'A few short sentences at the tensest moment', 'An ending that links back to the first line'], min: 250 });

  writing('w-editing', [3, 4, 5, 7], [
    Q('Which word is spelt correctly?', ['separate', 'seperate', 'seprate', 'separete'], 'Remember: there is “a rat” in sep-a-rat-e.'),
    Q('Which word is spelt correctly?', ['definitely', 'definately', 'definitly', 'defenitely'], 'Think of “finite” inside it: de-finite-ly.'),
    Q('Find the mistake: “Me and Sara is going to the fair.”', ['Me and Sara is → Sara and I are', 'fair → fare', 'going → gone', 'to → too'], 'Two people doing something: “Sara and I are”.'),
    Q('Which is the best edit of “The food was good and the music was good and the people were good.”?', ['The food was spicy, the music was lively and the people were friendly.', 'The food was good, the music was good, the people were good.', 'The food and music and people were good good good.', 'Good food, good music, good people, good.'], 'Precise words replace the repeated “good”.'),
    Q('Which mistake would spell-check probably MISS?', ['We went too the park.', 'We went to the parc.', 'We wnet to the park.', 'We went to teh park.'], '“Too” is a real word, just the wrong one here.'),
    Q('Which sentence is correct?', ['Neither of the boys has finished.', 'Neither of the boys have finish.', 'Neither of the boy has finished.', 'Neither of the boys finished have.'], '“Neither” means not one, so “has finished”.')
  ], [
    Q('How many mistakes are in “yesterday me and my freind goes to the libary.”?', ['5', '3', '4', '6'], 'Yesterday (capital), my friend and I, friend, went, library.'),
    Q('Which is fully correct?', ['It’s true that the team lost its first match.', 'Its true that the team lost it’s first match.', 'It’s true that the team lost it’s first match.', 'Its true that the team lost its first match.'], 'It’s = it is. Its = belonging to it.'),
    Q('Which sentence switches tense by mistake?', ['She opened the door and sees a cat.', 'She opened the door and saw a cat.', 'She opens the door and sees a cat.', 'She will open the door and see a cat.'], '“Opened” is past but “sees” is present.'),
    Q('Which edit removes the repetition best? “The boy was tired. The boy went to bed. The boy slept.”', ['Tired, the boy went to bed and fell asleep at once.', 'The boy was tired, the boy went to bed, the boy slept.', 'The boy, the boy, the boy slept.', 'He was tired. He went to bed. He slept. He did.'], 'It joins the ideas into one smooth sentence.'),
    Q('Which word is spelt correctly?', ['accommodation', 'accomodation', 'acommodation', 'accommadation'], 'Double c and double m: it accommodates both.'),
    Q('Which word is spelt correctly?', ['rhythm', 'rythm', 'rhythem', 'rhytm'], 'Rhythm Helps Your Two Hips Move.'),
    Q('Which sentence is correct?', ['Each of the tables has a broken leg.', 'Each of the tables have a broken leg.', 'Each of the table has broken legs.', 'Each of the tables have broken leg.'], '“Each” means every single one, so “has”.'),
    Q('What is wrong with “Running down the road, the bag fell off my shoulder.”?', ['It sounds as if the bag was running.', 'There is a spelling mistake.', 'It needs a question mark.', 'Nothing is wrong.'], 'Who was running? “I” must come right after the comma.'),
    Q('Which is an EDITING change, not just a proofreading fix?', ['Moving the most exciting fact to the first sentence', 'Adding a missing full stop', 'Changing “recieve” to “receive”', 'Adding a capital to “monday”'], 'Editing improves the writing itself; proofreading fixes mistakes.'),
    Q('Which sentence is correct?', ['Whose idea was it to bring fewer bags?', 'Who’s idea was it to bring less bags?', 'Whose idea was it to bring less bags?', 'Who’s idea was it to bring fewer bags?'], 'Whose = belonging to whom. Fewer is for things you can count.'),
    Q('Which is correct?', ['The teachers’ room (for all teachers) is upstairs.', 'The teacher’s room (for all teachers) is upstairs.', 'The teachers room (for all teachers) is upstairs.', 'The teachers’s room (for all teachers) is upstairs.'], 'Many teachers share it, so the apostrophe goes after the s.'),
    Q('Which sentence is correct?', ['If I were you, I would apologise.', 'If I was you, I will apologise.', 'If I were you, I will apologise.', 'If I am you, I would apologise.'], 'For an imagined situation: “If I were …, I would …”.'),
    Q('What is the best order for checking your work?', ['Improve the ideas and words first, then fix CUPS mistakes', 'Fix spellings first, then rewrite everything', 'Only check spelling', 'Check nothing; the teacher will fix it'], 'There is no point fixing spellings in a sentence you will rewrite.'),
    Q('Which word is wrong? “The whether was fine, so we walked to the beach.”', ['whether → weather', 'fine → find', 'walked → walk', 'beach → beech'], '“Weather” is sun and rain. “Whether” means if.'),
    Q('Which sentence uses commas correctly?', ['Our neighbour, who is a vet, helped the injured bird.', 'Our neighbour who is a vet, helped the injured bird.', 'Our neighbour, who is a vet helped the injured bird.', 'Our, neighbour who is a vet helped the injured bird.'], 'Extra information needs a comma on both sides.')
  ], [
    D('Every student must bring there own lunch.', 'there', 'their', '“Their” means belonging to them.'),
    D('We should of left earlier.', 'of', 'have', '“Should have” sounds like “should of”, but the verb is “have”.'),
    D('The news are on at nine.', 'are', 'is', '“News” is one thing, so “is”.'),
    D('I have less pencils than you.', 'less', 'fewer', 'Pencils can be counted, so “fewer”.'),
    D('He has went to the shop.', 'went', 'gone', 'After “has”, use “gone”.'),
    D('The principle of our school is Mrs Rao.', 'principle', 'principal', 'The head of a school is the principal; a principle is a rule.')
  ], { prompt: 'Choose a piece of your own writing of at least 150 words (school, a quest or a diary). First proofread it: fix every CUPS mistake. Then edit it: rewrite the opening so it hooks the reader, replace 5 weak words with precise ones, cut one sentence that doesn’t help, and add one new detail. Write out the improved version.',
    checklist: ['Every capital, full stop and comma right', 'No spelling or grammar mistakes left', 'A new opening that hooks the reader', '5 weak words replaced with precise ones', 'One sentence that didn’t help is cut', 'One new detail added'], min: 150 });

  writing('w-descriptive', [1, 2, 4, 6, 14], [
    Q('Which sentence uses taste?', ['The tamarind was so sour my eyes watered.', 'The tamarind tree was tall.', 'The tamarind pods were brown.', 'The tamarind fell to the ground.'], 'Sour is a taste.'),
    Q('Which is the most precise noun?', ['a banyan tree', 'a tree', 'a plant', 'a thing'], 'It names exactly what kind of tree.'),
    Q('Which strong verb could replace “ate quickly”?', ['gobbled', 'nibbled', 'tasted', 'sipped'], 'Gobbled means ate fast and greedily.'),
    Q('Which description is in a clear order (far to near)?', ['Hills rose in the distance; closer, a river glittered; at my feet, ants marched past.', 'At my feet ants; hills; a river; then my feet again.', 'A river, my feet, the hills, the river.', 'Ants, hills, ants, hills.'], 'It moves steadily from far away to close up.'),
    Q('Which sentence uses a simile to describe a sound?', ['The thunder rumbled like a giant’s stomach.', 'The thunder was loud.', 'The thunder came at night.', 'The sky was grey.'], 'It compares the sound using “like”.')
  ], [
    Q('Which sentence creates a gloomy mood?', ['Grey water dripped from the broken gutter onto the empty swing.', 'Children laughed on the bright swings.', 'The sun sparkled on the pond.', 'Balloons bobbed above the stalls.'], 'Grey, broken and empty make the place feel sad without saying so.'),
    Q('Which sentence creates a cheerful mood?', ['Marigold garlands swung in the breeze as music spilled from every doorway.', 'The street was empty and silent.', 'Cold fog hid the houses.', 'Rain hammered the tin roofs all night.'], 'Bright flowers and music feel joyful.'),
    Q('Which phrase uses TWO senses at once?', ['the crackle and smoky smell of the bonfire', 'the big bonfire', 'a bonfire at night', 'the bonfire was there'], 'Crackle is a sound; smoky is a smell.'),
    Q('After “The station was crowded.”, which is the best zoom-in?', ['A tiny girl clutched a red balloon, its string wrapped three times round her finger.', 'There were many people.', 'It was very crowded indeed.', 'The station was crowded and busy.'], 'It picks one small, real detail out of the crowd.'),
    Q('Which sentence uses personification to describe a place?', ['The old house sighed as the wind pushed through its cracks.', 'The old house was very old.', 'The house had five rooms.', 'The house was near the road.'], 'A house can’t really sigh: it is given a human action.'),
    Q('Which is the most effective description of heat?', ['The pavement shimmered, and the air tasted of dust.', 'It was extremely hot.', 'It was very, very hot.', 'The weather was hot and hot.'], 'It shows the heat through what you see and taste.'),
    Q('Which word best describes how a candle flame moves?', ['flickered', 'moved', 'did', 'went'], 'Flickered paints exactly the quick, unsteady movement.'),
    Q('Which gives the reader the clearest picture?', ['a crumpled bus ticket', 'a nice bus ticket', 'a good bus ticket', 'a normal bus ticket'], 'You can see a crumpled ticket; nice and good show nothing.'),
    Q('Which description avoids TELLING the reader how to feel?', ['Rubbish spilled from the bin, and a thin dog sniffed at it.', 'The street was sad and horrible.', 'It was a terrible, awful place.', 'Everyone would hate this street.'], 'The details let readers decide for themselves.'),
    Q('Which is an example of onomatopoeia?', ['The pressure cooker hissed and whistled.', 'The cooker was silver.', 'The kitchen was warm.', 'Mum cooked dal.'], 'Hissed and whistled sound like the noises they describe.'),
    Q('Which metaphor best describes a crowded market?', ['The market was a beehive of shouting sellers.', 'The market was like a market.', 'The market was very busy.', 'The market had many shops in it.'], 'It says the market IS a beehive: busy and buzzing.'),
    Q('Which sentence starts in a way that stops the description sounding like a list?', ['Above the stalls, kites dipped and soared.', 'There were kites. There were stalls.', 'There were kites above the stalls.', 'There was a kite and there was a stall.'], 'Starting with where things are adds variety.'),
    Q('Why do writers describe one small detail closely?', ['It makes the scene feel real and easy to remember', 'It makes the piece shorter', 'It hides the main scene', 'So they don’t have to describe anything else'], 'One sharp detail can bring a whole scene to life.'),
    Q('Which is the best ending for a description of a festival night?', ['Long after the last firework, the smell of smoke still hung over the quiet street.', 'The end.', 'That was the festival.', 'I liked it a lot.'], 'It closes with a lingering sense, as the scene fades.'),
    Q('Which verb fits best? “Waves ___ against the sea wall during the storm.”', ['smashed', 'touched', 'went', 'sat'], 'Smashed shows the force of a storm.')
  ], [
    D('The forest was scary and creepy and frightening.', 'scary and creepy and frightening', 'silent except for a branch that snapped behind us', 'Show what makes it frightening instead of piling up feeling words.'),
    D('The cake looked delicious and tasted delicious and smelled delicious.', 'looked delicious and tasted delicious and smelled delicious', 'smelled of warm butter, and its icing melted on my tongue', 'Give real details for each sense instead of repeating one word.'),
    D('The drawer had a lot of things in it.', 'a lot of things', 'tangled string, old keys and a broken watch', 'Name the things so the reader can see them.'),
    D('The beach was nice.', 'nice', 'warm and golden, with waves that fizzed over our toes', '“Nice” paints no picture.'),
    D('The old bus moved down the road.', 'moved', 'rattled', 'A strong verb shows how it moved.'),
    D('It was very very dark.', 'very very dark', 'so dark I couldn’t see my own hand', 'Show how dark, instead of using “very” twice.')
  ], { prompt: 'Describe the same place twice, about 100 words each: once at its busiest and once when it is empty (a school, a market, a beach or a railway platform). Make the reader feel the change in mood without ever naming the feeling.',
    checklist: ['Two clear descriptions of the same place', 'All 5 senses used across the two', 'At least 4 precise nouns and 4 strong verbs', 'A simile or metaphor in each', 'A zoomed-in detail in each', 'Mood shown, never named (no “sad”, “happy”, “scary”)'], min: 200 });

  (function () {
    function more(id, items) { var t = byId(id); if (t) t.bank = t.bank.concat(items); }
    more('w-paragraphs', [
      Q('Which sentence would make the best topic sentence for a paragraph about saving water?', ['There are simple ways every family can save water.', 'Water is wet.', 'I drank water today.', 'Taps are made of metal.'], 'It states a main idea that the other sentences can explain.'),
      Q('Which linking words introduce an example?', ['For instance', 'In conclusion', 'However', 'Although'], '“For instance” means the same as “for example”.')
    ]);
    more('w-editing', [
      Q('Which word is spelt correctly?', ['tomorrow', 'tommorow', 'tomorow', 'tommorrow'], 'One m, double r: to-mor-row.'),
      Q('Which sentence is correct?', ['We were going to the zoo, but it rained.', 'We was going to the zoo, but it rained.', 'We were going to the zoo, but it rain.', 'We were going to the zoo but, it rained.'], '“We were”, past tense “rained”, and the comma goes before “but”.')
    ]);
    more('w-descriptive', [
      Q('Which sentence uses sight AND sound?', ['Yellow auto-rickshaws honked as they wove through the traffic.', 'The traffic was busy.', 'There were many cars.', 'Roads are long.'], 'Yellow and weaving are things you see; honking is a sound.'),
      Q('Which strong verb could replace “said loudly”?', ['bellowed', 'murmured', 'whispered', 'mumbled'], 'Bellowed means shouted in a deep, loud voice.')
    ]);
  })();

  /* ================= Adding & Subtracting Large Numbers ================= */
  function isPal(n) { var s = String(n); return s === s.split('').reverse().join(''); }
  set('m-add-sub', mix([
    function () { var a = ri(10000, 89999), b = ri(1000, 9999), c = ri(10000, 49999), s = a + b + c;
      return { kind: 'num', q: 'Add: ' + comma(a) + ' + ' + comma(b) + ' + ' + comma(c), a: String(s),
        steps: ['Line up the ones: ' + comma(a) + ' + ' + comma(b) + ' = ' + comma(a + b) + '.', comma(a + b) + ' + ' + comma(c) + '.', '= ' + comma(s)],
        trap: { i: 0, text: 'Line up the first digits: ' + comma(a) + ' + ' + comma(b * 10) + ' = ' + comma(a + b * 10) + '.' } }; },
    function () { var top = ri(2, 9) * Math.pow(10, ri(3, 4)) + ri(1, 9), sub = ri(Math.floor(top / 4), Math.floor(top * 0.9)), d = top - sub;
      return { kind: 'num', q: 'Work out ' + comma(top) + ' − ' + comma(sub) + '.', a: String(d),
        steps: ['The zeros in ' + comma(top) + ' mean you must borrow across them.', 'Check by adding: ' + comma(d) + ' + ' + comma(sub) + ' = ' + comma(top) + '.', '= ' + comma(d)],
        trap: { i: 0, text: 'Where the top digit is 0, take 0 from the bottom digit instead (smaller from bigger).' } }; },
    function () { var a = ri(8000, 20000), g = ri(1500, 5000), b = ri(1000, 4000), ans = a - g + b;
      return { kind: 'num', q: 'A library had ' + comma(a) + ' books. It gave away ' + comma(g) + ' and then bought ' + comma(b) + ' new ones. How many books does it have now?', a: String(ans),
        steps: ['After giving away: ' + comma(a) + ' − ' + comma(g) + ' = ' + comma(a - g) + '.', 'After buying: ' + comma(a - g) + ' + ' + comma(b) + '.', '= ' + comma(ans)],
        trap: { i: 1, text: 'After buying: ' + comma(a - g) + ' − ' + comma(b) + ' = ' + comma(a - g - b) + '.' } }; },
    function () { var x = ri(1000, 9999), b = ri(1000, 9999), sub = Math.random() < 0.5;
      return sub ? { kind: 'num', q: 'What number goes in the box? □ − ' + comma(b) + ' = ' + comma(x), a: String(x + b),
          steps: ['Undo the subtraction: add.', '□ = ' + comma(x) + ' + ' + comma(b) + '.', '= ' + comma(x + b)],
          trap: { i: 1, text: '□ = ' + comma(Math.max(x, b)) + ' − ' + comma(Math.min(x, b)) + '.' } }
        : { kind: 'num', q: 'What number goes in the box? ' + comma(x + b) + ' − □ = ' + comma(x), a: String(b),
          steps: ['The box is the gap between the two numbers.', '□ = ' + comma(x + b) + ' − ' + comma(x) + '.', '= ' + comma(b)],
          trap: { i: 1, text: '□ = ' + comma(x + b) + ' + ' + comma(x) + '.' } }; }
  ]), mix([
    function () { var a = ri(1000, 9999), b = ri(1000, 9999), s = a + b, pos = ri(0, 3), A = String(a), d = A[pos]; if (pos === 0 && d === '0') return byId('m-add-sub').hard.gen();
      var shown = A.slice(0, pos) + '?' + A.slice(pos + 1);
      return { kind: 'num', q: 'Find the missing digit: ' + shown.charAt(0) + ',' + shown.slice(1) + ' + ' + comma(b) + ' = ' + comma(s), a: d,
        steps: ['Undo the adding: ' + comma(s) + ' − ' + comma(b) + '.', '= ' + comma(a) + '.', 'So the missing digit is ' + d + '.'],
        trap: { i: 0, text: 'Undo the adding: ' + comma(s) + ' + ' + comma(b) + '.' } }; },
    function () { var big = ri(2000, 9000), small = ri(500, big - 200), S = big + small, D = big - small;
      return { kind: 'num', q: 'Two numbers add up to ' + comma(S) + '. Their difference is ' + comma(D) + '. What is the bigger number?', a: String(big),
        steps: ['If you add the sum and the difference, you get the bigger number twice.', comma(S) + ' + ' + comma(D) + ' = ' + comma(2 * big) + '.', comma(2 * big) + ' ÷ 2 = ' + comma(big)],
        trap: { i: 1, text: comma(S) + ' − ' + comma(D) + ' = ' + comma(2 * small) + ', so the bigger number is ' + comma(2 * small) + ' ÷ 2.' } }; },
    function () { var d = digitsOf(4, true), srt = d.slice().sort(function (p, q) { return q - p; }), big = +srt.join(''), asc = srt.slice().reverse();
      if (asc[0] === 0) { var k = 1; while (asc[k] === 0) k++; var t = asc[k]; asc.splice(k, 1); asc.unshift(t); }
      var small = +asc.join('');
      return { kind: 'num', q: 'Use each of the digits ' + d.join(', ') + ' once to make the biggest and the smallest 4-digit numbers. What is their difference?', a: String(big - small),
        steps: ['Biggest: digits from largest to smallest: ' + comma(big) + '.', 'Smallest: smallest first, but a number can’t start with 0: ' + comma(small) + '.', comma(big) + ' − ' + comma(small) + ' = ' + comma(big - small)],
        trap: { i: 1, text: 'Smallest: digits from smallest to largest: ' + srt.slice().reverse().join('') + '.' } }; },
    function () { var n = ri(1100, 9800); if (isPal(n)) n++; var p = n + 1; while (!isPal(p)) p++;
      return { kind: 'num', q: 'A palindrome reads the same both ways, like 4,334. What is the smallest number you can ADD to ' + comma(n) + ' to make a palindrome?', a: String(p - n),
        steps: ['Keep the first two digits and mirror them: try ' + comma(+(String(n).slice(0, 2) + String(n).slice(0, 2).split('').reverse().join(''))) + '.', 'If that is too small, go up to the next one: the next palindrome is ' + comma(p) + '.', comma(p) + ' − ' + comma(n) + ' = ' + (p - n)],
        trap: { i: 2, text: 'Reverse the number and subtract: ' + String(n).split('').reverse().join('') + ' − ' + n + '.' } }; },
    function () { var a = ri(3000, 9000), b = ri(1000, 4000), c = ri(500, 3000), ans = a + b + c;
      return { kind: 'num', q: 'Number P is ' + comma(b) + ' more than ' + comma(a) + '. Number Q is ' + comma(c) + ' more than P. What is Q?', a: String(ans),
        steps: ['P = ' + comma(a) + ' + ' + comma(b) + ' = ' + comma(a + b) + '.', 'Q = ' + comma(a + b) + ' + ' + comma(c) + '.', '= ' + comma(ans)],
        trap: { i: 1, text: 'Q = ' + comma(a + b) + ' − ' + comma(c) + ', because Q comes after P.' } }; },
    function () { var goal = pick([50000, 100000, 75000]), x = ri(8000, 20000), y = ri(8000, 20000), z = ri(5000, 15000), need = goal - x - y - z;
      return { kind: 'num', q: 'A school wants to raise ₹' + indian(goal) + '. Three classes raised ₹' + indian(x) + ', ₹' + indian(y) + ' and ₹' + indian(z) + '. How much more is needed?', a: String(need),
        steps: ['Raised so far: ' + comma(x) + ' + ' + comma(y) + ' + ' + comma(z) + ' = ' + comma(x + y + z) + '.', 'Still needed: ' + comma(goal) + ' − ' + comma(x + y + z) + '.', '= ₹' + indian(need)],
        trap: { i: 1, text: 'Still needed: ' + comma(goal) + ' − ' + comma(z) + ' (only the last class).' } }; }
  ]));

  /* ================= Adding & Subtracting Fractions ================= */
  set('m-frac-addsub', mix([
    function () { var a = rfrac(6), b = rfrac(5), c = rfrac(4), ans = fsub(fadd(a, b), c); if (ans.p <= 0) return byId('m-frac-addsub').gen();
      return { kind: 'num', simplest: true, q: 'Work out ' + fm(a) + ' + ' + fm(b) + ' − ' + fm(c) + '. Give your answer in its simplest form.', a: fs(ans),
        steps: ['Use a common denominator: ' + lcm(lcm(a.q, b.q), c.q) + '.', fm(a) + ' + ' + fm(b) + ' = ' + fm(fadd(a, b)) + '.', fm(fadd(a, b)) + ' − ' + fm(c) + ' = ' + fm(ans) + (ans.p > ans.q ? ' = ' + mixd(ans) : '')],
        trap: { i: 1, text: fm(a) + ' + ' + fm(b) + ' = {' + (a.p + b.p) + '/' + (a.q + b.q) + '}.' } }; },
    function () { var w1 = ri(3, 7), w2 = ri(1, w1 - 1), f1 = rfrac(6), f2 = rfrac(6); if (fval(f1) >= fval(f2)) return byId('m-frac-addsub').gen();
      var A = fadd(fr(w1, 1), f1), B = fadd(fr(w2, 1), f2), ans = fsub(A, B);
      return { kind: 'num', simplest: true, q: 'Work out ' + mixd(A) + ' − ' + mixd(B) + '. Give your answer in its simplest form.', a: fs(ans),
        steps: ['The fraction part ' + fm(f1) + ' is smaller than ' + fm(f2) + ', so change both to improper fractions: ' + fm(A) + ' − ' + fm(B) + '.', 'Common denominator ' + lcm(A.q, B.q) + ': {' + A.p * lcm(A.q, B.q) / A.q + '/' + lcm(A.q, B.q) + '} − {' + B.p * lcm(A.q, B.q) / B.q + '/' + lcm(A.q, B.q) + '}.', '= ' + fm(ans) + (ans.p > ans.q && ans.q > 1 ? ' = ' + mixd(ans) : '')],
        trap: { i: 0, text: 'Take the wholes and the fractions separately: ' + (w1 - w2) + ' and ' + fm(f2) + ' − ' + fm(f1) + '.' } }; },
    function () { var a = rfrac(5), b = rfrac(6), used = fadd(a, b); if (fval(used) >= 1) return byId('m-frac-addsub').gen(); var left = fsub(fr(1, 1), used);
      return { kind: 'num', simplest: true, q: 'Asha spent ' + fm(a) + ' of her pocket money on books and ' + fm(b) + ' of it on snacks. What fraction of her money is left?', a: fs(left),
        steps: ['Together: ' + fm(a) + ' + ' + fm(b) + ' = ' + fm(used) + '.', 'All her money is 1 = {' + used.q + '/' + used.q + '}.', 'Left: 1 − ' + fm(used) + ' = ' + fm(left)],
        trap: { i: 2, text: 'Left: the answer is ' + fm(used) + '.' } }; }
  ]), mix([
    function () { var c = fr(ri(4, 6), 1), a = fadd(fr(ri(1, 2), 1), rfrac(6)), b = fadd(fr(1, 1), rfrac(6)), need = fsub(c, fadd(a, b)); if (need.p <= 0) return byId('m-frac-addsub').hard.gen();
      return { kind: 'num', simplest: true, q: 'You pour ' + mixd(a) + ' L and then ' + mixd(b) + ' L of water into a ' + c.p + ' L bucket. How many more litres will fill it? (simplest form)', a: fs(need),
        steps: ['Poured: ' + mixd(a) + ' + ' + mixd(b) + ' = ' + mixd(fadd(a, b)) + ' L.', 'Still needed: ' + c.p + ' − ' + mixd(fadd(a, b)) + '.', '= ' + fm(need) + (need.p > need.q && need.q > 1 ? ' = ' + mixd(need) : '') + ' L'],
        trap: { i: 1, text: 'Still needed: ' + c.p + ' − ' + mixd(a) + ' (only the first jug).' } }; },
    function () { var x = rfrac(8), b = rfrac(8), s = fadd(x, b);
      return { kind: 'num', simplest: true, q: 'What fraction goes in the box? □ + ' + fm(b) + ' = ' + (s.p > s.q && s.q > 1 ? mixd(s) : fm(s)) + ' (simplest form)', a: fs(x),
        steps: ['Undo the adding: □ = ' + fm(s) + ' − ' + fm(b) + '.', 'Common denominator: ' + lcm(s.q, b.q) + '.', '□ = ' + fm(x)],
        trap: { i: 0, text: 'Undo the adding: □ = ' + fm(s) + ' + ' + fm(b) + '.' } }; },
    function () { var a = rfrac(7), b = rfrac(7), s = fadd(a, b), d = fsub(s, fr(1, 1)); if (!d.p) return byId('m-frac-addsub').hard.gen(); var dd = d.p < 0 ? fneg(d) : d;
      return { kind: 'num', simplest: true, q: 'How far is ' + fm(a) + ' + ' + fm(b) + ' from 1? (simplest form)', a: fs(dd),
        steps: [fm(a) + ' + ' + fm(b) + ' = ' + fm(s) + '.', 'Compare with 1 = {' + s.q + '/' + s.q + '}: it is ' + (d.p > 0 ? 'more' : 'less') + ' than 1.', 'The gap is ' + fm(dd) + '.'],
        trap: { i: 0, text: fm(a) + ' + ' + fm(b) + ' = {' + (a.p + b.p) + '/' + (a.q + b.q) + '}.' } }; },
    function () { var n = ri(4, 8), last = Math.pow(2, n), ans = fr(last - 1, last);
      return { kind: 'num', simplest: true, q: 'Add: {1/2} + {1/4} + {1/8} + … + {1/' + last + '} (each fraction is half of the one before). Give your answer in simplest form.', a: fs(ans),
        steps: ['Picture a bar: {1/2} fills half, {1/4} fills half of what is left, and so on.', 'Each time, the gap left is the same size as the last piece added.', 'The gap is {1/' + last + '}, so the total is 1 − {1/' + last + '} = ' + fm(ans) + '.'],
        trap: { i: 2, text: 'There are ' + n + ' fractions, each about {1/2}, so the total is ' + n + ' × {1/2}.' } }; },
    function () { var L = fadd(fr(ri(5, 8), 1), rfrac(4)), c1 = fadd(fr(1, 1), rfrac(6)), c2 = fadd(fr(ri(1, 2), 1), rfrac(5)), left = fsub(L, fadd(c1, c2)); if (left.p <= 0) return byId('m-frac-addsub').hard.gen();
      return { kind: 'num', simplest: true, q: 'A rope is ' + mixd(L) + ' m long. Pieces of ' + mixd(c1) + ' m and ' + mixd(c2) + ' m are cut off. How much rope is left (in m, simplest form)?', a: fs(left),
        steps: ['Cut off: ' + mixd(c1) + ' + ' + mixd(c2) + ' = ' + mixd(fadd(c1, c2)) + ' m.', 'Left: ' + mixd(L) + ' − ' + mixd(fadd(c1, c2)) + '.', '= ' + fm(left) + (left.p > left.q && left.q > 1 ? ' = ' + mixd(left) : '') + ' m'],
        trap: { i: 0, text: 'Cut off: add the whole numbers only: ' + (Math.floor(fval(c1)) + Math.floor(fval(c2))) + ' m.' } }; }
  ]));

  /* ================= Multiplying Fractions ================= */
  set('m-frac-multiply', mix([
    function () { var q0 = ri(3, 12), f = fr(ri(2, q0 - 1), q0), k = ri(3, 15), n = f.q * k; if (f.p === 1) return byId('m-frac-multiply').gen();
      return { kind: 'num', q: 'What is ' + fm(f) + ' of ' + n + '?', a: String(f.p * k),
        steps: ['Divide by the bottom: ' + n + ' ÷ ' + f.q + ' = ' + k + '.', 'Multiply by the top: ' + k + ' × ' + f.p + '.', '= ' + f.p * k],
        trap: { i: 0, text: 'Divide by the top: ' + n + ' ÷ ' + f.p + '.' } }; },
    function () { var a = rfrac(9), b = rfrac(9), ans = fmul(a, b); if (a.p === 1 && b.p === 1 || gcd(a.p, b.q) === 1 && gcd(b.p, a.q) === 1 && Math.random() < 0.7) return byId('m-frac-multiply').gen();
      return { kind: 'num', simplest: true, q: 'Work out ' + fm(a) + ' × ' + fm(b) + '. Give your answer in its simplest form.', a: fs(ans),
        steps: ['Cancel first if a top and a bottom share a factor.', 'Multiply tops and bottoms: {' + a.p * b.p + '/' + a.q * b.q + '}.', '= ' + fm(ans)],
        trap: { i: 1, text: 'Multiply across: {' + a.p * b.q + '/' + a.q * b.p + '}.' } }; },
    function () { var m = fadd(fr(ri(1, 4), 1), rfrac(5)), k = ri(2, 6), ans = fmul(m, fr(k, 1));
      return { kind: 'num', simplest: true, q: 'Work out ' + mixd(m) + ' × ' + k + '. Give your answer as a mixed number or whole number in simplest form.', a: fs(ans),
        steps: ['Make it improper: ' + mixd(m) + ' = ' + fm(m) + '.', fm(m) + ' × ' + k + ' = {' + m.p * k + '/' + m.q + '}.', '= ' + mixd(ans)],
        trap: { i: 1, text: 'Multiply only the whole number: ' + Math.floor(fval(m)) * k + ' and keep the fraction.' } }; }
  ]), mix([
    function () { var f = rfrac(9), k = ri(4, 20), part = f.p * k, whole = f.q * k;
      return { kind: 'num', q: fm(f) + ' of a number is ' + part + '. What is the number?', a: String(whole),
        steps: [f.p + ' parts = ' + part + ', so 1 part = ' + part + ' ÷ ' + f.p + ' = ' + k + '.', 'The whole is ' + f.q + ' parts.', f.q + ' × ' + k + ' = ' + whole],
        trap: { i: 0, text: 'The number is ' + fm(f) + ' of ' + part + '.' } }; },
    function () { var a = rfrac(4), b = rfrac(5), c = rfrac(6), base = a.q * b.q * c.q * ri(1, 3), ans = base * a.p * b.p * c.p / (a.q * b.q * c.q);
      return { kind: 'num', q: 'What is ' + fm(a) + ' of ' + fm(b) + ' of ' + fm(c) + ' of ' + comma(base) + '?', a: dp(ans),
        steps: ['Work from the right: ' + fm(c) + ' of ' + comma(base) + ' = ' + dp(base * c.p / c.q) + '.', fm(b) + ' of that = ' + dp(base * c.p * b.p / (c.q * b.q)) + '.', fm(a) + ' of that = ' + dp(ans)],
        trap: { i: 1, text: 'Add the fractions: ' + fm(a) + ' + ' + fm(b) + ' + ' + fm(c) + ', then multiply.' } }; },
    function () { var a = fadd(fr(ri(1, 4), 1), rfrac(4)), b = fadd(fr(ri(1, 3), 1), rfrac(5)), ans = fmul(a, b);
      return { kind: 'num', simplest: true, q: 'A rug is ' + mixd(a) + ' m long and ' + mixd(b) + ' m wide. What is its area in m²? (simplest form)', a: fs(ans),
        steps: ['Make them improper: ' + fm(a) + ' × ' + fm(b) + '.', 'Multiply: {' + a.p * b.p + '/' + a.q * b.q + '}.', '= ' + fm(ans) + (ans.p > ans.q && ans.q > 1 ? ' = ' + mixd(ans) : '') + ' m²'],
        trap: { i: 0, text: 'Multiply the wholes and the fractions separately: ' + Math.floor(fval(a)) * Math.floor(fval(b)) + ' and ' + fm(fsub(a, fr(Math.floor(fval(a)), 1))) + ' × ' + fm(fsub(b, fr(Math.floor(fval(b)), 1))) + '.' } }; },
    function () { var a = rfrac(5), b = rfrac(4), left = fmul(fsub(fr(1, 1), a), fsub(fr(1, 1), b));
      return { kind: 'num', simplest: true, q: 'Ravi spends ' + fm(a) + ' of his money on books, then ' + fm(b) + ' of what is LEFT on food. What fraction of his money does he still have? (simplest form)', a: fs(left),
        steps: ['After books: 1 − ' + fm(a) + ' = ' + fm(fsub(fr(1, 1), a)) + ' is left.', 'He spends ' + fm(b) + ' of that, so he keeps ' + fm(fsub(fr(1, 1), b)) + ' of it.', fm(fsub(fr(1, 1), b)) + ' × ' + fm(fsub(fr(1, 1), a)) + ' = ' + fm(left)],
        trap: { i: 1, text: 'Food is ' + fm(b) + ' of all his money, so he keeps 1 − ' + fm(a) + ' − ' + fm(b) + '.' } }; },
    function () { var cups = fadd(fr(ri(1, 3), 1), rfrac(4)), from = pick([2, 4, 6]), to = pick([3, 5, 6, 8, 9]); if (to === from) return byId('m-frac-multiply').hard.gen(); var ans = fmul(cups, fr(to, from));
      return { kind: 'num', simplest: true, q: 'A recipe for ' + from + ' people needs ' + mixd(cups) + ' cups of flour. How many cups for ' + to + ' people? (simplest form)', a: fs(ans),
        steps: ['For 1 person: ' + fm(cups) + ' ÷ ' + from + ' = ' + fm(fdiv(cups, fr(from, 1))) + '.', 'For ' + to + ' people: × ' + to + '.', '= ' + fm(ans) + (ans.p > ans.q && ans.q > 1 ? ' = ' + mixd(ans) : '') + ' cups'],
        trap: { i: 1, text: 'Add ' + (to - from) + ' cups for the ' + (to - from) + ' extra people.' } }; },
    function () { var a = rfrac(6), b = rfrac(6); if (fsame(a, b)) return byId('m-frac-multiply').hard.gen(); var w = 'They are equal';
      return { kind: 'choice', q: 'Which is bigger: ' + fm(a) + ' of ' + fm(b) + ', or ' + fm(b) + ' of ' + fm(a) + '?', opts: opts(w, [fm(a) + ' of ' + fm(b), fm(b) + ' of ' + fm(a)]), a: w,
        steps: ['“Of” means multiply.', fm(a) + ' × ' + fm(b) + ' and ' + fm(b) + ' × ' + fm(a) + ' are the same multiplication in a different order.', 'Both are ' + fm(fmul(a, b)) + ': they are equal.'],
        trap: { i: 1, text: 'The one that starts with the bigger fraction gives a bigger answer.' } }; }
  ]));

  /* ================= Percentages ================= */
  set('m-percent', mix([
    function () { var p = pick([15, 35, 45, 65, 75, 85, 12, 24, 36]), n = pick([40, 60, 80, 120, 160, 240, 360, 450]), ans = p * n / 100; if (ans % 1) return byId('m-percent').gen();
      return { kind: 'num', q: 'What is ' + p + '% of ' + n + '?', a: String(ans),
        steps: ['1% of ' + n + ' = ' + n + ' ÷ 100 = ' + dp(n / 100) + '.', p + '% = ' + p + ' × ' + dp(n / 100) + '.', '= ' + ans],
        trap: { i: 0, text: '1% of ' + n + ' = ' + n + ' ÷ 10 = ' + dp(n / 10) + '.' } }; },
    function () { var price = ri(4, 30) * 50, p = pick([10, 15, 20, 25, 30, 40]), off = price * p / 100;
      return { kind: 'num', q: 'A jacket costs ₹' + comma(price) + '. In a sale it is ' + p + '% off. What is the sale price (in ₹)?', a: String(price - off),
        steps: [p + '% of ' + comma(price) + ' = ' + comma(off) + '.', 'Take it off: ' + comma(price) + ' − ' + comma(off) + '.', '= ₹' + comma(price - off)],
        trap: { i: 1, text: 'The sale price is the discount: ₹' + comma(off) + '.' } }; },
    function () { var tot = pick([20, 25, 40, 50, 80]), p = pick([15, 35, 45, 60, 65, 70, 85, 90]), x = tot * p / 100; if (x % 1) return byId('m-percent').gen();
      return { kind: 'num', q: 'Neha scored ' + x + ' out of ' + tot + '. What percentage is that?', a: String(p),
        steps: ['Write it as a fraction: {' + x + '/' + tot + '}.', 'Make the bottom 100: × ' + 100 / tot + ' → {' + p + '/100}.', '= ' + p + '%'],
        trap: { i: 1, text: 'Add to make the bottom 100: {' + (x + 100 - tot) + '/100}.' } }; },
    function () { var f = pick([[7, 20], [3, 25], [9, 50], [11, 20], [3, 8], [5, 8], [13, 25], [17, 20]]), p = f[0] * 100 / f[1];
      return { kind: 'num', q: 'Write {' + f[0] + '/' + f[1] + '} as a percentage.', a: dp(p),
        steps: ['Percent means out of 100.', '{' + f[0] + '/' + f[1] + '} × 100 = ' + f[0] * 100 + ' ÷ ' + f[1] + '.', '= ' + dp(p) + '%'],
        trap: { i: 1, text: 'Just put the top number with a % sign: ' + f[0] + '%.' } }; }
  ]), mix([
    function () { var p = pick([10, 20, 25, 40]), orig = ri(4, 30) * 100, sale = orig * (100 - p) / 100;
      return { kind: 'num', q: 'After a ' + p + '% discount, a cycle costs ₹' + comma(sale) + '. What was the price before the discount (in ₹)?', a: String(orig),
        steps: ['After ' + p + '% off you pay ' + (100 - p) + '% of the old price.', (100 - p) + '% = ₹' + comma(sale) + ', so 1% = ₹' + dp(sale / (100 - p), 2) + '.', '100% = ₹' + comma(orig)],
        trap: { i: 0, text: 'Add ' + p + '% of ₹' + comma(sale) + ' back on: ₹' + comma(sale + sale * p / 100) + '.' } }; },
    function () { var p = pick([10, 20, 25, 50]), P = ri(2, 20) * 100, up = P * (100 + p) / 100, fin = up * (100 - p) / 100;
      return { kind: 'num', q: 'A price of ₹' + comma(P) + ' goes UP by ' + p + '%, then the new price goes DOWN by ' + p + '%. What is the final price (in ₹)?', a: dp(fin, 2),
        steps: ['Up ' + p + '%: ' + comma(P) + ' + ' + comma(P * p / 100) + ' = ₹' + comma(up) + '.', 'Down ' + p + '% of the NEW price: ' + p + '% of ' + comma(up) + ' = ' + dp(up * p / 100, 2) + '.', comma(up) + ' − ' + dp(up * p / 100, 2) + ' = ₹' + dp(fin, 2)],
        trap: { i: 1, text: 'Up ' + p + '% and down ' + p + '% cancel out, so it is back to ₹' + comma(P) + '.' } }; },
    function () { var a = ri(4, 40) * 5, p = pick([10, 20, 25, 30, 40, 50, 60, 75]), b = a * (100 + p) / 100; if (b % 1) return byId('m-percent').hard.gen();
      return { kind: 'num', q: 'A plant grew from ' + a + ' cm to ' + b + ' cm. By what percentage did it grow?', a: String(p),
        steps: ['Increase: ' + b + ' − ' + a + ' = ' + (b - a) + ' cm.', 'Compare with the START: {' + (b - a) + '/' + a + '} × 100.', '= ' + p + '%'],
        trap: { i: 1, text: 'Compare with the end: {' + (b - a) + '/' + b + '} × 100 = ' + dp((b - a) * 100 / b, 1) + '%.' } }; },
    function () { var p1 = pick([20, 25, 40, 50]), p2 = pick([10, 20, 25, 50]), X = ri(2, 20) * 60, orig = X * 10000 / ((100 - p1) * (100 - p2)); if (orig % 1) return byId('m-percent').hard.gen();
      return { kind: 'num', q: 'Kavi spent ' + p1 + '% of his money on a game, then ' + p2 + '% of what was left on a book. He has ₹' + comma(X) + ' left. How much did he start with (in ₹)?', a: String(orig),
        steps: ['After the game he had ' + (100 - p1) + '% left. After the book he kept ' + (100 - p2) + '% of that.', 'So ₹' + comma(X) + ' is ' + (100 - p2) + '% of ' + (100 - p1) + '% = ' + dp((100 - p1) * (100 - p2) / 100) + '% of his money.', 'Start: ' + comma(X) + ' ÷ ' + dp((100 - p1) * (100 - p2) / 10000) + ' = ₹' + comma(orig)],
        trap: { i: 1, text: 'He spent ' + p1 + '% + ' + p2 + '% = ' + (p1 + p2) + '%, so ₹' + comma(X) + ' is ' + (100 - p1 - p2) + '%.' } }; },
    function () { var t1 = pick([40, 50, 60, 80]), t2 = pick([25, 75, 120, 150]), a = ri(Math.ceil(t1 * 0.55), t1 - 2), b = ri(Math.ceil(t2 * 0.55), t2 - 2), p1 = a * 100 / t1, p2 = b * 100 / t2;
      if (p1 % 1 || p2 % 1 || p1 === p2) return byId('m-percent').hard.gen(); var w = p1 > p2 ? 'Test 1 (' + p1 + '%)' : 'Test 2 (' + p2 + '%)';
      return { kind: 'choice', q: 'Ali got ' + a + '/' + t1 + ' in Test 1 and ' + b + '/' + t2 + ' in Test 2. In which test did he do better?', opts: opts(w, ['Test 1 (' + p1 + '%)', 'Test 2 (' + p2 + '%)', 'Test ' + (a > b ? 1 : 2) + ' (more marks)'].filter(function (x) { return x !== w; })), a: w,
        steps: ['Change both to percentages so they can be compared.', 'Test 1: ' + a + ' ÷ ' + t1 + ' × 100 = ' + p1 + '%. Test 2: ' + b + ' ÷ ' + t2 + ' × 100 = ' + p2 + '%.', w + ' is better.'],
        trap: { i: 0, text: 'The test with more marks is better.' } }; },
    function () { var P = ri(5, 40) * 1000, R = pick([4, 5, 6, 8, 10, 12]), T = ri(2, 5), I = P * R * T / 100;
      return { kind: 'num', q: '₹' + indian(P) + ' is put in a bank at ' + R + '% simple interest a year. How much interest is earned in ' + T + ' years (in ₹)?', a: String(I),
        steps: ['Interest for 1 year: ' + R + '% of ' + comma(P) + ' = ' + comma(P * R / 100) + '.', 'For ' + T + ' years: × ' + T + '.', '= ₹' + comma(I)],
        trap: { i: 1, text: 'Interest is the same whatever the years: ₹' + comma(P * R / 100) + '.' } }; }
  ]));

  /* ================= Sets ================= */
  function setStr(a) { return '{' + a.join(', ') + '}'; }
  set('m-sets', mix([
    function () { var both = ri(3, 15), a = both + ri(5, 30), b = both + ri(5, 30);
      return { kind: 'num', q: 'n(A) = ' + a + ', n(B) = ' + b + ' and n(A ∩ B) = ' + both + '. What is n(A ∪ B)?', a: String(a + b - both),
        steps: ['Adding n(A) and n(B) counts the overlap twice.', a + ' + ' + b + ' = ' + (a + b) + '.', 'Take the overlap off once: ' + (a + b) + ' − ' + both + ' = ' + (a + b - both)],
        trap: { i: 2, text: 'n(A ∪ B) = ' + a + ' + ' + b + ' = ' + (a + b) + '.' } }; },
    function () { var pool = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]), A = pool.slice(0, 6).sort(function (x, y) { return x - y; }), B = pool.slice(3, 9).sort(function (x, y) { return x - y; }), U = A.concat(B.filter(function (x) { return A.indexOf(x) === -1; })), I = A.filter(function (x) { return B.indexOf(x) !== -1; }), wantU = Math.random() < 0.5;
      return { kind: 'num', q: 'A = ' + setStr(A) + ', B = ' + setStr(B) + '. How many elements are in A ' + (wantU ? '∪' : '∩') + ' B?', a: String(wantU ? U.length : I.length),
        steps: [wantU ? 'Union: everything in A or B, each written once.' : 'Intersection: only what is in BOTH.', wantU ? 'A ∪ B = ' + setStr(U.sort(function (x, y) { return x - y; })) + '.' : 'A ∩ B = ' + setStr(I.sort(function (x, y) { return x - y; })) + '.', 'That is ' + (wantU ? U.length : I.length) + ' elements.'],
        trap: { i: 0, text: wantU ? 'Union: add the sizes, 6 + 6 = 12.' : 'Intersection: everything in either set.' } }; },
    function () { var n = ri(2, 6);
      return { kind: 'num', q: 'A set has ' + n + ' elements. How many subsets does it have (count the empty set and the set itself)?', a: String(Math.pow(2, n)),
        steps: ['Each element is either in a subset or not: 2 choices.', n + ' elements: 2 × 2 × … (' + n + ' times) = 2' + '^' + n + '.', '= ' + Math.pow(2, n)],
        trap: { i: 1, text: n + ' elements: 2 × ' + n + ' = ' + 2 * n + '.' } }; },
    function () { var N = pick([20, 25, 30, 40, 50]), ps = []; for (var i = 2; i < N; i++) if (isPrime(i)) ps.push(i);
      return { kind: 'num', q: 'A = {x : x is a prime number less than ' + N + '}. What is n(A)?', a: String(ps.length),
        steps: ['List the primes below ' + N + ': ' + ps.join(', ') + '.', '1 is NOT prime; 2 is.', 'n(A) = ' + ps.length],
        trap: { i: 1, text: '1 is a prime, so count it too: ' + (ps.length + 1) + '.' } }; }
  ]), mix([
    function () { var T = ri(30, 60), both = ri(3, 12), a = both + ri(5, 15), b = both + ri(5, 15), neither = T - (a + b - both); if (neither < 1) return byId('m-sets').hard.gen();
      return { kind: 'num', q: 'In a class of ' + T + ', ' + a + ' like cricket, ' + b + ' like football and ' + neither + ' like neither. How many like BOTH?', a: String(both),
        steps: ['Children who like at least one: ' + T + ' − ' + neither + ' = ' + (T - neither) + '.', 'n(C) + n(F) = ' + (a + b) + ', which counts “both” twice.', 'Both = ' + (a + b) + ' − ' + (T - neither) + ' = ' + both],
        trap: { i: 0, text: 'Children who like at least one: ' + T + ' (everyone).' } }; },
    function () { var both = ri(4, 15), a = both + ri(5, 25), b = both + ri(5, 25), w = pick(['only A', 'only B', 'exactly one']);
      var ans = w === 'only A' ? a - both : w === 'only B' ? b - both : a + b - 2 * both;
      return { kind: 'num', q: 'n(A) = ' + a + ', n(B) = ' + b + ', n(A ∩ B) = ' + both + '. How many elements are in ' + w + (w === 'exactly one' ? ' of the two sets' : '') + '?', a: String(ans),
        steps: ['Draw the Venn diagram: put ' + both + ' in the overlap first.', 'Only A: ' + a + ' − ' + both + ' = ' + (a - both) + '. Only B: ' + b + ' − ' + both + ' = ' + (b - both) + '.', w + ': ' + ans],
        trap: { i: 1, text: 'Only A: ' + a + ' (everything in A).' } }; },
    function () { var n = ri(3, 7), k = 2, ways = n * (n - 1) / 2;
      return Math.random() < 0.5 ? { kind: 'num', q: 'A set has ' + n + ' elements. How many PROPER subsets does it have? (A proper subset is any subset except the set itself.)', a: String(Math.pow(2, n) - 1),
          steps: ['All subsets: 2^' + n + ' = ' + Math.pow(2, n) + '.', 'Leave out the set itself.', Math.pow(2, n) + ' − 1 = ' + (Math.pow(2, n) - 1)],
          trap: { i: 1, text: 'Leave out the set itself AND the empty set: ' + (Math.pow(2, n) - 2) + '.' } }
        : { kind: 'num', q: 'A set has ' + n + ' elements. How many of its subsets have exactly 2 elements?', a: String(ways),
          steps: ['Pick the first element: ' + n + ' ways. Pick the second: ' + (n - 1) + ' ways.', n + ' × ' + (n - 1) + ' = ' + n * (n - 1) + ', but {a, b} and {b, a} are the same subset.', n * (n - 1) + ' ÷ 2 = ' + ways],
          trap: { i: 1, text: n + ' × ' + (n - 1) + ' = ' + n * (n - 1) + ', and every order is a different subset.' } }; },
    function () { var N = pick([30, 40, 50, 60, 100]), k = pick([3, 4, 6, 7, 8]), m = Math.floor(N / k);
      return { kind: 'num', q: 'U = {1, 2, 3, …, ' + N + '} and A = the multiples of ' + k + ' in U. How many elements are in A′ (the complement of A)?', a: String(N - m),
        steps: ['Multiples of ' + k + ' up to ' + N + ': ' + N + ' ÷ ' + k + ' = ' + dp(N / k, 2) + ', so ' + m + ' of them.', 'A′ is everything in U that is NOT in A.', N + ' − ' + m + ' = ' + (N - m)],
        trap: { i: 1, text: 'A′ is the same as A: ' + m + '.' } }; },
    function () { var N = pick([30, 50, 60, 100]), a = pick([2, 3]), b = pick([5, 7]), na = Math.floor(N / a), nb = Math.floor(N / b), nab = Math.floor(N / (a * b));
      return { kind: 'num', q: 'How many whole numbers from 1 to ' + N + ' are multiples of ' + a + ' OR ' + b + ' (or both)?', a: String(na + nb - nab),
        steps: ['Multiples of ' + a + ': ' + na + '. Multiples of ' + b + ': ' + nb + '.', 'Multiples of both (' + a * b + '): ' + nab + ' were counted twice.', na + ' + ' + nb + ' − ' + nab + ' = ' + (na + nb - nab)],
        trap: { i: 1, text: 'Nothing is counted twice, so add: ' + (na + nb) + '.' } }; },
    function () { var A = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, ri(3, 5)).sort(function (x, y) { return x - y; }), extra = ri(1, 9), B = A.concat([extra]).filter(function (x, i, s) { return s.indexOf(x) === i; }).sort(function (x, y) { return x - y; }), C = A.slice(1).concat([10]), ans = 'B';
      if (B.length === A.length) return byId('m-sets').hard.gen();
      return { kind: 'choice', q: 'A = ' + setStr(A) + '. Which set has A as a subset (every element of A is inside it)?', opts: opts('B = ' + setStr(B), ['C = ' + setStr(C), 'D = ' + setStr(A.slice(0, -1)), 'E = ' + setStr(A.map(function (x) { return x + 1; }))]), a: 'B = ' + setStr(B),
        steps: ['Check each set: does it contain EVERY element of A?', 'C is missing ' + A[0] + '; D is missing ' + A[A.length - 1] + '.', 'B has all of A’s elements, so A ⊆ B.'],
        trap: { i: 0, text: 'Check each set: does it have the same NUMBER of elements as A?' } }; }
  ]));

  /* ================= Pythagoras ================= */
  var TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41]];
  function triple(maxC) { var t, k; do { t = pick(TRIPLES); k = ri(1, 4); } while (t[2] * k > (maxC || 100)); return [t[0] * k, t[1] * k, t[2] * k]; }
  set('m-pythagoras', mix([
    function () { var t = triple(60);
      return { kind: 'num', q: 'A right-angled triangle has shorter sides of ' + t[0] + ' cm and ' + t[1] + ' cm. How long is the hypotenuse (in cm)?', a: String(t[2]),
        steps: ['c² = ' + t[0] + '² + ' + t[1] + '² = ' + t[0] * t[0] + ' + ' + t[1] * t[1] + ' = ' + t[2] * t[2] + '.', 'c = √' + t[2] * t[2] + '.', '= ' + t[2] + ' cm'],
        trap: { i: 0, text: 'c = ' + t[0] + ' + ' + t[1] + ' = ' + (t[0] + t[1]) + '.' } }; },
    function () { var t = triple(60), w = ri(0, 1);
      return { kind: 'num', q: 'A right-angled triangle has a hypotenuse of ' + t[2] + ' m and one shorter side of ' + t[1 - w] + ' m. How long is the other side (in m)?', a: String(t[w]),
        steps: ['For a shorter side, take away: a² = ' + t[2] + '² − ' + t[1 - w] + '².', '= ' + t[2] * t[2] + ' − ' + t[1 - w] * t[1 - w] + ' = ' + t[w] * t[w] + '.', 'a = √' + t[w] * t[w] + ' = ' + t[w] + ' m'],
        trap: { i: 0, text: 'Add as usual: a² = ' + t[2] + '² + ' + t[1 - w] + '².' } }; },
    function () { var t = triple(50), yes = Math.random() < 0.5, s = yes ? t : [t[0], t[1], t[2] + 1], a = yes ? 'Yes' : 'No';
      return { kind: 'choice', q: 'A triangle has sides of ' + s[0] + ', ' + s[1] + ' and ' + s[2] + ' cm. Is it right-angled?', opts: ['Yes', 'No'], a: a,
        steps: ['Check: does (shorter)² + (shorter)² = (longest)²?', s[0] * s[0] + ' + ' + s[1] * s[1] + ' = ' + (s[0] * s[0] + s[1] * s[1]) + ', and ' + s[2] + '² = ' + s[2] * s[2] + '.', yes ? 'They match, so yes.' : 'They don’t match, so no.'],
        trap: { i: 0, text: 'Check: is the longest side shorter than the other two added together?' } }; },
    function () { var t = triple(30);
      return { kind: 'num', q: 'A ' + t[2] + ' m ladder leans against a wall. Its foot is ' + t[0] + ' m from the wall. How high up the wall does it reach (in m)?', a: String(t[1]),
        steps: ['The ladder is the hypotenuse (opposite the right angle at the wall).', 'height² = ' + t[2] + '² − ' + t[0] + '² = ' + t[2] * t[2] + ' − ' + t[0] * t[0] + ' = ' + t[1] * t[1] + '.', 'height = ' + t[1] + ' m'],
        trap: { i: 0, text: 'The wall is the hypotenuse.' } }; }
  ]), mix([
    function () { var t = triple(60);
      return { kind: 'num', q: 'A rectangle has a diagonal of ' + t[2] + ' cm and a side of ' + t[0] + ' cm. What is its area (in cm²)?', a: String(t[0] * t[1]),
        steps: ['The diagonal cuts it into two right-angled triangles: other side² = ' + t[2] + '² − ' + t[0] + '² = ' + t[1] * t[1] + '.', 'Other side = ' + t[1] + ' cm.', 'Area = ' + t[0] + ' × ' + t[1] + ' = ' + t[0] * t[1] + ' cm²'],
        trap: { i: 2, text: 'Area = ' + t[0] + ' × ' + t[2] + ' (side × diagonal) = ' + t[0] * t[2] + ' cm²' } }; },
    function () { var t = triple(30), x1 = ri(-5, 5), y1 = ri(-5, 5), sx = pick([-1, 1]), sy = pick([-1, 1]), x2 = x1 + sx * t[0], y2 = y1 + sy * t[1];
      return { kind: 'num', q: 'How far apart are the points (' + sg(x1) + ', ' + sg(y1) + ') and (' + sg(x2) + ', ' + sg(y2) + ')?', a: String(t[2]),
        steps: ['Across: ' + sg(x2) + ' − ' + br(x1) + ' → ' + t[0] + ' units. Up/down: ' + sg(y2) + ' − ' + br(y1) + ' → ' + t[1] + ' units.', 'distance² = ' + t[0] + '² + ' + t[1] + '² = ' + t[2] * t[2] + '.', 'distance = ' + t[2]],
        trap: { i: 1, text: 'distance = ' + t[0] + ' + ' + t[1] + ' = ' + (t[0] + t[1]) + '.' } }; },
    function () { var t = triple(40);
      return { kind: 'num', q: 'An isosceles triangle has two equal sides of ' + t[2] + ' cm and a base of ' + 2 * t[0] + ' cm. What is its area (in cm²)?', a: String(t[0] * t[1]),
        steps: ['The height cuts the base in half: ' + t[0] + ' cm each side, making two right-angled triangles.', 'height² = ' + t[2] + '² − ' + t[0] + '² = ' + t[1] * t[1] + ', so height = ' + t[1] + ' cm.', 'Area = ½ × ' + 2 * t[0] + ' × ' + t[1] + ' = ' + t[0] * t[1] + ' cm²'],
        trap: { i: 0, text: 'The height is the same as the equal side: ' + t[2] + ' cm.' } }; },
    function () { var t = triple(60), d = pick([['north', 'east'], ['south', 'west'], ['east', 'south']]);
      return { kind: 'num', q: 'Meera walks ' + t[0] + ' km ' + d[0] + ', then ' + t[1] + ' km ' + d[1] + '. How far is she from where she started, in a straight line (in km)?', a: String(t[2]),
        steps: ['The two walks are at right angles, so they are the shorter sides.', 'distance² = ' + t[0] * t[0] + ' + ' + t[1] * t[1] + ' = ' + t[2] * t[2] + '.', 'distance = ' + t[2] + ' km'],
        trap: { i: 1, text: 'distance = ' + t[0] + ' + ' + t[1] + ' = ' + (t[0] + t[1]) + ' km (she walked that far).' } }; },
    function () { var t = triple(40);
      return { kind: 'num', q: 'A rhombus has diagonals of ' + 2 * t[0] + ' cm and ' + 2 * t[1] + ' cm. How long is each side (in cm)?', a: String(t[2]),
        steps: ['The diagonals cut each other in half at right angles: halves of ' + t[0] + ' and ' + t[1] + ' cm.', 'side² = ' + t[0] + '² + ' + t[1] + '² = ' + t[2] * t[2] + '.', 'side = ' + t[2] + ' cm'],
        trap: { i: 0, text: 'Use the whole diagonals: side² = ' + 2 * t[0] + '² + ' + 2 * t[1] + '².' } }; },
    function () { var t = triple(60);
      return { kind: 'num', q: 'A right-angled triangle has a hypotenuse of ' + t[2] + ' cm and one side of ' + t[1] + ' cm. What is its perimeter (in cm)?', a: String(t[0] + t[1] + t[2]),
        steps: ['Third side² = ' + t[2] + '² − ' + t[1] + '² = ' + t[0] * t[0] + ', so it is ' + t[0] + ' cm.', 'Perimeter = ' + t[0] + ' + ' + t[1] + ' + ' + t[2] + '.', '= ' + (t[0] + t[1] + t[2]) + ' cm'],
        trap: { i: 0, text: 'Third side = ' + t[2] + ' − ' + t[1] + ' = ' + (t[2] - t[1]) + ' cm.' } }; }
  ]));

  /* ================= Speed, Distance & Time ================= */
  set('m-speed', mix([
    function () { var v = pick([24, 36, 40, 48, 60, 72, 80]), m = pick([15, 20, 30, 40, 45, 75, 90]), d = v * m / 60; if (d % 1) return byId('m-speed').gen();
      return { kind: 'num', q: 'A bus travels at ' + v + ' km/h for ' + m + ' minutes. How far does it go (in km)?', a: String(d),
        steps: ['Change minutes to hours: ' + m + ' ÷ 60 = ' + dp(m / 60, 3) + ' h.', 'Distance = speed × time = ' + v + ' × ' + dp(m / 60, 3) + '.', '= ' + d + ' km'],
        trap: { i: 0, text: 'Use the minutes as they are: ' + v + ' × ' + m + '.' } }; },
    function () { var v = pick([30, 40, 45, 50, 60, 75, 90]), d = v * ri(1, 6) / pick([2, 4]), t = d / v * 60; if (d % 1 || t % 1) return byId('m-speed').gen();
      return { kind: 'num', q: 'How many minutes does it take to cycle ' + d + ' km at ' + v + ' km/h?', a: String(t),
        steps: ['Time = distance ÷ speed = ' + d + ' ÷ ' + v + ' = ' + dp(d / v, 3) + ' h.', 'Change to minutes: × 60.', '= ' + t + ' minutes'],
        trap: { i: 0, text: 'Time = speed ÷ distance = ' + v + ' ÷ ' + d + '.' } }; },
    function () { var ms = pick([5, 10, 15, 20, 25, 30]);
      return { kind: 'num', q: 'A cheetah runs at ' + ms + ' m/s. What is that in km/h?', a: String(ms * 3.6),
        steps: ['In 1 hour (3,600 seconds) it runs ' + ms + ' × 3,600 = ' + comma(ms * 3600) + ' m.', comma(ms * 3600) + ' m = ' + dp(ms * 3.6) + ' km.', 'So ' + dp(ms * 3.6) + ' km/h'],
        trap: { i: 0, text: 'In 1 hour (60 seconds) it runs ' + ms + ' × 60 = ' + ms * 60 + ' m.' } }; },
    function () { var d1 = ri(4, 12) * 10, t1 = ri(1, 3), d2 = ri(2, 8) * 10, t2 = ri(1, 2), avg = (d1 + d2) / (t1 + t2); if (avg % 1) return byId('m-speed').gen();
      return { kind: 'num', q: 'A car goes ' + d1 + ' km in ' + t1 + ' h, then ' + d2 + ' km in ' + t2 + ' h. What is its average speed for the whole trip (in km/h)?', a: String(avg),
        steps: ['Total distance: ' + d1 + ' + ' + d2 + ' = ' + (d1 + d2) + ' km.', 'Total time: ' + t1 + ' + ' + t2 + ' = ' + (t1 + t2) + ' h.', (d1 + d2) + ' ÷ ' + (t1 + t2) + ' = ' + avg + ' km/h'],
        trap: { i: 2, text: 'Average the two speeds: (' + dp(d1 / t1, 1) + ' + ' + dp(d2 / t2, 1) + ') ÷ 2 = ' + dp((d1 / t1 + d2 / t2) / 2, 1) + '.' } }; }
  ]), mix([
    function () { var pr = pick([[30, 60], [40, 60], [60, 90], [20, 30], [36, 45], [48, 72]]), a = pr[0], b = pr[1], avg = 2 * a * b / (a + b);
      return { kind: 'num', q: 'Ravi drives to his aunt’s house at ' + a + ' km/h and comes back the same way at ' + b + ' km/h. What is his average speed for the whole round trip (in km/h)?', a: dp(avg),
        steps: ['Pick a distance both speeds divide into, say ' + lcm(a, b) + ' km each way.', 'Times: ' + lcm(a, b) + ' ÷ ' + a + ' = ' + lcm(a, b) / a + ' h, and ' + lcm(a, b) + ' ÷ ' + b + ' = ' + lcm(a, b) / b + ' h. Total: ' + 2 * lcm(a, b) + ' km in ' + (lcm(a, b) / a + lcm(a, b) / b) + ' h.', 'Average = ' + 2 * lcm(a, b) + ' ÷ ' + (lcm(a, b) / a + lcm(a, b) / b) + ' = ' + dp(avg) + ' km/h'],
        trap: { i: 2, text: 'Average = (' + a + ' + ' + b + ') ÷ 2 = ' + (a + b) / 2 + ' km/h' } }; },
    function () { var a = ri(4, 12) * 5, b = ri(4, 12) * 5, t = pick([30, 45, 60, 90, 120]), D = (a + b) * t / 60; if (D % 1) return byId('m-speed').hard.gen();
      return { kind: 'num', q: 'Two towns are ' + D + ' km apart. A car leaves each town at the same time, driving towards each other at ' + a + ' km/h and ' + b + ' km/h. After how many minutes do they meet?', a: String(t),
        steps: ['Moving towards each other, the gap closes at ' + a + ' + ' + b + ' = ' + (a + b) + ' km/h.', 'Time = ' + D + ' ÷ ' + (a + b) + ' = ' + dp(t / 60, 3) + ' h.', '= ' + t + ' minutes'],
        trap: { i: 0, text: 'The gap closes at ' + Math.abs(a - b) + ' km/h (the difference of the speeds).' } }; },
    function () { var v1 = pick([4, 5, 6, 8]), v2 = v1 + pick([2, 3, 4]), lag = pick([0.5, 1, 1.5, 2]), head = v1 * lag, t = head / (v2 - v1); if ((t * 60) % 1) return byId('m-speed').hard.gen();
      return { kind: 'num', q: 'Asha starts walking at ' + v1 + ' km/h. ' + (lag * 60) + ' minutes later her brother sets off after her on the same path at ' + v2 + ' km/h. How many minutes does he take to catch her?', a: String(t * 60),
        steps: ['Head start: ' + v1 + ' × ' + lag + ' = ' + dp(head) + ' km.', 'He gains ' + v2 + ' − ' + v1 + ' = ' + (v2 - v1) + ' km every hour.', dp(head) + ' ÷ ' + (v2 - v1) + ' = ' + dp(t, 3) + ' h = ' + t * 60 + ' minutes'],
        trap: { i: 1, text: 'He gains ' + v2 + ' km every hour.' } }; },
    function () { var v = pick([36, 54, 72, 90, 108]), L = ri(5, 30) * 10, s = L / (v / 3.6); if (s % 1) return byId('m-speed').hard.gen();
      return { kind: 'num', q: 'A ' + L + ' m long train passes a lamp post at ' + v + ' km/h. How many seconds does it take to pass the post completely?', a: String(s),
        steps: ['Change to m/s: ' + v + ' × 1000 ÷ 3600 = ' + v / 3.6 + ' m/s.', 'The whole train (' + L + ' m) must go past.', L + ' ÷ ' + v / 3.6 + ' = ' + s + ' seconds'],
        trap: { i: 0, text: 'Use ' + v + ' m/s as it is.' } }; },
    function () { var v = pick([36, 54, 72, 90]), L = ri(10, 25) * 10, P = ri(10, 40) * 10, s = (L + P) / (v / 3.6); if (s % 1) return byId('m-speed').hard.gen();
      return { kind: 'num', q: 'A ' + L + ' m train goes through a ' + P + ' m long platform at ' + v + ' km/h. How many seconds from the front entering to the back leaving?', a: String(s),
        steps: ['The front must travel the platform AND the train’s own length: ' + L + ' + ' + P + ' = ' + (L + P) + ' m.', 'Speed: ' + v + ' km/h = ' + v / 3.6 + ' m/s.', (L + P) + ' ÷ ' + v / 3.6 + ' = ' + s + ' seconds'],
        trap: { i: 0, text: 'It only travels the platform: ' + P + ' m.' } }; },
    function () { var pr = pick([[40, 60], [30, 40], [40, 50], [30, 45], [60, 80]]), s1 = pr[0], s2 = pr[1], late = pick([10, 15, 20, 30]), D = (2 * late / 60) * s1 * s2 / (s2 - s1); if (D % 1) return byId('m-speed').hard.gen();
      return { kind: 'num', q: 'At ' + s1 + ' km/h Dev reaches school ' + late + ' minutes late. At ' + s2 + ' km/h he reaches ' + late + ' minutes early. How far is the school (in km)?', a: String(D),
        steps: ['The two trips differ by ' + late + ' + ' + late + ' = ' + 2 * late + ' minutes = ' + dp(2 * late / 60, 3) + ' h.', 'D ÷ ' + s1 + ' − D ÷ ' + s2 + ' = ' + dp(2 * late / 60, 3) + '. With D = ' + D + ': ' + dp(D / s1, 3) + ' − ' + dp(D / s2, 3) + ' = ' + dp(D / s1 - D / s2, 3) + ' ✓.', 'D = ' + D + ' km'],
        trap: { i: 0, text: 'The two trips differ by ' + late + ' minutes.' } }; }
  ]));

  /* ================= Probability ================= */
  set('m-probability', mix([
    function () { var r = ri(2, 9), b = ri(2, 9), g = ri(1, 9), tot = r + b + g, c = pick([['red', r], ['blue', b], ['green', g]]), ans = fr(tot - c[1], tot); if (2 * c[1] === tot) return byId('m-probability').gen();
      return { kind: 'num', simplest: true, q: 'A bag has ' + r + ' red, ' + b + ' blue and ' + g + ' green marbles. One is picked without looking. What is the probability it is NOT ' + c[0] + '? (simplest form)', a: fs(ans),
        steps: ['Total marbles: ' + tot + '. Not ' + c[0] + ': ' + tot + ' − ' + c[1] + ' = ' + (tot - c[1]) + '.', 'P = {' + (tot - c[1]) + '/' + tot + '}.', '= ' + fm(ans)],
        trap: { i: 1, text: 'P = {' + c[1] + '/' + tot + '}.' } }; },
    function () { var ev = pick([['a prime number', [2, 3, 5]], ['a multiple of 3', [3, 6]], ['more than 4', [5, 6]], ['a factor of 6', [1, 2, 3, 6]], ['an odd number', [1, 3, 5]]]), ans = fr(ev[1].length, 6);
      return { kind: 'num', simplest: true, q: 'You roll a normal dice (1 to 6). What is the probability of getting ' + ev[0] + '? (simplest form)', a: fs(ans),
        steps: ['The ways it can happen: ' + ev[1].join(', ') + ' (' + ev[1].length + ' ways).', 'There are 6 equally likely outcomes.', 'P = {' + ev[1].length + '/6} = ' + fm(ans)],
        trap: { i: 0, text: 'The ways it can happen: just 1 number, so P = {1/6}.' } }; },
    function () { var n = pick([20, 30, 40, 50]), k = pick([3, 4, 6, 7]), m = Math.floor(n / k), ans = fr(m, n);
      return { kind: 'num', simplest: true, q: 'Cards numbered 1 to ' + n + ' are shuffled. One is picked. What is the probability it is a multiple of ' + k + '? (simplest form)', a: fs(ans),
        steps: ['Multiples of ' + k + ' up to ' + n + ': ' + n + ' ÷ ' + k + ' → ' + m + ' of them.', 'P = {' + m + '/' + n + '}.', '= ' + fm(ans)],
        trap: { i: 0, text: 'Multiples of ' + k + ': just one card, ' + k + '.' } }; }
  ]), mix([
    function () { var s = ri(3, 11), ways = 6 - Math.abs(7 - s), ans = fr(ways, 36);
      return { kind: 'num', simplest: true, q: 'Two dice are rolled and the numbers are added. What is the probability the total is ' + s + '? (simplest form)', a: fs(ans),
        steps: ['There are 6 × 6 = 36 equally likely pairs.', 'Pairs that make ' + s + ': ' + ways + ' (for example ' + Math.max(1, s - 6) + ' + ' + (s - Math.max(1, s - 6)) + ').', 'P = {' + ways + '/36} = ' + fm(ans)],
        trap: { i: 0, text: 'There are 11 possible totals (2 to 12), so P = {1/11}.' } }; },
    function () { var r = ri(3, 8), b = ri(3, 8), ans = fr(r - 1, r + b - 1);
      return { kind: 'num', simplest: true, q: 'A box has ' + r + ' red and ' + b + ' blue pens. Sam takes out a red pen and keeps it. Then Priya picks one. What is the probability Priya’s pen is red? (simplest form)', a: fs(ans),
        steps: ['After Sam: ' + (r - 1) + ' red and ' + b + ' blue are left.', 'Total left: ' + (r + b - 1) + '.', 'P(red) = {' + (r - 1) + '/' + (r + b - 1) + '} = ' + fm(ans)],
        trap: { i: 0, text: 'Nothing changes: P(red) = {' + r + '/' + (r + b) + '}.' } }; },
    function () { var f = pick([[1, 6], [1, 4], [2, 5], [3, 10], [1, 8], [3, 4]]), N = f[1] * ri(5, 30);
      return { kind: 'num', q: 'The probability of a spinner landing on gold is {' + f[0] + '/' + f[1] + '}. If you spin it ' + N + ' times, about how many times would you expect gold?', a: String(N * f[0] / f[1]),
        steps: ['Expected = probability × number of spins.', '{' + f[0] + '/' + f[1] + '} × ' + N + ' = ' + N + ' ÷ ' + f[1] + ' × ' + f[0] + '.', '= ' + N * f[0] / f[1]],
        trap: { i: 1, text: N + ' ÷ ' + f[0] + ' = ' + dp(N / f[0], 2) + '.' } }; },
    function () { var r = ri(2, 6), b = r + ri(2, 8);
      return { kind: 'num', q: 'A bag has ' + r + ' red and ' + b + ' blue beads. How many red beads must be added to make the chance of picking red exactly {1/2}?', a: String(b - r),
        steps: ['For {1/2}, there must be as many red as blue.', 'Red needs to go from ' + r + ' to ' + b + '.', 'Add ' + b + ' − ' + r + ' = ' + (b - r)],
        trap: { i: 0, text: 'For {1/2}, red must be half of the beads already there: ' + dp((r + b) / 2, 1) + '.' } }; },
    function () { var k = pick([7, 8, 9, 10, 11]), ways = 0; for (var x = 1; x <= 6; x++) for (var y = 1; y <= 6; y++) if (x + y >= k) ways++; var ans = fr(ways, 36);
      return { kind: 'num', simplest: true, q: 'Two dice are rolled. What is the probability the total is ' + k + ' or more? (simplest form)', a: fs(ans),
        steps: ['There are 36 equally likely pairs.', 'Count the pairs with a total of ' + k + ' or more: ' + ways + '.', 'P = {' + ways + '/36} = ' + fm(ans)],
        trap: { i: 1, text: 'Totals ' + k + ' to 12 are ' + (13 - k) + ' totals, so P = {' + (13 - k) + '/11}.' } }; },
    function () { var n = pick([2, 3]), ans = fr(Math.pow(2, n) - 1, Math.pow(2, n));
      return { kind: 'num', simplest: true, q: 'You toss ' + n + ' coins. What is the probability of getting AT LEAST one head? (simplest form)', a: fs(ans),
        steps: ['It is easier to find the opposite: NO heads means all tails.', 'P(all tails) = {1/' + Math.pow(2, n) + '} (only one of the ' + Math.pow(2, n) + ' outcomes).', 'P(at least one head) = 1 − {1/' + Math.pow(2, n) + '} = ' + fm(ans)],
        trap: { i: 1, text: 'P(all tails) = {1/2}, as each coin is half and half.' } }; }
  ]));

  /* ================= Simultaneous Equations ================= */
  set('m-simultaneous', mix([
    function () { var x = nz(-9, 12), y = nz(-9, 12), want = pick(['x', 'y']);
      return { kind: 'num', q: 'x + y = ' + sg(x + y) + ' and x − y = ' + sg(x - y) + '. What is ' + want + '?', a: String(want === 'x' ? x : y),
        steps: ['Add the equations: 2x = ' + sg(x + y) + ' + ' + br(x - y) + ' = ' + sg(2 * x) + ', so x = ' + sg(x) + '.', 'Put it back: ' + sg(x) + ' + y = ' + sg(x + y) + ', so y = ' + sg(y) + '.', want + ' = ' + sg(want === 'x' ? x : y)],
        trap: { i: 0, text: 'Add the equations: x = ' + sg(x + y) + ' + ' + br(x - y) + ' = ' + sg(2 * x) + '.' } }; },
    function () { var x = ri(1, 12), y = ri(1, 12), a = ri(2, 5);
      return { kind: 'num', q: a + 'x + y = ' + (a * x + y) + ' and x + y = ' + (x + y) + '. What is x?', a: String(x),
        steps: ['Subtract the second from the first: (' + a + 'x + y) − (x + y) = ' + (a - 1) + 'x.', (a * x + y) + ' − ' + (x + y) + ' = ' + (a - 1) * x + ', so ' + (a - 1) + 'x = ' + (a - 1) * x + '.', 'x = ' + x],
        trap: { i: 0, text: 'Subtract: (' + a + 'x + y) − (x + y) = ' + a + 'x.' } }; },
    function () { var c = ri(2, 9), b = ri(3, 12), pc = pick([10, 20, 30]), pb = pick([5, 15, 25]); if (pc <= pb) return byId('m-simultaneous').gen();
      return { kind: 'num', q: 'At a fair, a child’s ticket costs ₹' + pb + ' and an adult’s costs ₹' + pc + '. A group of ' + (c + b) + ' people paid ₹' + (c * pc + b * pb) + '. How many adults were there?', a: String(c),
        steps: ['Let a = adults, k = children: a + k = ' + (c + b) + ' and ' + pc + 'a + ' + pb + 'k = ' + (c * pc + b * pb) + '.', 'If all ' + (c + b) + ' were children: ₹' + pb * (c + b) + '. Each adult adds ₹' + (pc - pb) + ' more.', '(' + (c * pc + b * pb) + ' − ' + pb * (c + b) + ') ÷ ' + (pc - pb) + ' = ' + c + ' adults'],
        trap: { i: 1, text: 'Divide the total by the adult price: ' + (c * pc + b * pb) + ' ÷ ' + pc + '.' } }; }
  ]), mix([
    function () { var x = nz(-6, 9), y = nz(-6, 9), a = ri(2, 5), b = ri(2, 4), c = ri(1, 4), d = ri(1, 3); if (a * d === b * c) return byId('m-simultaneous').hard.gen(); var e1 = a * x + b * y, e2 = c * x - d * y;
      return { kind: 'num', q: a + 'x + ' + b + 'y = ' + sg(e1) + ' and ' + c + 'x − ' + d + 'y = ' + sg(e2) + '. What is x?', a: String(x),
        steps: ['Make the y parts match: × ' + d + ' and × ' + b + ': ' + a * d + 'x + ' + b * d + 'y = ' + sg(e1 * d) + ' and ' + b * c + 'x − ' + b * d + 'y = ' + sg(e2 * b) + '.', 'Add them: ' + (a * d + b * c) + 'x = ' + sg(e1 * d + e2 * b) + '.', 'x = ' + sg(x)],
        trap: { i: 1, text: 'Subtract them: ' + (a * d - b * c) + 'x = ' + sg(e1 * d - e2 * b) + '.' } }; },
    function () { var t = ri(3, 12), f = ri(3, 12), n = t + f, v = 2 * t + 5 * f;
      return { kind: 'num', q: 'Mia has ' + n + ' coins, all ₹2 and ₹5 coins. Together they are worth ₹' + v + '. How many ₹5 coins does she have?', a: String(f),
        steps: ['If all ' + n + ' were ₹2 coins: ₹' + 2 * n + '.', 'Each ₹5 coin adds ₹3 more: ' + v + ' − ' + 2 * n + ' = ' + (v - 2 * n) + '.', (v - 2 * n) + ' ÷ 3 = ' + f + ' coins of ₹5'],
        trap: { i: 1, text: 'Each ₹5 coin adds ₹5 more: ' + (v - 2 * n) + ' ÷ 5.' } }; },
    function () { var s = ri(5, 15), k = ri(3, 5), m = k * s;
      return { kind: 'num', q: 'Mum is ' + k + ' times as old as her son. Together their ages add up to ' + (m + s) + '. How old is the son?', a: String(s),
        steps: ['Let the son be s. Mum is ' + k + 's.', 's + ' + k + 's = ' + (k + 1) + 's = ' + (m + s) + '.', 's = ' + (m + s) + ' ÷ ' + (k + 1) + ' = ' + s],
        trap: { i: 1, text: 's + ' + k + 's = ' + k + 's = ' + (m + s) + '.' } }; },
    function () { var x = ri(2, 15), y = ri(2, 15); if (x === y) return byId('m-simultaneous').hard.gen(); var p = pick([[3, 2], [4, 3], [5, 2]]), A = p[0] * x + p[1] * y, B = p[1] * x + p[0] * y;
      return { kind: 'num', q: p[0] + ' pens and ' + p[1] + ' pencils cost ₹' + A + '. ' + p[1] + ' pens and ' + p[0] + ' pencils cost ₹' + B + '. How much does ONE pen cost (in ₹)?', a: String(x),
        steps: ['Add: ' + (p[0] + p[1]) + ' pens + ' + (p[0] + p[1]) + ' pencils = ₹' + (A + B) + ', so 1 pen + 1 pencil = ₹' + (x + y) + '.', 'Subtract: ' + (p[0] - p[1]) + ' pen' + (p[0] - p[1] > 1 ? 's' : '') + ' − ' + (p[0] - p[1]) + ' pencil' + (p[0] - p[1] > 1 ? 's' : '') + ' = ₹' + (A - B) + ', so pen − pencil = ₹' + (x - y) + '.', 'Pen = (' + (x + y) + ' + ' + br(x - y) + ') ÷ 2 = ₹' + x],
        trap: { i: 0, text: 'Add: 1 pen + 1 pencil = ₹' + (A + B) + '.' } }; },
    function () { var x = ri(-5, 8), m1 = ri(1, 4), m2 = -ri(1, 3), c1 = ri(-6, 6), c2 = m1 * x + c1 - m2 * x;
      return { kind: 'num', q: 'Solve: y = ' + (m1 === 1 ? '' : m1) + 'x ' + (c1 < 0 ? '− ' + -c1 : '+ ' + c1) + ' and y = −' + (m2 === -1 ? '' : -m2) + 'x ' + (c2 < 0 ? '− ' + -c2 : '+ ' + c2) + '. What is x?', a: String(x),
        steps: ['Both equal y, so set them equal: ' + (m1 === 1 ? '' : m1) + 'x ' + (c1 < 0 ? '− ' + -c1 : '+ ' + c1) + ' = −' + (m2 === -1 ? '' : -m2) + 'x ' + (c2 < 0 ? '− ' + -c2 : '+ ' + c2) + '.', 'Collect: ' + (m1 - m2) + 'x = ' + sg(c2 - c1) + '.', 'x = ' + sg(x)],
        trap: { i: 1, text: 'Collect: ' + (m1 + m2) + 'x = ' + sg(c2 - c1) + '.' } }; }
  ]));

  /* ================= Straight-Line Graphs ================= */
  function lin(m, c) { return 'y = ' + (m === 1 ? '' : m === -1 ? '−' : sg(m)) + 'x' + (c ? (c < 0 ? ' − ' + -c : ' + ' + c) : ''); }
  set('m-linear-graphs', mix([
    function () { var m = nz(-5, 5), x1 = ri(-5, 4), run = ri(1, 4), y1 = ri(-6, 6), x2 = x1 + run, y2 = y1 + m * run;
      return { kind: 'num', q: 'What is the gradient of the line through (' + sg(x1) + ', ' + sg(y1) + ') and (' + sg(x2) + ', ' + sg(y2) + ')?', a: String(m),
        steps: ['Rise (change in y): ' + sg(y2) + ' − ' + br(y1) + ' = ' + sg(y2 - y1) + '.', 'Run (change in x): ' + sg(x2) + ' − ' + br(x1) + ' = ' + run + '.', 'Gradient = ' + sg(y2 - y1) + ' ÷ ' + run + ' = ' + sg(m)],
        trap: { i: 2, text: 'Gradient = ' + run + ' ÷ ' + sg(y2 - y1) + ' (run over rise).' } }; },
    function () { var m = nz(-4, 5), c = ri(-8, 8), x = nz(-5, 6);
      return { kind: 'num', q: 'For the line ' + lin(m, c) + ', what is y when x = ' + sg(x) + '?', a: String(m * x + c),
        steps: ['Put x = ' + sg(x) + ' in: y = ' + sg(m) + ' × ' + br(x) + (c ? (c < 0 ? ' − ' + -c : ' + ' + c) : '') + '.', sg(m) + ' × ' + br(x) + ' = ' + sg(m * x) + '.', 'y = ' + sg(m * x + c)],
        trap: { i: 1, text: sg(m) + ' × ' + br(x) + ' = ' + sg(-m * x) + '.' } }; },
    function () { var k = pick([2, 3, 4]), m = nz(-4, 4), c = ri(-6, 6);
      return { kind: 'num', q: 'Where does the line ' + k + 'y = ' + (k * m === 1 ? '' : sg(k * m)) + 'x' + (k * c ? (k * c < 0 ? ' − ' + -k * c : ' + ' + k * c) : '') + ' cross the y-axis? (Give the y value.)', a: String(c),
        steps: ['Get y on its own: divide everything by ' + k + '.', lin(m, c) + '.', 'It crosses the y-axis where x = 0: y = ' + sg(c) + '.'],
        trap: { i: 2, text: 'It crosses at the number on the end: ' + sg(k * c) + '.' } }; },
    function () { var m = nz(-3, 4), c = ri(-5, 5), x = nz(-4, 5), on = Math.random() < 0.5, y = m * x + c + (on ? 0 : pick([-2, -1, 1, 2]));
      return { kind: 'choice', q: 'Is the point (' + sg(x) + ', ' + sg(y) + ') on the line ' + lin(m, c) + '?', opts: ['Yes', 'No'], a: on ? 'Yes' : 'No',
        steps: ['Put x = ' + sg(x) + ' into the equation.', 'y = ' + sg(m) + ' × ' + br(x) + (c ? (c < 0 ? ' − ' + -c : ' + ' + c) : '') + ' = ' + sg(m * x + c) + '.', on ? 'That matches ' + sg(y) + ', so yes.' : 'The point has y = ' + sg(y) + ', which doesn’t match, so no.'],
        trap: { i: 0, text: 'Put y = ' + sg(y) + ' in as x.' } }; }
  ]), mix([
    function () { var m = nz(-4, 4), c = ri(-8, 8), x1 = ri(-5, -1), x2 = x1 + ri(1, 4); if (x2 === 0) x2 = 1; var y0, y1 = m * x1 + c, y2 = m * x2 + c;
      return { kind: 'num', q: 'A straight line goes through (' + sg(x1) + ', ' + sg(y1) + ') and (' + sg(x2) + ', ' + sg(y2) + '). Where does it cross the y-axis? (Give the y value.)', a: String(c),
        steps: ['Gradient: ' + sg(y2 - y1) + ' ÷ ' + (x2 - x1) + ' = ' + sg(m) + '.', 'Use a point in y = mx + c: ' + sg(y1) + ' = ' + sg(m) + ' × ' + br(x1) + ' + c.', 'c = ' + sg(y1) + ' − ' + br(m * x1) + ' = ' + sg(c)],
        trap: { i: 2, text: 'c = ' + sg(y1) + ' + ' + br(m * x1) + ' = ' + sg(y1 + m * x1) + '.' } }; },
    function () { var m = nz(-5, 5), r = nz(-6, 6), c = -m * r;
      return { kind: 'num', q: 'Where does the line ' + lin(m, c) + ' cross the x-axis? (Give the x value.)', a: String(r),
        steps: ['On the x-axis, y = 0.', '0 = ' + sg(m) + 'x ' + (c < 0 ? '− ' + -c : '+ ' + c) + ', so ' + sg(m) + 'x = ' + sg(-c) + '.', 'x = ' + sg(-c) + ' ÷ ' + br(m) + ' = ' + sg(r)],
        trap: { i: 0, text: 'On the x-axis, x = 0.' } }; },
    function () { var x = nz(-5, 5), m1 = nz(-3, 4), m2 = nz(-3, 4); if (m1 === m2) return byId('m-linear-graphs').hard.gen(); var c1 = ri(-6, 6), c2 = (m1 - m2) * x + c1;
      return { kind: 'num', q: 'At what x value do the lines ' + lin(m1, c1) + ' and ' + lin(m2, c2) + ' cross?', a: String(x),
        steps: ['Where they cross, the y values are equal: ' + lin(m1, c1).slice(4) + ' = ' + lin(m2, c2).slice(4) + '.', 'Collect x on one side: ' + sg(m1 - m2) + 'x = ' + sg(c2 - c1) + '.', 'x = ' + sg(x)],
        trap: { i: 1, text: 'Collect: ' + sg(m1 + m2) + 'x = ' + sg(c2 + c1) + '.' } }; },
    function () { var m = nz(-4, 4), c0 = ri(-5, 5), p = nz(-4, 4), q = ri(-8, 8), c = q - m * p;
      return { kind: 'num', q: 'A line is parallel to ' + lin(m, c0) + ' and passes through (' + sg(p) + ', ' + sg(q) + '). Where does it cross the y-axis? (Give the y value.)', a: String(c),
        steps: ['Parallel lines have the same gradient: ' + sg(m) + '.', sg(q) + ' = ' + sg(m) + ' × ' + br(p) + ' + c.', 'c = ' + sg(q) + ' − ' + br(m * p) + ' = ' + sg(c)],
        trap: { i: 0, text: 'Parallel lines cross the y-axis at the same place: ' + sg(c0) + '.' } }; },
    function () { var k = pick([2, 3, 4, 5]), m = nz(-4, 4), c = ri(-5, 5);
      return { kind: 'num', q: 'What is the gradient of the line ' + k + 'y ' + (k * m < 0 ? '+ ' + -k * m : '− ' + k * m) + 'x = ' + sg(k * c) + '?', a: String(m),
        steps: ['Get y on its own: ' + k + 'y = ' + (k * m === 1 ? '' : sg(k * m)) + 'x ' + (k * c < 0 ? '− ' + -k * c : '+ ' + k * c) + '.', 'Divide by ' + k + ': ' + lin(m, c) + '.', 'Gradient = ' + sg(m)],
        trap: { i: 1, text: 'No need to divide: the gradient is ' + sg(k * m) + '.' } }; },
    function () { var m = ri(1, 4), r = ri(1, 6), c = m * r;
      return { kind: 'num', q: 'The line y = −' + (m === 1 ? '' : m) + 'x + ' + c + ' makes a triangle with the x-axis and the y-axis. What is the area of the triangle?', a: dp(r * c / 2),
        steps: ['It crosses the y-axis at y = ' + c + ' (put x = 0).', 'It crosses the x-axis at x = ' + c + ' ÷ ' + m + ' = ' + r + ' (put y = 0).', 'Area = ½ × ' + r + ' × ' + c + ' = ' + dp(r * c / 2)],
        trap: { i: 2, text: 'Area = ' + r + ' × ' + c + ' = ' + r * c + '.' } }; }
  ]));

  lang('l-agreement', [0, 1, 3, 5, 6, 7, 9], [
    Q('Choose: “Either my aunt or my cousins ___ coming.”', ['are', 'is', 'be', 'was'], 'With “either … or”, the verb agrees with the nearer subject: cousins → are.'),
    Q('Choose: “The teacher, along with her students, ___ on the trip.”', ['is', 'are', 'were', 'be'], 'The real subject is “the teacher”. “Along with her students” is extra.'),
    Q('Choose: “Ten rupees ___ not enough for a ticket.”', ['is', 'are', 'were', 'be'], 'An amount of money is treated as one sum.'),
    Q('Choose: “Where ___ my shoes?”', ['are', 'is', 'was', 'be'], 'Turn it round: “My shoes are where?” Shoes → are.'),
    Q('Choose: “A pair of scissors ___ on the desk.”', ['is', 'are', 'were', 'be'], 'The subject is “a pair”: one pair → is.')
  ], [
    Q('Choose: “Neither the students nor the teacher ___ ready.”', ['was', 'were', 'are', 'be'], 'With “neither … nor”, the verb agrees with the nearer subject: the teacher → was.'),
    Q('Choose: “The number of children in the class ___ growing.”', ['is', 'are', 'were', 'have'], '“The number” is one number → is.'),
    Q('Choose: “A number of children ___ waiting outside.”', ['are', 'is', 'was', 'has'], '“A number of” means many → are.'),
    Q('Choose: “The box of chocolates that my grandparents sent ___ on the table.”', ['is', 'are', 'were', 'have'], 'Strip away the extra words: “The box … is on the table.”'),
    Q('Choose: “Bread and butter ___ my favourite breakfast.”', ['is', 'are', 'were', 'have'], '“Bread and butter” is one dish here, so it is singular.'),
    Q('Choose: “Not only the players but also the coach ___ upset.”', ['was', 'were', 'are', 'have'], 'The verb agrees with the nearer subject: the coach → was.'),
    Q('Choose: “None of the milk ___ left.”', ['is', 'are', 'were', 'have'], 'Milk can’t be counted, so “none of the milk” is singular.'),
    Q('Choose: “Some of the apples ___ rotten.”', ['are', 'is', 'was', 'has'], 'Apples can be counted, so “some of the apples” is plural.'),
    Q('Choose: “The girl who sings with the twins ___ my cousin.”', ['is', 'are', 'were', 'have'], 'The subject is “the girl”, not “the twins”.'),
    Q('Which sentence is correct?', ['Here are the keys you lost.', 'Here is the keys you lost.', 'Here be the keys you lost.', 'Here was the keys you lost.'], 'Turn it round: “The keys are here.”'),
    Q('Choose: “Physics ___ harder than I expected.”', ['is', 'are', 'were', 'have'], 'Subjects ending in -ics are one subject: singular.'),
    Q('Choose: “Every boy and girl ___ a name tag.”', ['has', 'have', 'are', 'were'], '“Every” makes each one count singly → has.'),
    Q('Choose: “The jeans I bought ___ too long.”', ['are', 'is', 'was', 'has'], 'Jeans, like trousers and scissors, are plural.'),
    Q('Which sentence is correct?', ['The quality of the mangoes is excellent.', 'The quality of the mangoes are excellent.', 'The quality of the mangoes were excellent.', 'The quality of the mangoes have excellent.'], 'The subject is “the quality” → is.')
  ], [
    D('The basket of mangoes were heavy.', 'were', 'was', 'The subject is “the basket”, which is one.'),
    D('Neither of the answers are correct.', 'are', 'is', '“Neither” means not one of them, so it is singular.'),
    D('Each of the girls have a locker.', 'have', 'has', '“Each” means every single one → has.'),
    D('The teacher, with all her students, were on the bus.', 'were', 'was', 'The real subject is “the teacher”.'),
    D('There is many reasons to stay.', 'is', 'are', 'Turn it round: “Many reasons are there.”'),
    D('One of the windows are broken.', 'are', 'is', 'The subject is “one”, not “windows”.')
  ]);

  lang('l-homophones', [5, 6, 7, 8, 10], [
    Q('“The wind ___ the door shut.”', ['blew', 'blue', 'blow', 'blewe'], '“Blew” is the past of blow. “Blue” is a colour.'),
    Q('“Please don’t ___ your keys.”', ['lose', 'loose', 'loss', 'lost'], '“Lose” means misplace. “Loose” means not tight.'),
    Q('“Fresh air has a good ___ on our health.”', ['effect', 'affect', 'effort', 'affection'], '“Effect” is the noun: the result.'),
    Q('“We walked ___ the park.”', ['through', 'threw', 'thorough', 'though'], '“Through” means from one side to the other.'),
    Q('“She ___ the ball to me.”', ['threw', 'through', 'thrue', 'throw'], '“Threw” is the past of throw.'),
    Q('“I can’t ___ the bell.”', ['hear', 'here', 'hare', 'hair'], 'You hear with your ear.')
  ], [
    Q('“The loud music did not ___ her concentration.”', ['affect', 'effect', 'affection', 'effort'], '“Affect” is the verb: to change something.'),
    Q('“The ___ of our school spoke at the meeting.”', ['principal', 'principle', 'principel', 'princible'], 'The head of a school is the principal: “the principal is your pal”.'),
    Q('“Honesty is an important ___.”', ['principle', 'principal', 'principel', 'princepal'], 'A principle is a rule or belief.'),
    Q('“Please write on the ___ paper.”', ['stationery', 'stationary', 'stationry', 'stasionery'], 'Stationery (with e) is paper and pens: e for envelope.'),
    Q('“The bus was ___ at the signal.”', ['stationary', 'stationery', 'station', 'stationed by'], 'Stationary (with a) means standing still.'),
    Q('“I need your ___ on this plan.”', ['advice', 'advise', 'advize', 'advices'], '“Advice” is the noun (the help you give).'),
    Q('“Could you ___ me what to do?”', ['advise', 'advice', 'advize', 'advised me'], '“Advise” is the verb (to give advice).'),
    Q('“She paid me a lovely ___.”', ['compliment', 'complement', 'complimant', 'complament'], 'A compliment is something nice said about you.'),
    Q('“Those shoes ___ your dress perfectly.”', ['complement', 'compliment', 'complete', 'compliant'], 'To complement is to go well with something.'),
    Q('“We ___ the station before the train left.”', ['passed', 'past', 'paste', 'pased'], '“Passed” is the verb: we went by it.'),
    Q('“In the ___, people wrote letters.”', ['past', 'passed', 'paste', 'passt'], '“The past” means an earlier time.'),
    Q('Which sentence is correct?', ['Whose turn is it, and who’s coming next?', 'Who’s turn is it, and whose coming next?', 'Whose turn is it, and whose coming next?', 'Who’s turn is it, and who’s coming next?'], 'Whose = belonging to whom. Who’s = who is.'),
    Q('Which sentence is correct?', ['They’re putting their bags over there.', 'Their putting there bags over they’re.', 'There putting their bags over there.', 'They’re putting there bags over their.'], 'They’re = they are; their = belonging to them; there = a place.'),
    Q('“I’d rather walk ___ take the bus.”', ['than', 'then', 'that', 'thenn'], '“Than” compares two choices.'),
    Q('“After dinner we had ice cream for ___.”', ['dessert', 'desert', 'dezert', 'deserts'], 'Dessert has two s’s, like “sweet stuff”.')
  ], [
    D('The noise didn’t effect my sleep.', 'effect', 'affect', 'The verb is “affect”.'),
    D('My shoes are to loose.', 'to', 'too', '“Too” means more than you want.'),
    D('Please don’t loose your ticket.', 'loose', 'lose', '“Lose” means misplace.'),
    D('The principle gave a speech.', 'principle', 'principal', 'The head of a school is the principal.'),
    D('We need more stationary for school.', 'stationary', 'stationery', 'Paper and pens are stationery.'),
    D('Can you give me some advise?', 'advise', 'advice', 'The noun is “advice”.')
  ]);

  lang('l-spelling', [3, 4, 5, 9], [
    Q('Which is spelt correctly?', ['knives', 'knifes', 'knivs', 'knifs'], 'Many words ending in -fe change to -ves.'),
    Q('Which is spelt correctly?', ['beginning', 'begining', 'beginnig', 'begginning'], 'Stress on “-gin”, short vowel, one consonant: double the n.'),
    Q('Which is spelt correctly?', ['carried', 'carryed', 'caried', 'carreid'], 'Consonant + y: change y to i, then add -ed.'),
    Q('Which is spelt correctly?', ['heroes', 'heros', 'heroies', 'heroess'], 'Hero, potato and tomato add -es.'),
    Q('Which is spelt correctly?', ['happiness', 'happyness', 'happines', 'hapiness'], 'Change y to i before -ness.'),
    Q('Which is spelt correctly?', ['families', 'familys', 'familes', 'familyes'], 'Consonant + y: change y to i and add -es.')
  ], [
    Q('Which is spelt correctly?', ['referred', 'refered', 'referrd', 'reffered'], 'The stress is on “-fer”, so double the r.'),
    Q('Which is spelt correctly?', ['occurred', 'occured', 'ocurred', 'occurrd'], 'Double c, and double r because the stress is on “-cur”.'),
    Q('Which is spelt correctly?', ['argument', 'arguement', 'argumant', 'arguemant'], 'Argue drops its e before -ment.'),
    Q('Which is spelt correctly?', ['noticeable', 'noticable', 'notiseable', 'noticeble'], 'Keep the e so the c still sounds like s.'),
    Q('Which is spelt correctly?', ['valleys', 'vallies', 'valleyes', 'vallys'], 'Vowel + y: just add s.'),
    Q('Which is spelt correctly?', ['countries', 'countrys', 'countryes', 'countris'], 'Consonant + y: change y to i and add -es.'),
    Q('Which is spelt correctly?', ['safely', 'safly', 'safeley', 'safelly'], 'Keep the e before a suffix that starts with a consonant.'),
    Q('Which is spelt correctly?', ['truly', 'truely', 'trully', 'truley'], 'Truly is a rule-breaker: it drops the e.'),
    Q('Which is spelt correctly?', ['shelves', 'shelfs', 'shelvs', 'shelfes'], 'Shelf → shelves, like wolf → wolves.'),
    Q('Which is spelt correctly?', ['echoes', 'echos', 'echoies', 'ecos'], 'Echo adds -es.'),
    Q('Which is spelt correctly?', ['necessary', 'neccessary', 'necesary', 'neccesary'], 'One collar (c), two sleeves (s).'),
    Q('Which is spelt correctly?', ['disappear', 'dissappear', 'disapear', 'dissapear'], 'dis + appear: one s, two p’s.'),
    Q('Which is spelt correctly?', ['crises', 'crisises', 'crisiss', 'crisess'], 'Crisis becomes crises, like analysis → analyses.'),
    Q('Which rule explains “stopping”?', ['Short vowel + one consonant: double it before -ing', 'Drop the e before -ing', 'Change y to i', 'Just add -ing'], 'Stop has a short o and one p, so the p doubles.'),
    Q('Which word follows the “change y to i” rule?', ['tried', 'played', 'enjoyed', 'stayed'], 'Try has a consonant before the y. The others have a vowel before it.')
  ], [
    D('The two valleies were green.', 'valleies', 'valleys', 'Vowel + y: just add s.'),
    D('It truely was a great day.', 'truely', 'truly', 'Truly drops the e.'),
    D('The shelfs were full of books.', 'shelfs', 'shelves', 'Shelf becomes shelves.'),
    D('Has anything strange occured?', 'occured', 'occurred', 'Double the r because the stress is on “-cur”.'),
    D('We had an arguement about the game.', 'arguement', 'argument', 'Argue drops its e.'),
    D('The magician made the coin dissappear.', 'dissappear', 'disappear', 'dis + appear: one s.')
  ]);

  lang('l-articles', [0, 2, 5, 6, 9], [
    Q('Choose: “He is ___ one-eyed pirate.”', ['a', 'an'], '“One” starts with a “w” sound, so use “a”.'),
    Q('Choose: “It was ___ unique idea.”', ['a', 'an'], '“Unique” starts with a “yoo” sound, so use “a”.'),
    Q('Choose: “She plays ___ violin beautifully.”', ['the', 'a', 'an'], 'We use “the” with musical instruments.'),
    Q('Choose: “There were ___ people at the show, so it felt empty.”', ['few', 'a few', 'much', 'little'], '“Few” means hardly any, which fits “felt empty”.'),
    Q('Choose: “I have ___ money left, enough for a snack.”', ['a little', 'little', 'a few', 'few'], '“A little” means some (enough). Money here can’t be counted.'),
    Q('Choose: “___ Himalayas are the highest mountains in the world.”', ['The', 'A', 'An', 'Some'], 'Mountain ranges take “the”.')
  ], [
    Q('Choose: “He got ___ MBA last year.”', ['an', 'a'], 'MBA is said “em-bee-ay”: it starts with a vowel sound.'),
    Q('Choose: “She is ___ European writer.”', ['a', 'an'], '“European” starts with a “yoo” sound.'),
    Q('Choose: “It was ___ honour to meet you.”', ['an', 'a'], 'The h in “honour” is silent.'),
    Q('Choose: “There is ___ hotel near the station.”', ['a', 'an'], 'The h in “hotel” is spoken.'),
    Q('Which is correct?', ['I have fewer pencils but less paper than you.', 'I have less pencils but fewer paper than you.', 'I have fewer pencils but fewer paper than you.', 'I have less pencils but less paper than you.'], 'Fewer for things you count (pencils); less for things you don’t (paper).'),
    Q('Choose: “___ of the students passed, so the teacher was pleased.”', ['Many', 'Much', 'Little', 'A little'], 'Students can be counted: many.'),
    Q('Which sentence is correct?', ['The Ganga flows into the Bay of Bengal.', 'Ganga flows into Bay of Bengal.', 'A Ganga flows into a Bay of Bengal.', 'The Ganga flows into Bay of the Bengal.'], 'Rivers and bays take “the”.'),
    Q('Choose: “Mount Everest is ___ highest peak on Earth.”', ['the', 'a', 'an'], 'There is only one highest: “the”.'),
    Q('Choose: “We went to ___ school play last night.” (the one we both know about)', ['the', 'a', 'an'], 'A particular one that both people know: “the”.'),
    Q('Which means “not many, but some”?', ['A few friends came.', 'Few friends came.', 'Many friends came.', 'No friends came.'], '“A few” sounds positive: some. “Few” means hardly any.'),
    Q('Which is correct?', ['How much water and how many glasses do we need?', 'How many water and how much glasses do we need?', 'How much water and how much glasses do we need?', 'How many water and how many glasses do we need?'], 'Much for water (not counted); many for glasses (counted).'),
    Q('Choose: “She is ___ only person who knows.”', ['the', 'a', 'an'], '“Only” means there is just one: “the”.'),
    Q('Choose: “He is ___ honest and hard-working man.”', ['an', 'a'], 'The article goes with the next word, “honest”, which has a silent h.')
  ], [
    D('She is a honest person.', 'a', 'an', 'The h in “honest” is silent.'),
    D('He is an university student.', 'an', 'a', '“University” starts with a “yoo” sound.'),
    D('There were less cars on the road today.', 'less', 'fewer', 'Cars can be counted: fewer.'),
    D('Very few water was left.', 'few', 'little', 'Water can’t be counted: little.'),
    D('We visited Taj Mahal last year.', 'Taj Mahal', 'the Taj Mahal', 'Famous buildings like this take “the”.'),
    D('How many sugar do you take?', 'many', 'much', 'Sugar is not counted: much.')
  ]);

  lang('l-comparatives', [3, 5, 6, 8, 9], [
    Q('Choose: “My bag is ___ than yours.”', ['heavier', 'heavyer', 'more heavy', 'heaviest'], 'Heavy → heavier: change y to i and add -er.'),
    Q('Choose: “Sunday was the ___ day of the week.”', ['hottest', 'hotest', 'most hot', 'hotter'], 'Hot → hottest: double the t. One day out of many: -est.'),
    Q('Choose: “He sings ___ than his sister.”', ['better', 'gooder', 'more good', 'best'], 'Good → better → best.'),
    Q('Choose: “This is the ___ book in the library.”', ['most interesting', 'interestingest', 'more interesting', 'interestinger'], 'Long words use “most”.'),
    Q('Choose: “I have ___ homework than you.”', ['less', 'lesser', 'least', 'littler'], 'Little → less → least.')
  ], [
    Q('Choose: “Of the two plans, this one is ___.”', ['better', 'best', 'the best', 'more better'], 'Only two things: use the -er form.'),
    Q('Choose: “She is the ___ of the two sisters.”', ['taller', 'tallest', 'most tall', 'more taller'], 'Two sisters: -er, even after “the”.'),
    Q('Choose: “We walked ___ than we planned.”', ['farther', 'farest', 'more far', 'farthest'], 'Far → farther → farthest.'),
    Q('Choose: “That was the ___ mistake I have ever made.”', ['worst', 'baddest', 'worse', 'most bad'], 'Bad → worse → worst. “Ever” means out of all: worst.'),
    Q('Choose: “The more you practise, the ___ you get.”', ['better', 'best', 'good', 'more good'], 'In “the more …, the …” patterns, both use the -er form.'),
    Q('Choose: “This mango is not as ___ as that one.”', ['sweet', 'sweeter', 'sweetest', 'more sweet'], 'With “as … as”, use the plain form.'),
    Q('Which sentence is correct?', ['Raj is taller than anyone else in his class.', 'Raj is taller than anyone in his class.', 'Raj is tallest than anyone in his class.', 'Raj is more tall than anyone in his class.'], 'Raj is in the class, and he can’t be taller than himself: add “else”.'),
    Q('Choose: “Of all the players, Meena runs the ___.”', ['fastest', 'faster', 'most fast', 'fastly'], 'Out of all: -est.'),
    Q('Choose: “This exam was ___ than the last.”', ['less difficult', 'less difficulter', 'littler difficult', 'least difficult'], 'Comparing two, going down: “less” + the plain word.'),
    Q('Which is correct?', ['Her answer was more accurate than mine.', 'Her answer was accurater than mine.', 'Her answer was most accurate than mine.', 'Her answer was more accurater than mine.'], 'Long words use “more”, and never both “more” and -er.'),
    Q('Choose: “My cough is getting ___.” (more and more bad)', ['worse and worse', 'badder and badder', 'worst and worst', 'more bad and bad'], 'Repeat the comparative: worse and worse.'),
    Q('Choose: “He is the ___ of the three brothers.”', ['eldest', 'elder', 'older than', 'most old'], 'Three brothers, one is the most: eldest (for family).'),
    Q('Choose: “Which is ___: a kilo of cotton or a kilo of iron?”', ['heavier', 'heaviest', 'more heavy', 'most heavy'], 'Two things compared: -er. (And they weigh the same!)'),
    Q('Choose: “This is the ___ day of my life!”', ['happiest', 'happyest', 'most happiest', 'happier'], 'Happy → happiest; never “most” and -est together.')
  ], [
    D('Of the two bikes, the red one is the fastest.', 'the fastest', 'faster', 'Only two bikes: use the -er form.'),
    D('This is the most funniest joke.', 'most funniest', 'funniest', 'Use “most” or -est, never both.'),
    D('He is more cleverer than me.', 'more cleverer', 'cleverer', 'Use “more” or -er, never both.'),
    D('My score was worst than yours.', 'worst', 'worse', 'Comparing two with “than”: worse.'),
    D('Riya is taller than anyone in her class.', 'anyone', 'anyone else', 'Riya is in her class, so add “else”.'),
    D('This is the beautifullest garden.', 'beautifullest', 'most beautiful', 'Long words use “most”.')
  ]);

  lang('l-reading-main', [2, 4, 5, 7, 8, 9, 13, 14], [
    Q('“Kavya checked the clock for the tenth time and tapped her foot.” How does Kavya feel?', ['impatient', 'sleepy', 'proud', 'calm'], 'Checking the clock again and again and tapping show she is waiting impatiently.'),
    Q('“The plants on the balcony were brown and the soil was cracked.” What can you infer?', ['Nobody has watered them for a while.', 'It rained yesterday.', 'The plants are new.', 'The plants are plastic.'], 'Cracked soil and brown leaves are clues that they are dry.'),
    Q('A paragraph says recycling saves trees, uses less energy and keeps rubbish out of the sea. What is the main idea?', ['Recycling helps the planet.', 'Trees are tall.', 'The sea is big.', 'Rubbish smells bad.'], 'All three details are ways recycling helps.'),
    Q('Which is the best evidence that the sun has just set?', ['The sky turned orange and streetlights flickered on.', 'Birds sang loudly.', 'It was a Monday.', 'The road was busy.'], 'An orange sky and lights coming on both point to sunset.'),
    Q('“Grandpa put on his thick coat, scarf and gloves before going out.” What can you infer?', ['It is cold outside.', 'It is a hot day.', 'Grandpa is going swimming.', 'Grandpa is late.'], 'You wear all that only when it is cold.')
  ], [
    Q('A passage says: “Many children carry phones. Some use them to learn, some to chat, and some to play games late at night, which affects their sleep.” Which title fits best?', ['Phones: helpful and harmful', 'How to sleep well', 'The best games', 'Why chatting is fun'], 'The passage shows both good and bad uses, so the title must cover both.'),
    Q('“Neha read the letter, folded it carefully and placed it in the box with her grandmother’s photos.” What can you infer about the letter?', ['It is precious to her.', 'It is a bill.', 'She didn’t like it.', 'She will throw it away.'], 'Folding it carefully and keeping it with treasured photos shows it matters to her.'),
    Q('“The teacher smiled when she saw the test, but her eyebrows rose at question 5.” What does this suggest?', ['Most answers were good, but question 5 surprised her.', 'She was angry about the whole test.', 'Question 5 was the best answer.', 'She did not read the test.'], 'The smile shows she was pleased; the raised eyebrows show surprise at one part.'),
    Q('A passage: “Ants carry food many times their weight. They build tunnels with many rooms. They work together to protect the queen.” Which sentence would NOT belong?', ['Some people are afraid of spiders.', 'Ants leave scent trails for others to follow.', 'Some ants farm tiny insects for food.', 'Ant colonies can have millions of members.'], 'The passage is about ants. Spiders are off the topic.'),
    Q('“Arjun hadn’t spoken to anyone all morning. At lunch he sat alone and pushed his food around his plate.” Which is the best inference?', ['Something is worrying Arjun.', 'Arjun loves his lunch.', 'Arjun is very hungry.', 'Arjun is late for class.'], 'Not talking, sitting alone and not eating together suggest he is upset or worried.'),
    Q('Which question needs you to infer, not just find the answer in the text?', ['Why might the boy have hidden the broken vase?', 'What colour was the vase?', 'Where was the vase kept?', 'Who broke the vase?'], 'The text won’t say why: you must work it out from clues.'),
    Q('A passage lists that the library opens late, the books are old, and the chairs are broken. What is the writer’s main point?', ['The library needs improving.', 'Libraries are fun.', 'Old books are valuable.', 'Chairs are important.'], 'Every detail is a problem, so the main point is that it needs improving.'),
    Q('“The crowd went silent as the last runner limped across the line, then everyone stood and clapped.” Why did they clap?', ['They admired the runner for finishing.', 'The runner won the race.', 'The race was cancelled.', 'They wanted to go home.'], 'The runner was hurt (limped) and last, yet finished: the crowd was showing respect.'),
    Q('Which detail best SUPPORTS the main idea “Exercise is good for the mind”?', ['Running can lift your mood and help you focus.', 'Running shoes can be expensive.', 'Many people run in the morning.', 'Marathons are 42 km long.'], 'Only this detail links exercise to the mind.'),
    Q('“Even though the shop was full, nobody was buying anything.” What might be true?', ['The prices are too high.', 'The shop is closed.', 'Nobody came in.', 'Everything was sold out quickly.'], 'People came in but didn’t buy, so something put them off, like prices.'),
    Q('A writer says: “Some say homework is useless. However, practice helps us remember.” What does the writer believe?', ['Homework is useful.', 'Homework is useless.', 'Nobody needs practice.', 'Homework should be banned.'], '“However” signals the writer’s own view: practice (homework) helps.'),
    Q('“Rain lashed the window. Inside, the fire crackled and Mira wrapped her hands round a hot cup.” What mood does this create?', ['cosy and safe', 'scary and tense', 'busy and noisy', 'sad and lonely'], 'The storm is outside; inside is warm: cosy.'),
    Q('The main idea of a passage is NOT stated. How do you find it?', ['Ask what all the details have in common.', 'Copy the first sentence.', 'Pick the longest sentence.', 'Choose the most interesting fact.'], 'An unstated main idea is what links all the details.'),
    Q('“Dev’s hands were covered in paint, and a wet canvas leaned against the wall.” What has Dev been doing?', ['painting a picture', 'painting his room', 'washing his hands', 'buying paint'], 'A wet canvas shows he painted a picture, not a wall.'),
    Q('Which is an opinion, not a fact?', ['Tigers are the most beautiful animals.', 'Tigers are found in India.', 'Tigers have striped fur.', 'Tigers are big cats.'], '“Most beautiful” is what someone thinks; it can’t be proved.')
  ], [
    D('The main idea is the most interesting fact in the passage.', 'the most interesting fact', 'what the whole passage is mostly about', 'The main idea covers the whole passage, not one fact.'),
    D('Her hands shook and she kept checking the door, so she felt relaxed.', 'relaxed', 'nervous', 'Shaking hands and checking the door are clues of nervousness.'),
    D('An inference is a guess with no clues.', 'with no clues', 'based on clues', 'An inference uses clues from the text plus what you know.'),
    D('“Tigers are the best animals” is a fact.', 'a fact', 'an opinion', '“Best” is what someone thinks: an opinion.'),
    D('A good title names just one small detail.', 'just one small detail', 'the main idea', 'A title should fit the whole passage.'),
    D('The ground was dry and dusty, so it had rained all night.', 'had rained all night', 'had not rained for days', 'Dry, dusty ground points to no rain.')
  ]);

  lang('l-conditionals', [1, 2, 5, 6, 7, 9], [
    Q('Choose: “If you mix red and white, you ___ pink.”', ['get', 'will got', 'would got', 'getting'], 'Something that is always true: present + present.'),
    Q('Choose: “If we leave now, we ___ the bus.”', ['will catch', 'caught', 'would caught', 'catches'], 'A real possibility: if + present, will + verb.'),
    Q('Choose: “If I ___ wings, I would fly to school.”', ['had', 'have', 'will have', 'would have'], 'An imagined situation: if + past, would + verb.'),
    Q('Choose: “Unless you hurry, you ___ late.”', ['will be', 'would be', 'are being', 'were'], '“Unless” means “if not”: a real possibility, so will.'),
    Q('Choose: “If she ___ more time, she would help us.”', ['had', 'has', 'will have', 'would have'], 'Imagined: if + past (had).')
  ], [
    Q('Choose: “If I ___ harder, I would have passed.”', ['had studied', 'studied', 'would study', 'have studied'], 'A past that can’t change (third conditional): if + had + past participle.'),
    Q('Choose: “If they had left earlier, they ___ the train.”', ['would have caught', 'would catch', 'will catch', 'caught'], 'Third conditional: would have + past participle.'),
    Q('Which means: “I didn’t know, so I didn’t help”?', ['If I had known, I would have helped.', 'If I know, I will help.', 'If I knew, I would help.', 'If I know, I help.'], 'This is about the past and what didn’t happen: third conditional.'),
    Q('Which means: “I don’t have a bike, so I walk”?', ['If I had a bike, I wouldn’t walk.', 'If I have a bike, I won’t walk.', 'If I had had a bike, I wouldn’t have walked.', 'If I have a bike, I don’t walk.'], 'An unreal situation now: second conditional.'),
    Q('Choose: “___ you need help, call me.”', ['Should', 'Would', 'Will', 'Had'], '“Should you need help” is a formal way to say “If you need help”.'),
    Q('Choose: “___ I known, I would have come.”', ['Had', 'If', 'Have', 'Would'], '“Had I known” = “If I had known” (the if is dropped and the words swap).'),
    Q('Which is correct?', ['If it had snowed, we would have built a snowman.', 'If it would have snowed, we would have built a snowman.', 'If it snowed, we would have build a snowman.', 'If it had snowed, we will build a snowman.'], 'Third conditional: had + past participle, would have + past participle.'),
    Q('Choose: “You can go out as long as you ___ your homework first.”', ['finish', 'will finish', 'would finish', 'finished'], '“As long as” works like “if”: no will after it.'),
    Q('Choose: “If water ___ 100 °C, it boils.”', ['reaches', 'will reach', 'would reach', 'reached'], 'A scientific fact (zero conditional): present + present.'),
    Q('“If I were taller, I would play basketball.” What is true now?', ['I am not tall enough.', 'I am very tall.', 'I play basketball.', 'I was taller before.'], 'The second conditional describes something that is NOT true now.'),
    Q('“If she had taken her umbrella, she wouldn’t have got wet.” What happened?', ['She didn’t take it and got wet.', 'She took it and stayed dry.', 'She took it and got wet.', 'It didn’t rain.'], 'The third conditional describes the opposite of what really happened.'),
    Q('Choose: “If I had eaten breakfast, I ___ hungry now.”', ['wouldn’t be', 'wouldn’t have been', 'won’t be', 'am not'], 'Mixed: past cause (had eaten), present result (wouldn’t be now).'),
    Q('Choose: “I’ll lend you my book ___ you promise to return it.”', ['provided that', 'unless', 'although', 'because of'], '“Provided that” means “only if”.'),
    Q('Which sentence is a real possibility, not imagined?', ['If the shop is open, I’ll buy milk.', 'If I were a bird, I’d fly.', 'If I had a dragon, I’d ride it.', 'If I were king, I’d end homework.'], 'The shop being open could really happen.')
  ], [
    D('If I would have known, I would have come.', 'would have known', 'had known', 'After “if”, use “had known”, not “would have”.'),
    D('If he had trained, he would win yesterday.', 'would win', 'would have won', 'It’s about yesterday: would have won.'),
    D('Unless you don’t hurry, you will miss the bus.', 'don’t hurry', 'hurry', '“Unless” already means “if not”.'),
    D('If I had saw the sign, I would have stopped.', 'saw', 'seen', 'Had + past participle: seen.'),
    D('If ice is heated, it will melted.', 'will melted', 'melts', 'A fact uses the present: melts.'),
    D('If she studied more, she will do better.', 'will', 'would', 'Studied (past) goes with would.')
  ]);

  lang('l-prepositions', [3, 4, 5, 6, 8], [
    Q('Choose: “We have lived here ___ last March.”', ['since', 'for', 'from', 'at'], 'A starting point in time: since.'),
    Q('Choose: “The meeting is ___ Monday morning.”', ['on', 'in', 'at', 'by'], 'Days, even with “morning”, take “on”.'),
    Q('Choose: “I’ll finish the work ___ Friday.” (no later than)', ['by', 'until', 'since', 'during'], '“By” means no later than.'),
    Q('Choose: “She is afraid ___ spiders.”', ['of', 'from', 'with', 'by'], 'We say “afraid of”.'),
    Q('Choose: “The boy jumped ___ the pool.” (from outside to inside)', ['into', 'in', 'on', 'at'], 'Movement into something: into.'),
    Q('Choose: “He walked ___ the bridge to the other side.”', ['across', 'along', 'among', 'between'], 'From one side to the other: across.')
  ], [
    Q('Choose: “I will wait ___ 5 o’clock, then I’ll leave.”', ['until', 'by', 'since', 'for'], '“Until” means up to that time and then stop.'),
    Q('Choose: “She is good ___ maths but bad ___ spelling.”', ['at … at', 'in … in', 'on … at', 'with … in'], 'We say “good at” and “bad at”.'),
    Q('Choose: “The answer is different ___ mine.”', ['from', 'than of', 'with', 'at'], 'We say “different from”.'),
    Q('Choose: “He apologised ___ being late.”', ['for', 'of', 'about to', 'on'], '“Apologise for” something.'),
    Q('Choose: “Divide the sweets ___ the three of us.”', ['among', 'between', 'with', 'across'], 'Three or more, as a group: among.'),
    Q('Choose: “Switzerland lies ___ France, Germany, Italy and Austria.”', ['between', 'among', 'beside', 'across'], 'Use “between” for clearly separate, named places, even more than two.'),
    Q('Choose: “I’m looking forward ___ the holidays.”', ['to', 'for', 'at', 'on'], '“Look forward to”.'),
    Q('Choose: “She insisted ___ paying the bill.”', ['on', 'in', 'for', 'at'], '“Insist on”.'),
    Q('Choose: “Arrive ___ the airport two hours early.”', ['at', 'to', 'in', 'on'], 'Arrive at a place (a building or point).'),
    Q('Choose: “We arrived ___ Mumbai late at night.”', ['in', 'at', 'to', 'on'], 'Arrive in a city or country.'),
    Q('Choose: “He has been absent ___ school ___ Monday.”', ['from … since', 'from … for', 'of … since', 'in … from'], '“Absent from” a place; “since” a starting day.'),
    Q('Choose: “The cat hid ___ the sofa, where no one could see it.”', ['beneath', 'above', 'over', 'on'], 'Hidden, out of sight: beneath (under) the sofa.'),
    Q('Choose: “Write ___ ink, not pencil.”', ['in', 'with', 'by', 'on'], 'We say “write in ink”.'),
    Q('In “He ran up the hill”, what is “up”?', ['a preposition', 'a verb', 'a conjunction', 'an adjective'], '“Up” links “ran” to “the hill”: a preposition.'),
    Q('Choose: “The bridge was built ___ the river ___ 1990.”', ['across … in', 'on … at', 'over … on', 'along … since'], 'Across the river; in a year.')
  ], [
    D('I am looking forward to meet you.', 'meet', 'meeting', 'After “look forward to”, use the -ing form.'),
    D('She has been ill since three days.', 'since', 'for', 'A length of time takes “for”.'),
    D('We arrived to the station late.', 'to', 'at', 'Arrive at a place.'),
    D('This bag is different than that one.', 'than', 'from', 'We say “different from”.'),
    D('He insisted in coming with us.', 'in', 'on', 'We say “insist on”.'),
    D('I will finish it until Monday.', 'until', 'by', 'A deadline takes “by”.')
  ]);

  lang('l-conjunctions', [4, 6, 8], [
    Q('Choose: “He was hungry, ___ he didn’t eat.”', ['yet', 'so', 'because', 'or'], '“Yet” shows something surprising: hungry but not eating.'),
    Q('Choose: “I will wait here ___ you come back.”', ['until', 'because', 'although', 'or'], '“Until” means up to that time.'),
    Q('Choose: “___ you finish your work, you can play.”', ['Once', 'Although', 'But', 'Or'], '“Once” means as soon as.'),
    Q('Choose: “She sings ___ she cooks.”', ['while', 'but', 'so', 'unless'], '“While” means at the same time.'),
    Q('Choose: “He is ___ clever ___ kind.”', ['both … and', 'either … nor', 'neither … or', 'not … and'], 'Pairs: both … and.'),
    Q('Choose: “___ he was tired, he kept walking.”', ['Though', 'Because', 'So', 'And'], 'Contrast: though.')
  ], [
    Q('Choose: “___ the rain nor the cold stopped us.”', ['Neither', 'Either', 'Both', 'Not'], 'Neither … nor.'),
    Q('Choose: “You can ___ walk ___ take the bus.”', ['either … or', 'neither … or', 'both … or', 'either … nor'], 'Either … or gives a choice.'),
    Q('Choose: “She is not only smart ___ hard-working.”', ['but also', 'and also', 'so also', 'or also'], 'Not only … but also.'),
    Q('Choose: “___ it was late, he finished his homework before sleeping.”', ['Even though', 'Because', 'So that', 'Unless'], 'Contrast: late, but still finished.'),
    Q('Choose: “Speak clearly ___ everyone can hear you.”', ['so that', 'so', 'although', 'unless'], '“So that” gives a purpose.'),
    Q('Choose: “I can’t come ___ my mother says yes.”', ['unless', 'although', 'because', 'so'], '“Unless” means except if.'),
    Q('Choose: “The team played well. ___, they lost.”', ['However', 'Therefore', 'Because', 'Also'], '“However” shows contrast between two sentences.'),
    Q('Choose: “It rained all week. ___, the match was cancelled.”', ['Therefore', 'However', 'Although', 'Unless'], '“Therefore” shows a result.'),
    Q('Which sentence is correct?', ['Although he was tired, he finished the race.', 'Although he was tired, but he finished the race.', 'Although he was tired, so he finished the race.', 'He was tired although, he finished the race.'], 'Use “although” alone, without “but”.'),
    Q('Which joins the ideas best? “The road was icy. Drivers went slowly.”', ['Because the road was icy, drivers went slowly.', 'Although the road was icy, drivers went slowly.', 'The road was icy, but drivers went slowly.', 'Unless the road was icy, drivers went slowly.'], 'The ice is the reason: because.'),
    Q('Which joins the ideas best? “She had a cold. She sang in the concert.”', ['Despite having a cold, she sang in the concert.', 'Because of her cold, she sang in the concert.', 'She had a cold, so she sang in the concert.', 'Unless she had a cold, she sang.'], 'Singing with a cold is surprising: despite.'),
    Q('Choose: “___ the heavy traffic, we arrived on time.”', ['Despite', 'Although', 'Because', 'Even'], '“Despite” is followed by a noun (the heavy traffic), not a full clause.'),
    Q('Choose: “I stayed home ___ I was ill.”', ['as', 'so', 'but', 'or'], '“As” can mean because.'),
    Q('In “I’ll call you when I reach home”, what is “when”?', ['a conjunction', 'a preposition', 'a verb', 'an adverb of place'], '“When” joins two clauses here: a conjunction.'),
    Q('Choose: “Hardly had we sat down ___ the bell rang.”', ['when', 'than', 'then', 'so'], 'The pattern is “hardly … when”.')
  ], [
    D('Despite it was raining, we played outside.', 'Despite', 'Although', '“Despite” needs a noun, not a clause.'),
    D('Neither Ravi or Sam came to the party.', 'or', 'nor', 'Neither goes with nor.'),
    D('She is not only kind and also funny.', 'and', 'but', 'Not only … but also.'),
    D('Unless you don’t study, you will fail.', 'don’t study', 'study', '“Unless” already means “if not”.'),
    D('Either you can come or stay.', 'Either you can come', 'You can either come', 'Put “either” just before the two choices.'),
    D('It was late. Therefore, we kept playing.', 'Therefore', 'However', 'Playing on when it is late is a contrast, not a result.')
  ]);

  lang('l-verbals', [3, 5, 7, 8, 9, 10, 11], [
    Q('In “Swimming is good exercise”, what is “swimming”?', ['a gerund', 'an infinitive', 'a participle', 'a preposition'], 'It is an -ing word used as a noun (the subject).'),
    Q('Which is correct?', ['She wants to learn the guitar.', 'She wants learning the guitar.', 'She wants learn the guitar.', 'She wants learned the guitar.'], '“Want” is followed by to + verb.'),
    Q('Which is correct?', ['He enjoys painting.', 'He enjoys to paint.', 'He enjoys paint.', 'He enjoys painted.'], '“Enjoy” is followed by -ing.'),
    Q('In “The broken vase lay on the floor”, what is “broken”?', ['a participle', 'a gerund', 'an infinitive', 'a verb'], 'It is a verb form used as an adjective.'),
    Q('In “My dream is to fly a plane”, what is “to fly”?', ['an infinitive', 'a gerund', 'a participle', 'a noun only'], 'To + verb: an infinitive.')
  ], [
    Q('What’s the difference? “She stopped talking.” / “She stopped to talk.”', ['First: she was quiet. Second: she paused so she could talk.', 'They mean the same.', 'First: she began to talk. Second: she was quiet.', 'Both mean she never talked.'], '-ing: stopped the action. To + verb: stopped in order to do it.'),
    Q('Which is correct?', ['I remember locking the door.', 'I remember lock the door.', 'I remember to locked the door.', 'I remember locked the door.'], '“Remember + -ing” is a memory of something you did.'),
    Q('Which means “Don’t forget to do it”?', ['Remember to call Grandma.', 'Remember calling Grandma.', 'Remember called Grandma.', 'Remember call Grandma.'], '“Remember + to” means something you still need to do.'),
    Q('Choose: “The movie was ___. I was ___.”', ['boring … bored', 'bored … boring', 'boring … boring', 'bored … bored'], '-ing describes the thing; -ed describes how you feel.'),
    Q('Choose: “The news was ___, so we were all ___.”', ['shocking … shocked', 'shocked … shocking', 'shocking … shocking', 'shocked … shocked'], 'The news causes it (-ing); we feel it (-ed).'),
    Q('In “Reading before bed helps me sleep”, what is the subject?', ['Reading before bed', 'bed', 'me', 'sleep'], 'The whole gerund phrase is the subject.'),
    Q('In “He is the first to arrive”, what does “to arrive” describe?', ['“the first”', '“He”', '“is”', 'nothing'], 'The infinitive describes “the first”: the first one to arrive.'),
    Q('Which has a dangling participle?', ['Running for the bus, my phone fell out.', 'Running for the bus, I dropped my phone.', 'I dropped my phone while running.', 'My phone fell as I ran.'], 'The phone wasn’t running! The sentence needs “I”.'),
    Q('Fix: “Covered in mud, Mum washed the dog.”', ['Mum washed the dog, which was covered in mud.', 'Covered in mud, Mum washes the dog.', 'Mum, covered in mud, washed the dog.', 'Covered in mud, the dog washed Mum.'], 'The dog was muddy, so the description must sit next to the dog.'),
    Q('Which is correct?', ['Having eaten lunch, we went for a walk.', 'Having ate lunch, we went for a walk.', 'Having eat lunch, we went for a walk.', 'Have eaten lunch, we went for a walk.'], 'Having + past participle (eaten).'),
    Q('Which verb is followed by -ing, NOT “to”?', ['avoid', 'decide', 'hope', 'promise'], 'Avoid + -ing. The others take to + verb.'),
    Q('Which verb is followed by “to”, NOT -ing?', ['refuse', 'finish', 'enjoy', 'mind'], 'Refuse + to. The others take -ing.'),
    Q('In “I heard him singing”, what is “singing”?', ['a participle describing “him”', 'a gerund as the subject', 'an infinitive', 'the main verb'], 'It describes what he was doing.'),
    Q('Which is correct?', ['Thank you for helping me.', 'Thank you for help me.', 'Thank you for to help me.', 'Thank you to helping me.'], 'After a preposition (for), use -ing.'),
    Q('In “To err is human”, what is “To err”?', ['an infinitive used as the subject', 'a gerund', 'a participle', 'a preposition phrase'], 'An infinitive can act as a noun, here the subject.')
  ], [
    D('I look forward to see you.', 'see', 'seeing', 'After the preposition “to” in “look forward to”, use -ing.'),
    D('He refused paying the fine.', 'paying', 'to pay', 'Refuse + to.'),
    D('The match was very excited.', 'excited', 'exciting', 'The match causes the feeling: exciting.'),
    D('Having wrote the letter, she posted it.', 'wrote', 'written', 'Having + past participle: written.'),
    D('She avoided to look at me.', 'to look', 'looking', 'Avoid + -ing.'),
    D('Thank you for invite me.', 'invite', 'inviting', 'After a preposition, use -ing.')
  ]);

  writing('w-persuasive', [1, 4, 8, 9, 10, 12, 13], [
    Q('Which reason is backed by evidence?', ['Reading helps vocabulary: one study found readers knew twice as many words.', 'Reading is good because it is good.', 'Reading is fun, I think.', 'Everybody likes reading.'], 'It gives a fact that proves the reason.'),
    Q('Which is an emotive word choice?', ['Helpless puppies are left alone in the cold.', 'Puppies are sometimes left outside.', 'There are dogs outside.', 'Some animals live outside.'], '“Helpless” and “alone in the cold” make the reader feel something.'),
    Q('Which is a call to action?', ['Switch off one light tonight, and start saving energy.', 'Energy is used every day.', 'Lights use electricity.', 'I like saving energy.'], 'It tells the reader exactly what to do.'),
    Q('Which linking phrase introduces the other side?', ['Some people argue that', 'Furthermore,', 'In conclusion,', 'Firstly,'], 'It signals what people who disagree might say.'),
    Q('Which opening grabs attention best?', ['Every minute, a forest the size of a football field disappears.', 'I am going to write about forests.', 'Forests are places with trees.', 'This is my essay.'], 'A shocking fact makes the reader want to read on.'),
    Q('Which is the weakest reason for “School should start later”?', ['Because I want to sleep in.', 'Teenagers’ body clocks make them sleepy early in the morning.', 'Tired students find it harder to concentrate.', 'Some schools that started later saw better results.'], 'It is only about what one person wants, with no evidence.'),
    Q('Which sentence uses “you” to draw the reader in?', ['You can help stop food waste today.', 'Food waste is a problem.', 'People waste food.', 'Food is wasted in many places.'], 'Speaking to the reader directly makes it personal.'),
    Q('Which word sounds most certain?', ['must', 'might', 'perhaps', 'could'], '“Must” shows you are sure.')
  ], [
    Q('Which is the strongest way to answer the other side? Topic: “Homework should be banned.”', ['Some say homework builds discipline, but discipline can be built through clubs and sport, without tiring children out.', 'Some people like homework, but they are wrong.', 'Homework is bad, so there is no other side.', 'Everyone agrees homework is bad.'], 'It admits the other view, then gives a reason it is weaker.'),
    Q('Which evidence best supports “Plastic bags should be banned”?', ['Plastic bags can take hundreds of years to break down and often end up in the sea.', 'Plastic bags come in many colours.', 'My friend doesn’t like plastic bags.', 'Plastic was invented a long time ago.'], 'It is a specific fact that shows harm.'),
    Q('What is wrong with this argument? “Everyone I know loves cricket, so cricket is the best sport.”', ['It uses a few people to make a claim about everyone.', 'It is too long.', 'It has no opinion.', 'It uses too many facts.'], 'A small group doesn’t prove something for the whole world.'),
    Q('What is wrong with this argument? “If we let kids have phones, soon they will never talk to anyone again.”', ['It jumps to an extreme result with no proof.', 'It gives too much evidence.', 'It answers the other side.', 'It has a call to action.'], 'It assumes the worst will happen without showing why.'),
    Q('Which order makes a persuasive piece strongest?', ['Opinion → reasons with evidence → other side answered → call to action', 'Call to action → opinion → nothing else', 'Other side → stop', 'Reasons → opinion at the very end only'], 'State your view, prove it, deal with objections, then tell the reader what to do.'),
    Q('Which reason should go LAST, for the most impact?', ['The strongest one', 'The weakest one', 'The shortest one', 'Any one; it doesn’t matter'], 'Readers remember what they read last.'),
    Q('Topic: “Children should learn to cook.” Which is the best rhetorical question?', ['Who doesn’t want to know they can feed themselves?', 'What is cooking?', 'Do you like rice?', 'Why do we have kitchens?'], 'It has an obvious answer that supports the argument.'),
    Q('Which sentence is a fact, not an opinion?', ['A litre of water weighs about one kilogram.', 'Water is the best drink.', 'Everyone should love water.', 'Water tastes amazing.'], 'It can be checked and proved.'),
    Q('Why might a writer say “most” instead of “all”?', ['It is more accurate, so readers trust the writer.', 'It sounds weaker on purpose to lose.', 'It is shorter.', 'It is a rhetorical question.'], 'Overclaiming makes readers doubt you; accuracy builds trust.'),
    Q('Which is the best evidence to persuade parents about more sports time?', ['Doctors recommend an hour of activity a day, and most children get less at school.', 'Sports are fun.', 'I am good at football.', 'Many famous people play sport.'], 'It uses an expert and a comparison relevant to parents.'),
    Q('Which conclusion is weakest?', ['That’s all I have to say.', 'So let’s make every day a reading day: open a book tonight.', 'The choice is ours: plant a tree, and our city will breathe.', 'If we act now, the river can be clean again by next summer.'], 'It adds nothing and gives no final push.'),
    Q('Which technique is this? “Clean streets. Clean air. Clean future.”', ['repetition', 'counter-argument', 'statistics', 'question'], 'Repeating a word makes the message stick.'),
    Q('A writer gives three reasons and no evidence. What is the best fix?', ['Add a fact or example to each reason.', 'Add more reasons with no evidence.', 'Add more exclamation marks.', 'Make it shorter.'], 'Reasons need proof to persuade.'),
    Q('Which sentence uses a statistic?', ['Three out of four students said they read more over the holidays.', 'Lots of students read.', 'Reading is popular.', 'Most people probably read.'], 'A statistic is a number from research.'),
    Q('Which is persuasive but fair?', ['Some say it is too expensive, but it saves money in the long run.', 'Only silly people think it is expensive.', 'It is perfect and has no problems at all.', 'Nobody could ever disagree.'], 'Fair arguments admit the other side and answer it.')
  ], [
    D('Everyone in the world agrees that school should be shorter.', 'Everyone in the world agrees', 'Many students and some teachers believe', 'Avoid claims you can’t prove.'),
    D('Homework is bad. Homework is bad. Homework is bad.', 'Homework is bad. Homework is bad. Homework is bad.', 'Homework is bad: it tires us, cuts play time and causes stress.', 'Repeating words is not a reason. Give real reasons.'),
    D('My best reason comes first, and then the weak ones.', 'My best reason comes first, and then the weak ones.', 'Build up to my strongest reason at the end.', 'End on the strongest reason.'),
    D('If we don’t ban sweets, everyone will be ill forever.', 'everyone will be ill forever', 'more children may have tooth decay', 'Don’t exaggerate: say what the evidence shows.'),
    D('Some people say parks cost money. That is all.', 'That is all.', 'But healthy, happy citizens save far more.', 'If you raise the other side, answer it.'),
    D('Thank you for reading my essay about trees.', 'Thank you for reading my essay about trees.', 'Plant one tree this year, and watch your street change.', 'End with a call to action, not a thank-you.')
  ], { prompt: 'Write a balanced but persuasive speech (250+ words): “Should school be open all year with shorter holidays?” Pick a side. Give 3 reasons with evidence. Give the strongest argument for the OTHER side in full, then answer it. End with a call to action.',
    checklist: ['Clear opinion in the first two sentences', '3 reasons, each with evidence or an example', 'Strongest reason saved for last', 'The other side’s best argument explained fairly', 'That argument answered with a reason', 'A rhetorical question and a call to action'], min: 250 });

  writing('w-summary', [1, 2, 3, 6, 11], [
    Q('Which is the best summary of: “Ravi lost his bag at the station. He searched everywhere. Finally, a guard handed it to him.”', ['Ravi lost his bag at the station, and a guard returned it.', 'Ravi searched everywhere.', 'There was a guard.', 'Ravi had a bag and it was nice.'], 'It covers the problem and how it was solved.'),
    Q('Original: “The children were extremely delighted with the gift.” Which is in your own words?', ['The children loved the present.', 'The children were extremely delighted with the gift.', 'The gift was extremely delighted.', 'Children gift delighted.'], 'Same meaning, different words.'),
    Q('Which would you KEEP in a summary of a recipe for tea?', ['Boil water, add tea leaves and milk, then strain.', 'The cup was blue.', 'My aunt likes tea.', 'It was a sunny day.'], 'The steps are the key points.'),
    Q('A paragraph has 6 sentences. A summary of it might have…', ['1 or 2 sentences', '6 sentences', '10 sentences', 'only the title'], 'A summary is much shorter.'),
    Q('Which word could replace a list: “apples, mangoes, bananas and grapes”?', ['fruit', 'apples', 'food items like apples', 'things'], 'Use one group word instead of a list.'),
    Q('Which word could replace “cars, buses, trains and bikes”?', ['transport', 'cars', 'roads', 'travelling things like buses'], 'A group word keeps the summary short.'),
    Q('Which belongs in a summary of a news report about a flood?', ['Heavy rain flooded the town, and 200 families moved to safety.', 'The reporter wore a red jacket.', 'I felt sad watching it.', 'Rain is made of water.'], 'What happened and its main effect.'),
    Q('Which is NOT a rule for summaries?', ['Add your own opinion at the end.', 'Use your own words.', 'Keep only key points.', 'Keep it short.'], 'A summary leaves opinions out.'),
    Q('What should you do with examples in a summary?', ['Usually leave them out.', 'Copy all of them.', 'Add more examples.', 'Put them first.'], 'Examples support points; the summary keeps just the points.'),
    Q('Which summary of “Cinderella” is best?', ['A kind girl, mistreated by her family, marries a prince after he finds her by a glass slipper.', 'There is a pumpkin.', 'Cinderella has a stepmother.', 'Cinderella is a story I like.'], 'It covers the beginning, problem and ending.')
  ], [
    Q('Which is the best short summary? “Bees visit flowers to collect nectar. As they move, pollen sticks to them and moves to other flowers. This helps plants make seeds. Without bees, many crops would fail.”', ['Bees spread pollen while collecting nectar, helping plants make seeds; without them, many crops would fail.', 'Bees visit flowers.', 'Bees are yellow and black, and some sting.', 'Without bees, crops would fail, and pollen sticks to them as they move, and they collect nectar.'], 'It keeps the cause, the effect and the importance in a short sentence.'),
    Q('Which detail would you cut first from a summary of a passage on volcanoes?', ['The writer visited one once on holiday.', 'Volcanoes form where hot rock rises.', 'Eruptions can destroy towns.', 'Ash can block sunlight.'], 'A personal aside is not a key point.'),
    Q('Original: “Due to the fact that the bus was late, the students were unable to reach school on time.” Best shortened version?', ['The late bus made the students late.', 'Due to the fact the bus was late, students could not reach school on time.', 'The bus was there.', 'Students reached school.'], 'Cut the wordy phrases and keep the meaning.'),
    Q('Which summary changes the meaning? Original: “Some scientists think the dinosaurs died out after a huge asteroid hit Earth.”', ['Scientists have proved an asteroid killed the dinosaurs.', 'Some scientists believe an asteroid wiped out the dinosaurs.', 'A big asteroid may have ended the dinosaurs, some scientists say.', 'Some experts link the dinosaurs’ end to an asteroid.'], '“Some think” is not “proved”: the summary must keep the writer’s certainty level.'),
    Q('Which is the best summary of a story’s ending? “After weeks of practice, Anu’s team lost the final by one point, but she smiled because she had scored her first goal.”', ['Anu’s team narrowly lost the final, but she was happy to score her first goal.', 'Anu practised.', 'The team lost.', 'Anu scored and everyone was sad and happy and it was the final.'], 'It keeps both the result and Anu’s feeling.'),
    Q('Two paragraphs: one on why forests matter, one on how they are being cut down. What is the best one-line summary?', ['Forests are vital, yet they are being destroyed.', 'Forests have trees.', 'People cut down trees.', 'Forests matter.'], 'A good summary links both paragraphs.'),
    Q('Which is the best title-summary for a passage on how phones affect sleep?', ['Screens Before Bed Steal Our Sleep', 'Phones', 'My Phone Is New', 'Night-time'], 'It states the main idea in a few words.'),
    Q('A passage gives 4 tips for saving water. A good summary should…', ['mention that it gives tips to save water and name the key ones briefly', 'copy all four tips in full', 'give your own tips', 'only say “water”'], 'State the main idea and the key points, briefly.'),
    Q('Original: “He was not unhappy with the result.” What does it mean, in your own words?', ['He was fairly pleased with the result.', 'He was very sad.', 'He hated the result.', 'He did not see the result.'], '“Not unhappy” means quite happy.'),
    Q('Which summary has an opinion sneaking in?', ['The brave and wonderful firefighters saved the family.', 'Firefighters rescued the family from the fire.', 'A family was saved from a fire by firefighters.', 'Firefighters got the family out safely.'], '“Brave and wonderful” is the writer’s own view.'),
    Q('Which is the main idea, not a key point? Passage on the Moon.', ['The Moon affects life on Earth in several ways.', 'The Moon causes tides.', 'Moonlight helps some animals hunt.', 'The Moon steadies Earth’s tilt.'], 'The other three are points that support it.'),
    Q('A 300-word article must become a 50-word summary. What do you cut?', ['examples, repeated ideas, quotes and descriptions', 'the main idea', 'the key points', 'the ending result'], 'Keep the main idea and key points; cut the rest.'),
    Q('Which is the best summary of an argument? “Some say zoos are cruel. Others say they save endangered animals. The writer believes good zoos do more good than harm.”', ['The writer weighs both views and concludes good zoos help more than they harm.', 'Zoos are cruel.', 'Zoos save animals.', 'There are animals in zoos.'], 'It shows both sides and the writer’s conclusion.'),
    Q('Which link word helps join two key points in a short summary?', ['while', 'for example', 'in my opinion', 'once upon a time'], '“While” joins two ideas in one sentence.'),
    Q('What is the biggest mistake in this summary? “The story is about a boy. He is called Raj. Raj has a dog. The dog is called Spot. Spot runs away. Raj finds Spot.”', ['Too many short, choppy sentences: it should be joined into one.', 'It has an opinion.', 'It is too short.', 'It leaves out the ending.'], 'Better: “Raj finds his dog, Spot, after it runs away.”')
  ], [
    D('Bees, which are small, buzzy, yellow and black, carry pollen.', ', which are small, buzzy, yellow and black,', '', 'Cut description that isn’t a key point.'),
    D('The article proves that all children hate maths.', 'proves that all children hate maths', 'says some children find maths hard', 'Don’t change how certain the writer was.'),
    D('The heroic and amazing doctor saved the patient.', 'heroic and amazing ', '', 'Leave your opinions out of a summary.'),
    D('Riya bought apples, mangoes, grapes, bananas and plums.', 'apples, mangoes, grapes, bananas and plums', 'fruit', 'Replace a list with a group word.'),
    D('Due to the fact that it rained, the match was cancelled.', 'Due to the fact that', 'Because', 'Cut wordy phrases.'),
    D('The story, which I really enjoyed, is about a lost kite.', ', which I really enjoyed,', '', 'Your opinion doesn’t belong in a summary.')
  ], { prompt: 'Choose an article or chapter you’ve read recently (name it). Write TWO summaries: first one of about 80–100 words, then the same text in exactly ONE sentence of no more than 25 words. Both must use your own words and give no opinions.',
    checklist: ['Names the text', 'Long summary: main idea plus 3 key points', 'Own words, no copied phrases', 'No opinions or describing words added', 'One-sentence summary of 25 words or fewer', 'The one sentence still covers the main idea'], min: 100 });

  writing('w-sentence-craft', [1, 4, 9, 10, 13], [
    Q('Combine: “The dog barked. The dog was hungry.”', ['The hungry dog barked.', 'The dog barked the dog was hungry.', 'The dog barked, the dog was hungry.', 'Barked the dog hungry.'], 'Turn one sentence into an adjective.'),
    Q('Which opener shows how something was done?', ['Quietly, she closed the door.', 'She closed the door.', 'The door was closed.', 'Door closed.'], 'An -ly adverb shows how.'),
    Q('Which sentence starts with a time opener?', ['Before dawn, the farmer was already working.', 'The farmer worked before dawn.', 'Working, the farmer was tired.', 'The farmer was working.'], '“Before dawn” tells when.'),
    Q('Combine using “who”: “My aunt lives in Goa. She runs a bakery.”', ['My aunt, who lives in Goa, runs a bakery.', 'My aunt who lives, in Goa runs a bakery.', 'My aunt lives in Goa who runs a bakery.', 'Who lives in Goa my aunt runs a bakery.'], 'The “who” part sits right after the person, with commas.'),
    Q('Which is a compound sentence?', ['It was late, so we went home.', 'We went home.', 'Late at night.', 'Going home.'], 'Two full sentences joined by “so”.'),
    Q('Combine: “It was raining. We played inside.”', ['Because it was raining, we played inside.', 'It was raining we played inside.', 'Raining, playing inside.', 'We played inside it was raining.'], 'Join cause and effect with “because”.'),
    Q('Which opener uses an -ed word?', ['Exhausted, the runners sat down.', 'The runners sat down, exhausted by the race and the heat of the sun.', 'They sat.', 'Runners were exhausted.'], 'An -ed word at the start, then a comma.'),
    Q('What makes this sentence better? “The cat sat.”', ['Add detail: The old grey cat sat by the warm stove.', 'Add more full stops.', 'Make it shorter.', 'Change “cat” to “it”.'], 'Detail paints a picture.'),
    Q('Which sentence uses a simile as an opener?', ['Like a rocket, the boy shot off the starting line.', 'The boy ran fast.', 'The boy was a rocket.', 'Fast, the boy ran.'], '“Like a rocket” compares him to a rocket.'),
    Q('Which is a complex sentence (with a main and a dependent part)?', ['When the bell rang, everyone cheered.', 'Everyone cheered.', 'The bell rang and everyone cheered.', 'Bell, cheering.'], '“When the bell rang” can’t stand alone.')
  ], [
    Q('Combine into ONE sentence with no “and”: “The girl was tired. She kept running. She wanted to finish.”', ['Though tired, the girl kept running, determined to finish.', 'The girl was tired and she kept running and she wanted to finish.', 'Tired. Running. Finish.', 'The girl was tired she kept running she wanted to finish.'], 'A short contrast opener and an -ed phrase join three ideas smoothly.'),
    Q('Which sentence has a dangling opener?', ['Running down the hill, my hat flew off.', 'Running down the hill, I lost my hat.', 'As I ran down the hill, my hat flew off.', 'My hat flew off as I ran down the hill.'], 'The hat wasn’t running! The opener must describe the subject.'),
    Q('Which rewrite builds the most tension?', ['The door creaked. Footsteps. Then nothing.', 'The door creaked and there were footsteps and then there was nothing.', 'The door creaked open slowly and there were also footsteps.', 'There was a door, and it creaked, and footsteps came.'], 'Short, broken sentences slow the reader and build suspense.'),
    Q('Which sentence is a run-on?', ['It was cold we stayed inside.', 'It was cold, so we stayed inside.', 'It was cold; we stayed inside.', 'Because it was cold, we stayed inside.'], 'Two sentences jammed together with nothing joining them.'),
    Q('Which sentence uses a semicolon correctly?', ['The sun set; the sky turned pink.', 'The sun; set the sky turned pink.', 'The sun set; and pink.', 'The; sun set.'], 'A semicolon joins two full, closely linked sentences.'),
    Q('Which is a fragment (not a full sentence)?', ['Although we tried our best.', 'We tried our best.', 'We tried, but we lost.', 'Although we tried, we lost.'], '“Although…” needs a main clause to finish it.'),
    Q('Which paragraph has the best rhythm?', ['The storm grew louder. Trees bent and groaned as the wind tore through the valley. Then, silence.', 'The storm grew. The trees bent. The wind blew. It stopped.', 'The storm grew louder and the trees bent and the wind blew through the valley and then it was silent.', 'Storm. Trees. Wind. Silence.'], 'Short, long, then very short: the variety keeps the reader alert.'),
    Q('Combine: “The castle was old. The castle stood on a hill. Nobody had visited it for years.”', ['The old castle on the hill had not been visited for years.', 'The castle was old and stood on a hill and nobody visited.', 'Old castle, hill, years.', 'The castle, old, hill, years, nobody.'], 'Fold details into one smooth sentence.'),
    Q('Which opener changes the focus to WHERE?', ['Deep in the forest, a wolf howled.', 'A wolf howled deep in the forest.', 'Howling, a wolf was in the forest.', 'The wolf howled.'], 'Starting with the place puts it first in the reader’s mind.'),
    Q('Why might a writer use “Silence.” as a sentence on its own?', ['To create a dramatic pause', 'Because they forgot the verb', 'To make the writing longer', 'To start a list'], 'A one-word sentence stops the reader for effect.'),
    Q('Which sentence uses a colon well?', ['She had one wish: to see the sea.', 'She had: one wish to see the sea.', 'She: had one wish.', 'One: wish she had.'], 'A colon introduces what the first part promises.'),
    Q('Which revision removes repetition best? “The boy ran. The boy jumped. The boy fell.”', ['The boy ran, jumped and fell.', 'The boy ran. He jumped. The boy fell.', 'Ran the boy, jumped the boy.', 'The boy ran, the boy jumped, the boy fell.'], 'One subject, three verbs in a list.'),
    Q('Which is the best way to make “The man walked” more precise?', ['The old man shuffled.', 'The man walked very much.', 'The man did walking.', 'The man walked walked.'], 'A precise verb (“shuffled”) shows how he walked.'),
    Q('Which opener is an -ing opener with the correct subject after it?', ['Peering through the window, Sam saw a light.', 'Peering through the window, a light was seen.', 'Peering through the window, the light shone.', 'Peering, window, light.'], 'Sam is the one peering, so Sam comes right after the comma.'),
    Q('Which is the best way to vary: “I opened the box. I saw a key. I picked it up.”', ['Opening the box, I spotted a key and picked it up.', 'I opened the box and I saw a key and I picked it up.', 'I opened. I saw. I picked.', 'Box opened key saw picked up.'], 'An -ing opener plus one joined verb removes the repeated “I”.')
  ], [
    D('Walking into the room, the smell of cake hit me.', 'the smell of cake hit me', 'I smelled cake', 'The smell wasn’t walking: put the person after the opener.'),
    D('We were late we missed the bus.', 'late we', 'late, so we', 'Join two sentences with a comma and a joining word.'),
    D('Because the shop was shut.', 'Because the shop was shut.', 'Because the shop was shut, we went home.', 'A “because” part needs a main clause.'),
    D('The tree was tall and the tree was old and the tree was green.', 'and the tree was old and the tree was green', ', old and green', 'Join the describing words instead of repeating.'),
    D('She had one dream; to fly.', 'dream; to fly', 'dream: to fly', 'Use a colon before what the first part promises.'),
    D('Slowly the boy, crept, up the stairs.', 'the boy, crept, up', 'the boy crept up', 'Only the opener needs a comma: “Slowly, the boy crept up the stairs.”')
  ], { prompt: 'Write a tense scene (180+ words): a power cut during a storm. Use 5 different openers (time, place, -ing, -ed, -ly), one semicolon, one colon, and two one-word or two-word sentences for drama. No sentence may start with “I” more than twice.',
    checklist: ['5 different openers (time, place, -ing, -ed, -ly)', 'One correct semicolon', 'One correct colon', 'Two very short dramatic sentences', 'At least two complex sentences (when/because/although…)', 'No run-ons and no dangling openers'], min: 180 });

  writing('w-informational', [1, 5, 8, 11, 13, 14, 15], [
    Q('Which sentence is written in a formal, factual style?', ['The Nile is about 6,650 km long.', 'The Nile is super, super long!', 'I reckon the Nile is pretty long.', 'The Nile is way longer than you think.'], 'Facts, numbers and no chatty words.'),
    Q('Which is the best subheading for a section about what owls eat?', ['Diet', 'Owls Are Cool', 'Night', 'My Favourite Bird'], 'A short subheading that names the section’s topic.'),
    Q('Which is a technical word in a report on the human body?', ['circulation', 'stuff', 'thing', 'bit'], 'Technical words are exact subject words.'),
    Q('Which linking word shows sequence in an explanation?', ['Next,', 'However,', 'In my opinion,', 'Although'], '“Next” shows the order of steps.'),
    Q('Which belongs in a report on the Moon, not a story?', ['The Moon takes about 27 days to orbit Earth.', 'One night, the Moon winked at me.', 'I flew to the Moon in my dream.', 'The Moon was lonely and sad.'], 'A report gives facts.'),
    Q('Which feature helps readers find information quickly?', ['subheadings', 'dialogue', 'rhyme', 'a cliffhanger'], 'Subheadings divide a report into clear sections.'),
    Q('Which sentence explains a cause?', ['Because the Earth tilts, we have seasons.', 'There are four seasons.', 'Summer is hot.', 'I like winter.'], '“Because” gives the reason.'),
    Q('What is a caption?', ['A short line that explains a picture', 'The first line of a story', 'The writer’s name', 'A long paragraph'], 'A caption sits under a picture or diagram.')
  ], [
    Q('Which sentence explains a chain of causes best?', ['When forests are cut, soil washes away, so rivers fill with mud and fish die.', 'Forests are cut. Fish die.', 'Fish are in rivers and forests have trees.', 'Cutting forests is bad.'], 'It links each cause to its effect, step by step.'),
    Q('Which is the best order for a report on frogs?', ['Introduction → Appearance → Habitat → Diet → Life cycle → Conclusion', 'Conclusion → Diet → Introduction', 'Life cycle → Introduction → Appearance → Conclusion → Diet', 'Diet only'], 'Start broad, group facts into sections, then sum up.'),
    Q('Which sentence would you move to a different section? Section: “Habitat”. “Frogs live near ponds and streams. They need damp places. Frogs eat insects. Some frogs live in trees.”', ['Frogs eat insects.', 'Frogs live near ponds and streams.', 'They need damp places.', 'Some frogs live in trees.'], 'Eating belongs in the “Diet” section.'),
    Q('Which is more precise for a report?', ['Blue whales can grow to 30 metres long.', 'Blue whales are really really big.', 'Blue whales are huge, like massive.', 'Blue whales are bigger than lots of things.'], 'An exact number is clearer than vague words.'),
    Q('Which rewrite is most formal? “Loads of people reckon recycling is a good idea.”', ['Many people believe recycling is beneficial.', 'Loads of folks think recycling rocks.', 'Lots of people say recycling is cool.', 'People reckon recycling is good.'], 'Formal words: many, believe, beneficial.'),
    Q('Which is a generalisation that needs checking?', ['All snakes are poisonous.', 'Some snakes are venomous.', 'Cobras are found in India.', 'Snakes shed their skin.'], '“All” is too strong and not true.'),
    Q('Which conclusion is best for a report on recycling?', ['Recycling saves resources and reduces waste, so it plays a key role in protecting the planet.', 'The end.', 'That is all about recycling.', 'I like recycling a lot.'], 'It sums up the key points in one sentence.'),
    Q('Which sentence uses the passive voice to sound impersonal, as reports often do?', ['The water is heated until it boils.', 'I heat the water until it boils.', 'You heat the water until it boils.', 'We heated our water yesterday.'], 'Passive: the action matters, not who does it.'),
    Q('In an explanation of how a volcano erupts, which step comes FIRST?', ['Magma forms deep underground.', 'Lava flows down the side.', 'Ash falls on nearby towns.', 'The eruption ends.'], 'Explanations follow the real order of events.'),
    Q('Which is the best way to introduce a technical word?', ['Plants make food by photosynthesis, using sunlight, water and air.', 'Photosynthesis.', 'Plants do photosynthesis which is a word.', 'Look up photosynthesis.'], 'Use the word and explain it in the same sentence.'),
    Q('Which detail is NOT relevant in a report on the Sun?', ['My cousin got sunburnt last summer.', 'The Sun is a star.', 'The Sun gives Earth light and heat.', 'The Sun is about 150 million km away.'], 'A personal story doesn’t belong in a factual report.'),
    Q('Which phrase shows an effect?', ['This leads to', 'For example,', 'In addition,', 'Firstly,'], '“This leads to” shows what happens as a result.'),
    Q('Which is the best use of a diagram in a report on the water cycle?', ['Arrows showing evaporation, condensation and rain in a loop', 'A picture of a holiday by the sea', 'A drawing of a happy cloud with a face', 'A list of rivers'], 'It shows the process clearly.'),
    Q('A report says “Scientists think dinosaurs may have had feathers.” Why “may”?', ['Because it isn’t fully proved yet.', 'Because the writer is unsure how to spell it.', 'To make it sound like a story.', 'Because dinosaurs are funny.'], 'Careful writers show how certain the facts are.'),
    Q('Which sentence compares two facts clearly?', ['Cheetahs run faster than lions but tire more quickly.', 'Cheetahs and lions are cats and run.', 'Lions are good, cheetahs are good.', 'Cheetahs, lions, fast.'], 'It compares speed and stamina in one clear sentence.')
  ], [
    D('Volcanoes are super scary and totally awesome.', 'super scary and totally awesome', 'openings in the Earth’s crust where magma escapes', 'Reports use facts, not chatty opinions.'),
    D('Frogs lay eggs in water. Then I saw tadpoles in my pond.', 'Then I saw tadpoles in my pond.', 'The eggs hatch into tadpoles.', 'Keep personal stories out of reports.'),
    D('All birds can fly.', 'All birds', 'Most birds', 'Penguins and ostriches can’t fly: avoid false generalisations.'),
    D('The blue whale is very very big.', 'very very big', 'up to 30 metres long', 'Give a precise fact.'),
    D('Rain forms when clouds get tired of holding water.', 'get tired of holding water', 'become too heavy with water droplets', 'Explanations use scientific causes, not story language.'),
    D('In conclusion, the heart has four chambers, and also cats purr.', ', and also cats purr', '', 'A conclusion sums up only the report’s topic.')
  ], { prompt: 'Write an explanation report (220+ words): “How does the water we drink reach our taps?” Use an introduction, at least 3 subheadings, the steps in the right order, cause-and-effect links, at least 3 technical words explained, and a conclusion. Draw and label one diagram.',
    checklist: ['An introduction that says what the report explains', 'At least 3 subheadings', 'Steps in the right order', 'At least 3 cause-and-effect links (so, because, this leads to)', '3 technical words, each explained', 'Formal, present tense, with a conclusion and a labelled diagram'], min: 220 });

  lang('w-letters', [1, 3, 5, 6, 7, 8, 12], [
    Q('Which is the correct order at the top of a formal letter?', ['Sender’s address, date, receiver’s address, subject, greeting', 'Greeting, date, subject', 'Subject, greeting, sender’s address', 'Date, sign-off, greeting'], 'Addresses and date come first, then subject and greeting.'),
    Q('Which sentence suits an informal letter to a friend?', ['You won’t believe what happened at the zoo!', 'I am writing to inform you of an incident.', 'I would be grateful for a prompt reply.', 'Please find enclosed the form.'], 'Friendly and chatty suits an informal letter.'),
    Q('Which is the clearest purpose sentence for a letter to the library?', ['I am writing to ask whether the library could open on Sundays.', 'Hi, it’s me.', 'Libraries are nice.', 'I have some things to say.'], 'It says exactly why you are writing.'),
    Q('Which word is too informal for a formal letter?', ['gonna', 'request', 'grateful', 'regarding'], '“Gonna” is slang.'),
    Q('Which sign-off suits an email to your teacher?', ['Regards,', 'Love,', 'Cheers mate,', 'Bye!!!'], '“Regards” is polite and works for emails.'),
    Q('Which is the best subject line for a complaint about a late parcel?', ['Complaint: Order #4521 not delivered', 'Hello', 'Help!!!', 'Something happened'], 'Clear, short and specific.'),
    Q('Which is more polite?', ['Could you please let me know the timings?', 'Tell me the timings.', 'What are the timings, then?', 'Timings now.'], 'A polite request uses “could you please”.'),
    Q('In which letter would you write “Through the columns of your newspaper…”?', ['A letter to the editor', 'A letter to your grandmother', 'A thank-you note to a friend', 'A birthday card'], 'It is a formal phrase used in letters to newspapers.')
  ], [
    Q('Which paragraph order suits a complaint letter?', ['What happened → why it is a problem → what you want done', 'What you want done → nothing else', 'Thank you → goodbye', 'Your hobbies → the problem'], 'Explain, show the effect, then request action.'),
    Q('Which request is firm but polite?', ['I would appreciate a full refund within seven days.', 'Give me my money back now!', 'Maybe you could perhaps refund me if you like?', 'Refund or else.'], 'Clear about what and when, while staying polite.'),
    Q('Which sentence gives evidence in a complaint?', ['The order, placed on 2 December, arrived on 15 December with a cracked screen.', 'Your service is terrible.', 'I am very angry.', 'Everyone hates your shop.'], 'Dates and facts make a complaint convincing.'),
    Q('Which is wrong in a formal letter?', ['I’m writing ’cause the bus is always late.', 'I am writing because the bus is often late.', 'The bus has been late on six occasions this month.', 'I request that the timings be reviewed.'], 'Contractions and slang (“’cause”) are too informal.'),
    Q('You write “Dear Sir/Madam” to the manager of a shop. Which sign-off?', ['Yours faithfully,', 'Yours sincerely,', 'Love,', 'Your friend,'], 'Unknown name: Yours faithfully.'),
    Q('You write to “Mrs Rao”, the principal. Which sign-off?', ['Yours sincerely,', 'Yours faithfully,', 'Lots of love,', 'Cheers,'], 'Named person: Yours sincerely.'),
    Q('Which sentence would you cut from a formal letter to the council about potholes?', ['By the way, my dog is called Bruno.', 'There are six large potholes on MG Road.', 'Two cyclists fell last week.', 'I request that the road be repaired urgently.'], 'It is not relevant to the purpose.'),
    Q('Which rewrite makes this more formal? “Thanks a ton for the help!”', ['Thank you very much for your help.', 'Thanks loads!', 'Ta for the help.', 'Thx!'], 'Full words, no slang.'),
    Q('What tone suits a letter to the editor about unsafe roads?', ['concerned but polite', 'angry and rude', 'jokey and casual', 'sad and dramatic'], 'Stay serious and polite to be taken seriously.'),
    Q('Which is the best closing line for a formal request?', ['I look forward to hearing from you.', 'Bye for now!', 'Write back soon, OK?', 'See ya!'], 'A polite formal ending.'),
    Q('Which does a posted formal letter need that an email does NOT?', ['The receiver’s postal address', 'A greeting', 'A sign-off', 'A clear purpose'], 'An email goes to an email address, so the postal address isn’t needed.'),
    Q('Which suggestion is most practical in a letter about litter?', ['Placing more bins near the bus stop and emptying them daily.', 'Banning all people from the park.', 'Asking everyone to be nicer.', 'Building a new city.'], 'Specific and doable.'),
    Q('An informal email to a friend asking them to sign a petition. Best opening?', ['Hey Aditi! Got a minute to help save our park?', 'Dear Madam, I hereby request your signature.', 'To whom it may concern,', 'Respected Sir,'], 'Friendly and to the point for a friend.'),
    Q('Which sentence uses the passive to stay polite in a complaint?', ['The parcel was delivered to the wrong address.', 'You sent my parcel to the wrong place, you fool.', 'Your driver messed up.', 'Somebody totally failed.'], 'The passive states the fact without attacking anyone.'),
    Q('Which detail is missing? “Dear Sir, I want to complain about the bus. Yours faithfully, Ravi.”', ['What exactly happened and what he wants done', 'A greeting', 'A sign-off', 'His name'], 'The body must explain the problem and the request.')
  ], [
    D('Dear Mr Sharma, … Yours faithfully,', 'Yours faithfully', 'Yours sincerely', 'A named person takes “Yours sincerely”.'),
    D('I am writing to complain, and also my birthday is next week.', ', and also my birthday is next week', '', 'Keep only what serves the purpose.'),
    D('Your shop is the worst and you should be ashamed.', 'Your shop is the worst and you should be ashamed.', 'I was disappointed with the quality of the item.', 'Stay polite in a formal complaint.'),
    D('I can’t believe the road’s still broken.', 'can’t believe the road’s', 'am concerned that the road is', 'Avoid contractions and emotional language in formal letters.'),
    D('Please fix it sometime.', 'sometime', 'within two weeks', 'Give a clear time for the action.'),
    D('Respected Sir, Hiya! Hope you’re good.', 'Hiya! Hope you’re good.', 'I hope this letter finds you well.', 'Match the greeting’s formality.')
  ]);

  lang('w-notice', [2, 4, 5, 6, 7, 8, 9], [
    Q('Which heading is best for a notice about a lost watch?', ['LOST: WRIST WATCH', 'Hello everyone', 'A sad day', 'Please read this'], 'Short, clear and in capitals.'),
    Q('Which sentence is too chatty for a notice?', ['Hey guys, come along, it’ll be super fun!', 'All students are invited to attend.', 'Entry is free.', 'Students may register with the class teacher.'], 'Notices are formal and brief.'),
    Q('Where does the date go on a school notice?', ['Near the top, below the school name and NOTICE', 'At the very end only', 'Inside the heading', 'Nowhere'], 'School name, NOTICE, date, then heading.'),
    Q('Which detail must a notice for a sale include?', ['Where and when the sale is', 'Who started the idea', 'What the weather will be', 'How the writer feels'], 'Readers need place and time.'),
    Q('Which notice body is complete?', ['A drawing competition will be held on 20 December at 10 a.m. in the hall. Bring your own colours. Contact Riya (Class 7) to register.', 'There is a competition. Come.', 'Drawing is fun. Everyone should draw.', 'Competition soon. Details later.'], 'It gives what, when, where, what to bring and who to contact.'),
    Q('Who usually signs a school club notice?', ['The secretary or captain, with their post', 'A parent', 'Nobody', 'The whole class'], 'Name and post show who issued it.'),
    Q('Which word is best in a notice? “Students ___ to bring their ID cards.”', ['are requested', 'should maybe', 'gotta', 'wanna'], 'A polite, formal passive.'),
    Q('Which is the best reason to put a notice in a box?', ['So it stands out and is easy to read', 'To make it longer', 'Because it is a letter', 'So nobody sees it'], 'A boxed notice is neat and noticeable.')
  ], [
    Q('A notice says: “The match is on Friday.” Which detail is most needed?', ['the time and the place', 'who will win', 'the weather', 'the players’ favourite food'], 'Without time and place, nobody can come.'),
    Q('Which notice body has a problem? “A science quiz will be held on 12 January at 3 p.m. in the lab. Teams of three. Register by 8 January.”', ['It doesn’t say who to contact to register.', 'It has no date.', 'It has no place.', 'It is too long.'], 'Readers need to know who to register with.'),
    Q('Which heading suits a notice changing a venue?', ['CHANGE OF VENUE: ANNUAL DAY REHEARSAL', 'Rehearsal', 'Important!!!', 'Read me'], 'It says exactly what changed and for what.'),
    Q('About how many words is a good notice body?', ['about 50', 'about 5', 'about 300', 'about 1,000'], 'Short enough to read at a glance, long enough for all the details.'),
    Q('Which sentence suits a “postponed” notice?', ['Due to heavy rain, the sports day scheduled for 15 December has been postponed to 22 December.', 'Sports day is not happening, sorry.', 'It might rain, so maybe no sports day.', 'Sports day is later, sometime.'], 'Gives the reason, the old date and the new date.'),
    Q('Which is the best way to give rules in a notice?', ['Short, clear points: “Entry by ID card only. No food in the hall.”', 'A long story about why rules matter', 'Questions to the reader', 'A poem'], 'Notices give brief, clear points.'),
    Q('Which notice is for a found item and keeps it safe?', ['FOUND: A gold ring near the canteen. The owner may collect it from the office after describing it.', 'FOUND: Gold ring, here it is, come take it.', 'Someone lost a ring, haha.', 'Ring found. Mine now.'], 'Asking the owner to describe it stops the wrong person claiming it.'),
    Q('Why are notices often written in the passive?', ['To sound formal and focus on the action, not the writer', 'Because it is shorter', 'To tell a story', 'To show feelings'], '“Students are informed…” focuses on the message.'),
    Q('Which detail is NOT needed in a notice for a school trip?', ['What the writer had for breakfast', 'Date and time of leaving', 'Cost and last date to pay', 'What to carry'], 'Only include what readers need.'),
    Q('Which is the correct order inside the body?', ['What → when → where → who can take part → how to register', 'How to register → nothing else', 'Feelings → jokes → date', 'Signature → heading → date'], 'Follow the 5 Ws, then the action.'),
    Q('What makes a notice heading weak?', ['It is vague, like “Something Important”', 'It is in capitals', 'It names the event', 'It is short'], 'A heading must tell readers what the notice is about.'),
    Q('Which notice body is the most concise?', ['The library will remain closed on 24 December for stocktaking.', 'We would like to let all of you know that the library, which is where books are, will not be open on 24 December because we are counting books.', 'Library. Closed. Maybe.', 'Closing of library, books, counting, 24th.'], 'All the facts, in the fewest clear words.'),
    Q('A notice must tell readers what to DO. Which line does that?', ['Interested students should give their names to the class monitor by Monday.', 'The event will be fun.', 'Many students attended last year.', 'The hall is large.'], 'It gives a clear action and deadline.'),
    Q('Which is the best date format for a school notice?', ['16 December 2026', 'the 16th-ish', 'soon', 'next week maybe'], 'A full, exact date.'),
    Q('Which notice would go to the whole school, not one class?', ['ANNUAL SPORTS DAY', 'CLASS 6B HOMEWORK REMINDER', 'TEAM BLUE PRACTICE CHANGE', 'MATHS GROUP 2 ROOM CHANGE'], 'An event for everyone goes to the whole school.')
  ], [
    D('Hey everyone! The quiz is happening, yay!', 'Hey everyone! The quiz is happening, yay!', 'All students are informed that an inter-house quiz will be held.', 'Notices are formal.'),
    D('The meeting is on Friday. Be there.', 'on Friday. Be there.', 'on Friday, 18 December, at 2 p.m. in Room 5.', 'Give the date, time and place.'),
    D('FOUND: A phone. Come and get it.', 'Come and get it.', 'The owner may collect it from the office after describing it.', 'Keep found items safe from the wrong person.'),
    D('SPORTS DAY POSTPONED. It is later now.', 'It is later now.', 'Due to rain, it will now be held on 22 December.', 'Give the reason and the new date.'),
    D('Notice signed: Love, Asha', 'Love, Asha', 'Asha, Secretary, Eco Club', 'Sign with your name and post.'),
    D('Something Important', 'Something Important', 'ECO CLUB MEETING', 'Use a clear heading that names the event.')
  ]);

  function deepen(id, keep, med, hardMore, detMore) {
    var t = byId(id); if (!t) return;
    t.bank = t.bank.filter(function (b, i) { return keep.indexOf(i) !== -1; }).concat(med);
    t.hard = t.hard || {};
    t.hard.bank = (t.hard.bank || []).concat(hardMore);
    t.hard.detective = (t.hard.detective || []).concat(detMore);
  }

  deepen('l-tenses', [1, 3, 6, 7, 8, 10], [
    Q('Choose: “They ___ football when it started to rain.”', ['were playing', 'played', 'are playing', 'have played'], 'An action in progress (were playing) is interrupted by a short one (started).'),
    Q('Choose: “I ___ my keys. I can’t find them anywhere.”', ['have lost', 'lost', 'had lost', 'lose'], 'Past action with a result now: present perfect.'),
    Q('What is the past participle of “begin”?', ['begun', 'began', 'beginned', 'begin'], 'begin → began → begun.'),
    Q('Choose: “Look at those clouds! It ___ rain.”', ['is going to', 'rains', 'rained', 'has rained'], 'A prediction from what you can see: going to.'),
    Q('Choose: “She ___ in Pune for three years now.”', ['has lived', 'lives', 'lived', 'is living since'], 'Started in the past and still true: present perfect with “for”.'),
    Q('Which past tense is correct?', ['The bell rang and we ran out.', 'The bell rung and we run out.', 'The bell rang and we runned out.', 'The bell ringed and we ran out.'], 'ring → rang; run → ran.'),
    Q('Choose: “Water ___ at 100 °C.”', ['boils', 'is boiling', 'boiled', 'will boiled'], 'A fact that is always true: simple present.'),
    Q('Choose: “I ___ to Mumbai last year.”', ['went', 'have gone', 'have been going', 'go'], '“Last year” is a finished time: simple past, not present perfect.')
  ], [
    Q('Choose: “I ___ here for an hour, and the bus still hasn’t come!”', ['have been waiting', 'am waiting', 'waited', 'had waited'], 'Started in the past, still going on, with “for”: present perfect continuous.'),
    Q('Choose: “When I got home, Mum ___ dinner, so we ate at once.”', ['had already cooked', 'already cooked', 'has already cooked', 'was already cook'], 'The cooking was finished before I got home: past perfect.'),
    Q('Choose: “When I got home, Mum ___ dinner, so I helped her.”', ['was cooking', 'had cooked', 'has cooked', 'cooks'], 'Still in progress when I arrived (so I could help): past continuous.'),
    Q('What is the difference? “I have lived in Delhi for 5 years.” / “I lived in Delhi for 5 years.”', ['First: I still live there. Second: I don’t any more.', 'They mean the same.', 'First: I don’t live there. Second: I still do.', 'Both are about the future.'], 'Present perfect links to now; simple past is finished.'),
    Q('Choose: “By the end of this month, she ___ here for a year.”', ['will have worked', 'will work', 'has worked', 'works'], 'Completed by a future point: future perfect.'),
    Q('Choose: “He was tired because he ___ all day.”', ['had been running', 'has been running', 'is running', 'runs'], 'A long action before a past moment, with a visible result: past perfect continuous.'),
    Q('Which sentence is about a fixed timetable in the future?', ['The exam starts at 9 a.m. on Monday.', 'The exam started at 9 a.m.', 'The exam has started.', 'The exam was starting.'], 'Timetables use the simple present for the future.'),
    Q('Which shows a habit in the past that no longer happens?', ['I used to walk to school.', 'I walk to school.', 'I have walked to school.', 'I am walking to school.'], '“Used to” = a past habit that has stopped.'),
    Q('Choose: “I ___ never ___ such a big crowd before that day.”', ['had … seen', 'have … saw', 'was … seeing', 'did … see'], 'Before a point in the past: past perfect.'),
    Q('Choose the correct pair: “When she ___ the news, she ___ to cry.”', ['heard … began', 'hears … began', 'heard … begins', 'had heard … begins'], 'Both past and in sequence: simple past twice.'),
    Q('Which sentence mixes tenses wrongly?', ['She opens the door and saw a cat.', 'She opened the door and saw a cat.', 'She opens the door and sees a cat.', 'She will open the door and see a cat.'], 'Opens (present) + saw (past) don’t match.'),
    Q('Choose: “Don’t phone at 8. We ___ dinner then.”', ['will be having', 'will have had', 'have', 'had'], 'In progress at a future time: future continuous.')
  ], [
    D('I am knowing her for ten years.', 'am knowing', 'have known', '“Know” isn’t used in the continuous, and “for ten years” needs present perfect.'),
    D('Did you ever been to Goa?', 'Did you ever been', 'Have you ever been', 'Life experience: present perfect.'),
    D('He told me he has finished his work.', 'has finished', 'had finished', 'After “told” (past), move back: had finished.'),
    D('We are living here since 2020.', 'are living', 'have been living', '“Since” needs present perfect (continuous).'),
    D('While I walked home, it was starting to rain.', 'walked home, it was starting', 'was walking home, it started', 'Long action: was walking. Short interruption: started.'),
    D('I use to play the flute when I was little.', 'use to', 'used to', 'Past habit: used to.')
  ]);

  deepen('l-voice-speech', [1, 2, 4, 5, 6, 7, 8, 9], [
    Q('Change to passive: “The cat chased the mouse.”', ['The mouse was chased by the cat.', 'The mouse chased the cat.', 'The mouse is chased by the cat.', 'The cat was chased by the mouse.'], 'Object first, was + past participle, then “by”.'),
    Q('Report: Riya said, “I like mangoes.”', ['Riya said that she liked mangoes.', 'Riya said that I like mangoes.', 'Riya said that she likes mangoes yesterday.', 'Riya said she like mangoes.'], 'I → she; like → liked.'),
    Q('Report: He asked, “Are you ready?”', ['He asked if I was ready.', 'He asked are you ready.', 'He asked if was I ready.', 'He asked that I am ready.'], 'Yes/no questions use “if”, then normal order.'),
    Q('Which needs speech marks?', ['Let’s go! shouted Ravi.', 'Ravi shouted that they should go.', 'Ravi told us to go.', 'Ravi asked us to leave.'], 'The exact words spoken need speech marks.'),
    Q('Which is punctuated correctly?', ['“We’re late,” said Mum.', '“We’re late”, said Mum.', '“We’re late.” said Mum.', 'We’re late, “said Mum.”'], 'The comma goes inside the speech marks.'),
    Q('Change to active: “The window was broken by the ball.”', ['The ball broke the window.', 'The window broke the ball.', 'The ball was broken.', 'The window had broken.'], 'Doer first: the ball.')
  ], [
    Q('Change to passive: “The teacher gave us a test.” (start with “We”)', ['We were given a test by the teacher.', 'We gave a test to the teacher.', 'We are given a test by the teacher.', 'We were give a test by the teacher.'], 'Two objects: either can become the subject. We + were given.'),
    Q('Change to passive: “People say that he is very rich.”', ['He is said to be very rich.', 'He says he is very rich.', 'He was said rich.', 'It says he is rich.'], 'A formal passive: “He is said to be…”'),
    Q('Change to passive: “You must finish the work today.”', ['The work must be finished today.', 'The work must finished today.', 'The work must be finish today.', 'The work is must finished today.'], 'Modal + be + past participle.'),
    Q('Change to passive: “Did they invite you?”', ['Were you invited?', 'Did you invited?', 'Was you invited?', 'Were you invite?'], 'Question in the past passive: Were you + past participle.'),
    Q('Report: She said, “I was reading when you called.”', ['She said that she had been reading when I had called.', 'She said that she is reading when I called.', 'She said I was reading when you called.', 'She said that she reads when I call.'], 'Was reading → had been reading; called → had called (or called).'),
    Q('Report: He said, “I came here yesterday.”', ['He said that he had gone there the day before.', 'He said that he came here yesterday.', 'He said that I had come here yesterday.', 'He said he comes there the day before.'], 'came → had gone/come; here → there; yesterday → the day before.'),
    Q('Report: “Don’t touch the wire,” the electrician said to us.', ['The electrician warned us not to touch the wire.', 'The electrician said us don’t touch the wire.', 'The electrician told us to not touched the wire.', 'The electrician asked us that we don’t touch.'], 'Negative command: told/warned + not to + verb.'),
    Q('Report: She asked, “Why are you crying?”', ['She asked why I was crying.', 'She asked why was I crying.', 'She asked why are you crying.', 'She asked that why I was crying.'], 'Wh- question: keep the wh- word, then normal order, tense back.'),
    Q('Report: “Shall we go for a walk?” said Arjun.', ['Arjun suggested going for a walk.', 'Arjun said shall we go for a walk.', 'Arjun asked shall they walk.', 'Arjun told to go for a walk.'], '“Shall we…?” is a suggestion: suggested + -ing.'),
    Q('Change to direct speech: “She told me that she would call me the next day.”', ['She said to me, “I will call you tomorrow.”', 'She said, “She would call me the next day.”', 'She said, “I would call you the next day.”', '“I will call me tomorrow,” she said.'], 'Undo the shifts: would → will; me → you; the next day → tomorrow.'),
    Q('Which sentence should stay active, because the doer matters most?', ['Gandhiji led the Salt March.', 'The data was collected over a week.', 'The mixture was stirred.', 'Rice is grown in Punjab.'], 'Who led the march is the key point.'),
    Q('Why is the passive used in “My wallet has been stolen”?', ['The thief is unknown.', 'It is shorter.', 'It sounds informal.', 'It is the future tense.'], 'We use the passive when the doer is unknown or unimportant.')
  ], [
    D('The letter was wrote by Kabir.', 'wrote', 'written', 'Passive needs the past participle.'),
    D('She asked me what was my name.', 'what was my name', 'what my name was', 'Reported questions use normal word order.'),
    D('He told that he was busy.', 'told that', 'said that', '“Told” needs a person: told me that.'),
    D('The match will be play tomorrow.', 'will be play', 'will be played', 'will be + past participle.'),
    D('Mum told me don’t be late.', 'don’t be late', 'not to be late', 'Reported negative command: not to + verb.'),
    D('He said he can’t come today.', 'can’t come today', 'couldn’t come that day', 'Shift back the modal and the time word.')
  ]);

  deepen('l-clauses', [0, 3, 4, 6, 8, 9], [
    Q('Which is the subordinate clause in “I’ll help you if you ask”?', ['if you ask', 'I’ll help you', 'help you', 'you ask'], 'It begins with “if” and can’t stand alone.'),
    Q('Choose: “The pen ___ I lost was a gift.”', ['that', 'who', 'whom', 'whose'], 'Things take that/which.'),
    Q('Choose: “That is the boy ___ bag was stolen.”', ['whose', 'who', 'which', 'whom'], '“Whose” shows belonging.'),
    Q('Which sentence has a main clause only?', ['The dog barked loudly.', 'The dog barked because it was scared.', 'When the dog barked, we woke.', 'The dog that barked is ours.'], 'Only one clause, and it can stand alone.'),
    Q('Choose: “Mumbai, ___ is by the sea, is very humid.”', ['which', 'that', 'who', 'what'], 'Extra information about a thing, in commas: which.'),
    Q('Join with “who”: “I met a girl. She speaks five languages.”', ['I met a girl who speaks five languages.', 'I met a girl who she speaks five languages.', 'I met who a girl speaks five languages.', 'I met a girl, she speaks five languages.'], '“Who” replaces “she”.')
  ], [
    Q('Which commas change the meaning? “My brother who lives in Delhi is a doctor.” / “My brother, who lives in Delhi, is a doctor.”', ['Without commas: I have more than one brother. With commas: I have one brother.', 'They mean exactly the same.', 'Without commas: I have one brother.', 'The commas show he is a doctor.'], 'No commas = defining (which brother); commas = extra information.'),
    Q('Choose: “The person to ___ I spoke was helpful.”', ['whom', 'who', 'which', 'whose'], 'After a preposition, use “whom” for a person.'),
    Q('What kind of clause is it? “[What you said] surprised me.”', ['a noun clause (the subject)', 'an adjective clause', 'an adverb clause', 'a main clause'], 'The clause works as the subject: what surprised me? What you said.'),
    Q('What kind of clause is it? “I’ll wait [until you come back].”', ['an adverb clause of time', 'a noun clause', 'an adjective clause', 'a main clause'], 'It tells when.'),
    Q('What kind of clause is it? “She is taller [than her brother is].”', ['an adverb clause of comparison', 'a noun clause', 'an adjective clause', 'a relative clause'], 'It compares.'),
    Q('How many clauses are in “When the bell rang, the students who had finished left, but the rest stayed”?', ['4', '2', '3', '5'], 'when the bell rang / the students left / who had finished / but the rest stayed.'),
    Q('Which is a compound-complex sentence?', ['Although it rained, we went out, and we got wet.', 'It rained, and we got wet.', 'Although it rained, we went out.', 'We went out.'], 'Two main clauses (and) plus a subordinate clause (although).'),
    Q('Change to one complex sentence: “The book is on the table. You wanted it.”', ['The book that you wanted is on the table.', 'The book is on the table you wanted it.', 'The book, you wanted, is on the table it.', 'You wanted the book is on the table.'], 'A relative clause joins them.'),
    Q('Which sentence has a misplaced clause?', ['I gave the cake to the dog that I baked.', 'I gave the dog the cake that I baked.', 'The cake that I baked went to the dog.', 'I baked a cake and gave it to the dog.'], 'It sounds like I baked the dog! Put the clause next to “cake”.'),
    Q('Choose: “I don’t know ___ he will come.”', ['whether', 'which', 'who', 'whose'], 'A noun clause about a yes/no question: whether (or if).'),
    Q('Which relative clause can drop its pronoun?', ['The film (that) we watched was long.', 'The man who called me was kind.', 'The dog that barked is ours.', 'The girl who won smiled.'], 'You can drop it when it is the object of the clause (we watched the film).'),
    Q('Turn the phrase into a clause: “Because of the heavy rain, the match stopped.”', ['Because it rained heavily, the match stopped.', 'Because the heavy rain, the match stopped.', 'Due to heavy, the match stopped.', 'The rain because heavy stopped.'], 'A clause has its own subject and verb: it rained.')
  ], [
    D('The man to who I wrote replied.', 'to who', 'to whom', 'After a preposition: whom.'),
    D('My mother, that is a teacher, loves books.', 'that', 'who', 'Non-defining clauses (in commas) can’t use “that”.'),
    D('I wonder where does she live.', 'where does she live', 'where she lives', 'Noun clauses use normal word order.'),
    D('She found a ring walking on the beach that was gold.', 'a ring walking on the beach that was gold', 'a gold ring while walking on the beach', 'Keep the clause next to what it describes.'),
    D('The reason why he left is because he was ill.', 'is because', 'is that', 'Avoid “the reason … is because”.'),
    D('Whoever wins they get a medal.', 'Whoever wins they get', 'Whoever wins gets', 'The noun clause is already the subject: don’t add “they”.')
  ]);

  /* ===== Batch 14: algebra, factorising, equations, exponents ===== */
  function poly(terms) {
    var s = '';
    terms.forEach(function (t) {
      var c = t[0], v = t[1]; if (!c) return;
      var a = Math.abs(c), body = (a === 1 && v) ? v : a + v;
      if (!s) s = (c < 0 ? '−' : '') + body; else s += (c < 0 ? ' − ' : ' + ') + body;
    });
    return s || '0';
  }
  function pm(n) { return n < 0 ? ' − ' + Math.abs(n) : ' + ' + n; }   // " + 3" / " − 3"
  function ch(q, right, wrongs, steps, trap) {
    return { kind: 'choice', q: q, opts: opts(right, wrongs.filter(function (w) { return w !== right; })), a: right, steps: steps, trap: trap };
  }
  function nm(q, a, steps, trap) { return { kind: 'num', q: q, a: String(a), steps: steps, trap: trap }; }
  function sgn(n) { return n < 0 ? '-' + Math.abs(n) : String(n); }   // ASCII for typed answers

  /* ---------- Algebra ---------- */
  set('m-algebra', mix([
    function () { // substitution with a square and a negative
      var a = ri(2, 4), b = ri(2, 7), x = -ri(2, 5), val = a * x * x - b * x;
      return nm('Find the value of ' + a + 'x² − ' + b + 'x when x = ' + sg(x) + '.', sgn(val),
        ['x² = ' + br(x) + ' × ' + br(x) + ' = ' + (x * x) + ', so ' + a + 'x² = ' + (a * x * x) + '.', b + 'x = ' + b + ' × ' + br(x) + ' = ' + sg(b * x) + '.', (a * x * x) + ' − ' + br(b * x) + ' = ' + sg(val)],
        { i: 0, text: 'x² = ' + br(x) + ' × ' + br(x) + ' = ' + sg(-x * x) + ', so ' + a + 'x² = ' + sg(-a * x * x) + '.' });
    },
    function () { // collect three kinds of term
      var a = ri(2, 9), b = ri(2, 9), c = ri(2, 9), d = ri(2, 9), e = ri(2, 9);
      var X = a - c, Y = b + d, right = poly([[X, 'a'], [Y, 'b'], [-e, '']]);
      return ch('Simplify ' + a + 'a + ' + b + 'b − ' + c + 'a + ' + d + 'b − ' + e, right,
        [poly([[a + c, 'a'], [Y, 'b'], [-e, '']]), poly([[X, 'a'], [b - d, 'b'], [-e, '']]), poly([[X + Y - e, 'ab']]), poly([[X, 'a'], [Y, 'b'], [e, '']])],
        ['Group the a terms: ' + a + 'a − ' + c + 'a = ' + poly([[X, 'a']]) + '.', 'Group the b terms: ' + b + 'b + ' + d + 'b = ' + Y + 'b.', 'The number stays: −' + e + '.', '= ' + right],
        { i: 0, text: 'Group the a terms: ' + a + 'a − ' + c + 'a = ' + (a + c) + 'a.' });
    },
    function () { // expand two brackets and add
      var a = ri(2, 5), b = ri(1, 4), c = ri(1, 9), d = ri(2, 5), e = ri(1, 9);
      var X = a * b + d, K = -a * c + d * e, right = poly([[X, 'x'], [K, '']]);
      return ch('Expand and simplify: ' + a + '(' + b + 'x − ' + c + ') + ' + d + '(x + ' + e + ')', right,
        [poly([[X, 'x'], [-a * c - d * e, '']]), poly([[b + 1, 'x'], [-c + e, '']]), poly([[X, 'x'], [-c + d * e, '']]), poly([[X, 'x'], [K + 2 * a * c, '']])],
        ['Expand: ' + poly([[a * b, 'x'], [-a * c, '']]) + ' + ' + poly([[d, 'x'], [d * e, '']]) + '.', 'Collect: ' + right],
        { i: 0, text: 'Expand: ' + poly([[a * b, 'x'], [-c, '']]) + ' + ' + poly([[d, 'x'], [e, '']]) + '.' });
    },
    function () { // write an expression from words
      var k = ri(2, 4), m = ri(2, 9), n = ri(2, 4);
      var right = poly([[n + k, 'x'], [m, '']]);
      return ch('A pen costs ₹x. A book costs ₹' + m + ' more than ' + k + ' times the pen. What is the cost of ' + n + ' pens and 1 book?', right,
        [poly([[n * k, 'x'], [m, '']]), poly([[n + k, 'x'], [n * m, '']]), poly([[n + 1, 'x'], [m, '']]), poly([[k, 'x'], [m + n, '']])],
        ['The book costs ' + k + 'x + ' + m + '.', n + ' pens cost ' + n + 'x.', 'Total: ' + n + 'x + ' + k + 'x + ' + m + ' = ' + right],
        { i: 2, text: 'Total: ' + n + ' × (' + k + 'x + ' + m + ') = ' + poly([[n * k, 'x'], [n * m, '']]) });
    },
    function () { // perimeter of a rectangle with expression sides
      var a = ri(2, 5), b = ri(1, 9), c = ri(1, 4), d = ri(1, 3);
      var right = poly([[2 * (a + c), 'x'], [2 * (b - d), '']]);
      return ch('A rectangle is (' + a + 'x + ' + b + ') cm long and (' + poly([[c, 'x']]) + ' − ' + d + ') cm wide. What is its perimeter?', right,
        [poly([[a + c, 'x'], [b - d, '']]), poly([[2 * (a + c), 'x'], [2 * (b + d), '']]), poly([[a * c, 'x²'], [b * d, '']]), poly([[2 * a + c, 'x'], [2 * b - d, '']])],
        ['Perimeter = 2 × (length + width).', 'Length + width = ' + poly([[a + c, 'x'], [b - d, '']]) + '.', '× 2 = ' + right],
        { i: 0, text: 'Perimeter = length + width.' });
    }
  ]), mix([
    function () { // a(bx + c) − d(ex − f), clean signs
      var a = ri(2, 6), b = ri(2, 5), c = nz(-9, 9), d = ri(2, 6), e = ri(1, 5), f = ri(1, 9);
      var X = a * b - d * e, K = a * c + d * f; if (!X) X = 0;
      var right = poly([[X, 'x'], [K, '']]);
      return ch('Simplify: ' + a + '(' + b + 'x' + pm(c) + ') − ' + d + '(' + poly([[e, 'x']]) + ' − ' + f + ')', right,
        [poly([[X, 'x'], [a * c - d * f, '']]), poly([[a * b + d * e, 'x'], [K, '']]), poly([[X, 'x'], [c + f, '']]), poly([[X, 'x'], [-K, '']])],
        ['Expand: ' + poly([[a * b, 'x'], [a * c, '']]) + ' − ' + poly([[d * e, 'x']]) + ' + ' + (d * f) + ' (minus times minus is plus).', 'Collect: ' + right],
        { i: 0, text: 'Expand: ' + poly([[a * b, 'x'], [a * c, '']]) + ' − ' + poly([[d * e, 'x']]) + ' − ' + (d * f) + '.' });
    },
    function () { // (pa − qb)² with negatives
      var p = ri(2, 3), q = ri(1, 3), A = -ri(1, 4), B = ri(1, 5), inside = p * A - q * B, val = inside * inside;
      return nm('Find the value of (' + poly([[p, 'a'], [-q, 'b']]) + ')² when a = ' + sg(A) + ' and b = ' + B + '.', val,
        ['Inside the bracket first: ' + p + ' × ' + br(A) + (q === 1 ? ' − ' + B : ' − ' + q + ' × ' + B) + ' = ' + sg(inside) + '.', 'Square it: ' + br(inside) + ' × ' + br(inside) + ' = ' + val],
        { i: 1, text: 'Square it: ' + br(inside) + ' × ' + br(inside) + ' = ' + sg(-val) });
    },
    function () { // x(x + a) − a(x − b)
      var a = ri(2, 9), b = ri(2, 9), right = 'x² + ' + (a * b);
      return ch('Expand and simplify: x(x + ' + a + ') − ' + a + '(x − ' + b + ')', right,
        ['x² + ' + (2 * a) + 'x + ' + (a * b), 'x² − ' + (a * b), 'x² + ' + (2 * a) + 'x − ' + (a * b), '2x + ' + (a * b)],
        ['x(x + ' + a + ') = x² + ' + a + 'x.', a + '(x − ' + b + ') = ' + a + 'x − ' + (a * b) + ', and the minus in front changes both signs: −' + a + 'x + ' + (a * b) + '.', a + 'x − ' + a + 'x = 0, so the answer is ' + right],
        { i: 1, text: a + '(x − ' + b + ') = ' + a + 'x − ' + (a * b) + ', and the minus in front changes only the first sign: −' + a + 'x − ' + (a * b) + '.' });
    },
    function () { // think-of-a-number puzzle
      var m = ri(2, 5), k = ri(2, 9);
      return nm('Think of any number n. Multiply it by ' + m + ', add ' + (m * k) + ', divide by ' + m + ', then subtract n. Whatever n you start with, what is the answer?', k,
        ['n × ' + m + ' = ' + m + 'n.', 'Add ' + (m * k) + ': ' + m + 'n + ' + (m * k) + '.', 'Divide by ' + m + ': n + ' + k + '.', 'Subtract n: ' + k],
        { i: 2, text: 'Divide by ' + m + ': n + ' + (m * k) + '.' });
    },
    function () { // area: rectangle minus a square
      var a = ri(2, 9), b = ri(1, 8), right = poly([[a + b, 'x'], [a * b, '']]);
      return ch('A rectangle is (x + ' + a + ') cm by (x + ' + b + ') cm. A square of side x cm is cut out of it. What area is left?', right,
        ['x² + ' + right, poly([[a * b, 'x'], [a + b, '']]), poly([[a + b, 'x']]), poly([[2, 'x'], [a + b, '']])],
        ['Rectangle area: (x + ' + a + ')(x + ' + b + ') = x² + ' + (a + b) + 'x + ' + (a * b) + '.', 'Take away the square, x²: ' + right],
        { i: 0, text: 'Rectangle area: (x + ' + a + ')(x + ' + b + ') = x² + ' + (a * b) + '.' });
    },
    function () { // find the missing number in an identity
      var a = ri(2, 5), k = ri(2, 8), c = ri(1, 6), X = a - 1, K = a * k + c;
      return nm('Find the missing number: ' + a + '(x + ?) − (x − ' + c + ') = ' + poly([[X, 'x'], [K, '']]), k,
        ['Expand: ' + a + 'x + ' + a + ' × ? − x + ' + c + '.', 'The x terms already match: ' + poly([[X, 'x']]) + '.', 'Numbers: ' + a + ' × ? + ' + c + ' = ' + K + ', so ' + a + ' × ? = ' + (a * k) + '.', '? = ' + k],
        { i: 0, text: 'Expand: ' + a + 'x + ' + a + ' × ? − x − ' + c + '.' });
    }
  ]));

  /* ---------- Factorising ---------- */
  set('m-factorise', mix([
    function () { // HCF includes x
      var h = ri(2, 6), p = ri(2, 5), q; do { q = ri(1, 7); } while (gcd(p, q) !== 1);
      var right = h + 'x(' + p + 'x + ' + q + ')';
      return ch('Factorise fully: ' + (h * p) + 'x² + ' + (h * q) + 'x', right,
        [h + '(' + p + 'x² + ' + q + 'x)', 'x(' + (h * p) + 'x + ' + (h * q) + ')', h + 'x(' + p + 'x + ' + (h * q) + ')', h + 'x²(' + p + ' + ' + q + 'x)'],
        ['The HCF of ' + (h * p) + ' and ' + (h * q) + ' is ' + h + ', and both terms have x.', 'So take out ' + h + 'x: ' + right],
        { i: 1, text: 'So take out ' + h + ': ' + h + '(' + p + 'x² + ' + q + 'x)' });
    },
    function () { // three terms
      var h = ri(2, 6), p = ri(2, 5), q = ri(2, 5);
      var right = h + '(x + ' + p + 'y − ' + q + ')';
      return ch('Factorise fully: ' + h + 'x + ' + (h * p) + 'y − ' + (h * q), right,
        [h + '(x + ' + p + 'y + ' + q + ')', h + '(x + ' + (h * p) + 'y − ' + (h * q) + ')', 'x(' + h + ' + ' + (h * p) + 'y − ' + (h * q) + ')', h + '(' + p + 'y − ' + q + ')'],
        ['The HCF of ' + h + ', ' + (h * p) + ' and ' + (h * q) + ' is ' + h + '.', 'Divide each term by ' + h + ': x, ' + p + 'y, −' + q + '.', '= ' + right],
        { i: 1, text: 'Divide each term by ' + h + ': x, ' + p + 'y, +' + q + '.' });
    },
    function () { // x² + bx + c, both positive
      var m = ri(1, 7), n = ri(m + 1, 9), right = '(x + ' + m + ')(x + ' + n + ')';
      return ch('Factorise: x² + ' + (m + n) + 'x + ' + (m * n), right,
        ['(x + ' + (m + n) + ')(x + 1)', '(x − ' + m + ')(x − ' + n + ')', 'x(x + ' + (m + n + m * n) + ')', '(x + ' + (m * n) + ')(x + ' + (m + n) + ')'],
        ['Find two numbers that multiply to ' + (m * n) + ' and add to ' + (m + n) + '.', 'They are ' + m + ' and ' + n + '.', '= ' + right],
        { i: 1, text: 'They are ' + (m + n) + ' and 1.' });
    },
    function () { // difference of two squares
      var a = ri(3, 12), right = '(x + ' + a + ')(x − ' + a + ')';
      return ch('Factorise: x² − ' + (a * a), right,
        ['(x − ' + a + ')²', '(x + ' + a + ')²', 'x(x − ' + (a * a) + ')', '(x − ' + (a * a) + ')(x + 1)'],
        [(a * a) + ' = ' + a + '², so this is a difference of two squares.', 'x² − ' + a + '² = (x + ' + a + ')(x − ' + a + ')'],
        { i: 1, text: 'x² − ' + a + '² = (x − ' + a + ')²' });
    },
    function () { // expand (x + a)(x − b)
      var a = ri(2, 9), b = ri(2, 9); if (a === b) b = a + 1;
      var right = poly([[1, 'x²'], [a - b, 'x'], [-a * b, '']]);
      return ch('Expand and simplify: (x + ' + a + ')(x − ' + b + ')', right,
        [poly([[1, 'x²'], [a + b, 'x'], [-a * b, '']]), poly([[1, 'x²'], [a - b, 'x'], [a * b, '']]), poly([[1, 'x²'], [-a * b, '']]), poly([[1, 'x²'], [b - a, 'x'], [-a * b, '']])],
        ['x × x = x², x × (−' + b + ') = −' + b + 'x, ' + a + ' × x = ' + a + 'x, ' + a + ' × (−' + b + ') = −' + (a * b) + '.', 'Collect: ' + right],
        { i: 0, text: 'x × x = x², x × (−' + b + ') = −' + b + 'x, ' + a + ' × x = ' + a + 'x, ' + a + ' × (−' + b + ') = +' + (a * b) + '.' });
    }
  ]), mix([
    function () { // x² + bx − c / x² − bx − c
      var m = ri(1, 9), n; do { n = ri(1, 9); } while (n === m);
      var b = m - n, right = '(x + ' + m + ')(x − ' + n + ')';
      return ch('Factorise: ' + poly([[1, 'x²'], [b, 'x'], [-m * n, '']]), right,
        ['(x − ' + m + ')(x + ' + n + ')', '(x + ' + m + ')(x + ' + n + ')', '(x − ' + m + ')(x − ' + n + ')', '(x + ' + (m * n) + ')(x − 1)'],
        ['Find two numbers that multiply to −' + (m * n) + ' and add to ' + sg(b) + '.', 'They are +' + m + ' and −' + n + '.', '= ' + right],
        { i: 1, text: 'They are −' + m + ' and +' + n + '.' });
    },
    function () { // a²x² − b²y²
      var p = ri(2, 7), q; do { q = ri(1, 9); } while (q === p || gcd(p, q) !== 1);
      var right = '(' + p + 'x + ' + q + 'y)(' + p + 'x − ' + q + 'y)';
      return ch('Factorise: ' + (p * p) + 'x² − ' + (q * q) + 'y²', right,
        ['(' + p + 'x − ' + q + 'y)²', '(' + (p * p) + 'x + ' + (q * q) + 'y)(x − y)', '(' + p + 'x + ' + q + 'y)²', '(' + (p * p) + 'x − ' + q + 'y)(x + ' + q + 'y)'],
        [(p * p) + 'x² = (' + p + 'x)² and ' + (q * q) + 'y² = (' + q + 'y)².', 'A² − B² = (A + B)(A − B).', '= ' + right],
        { i: 1, text: 'A² − B² = (A − B)².' });
    },
    function () { // common factor, then a quadratic
      var h = ri(2, 5), m = ri(1, 5), n = ri(m + 1, 7), right = h + '(x + ' + m + ')(x + ' + n + ')';
      return ch('Factorise fully: ' + h + 'x² + ' + (h * (m + n)) + 'x + ' + (h * m * n), right,
        [h + '(x² + ' + (m + n) + 'x + ' + (m * n) + ')', '(' + h + 'x + ' + m + ')(x + ' + n + ')', '(x + ' + (h * m) + ')(x + ' + (h * n) + ')', h + '(x + ' + (m + n) + ')(x + ' + (m * n) + ')'],
        ['Take out the common factor ' + h + ': ' + h + '(x² + ' + (m + n) + 'x + ' + (m * n) + ').', 'Factorise the bracket: ' + m + ' × ' + n + ' = ' + (m * n) + ' and ' + m + ' + ' + n + ' = ' + (m + n) + '.', '= ' + right],
        { i: 1, text: 'Factorise the bracket: (x + ' + (m + n) + ')(x + 1).' });
    },
    function () { // use a² − b² to calculate
      var c = pick([50, 60, 70, 80, 100]), d = ri(1, 9), A = c + d, B = c - d, val = (A + B) * (A - B);
      return nm('Without a calculator, use factorising to work out ' + A + '² − ' + B + '².', val,
        ['a² − b² = (a + b)(a − b).', '(' + A + ' + ' + B + ')(' + A + ' − ' + B + ') = ' + (A + B) + ' × ' + (A - B) + '.', '= ' + val],
        { i: 1, text: '(' + A + ' − ' + B + ')² = ' + (A - B) + '² = ' + ((A - B) * (A - B)) + '.' });
    },
    function () { // (x + a)²
      var a = ri(2, 9), right = 'x² + ' + (2 * a) + 'x + ' + (a * a);
      return ch('Expand: (x + ' + a + ')²', right,
        ['x² + ' + (a * a), 'x² + ' + a + 'x + ' + (a * a), '2x + ' + (2 * a), 'x² + ' + (2 * a) + 'x + ' + (2 * a)],
        ['(x + ' + a + ')² = (x + ' + a + ')(x + ' + a + ').', 'x² + ' + a + 'x + ' + a + 'x + ' + (a * a) + '.', '= ' + right],
        { i: 0, text: '(x + ' + a + ')² = x² + ' + a + '².' });
    },
    function () { // 2x² + bx + c
      var m = ri(1, 5), n = ri(1, 5), right = '(2x + ' + m + ')(x + ' + n + ')';
      if (m % 2 === 0) m += 1; right = '(2x + ' + m + ')(x + ' + n + ')';
      var b = 2 * n + m, c = m * n;
      return ch('Factorise: 2x² + ' + b + 'x + ' + c, right,
        ['(2x + ' + n + ')(x + ' + m + ')', '(x + ' + m + ')(x + ' + n + ')', '2(x + ' + m + ')(x + ' + n + ')', '(2x + ' + c + ')(x + 1)'],
        ['It must be (2x + ?)(x + ?), and the two numbers multiply to ' + c + '.', 'Check the middle: 2x × ' + n + ' + ' + m + ' × x = ' + b + 'x. ✓', '= ' + right],
        { i: 1, text: 'Check the middle: ' + m + ' + ' + n + ' = ' + (m + n) + ', so it fits.' });
    }
  ]));

  /* ---------- Equations ---------- */
  var eqMed = byId('m-equations') && byId('m-equations').gen, eqHard = byId('m-equations') && byId('m-equations').hard && byId('m-equations').hard.gen;
  set('m-equations', mix([
    function () { return eqMed.call(byId('m-equations')); },
    function () { // x/a + b = c
      var a = ri(2, 6), x = a * ri(2, 9), b = ri(2, 12), c = x / a + b;
      return nm('Solve x/' + a + ' + ' + b + ' = ' + c + '. What is x?', x,
        ['Take ' + b + ' from both sides: x/' + a + ' = ' + (c - b) + '.', 'Multiply both sides by ' + a + ': x = ' + x],
        { i: 1, text: 'Divide both sides by ' + a + ': x = ' + (c - b) / a });
    },
    function () { // unknown on both sides, negative answer
      var x = -ri(1, 6), a = ri(4, 8), c = ri(1, a - 2), b = nz(-9, 9), d = (a - c) * x + b;
      return nm('Solve ' + a + 'x' + pm(b) + ' = ' + c + 'x' + pm(d) + '. What is x?', sgn(x),
        ['Take ' + c + 'x from both sides: ' + (a - c) + 'x' + pm(b) + ' = ' + sg(d) + '.', (a - c) + 'x = ' + sg(d - b) + '.', 'x = ' + sg(x)],
        { i: 0, text: 'Take ' + c + 'x from both sides: ' + (a + c) + 'x' + pm(b) + ' = ' + sg(d) + '.' });
    },
    function () { // ages
      var k = ri(2, 4), s = ri(4, 12); var sum = s + k * s;
      return nm('Meera is ' + k + ' times as old as her brother. Together their ages add up to ' + sum + '. How old is her brother?', s,
        ['Let the brother be x. Meera is ' + k + 'x.', 'x + ' + k + 'x = ' + sum + ', so ' + (k + 1) + 'x = ' + sum + '.', 'x = ' + s],
        { i: 1, text: 'x + ' + k + 'x = ' + sum + ', so ' + k + 'x = ' + sum + '.' });
    },
    function () { // perimeter equation
      var w = ri(3, 12), e = ri(2, 6), P = 2 * (w + w + e);
      return nm('A rectangle is ' + e + ' cm longer than it is wide. Its perimeter is ' + P + ' cm. How wide is it?', w,
        ['Let the width be x. The length is x + ' + e + '.', '2(x + x + ' + e + ') = ' + P + ', so 4x + ' + (2 * e) + ' = ' + P + '.', '4x = ' + (P - 2 * e) + ', x = ' + w],
        { i: 1, text: '2x + ' + e + ' = ' + P + '.' });
    }
  ]), mix([
    function () { return eqHard.call(byId('m-equations')); },
    function () { // (x + a)/p = (x − b)/q
      var q = pick([2, 3, 4]), p = q + ri(1, 3), k = ri(3, 8), a = ri(1, k * (p - q) - 1), x = k * p - a, b = k * (p - q) - a;
      return nm('Solve (x + ' + a + ')/' + p + ' = (x − ' + b + ')/' + q + '. What is x?', x,
        ['Cross-multiply: ' + q + '(x + ' + a + ') = ' + p + '(x − ' + b + ').', poly([[q, 'x'], [q * a, '']]) + ' = ' + poly([[p, 'x'], [-p * b, '']]) + '.', 'Collect: ' + poly([[q - p, 'x']]) + ' = ' + sg(-p * b - q * a) + ', so x = ' + x],
        { i: 0, text: 'Cross-multiply: ' + p + '(x + ' + a + ') = ' + q + '(x − ' + b + ').' });
    },
    function () { // x/a + x/b = c
      var pr = pick([[2, 3], [3, 4], [2, 5], [4, 6], [3, 6]]), a = pr[0], b = pr[1], L = lcm(a, b), x = L * ri(1, 6), c = x / a + x / b;
      return nm('Solve x/' + a + ' + x/' + b + ' = ' + c + '. What is x?', x,
        ['Multiply every term by ' + L + ' (the LCM of ' + a + ' and ' + b + ').', (L / a) + 'x + ' + (L / b) + 'x = ' + (c * L) + '.', ((L / a) + (L / b)) + 'x = ' + (c * L) + ', so x = ' + x],
        { i: 1, text: 'x + x = ' + (c * L) + '.' });
    },
    function () { // give-and-take puzzle
      var s = ri(5, 20), k = 3, r = k * s, g; g = (r - s) / 2;
      return nm('Ravi has 3 times as many marbles as Sam. If Ravi gives Sam ' + g + ' marbles, they will have the same number. How many does Sam have now?', s,
        ['Let Sam have x. Ravi has 3x.', 'After giving: 3x − ' + g + ' = x + ' + g + '.', '2x = ' + (2 * g) + ', so x = ' + s],
        { i: 1, text: 'After giving: 3x − ' + g + ' = x.' });
    },
    function () { // angles in a triangle
      var p, q, c, x, sum;
      do { p = ri(2, 3); q = ri(2, 4); x = ri(10, 30); sum = 1 + p + q; c = 180 - sum * x; } while (c < 5 || c > 60);
      return nm('The angles of a triangle are x°, ' + p + 'x° and (' + q + 'x + ' + c + ')°. What is x?', x,
        ['Angles in a triangle add up to 180°.', sum + 'x + ' + c + ' = 180.', sum + 'x = ' + (180 - c) + ', so x = ' + x],
        { i: 0, text: 'Angles in a triangle add up to 360°.' });
    },
    function () { // brackets on both sides, negative answer
      var x, a, c, b, d, tries = 0;
      do { x = -ri(1, 9); a = ri(3, 6); c = ri(2, a - 1); b = ri(1, 9); d = ((a - c) * x + a * b) / c; tries++; }
      while ((!Number.isInteger(d) || !d) && tries < 200);
      if (!Number.isInteger(d) || !d) { a = 3; c = 2; x = -2; b = 4; d = 5; }
      return nm('Solve ' + a + '(x + ' + b + ') = ' + c + '(x' + pm(d) + '). What is x?', sgn(x),
        ['Expand: ' + poly([[a, 'x'], [a * b, '']]) + ' = ' + poly([[c, 'x'], [c * d, '']]) + '.', (a - c === 1 ? '' : (a - c)) + 'x = ' + sg(c * d - a * b) + '.', 'x = ' + sg(x)],
        { i: 0, text: 'Expand: ' + poly([[a, 'x'], [b, '']]) + ' = ' + poly([[c, 'x'], [d, '']]) + '.' });
    }
  ]));

  /* ---------- Exponents ---------- */
  var exMed = byId('m-exponents') && byId('m-exponents').gen, exHard = byId('m-exponents') && byId('m-exponents').hard && byId('m-exponents').hard.gen;
  set('m-exponents', mix([
    function () { return exMed.call(byId('m-exponents')); },
    function () { // (−a)² vs −a²
      var a = ri(2, 9), neg = Math.random() < 0.5;
      return neg ? nm('Work out −' + a + '² (only the ' + a + ' is squared).', sgn(-a * a), ['The power belongs to ' + a + ' only: ' + a + '² = ' + (a * a) + '.', 'Then the minus: −' + (a * a)], { i: 1, text: 'Then the minus: +' + (a * a) })
        : nm('Work out (−' + a + ')².', a * a, ['(−' + a + ') × (−' + a + ').', 'Minus times minus is plus: ' + (a * a)], { i: 1, text: 'Minus times minus is minus: −' + (a * a) });
    },
    function () { // 2^? = N
      var b = pick([2, 3, 5]), n = b === 2 ? ri(6, 10) : b === 3 ? ri(4, 7) : ri(3, 5), N = Math.pow(b, n);
      return nm(b + '^? = ' + comma(N) + '. What is the missing power?', n,
        ['Keep multiplying by ' + b + ' and count: ' + Array.apply(null, Array(n)).map(function (_, i) { return Math.pow(b, i + 1); }).join(', ') + '.', 'That is ' + n + ' ' + b + 's, so the power is ' + n],
        { i: 1, text: N + ' ÷ ' + b + ' = ' + (N / b) + ', so the power is ' + (N / b) });
    },
    function () { // a^n × b^n = (ab)^n
      var n = ri(2, 4), a = 2, b = 5;
      return nm('Work out ' + a + '^' + n + ' × ' + b + '^' + n + ' without working each power out first.', Math.pow(10, n),
        ['Same power, so multiply the bases: (' + a + ' × ' + b + ')^' + n + ' = 10^' + n + '.', '= ' + comma(Math.pow(10, n))],
        { i: 0, text: 'Add the bases and powers: 7^' + (2 * n) + '.' });
    },
    function () { // anything to the power 0
      var a = ri(2, 99), b = ri(2, 9);
      return nm('Work out ' + a + '^0 + ' + b + '^1.', 1 + b, [a + '^0 = 1 (any non-zero number to the power 0 is 1).', b + '^1 = ' + b + '.', '1 + ' + b + ' = ' + (1 + b)],
        { i: 0, text: a + '^0 = 0.' });
    }
  ]), mix([
    function () { return exHard.call(byId('m-exponents')); },
    function () { // 2^x × 4 = 2^n
      var k = pick([[4, 2], [8, 3], [16, 4]]), x = ri(2, 8), n = x + k[1];
      return nm('2^x × ' + k[0] + ' = 2^' + n + '. What is x?', x,
        ['Write ' + k[0] + ' as a power of 2: ' + k[0] + ' = 2^' + k[1] + '.', '2^x × 2^' + k[1] + ' = 2^(x + ' + k[1] + ').', 'x + ' + k[1] + ' = ' + n + ', so x = ' + x],
        { i: 1, text: '2^x × 2^' + k[1] + ' = 2^(x × ' + k[1] + ').' });
    },
    function () { // 8^a = 2^?
      var p = pick([[4, 2], [8, 3], [16, 4], [9, 2], [27, 3]]), base = p[0] === 9 || p[0] === 27 ? 3 : 2, e = ri(2, 4);
      return nm(p[0] + '^' + e + ' = ' + base + '^?. What is the missing power?', p[1] * e,
        [p[0] + ' = ' + base + '^' + p[1] + '.', '(' + base + '^' + p[1] + ')^' + e + ' = ' + base + '^(' + p[1] + ' × ' + e + ').', '= ' + base + '^' + (p[1] * e)],
        { i: 1, text: '(' + base + '^' + p[1] + ')^' + e + ' = ' + base + '^(' + p[1] + ' + ' + e + ').' });
    },
    function () { // (p/q)^−2
      var p = ri(2, 5), q; do { q = ri(2, 7); } while (gcd(p, q) !== 1);
      return nm('Work out ({' + p + '/' + q + '})^−2 as a fraction.', (q * q) + '/' + (p * p),
        ['A negative power flips the fraction: ({' + q + '/' + p + '})^2.', 'Square top and bottom: {' + (q * q) + '/' + (p * p) + '}'],
        { i: 0, text: 'A negative power makes it negative: −({' + p + '/' + q + '})^2.' });
    },
    function () { // last digit of 7^n
      var b = pick([2, 3, 7, 8]), n = ri(13, 49), cyc = [], v = 1;
      for (var i = 0; i < 4; i++) { v = (v * b) % 10; cyc.push(v); }
      var d = cyc[(n - 1) % 4];
      return nm('What is the last digit of ' + b + '^' + n + '?', d,
        ['Last digits of ' + b + '^1, ' + b + '^2, ' + b + '^3, ' + b + '^4: ' + cyc.join(', ') + ', then they repeat every 4.', n + ' ÷ 4 leaves remainder ' + (n % 4) + ', so use position ' + ((n - 1) % 4 + 1) + ' in the cycle (remainder 0 means position 4).', 'The last digit is ' + d],
        { i: 1, text: 'Use the last digit of ' + n + ': ' + (n % 10) + '.' });
    },
    function () { // 25^a ÷ 5^b
      var a = ri(2, 5), b = ri(1, 2 * a - 1);
      return nm('25^' + a + ' ÷ 5^' + b + ' = 5^?. What is the missing power?', 2 * a - b,
        ['25 = 5², so 25^' + a + ' = 5^' + (2 * a) + '.', '5^' + (2 * a) + ' ÷ 5^' + b + ' = 5^' + (2 * a - b)],
        { i: 0, text: '25 = 5², so 25^' + a + ' = 5^' + (2 * a + 2) + '.' });
    },
    function () { // which is bigger
      var pairs = [['2^10', '10^3', '2^10'], ['3^5', '5^3', '3^5'], ['2^7', '7^2', '2^7'], ['4^3', '3^4', '3^4']], p = pick(pairs);
      var other = p[2] === p[0] ? p[1] : p[0];
      var val = function (s) { var t = s.split('^'); return Math.pow(+t[0], +t[1]); };
      return ch('Which is bigger: ' + p[0] + ' or ' + p[1] + '?', p[2], [other, 'They are equal', 'You can’t tell without a calculator'],
        [p[0] + ' = ' + comma(val(p[0])) + '.', p[1] + ' = ' + comma(val(p[1])) + '.', 'So ' + p[2] + ' is bigger.'],
        { i: 0, text: p[0] + ' = ' + p[0].split('^')[0] + ' × ' + p[0].split('^')[1] + ' = ' + (+p[0].split('^')[0] * +p[0].split('^')[1]) + '.' });
    }
  ]));

  deepen('l-figurative', [5, 7, 9, 15], [
    Q('“The classroom was a beehive of activity.” What does it tell you?', ['The classroom was busy and noisy.', 'There were bees in the classroom.', 'The classroom was empty.', 'The classroom was sweet.'], 'A metaphor: busy like a beehive, not real bees.'),
    Q('Which is a simile, not a metaphor?', ['Her voice was like honey.', 'Her voice was honey.', 'Her honey voice filled the room.', 'Honey poured from her lips.'], 'A simile says “like” or “as”.'),
    Q('“The sun smiled down on us.” Which device is this, and what does it suggest?', ['Personification: a warm, pleasant day', 'Simile: a hot day', 'Hyperbole: a scary day', 'Alliteration: a cloudy day'], 'Giving the sun a human smile makes the day feel friendly.'),
    Q('Which sentence uses hyperbole?', ['I’m so tired I could sleep for a year.', 'I am very tired today.', 'I slept for eight hours.', 'Sleep is good for you.'], 'Sleeping for a year is an exaggeration.'),
    Q('Which is NOT a simile, even though it uses “like”?', ['I like ice cream.', 'She sings like a bird.', 'He ran like a cheetah.', 'It shone like gold.'], '“Like” here means “enjoy”, not a comparison.'),
    Q('“Snap! The twig broke.” Which word is onomatopoeia?', ['Snap', 'twig', 'broke', 'The'], '“Snap” sounds like the noise.'),
    Q('What does “He has a heart of stone” mean?', ['He is unkind and unfeeling.', 'He is very strong.', 'He has a heart problem.', 'He likes rocks.'], 'Stone is hard and cold: so is his attitude.'),
    Q('Which uses alliteration to make a slogan stick?', ['Fresh fruit for fabulous families', 'Good food at a fair price', 'Buy our tasty fruit', 'Fruit is healthy'], 'Repeating the “f” sound makes it memorable.'),
    Q('Turn into a simile: “The baby’s skin was silk.”', ['The baby’s skin was as soft as silk.', 'The baby’s skin was silk.', 'Silk was the baby.', 'The baby wore silk.'], 'Add “as … as” or “like”.'),
    Q('“The car coughed and spluttered.” Why is this personification?', ['A car can’t really cough: it is given a human action.', 'It compares using “like”.', 'It exaggerates.', 'It repeats a sound.'], 'Coughing is something people do.'),
    Q('What does the idiom “a piece of cake” mean?', ['very easy', 'a tasty snack', 'a small part', 'a birthday'], 'Idioms don’t mean what their words say.'),
    Q('Which is a metaphor?', ['The stars were diamonds in the sky.', 'The stars were like diamonds.', 'The stars shone brightly.', 'The stars twinkled as diamonds do.'], 'It says the stars ARE diamonds.')
  ], [
    Q('“Her laugh was a song that filled the room.” What does the metaphor suggest about her laugh?', ['It was pleasant and lifted everyone’s mood.', 'It was very loud and annoying.', 'She was singing a song.', 'Nobody heard it.'], 'A song filling a room is joyful and shared.'),
    Q('Which line uses personification to create a scary mood?', ['The shadows crept closer, reaching for my feet.', 'The shadows were dark.', 'It was as dark as night.', 'Shadows, shadows everywhere.'], 'Shadows that creep and reach feel alive and threatening.'),
    Q('Which is an extended metaphor?', ['Life is a river: sometimes calm, sometimes rough, always moving on.', 'Life is good.', 'Life is like a box of sweets.', 'Life, life, life.'], 'The metaphor is carried on over several ideas.'),
    Q('“Jumbo shrimp” is an example of…', ['an oxymoron', 'a simile', 'onomatopoeia', 'alliteration'], '“Jumbo” (huge) and “shrimp” (tiny) contradict each other.'),
    Q('“The fire station burned down.” Why is this funny?', ['It is ironic: the opposite of what you expect.', 'It uses alliteration.', 'It is a simile.', 'It is onomatopoeia.'], 'A fire station should be the last place to burn: situational irony.'),
    Q('Which sentence uses TWO devices?', ['The bitter, biting wind bullied the trees.', 'The wind was cold.', 'It was windy.', 'The trees moved.'], 'Alliteration (b…) and personification (bullied).'),
    Q('Why might a poet write “The moon was a ghostly galleon” instead of “The moon was pale”?', ['To create a vivid, mysterious picture', 'Because it is shorter', 'To give a fact', 'To make it rhyme with “pale”'], 'A ghostly ship gives mood and image, not just a fact.'),
    Q('What is the effect of the short sentence and onomatopoeia: “Bang. Then silence.”?', ['It shocks the reader and builds tension.', 'It makes the text longer.', 'It explains a science fact.', 'It shows the writer is happy.'], 'The sudden sound and pause create suspense.')
  ], [
    D('“The trees whispered secrets” is a simile.', 'a simile', 'personification', 'Trees whispering is a human action: personification.'),
    D('“As light as a feather” is a metaphor.', 'a metaphor', 'a simile', 'It uses “as”: a simile.'),
    D('“I like pizza” is a simile because it uses “like”.', 'is a simile', 'is not a simile', '“Like” here means enjoy, not a comparison.'),
    D('“Deafening silence” is alliteration.', 'alliteration', 'an oxymoron', 'Deafening and silence are opposites.'),
    D('“Break a leg” means to hurt yourself.', 'to hurt yourself', 'good luck', 'It is an idiom: its meaning isn’t literal.'),
    D('“The school was a prison” means the school had bars.', 'the school had bars', 'the students felt trapped', 'A metaphor carries a feeling, not a literal fact.')
  ]);

  /* ===== Batch 16: more hard types for place value, Roman, Indian system, factors, multiplying ===== */
  function addHard(id, fns) {
    var t = byId(id); if (!t || !t.hard || !t.hard.gen) return;
    var old = t.hard.gen;
    t.hard.gen = mix([function () { return old.call(t); }].concat(fns));
  }

  addHard('m-place-value', [
    function () { // rounding range
      var th = ri(12, 98), N = th * 1000, big = Math.random() < 0.5;
      return nm('A whole number rounds to ' + comma(N) + ' when rounded to the nearest thousand. What is the ' + (big ? 'largest' : 'smallest') + ' it could be?', big ? N + 499 : N - 500,
        ['Numbers from ' + comma(N - 500) + ' up to ' + comma(N + 499) + ' round to ' + comma(N) + '.', (big ? comma(N + 500) + ' would round up to ' + comma(N + 1000) + ', so the largest is ' + comma(N + 499) : comma(N - 501) + ' would round down to ' + comma(N - 1000) + ', so the smallest is ' + comma(N - 500))],
        { i: 0, text: 'Numbers from ' + comma(N - 499) + ' up to ' + comma(N + 500) + ' round to ' + comma(N) + '.' });
    },
    function () { // special numbers with different digits
      var L = pick([
        ['the smallest 5-digit number with all digits different', 10234, 'Start with 1 (0 can’t go first), then 0, 2, 3, 4.'],
        ['the largest 5-digit odd number with all digits different', 98765, 'Use 9, 8, 7, 6 at the front and end with the largest odd digit left, 5.'],
        ['the smallest 6-digit even number with all digits different', 102346, '1, 0, 2, 3, 4 at the front, then the smallest even digit not yet used: 6.'],
        ['the largest 6-digit number with all digits different that ends in 0', 987650, 'End with 0, then put 9, 8, 7, 6, 5 in front.'],
        ['the smallest 5-digit odd number with all digits different', 10235, '1, 0, 2, 3, then the smallest odd digit not used yet: 5.']]);
      return nm('What is ' + L[0] + '?', L[1], ['Think about which digit can go first, and what the last digit must be.', L[2], '= ' + comma(L[1])],
        { i: 1, text: 'Just write the digits in order: 01234.' });
    },
    function () { // halfway
      var a = ri(20, 90) * 1000 + ri(1, 9) * 100, gap = 2 * ri(2, 9) * 100, b = a + gap, mid = a + gap / 2;
      return nm('Which number is exactly halfway between ' + comma(a) + ' and ' + comma(b) + '?', mid,
        ['The gap is ' + comma(b) + ' − ' + comma(a) + ' = ' + comma(gap) + '.', 'Half the gap is ' + comma(gap / 2) + '.', comma(a) + ' + ' + comma(gap / 2) + ' = ' + comma(mid)],
        { i: 2, text: comma(a) + ' + ' + comma(gap) + ' = ' + comma(b) });
    },
    function () { // add a ten-thousand, take a hundred
      var N = ri(120000, 980000), r = N + 10000 - 100;
      return nm('Start at ' + comma(N) + '. Add 1 ten thousand, then take away 1 hundred. What number do you get?', r,
        ['Adding 1 ten thousand: ' + comma(N) + ' + 10,000 = ' + comma(N + 10000) + '.', 'Taking 1 hundred: ' + comma(N + 10000) + ' − 100 = ' + comma(r)],
        { i: 1, text: 'Taking 1 hundred: ' + comma(N + 10000) + ' − 1,000 = ' + comma(N + 9000) });
    }
  ]);

  addHard('m-roman', [
    function () { // next number across a boundary
      var n = pick([39, 49, 89, 99, 399, 499, 899, 999, 1499, 1999, 2499]), r = roman(n + 1);
      return ch('What comes straight after ' + roman(n) + '? (Write it in Roman numerals.)', r,
        [roman(n) + 'I', roman(n + 2), roman(n).replace(/IX$/, 'X'), roman(n - 1)],
        [roman(n) + ' = ' + n + '.', n + ' + 1 = ' + (n + 1) + '.', (n + 1) + ' = ' + r],
        { i: 2, text: (n + 1) + ' = ' + roman(n) + 'I' });
    },
    function () { // smallest number from given letters
      var sets = [['X', 'V', 'I'], ['C', 'X', 'I'], ['L', 'X', 'I'], ['C', 'L', 'X'], ['M', 'C', 'X'], ['X', 'I', 'V', 'L']];
      var L = pick(sets), best = null, bestS = '', worst = null;
      perms(L).forEach(function (p) { var s = p.join(''), v = unroman(s); if (v && roman(v) === s) { if (best === null || v < best) { best = v; bestS = s; } if (worst === null || v > worst) worst = v; } });
      return nm('Use each of the letters ' + L.join(', ') + ' exactly once to make a correct Roman numeral. What is the SMALLEST number you can make?', best,
        ['A smaller letter before a bigger one subtracts, so put a small letter in front where the rules allow.', 'Try the orders that are real Roman numerals: the smallest is ' + bestS + '.', bestS + ' = ' + best],
        { i: 2, text: 'The biggest-first order is smallest: ' + worst + '.' });
    },
    function () { // Roman × number word problem
      var y = ri(1950, 2020), age = ri(11, 70);
      return nm('A man was born in ' + roman(y) + '. In which year was he ' + age + ' years old? (Answer as a number.)', y + age,
        [roman(y) + ' = ' + y + '.', y + ' + ' + age + ' = ' + (y + age)],
        { i: 0, text: roman(y) + ' = ' + (y + 10) + '.' });
    }
  ]);

  addHard('m-indian-system', [
    function () { // crore to million
      var c = pick([1.25, 2.5, 3.75, 4.5, 12.5, 0.8]), N = Math.round(c * 10000000), m = N / 1000000;
      return nm('A city has ' + indian(N) + ' people. How many million is that?', String(m),
        ['1 million = 10,00,000 (10 lakh).', indian(N) + ' ÷ 10,00,000 = ' + m + '.'],
        { i: 0, text: '1 million = 1,00,000 (1 lakh).' });
    },
    function () { // how many X in a crore
      var L = pick([['lakhs', 100, '1,00,00,000 ÷ 1,00,000'], ['thousands', 10000, '1,00,00,000 ÷ 1,000'], ['ten-thousands', 1000, '1,00,00,000 ÷ 10,000'], ['ten-lakhs', 10, '1,00,00,000 ÷ 10,00,000']]);
      return nm('How many ' + L[0] + ' make 1 crore?', L[1], ['1 crore = 1,00,00,000.', L[2] + ' = ' + comma(L[1])], { i: 0, text: '1 crore = 10,00,000.' });
    },
    function () { // add crores, lakhs, thousands
      var c = ri(1, 9), l = ri(10, 99), t = ri(10, 99), N = c * 10000000 + l * 100000 + t * 1000;
      return nm(c + ' crore + ' + l + ' lakh + ' + t + ' thousand = ? (in figures)', N,
        [c + ' crore = ' + indian(c * 10000000) + '.', l + ' lakh = ' + indian(l * 100000) + '.', t + ' thousand = ' + indian(t * 1000) + '.', 'Total: ' + indian(N)],
        { i: 1, text: l + ' lakh = ' + indian(l * 1000) + '.' });
    }
  ]);

  addHard('m-factors', [
    function () { // smallest number with exactly k factors
      var L = pick([[4, 6], [5, 16], [6, 12], [8, 24], [9, 36], [10, 48], [3, 4]]);
      return nm('What is the smallest number that has exactly ' + L[0] + ' factors?', L[1],
        ['Count the factors of small numbers in order.', 'The first one with exactly ' + L[0] + ' factors is ' + L[1] + '.', 'Check by listing: ' + (function (n) { var f = []; for (var i = 1; i <= n; i++) if (n % i === 0) f.push(i); return f.join(', '); })(L[1])],
        { i: 1, text: 'Numbers with ' + L[0] + ' factors are always ' + L[0] + ' × 2 = ' + (2 * L[0]) + '.' });
    },
    function () { // make a perfect square
      var k = pick([2, 3, 5, 6, 7, 10]), s = ri(2, 6), n = k * s * s;
      return nm('What is the smallest whole number you can multiply ' + n + ' by to make a perfect square?', k,
        [n + ' = ' + primeFactors(n).join(' × ') + '.', 'In a square, every prime appears an even number of times.', 'The primes with an odd count multiply to ' + k + '.'],
        { i: 2, text: 'Multiply by ' + n + ' itself to get ' + (n * n) + '.' });
    },
    function () { // largest square tile
      var h = pick([20, 25, 30, 40, 50, 60]), a = h * ri(2, 6), b; do { b = h * ri(2, 6); } while (gcd(a / h, b / h) !== 1 || a === b);
      var tiles = (a / h) * (b / h);
      return nm('A floor is ' + a + ' cm by ' + b + ' cm. It is covered with the largest possible square tiles, with no cutting. How many tiles are needed?', tiles,
        ['The tile side is the HCF of ' + a + ' and ' + b + ': ' + h + ' cm.', a + ' ÷ ' + h + ' = ' + (a / h) + ' tiles along, ' + b + ' ÷ ' + h + ' = ' + (b / h) + ' tiles down.', (a / h) + ' × ' + (b / h) + ' = ' + tiles + ' tiles'],
        { i: 0, text: 'The tile side is the LCM of ' + a + ' and ' + b + ': ' + lcm(a, b) + ' cm.' });
    }
  ]);

  addHard('m-multiply', [
    function () { // consecutive product
      var n = ri(21, 70), p = n * (n + 1);
      return nm('Two numbers next to each other multiply to make ' + comma(p) + '. What is the smaller number?', n,
        ['Estimate: the numbers are close to the square root of ' + comma(p) + '.', n + ' × ' + n + ' = ' + comma(n * n) + ' (a little less), so try ' + n + ' × ' + (n + 1) + '.', n + ' × ' + (n + 1) + ' = ' + comma(p) + '. ✓'],
        { i: 2, text: (n - 1) + ' × ' + n + ' = ' + comma(p) + '. ✓' });
    },
    function () { // 99 × n
      var m = pick([99, 999, 98, 101]), n = ri(13, 89), r = m * n, base = m === 98 || m === 99 ? 100 : m === 999 ? 1000 : 100, diff = m - base;
      return nm('Work out ' + m + ' × ' + n + ' in your head, using ' + base + ' × ' + n + '.', r,
        [base + ' × ' + n + ' = ' + comma(base * n) + '.', (diff < 0 ? 'Take away ' : 'Add ') + Math.abs(diff) + ' × ' + n + ' = ' + (Math.abs(diff) * n) + '.', '= ' + comma(r)],
        { i: 1, text: (diff < 0 ? 'Take away ' : 'Add ') + Math.abs(diff) + '.' });
    },
    function () { // trailing zeros
      var A = pick([25, 125, 50, 75]), B = pick([4, 8, 16, 40, 48, 12]), C = pick([5, 20, 30, 60]), p = A * B * C, z = 0, q = p;
      while (q % 10 === 0) { z++; q /= 10; }
      return nm('How many zeros are at the end of the answer to ' + A + ' × ' + B + ' × ' + C + '?', z,
        ['Pair 2s with 5s: each 2 × 5 makes a 10.', A + ' × ' + B + ' × ' + C + ' = ' + comma(p) + '.', 'It ends in ' + z + ' zero' + (z === 1 ? '' : 's') + '.'],
        { i: 1, text: 'Count the zeros in the question: ' + ((String(A) + B + C).split('0').length - 1) + '.' });
    }
  ]);

  /* ===== Batch 17: more hard types for dividing, equivalent fractions, bar models, data, shapes ===== */
  addHard('m-divide', [
    function () { // largest 3-digit multiple
      var d = ri(13, 47), r = 999 % d, ans = 999 - r;
      return nm('What is the largest 3-digit number that ' + d + ' divides into exactly?', ans,
        ['Divide the largest 3-digit number: 999 ÷ ' + d + ' = ' + Math.floor(999 / d) + ' remainder ' + r + '.', 'Take away the remainder: 999 − ' + r + ' = ' + ans + '.'],
        { i: 1, text: 'Add the remainder: 999 + ' + r + ' = ' + (999 + r) + '.' });
    },
    function () { // rebuild from quotient and remainder
      var d = ri(6, 19), q = ri(24, 99), r = ri(1, d - 1), n = d * q + r;
      return nm('When a number is divided by ' + d + ', the answer is ' + q + ' remainder ' + r + '. What is the number?', n,
        ['Number = divisor × quotient + remainder.', d + ' × ' + q + ' = ' + (d * q) + '.', (d * q) + ' + ' + r + ' = ' + n],
        { i: 2, text: (d * q) + ' − ' + r + ' = ' + (d * q - r) });
    },
    function () { // round up for buses
      var c = ri(32, 56), s, full; do { s = ri(300, 900); } while (s % c === 0);
      full = Math.ceil(s / c);
      return nm(comma(s) + ' students are going on a trip. Each bus holds ' + c + '. How many buses are needed so everyone can go?', full,
        [s + ' ÷ ' + c + ' = ' + Math.floor(s / c) + ' remainder ' + (s % c) + '.', 'The ' + (s % c) + ' students left over still need a bus.', 'So ' + full + ' buses.'],
        { i: 1, text: 'Ignore the ' + (s % c) + ' left over: ' + Math.floor(s / c) + ' buses.' });
    },
    function () { // remainder puzzle
      var d = pick([4, 5, 6, 7, 8, 9]), r = ri(1, d - 1), k = ri(2, 4), m = d * k, ans = r;
      var r2 = ri(1, m - 1); while (r2 % d !== r) r2 = ri(1, m - 1);
      return nm('A number leaves a remainder of ' + r2 + ' when divided by ' + m + '. What remainder does it leave when divided by ' + d + '?', ans,
        ['The number is (a multiple of ' + m + ') + ' + r2 + '.', 'Every multiple of ' + m + ' is also a multiple of ' + d + ', because ' + m + ' = ' + d + ' × ' + k + '.', 'So only ' + r2 + ' matters: ' + r2 + ' ÷ ' + d + ' leaves ' + ans + '.'],
        { i: 2, text: 'So the remainder is still ' + r2 + '.' });
    }
  ]);

  addHard('m-frac-equiv', [
    function () { // fraction strictly between
      var a, b, c, d2; do { b = ri(3, 9); a = ri(1, b - 1); d2 = ri(3, 9); c = ri(1, d2 - 1); } while (a * d2 >= c * b || gcd(a, b) !== 1 || gcd(c, d2) !== 1 || c * b - a * d2 > 2);
      var mp = a + c, mq = b + d2, g = gcd(mp, mq), right = fq(mp / g, mq / g);
      var lo = fq(a, b), hi = fq(c, d2);
      var w1 = a > 1 ? fq(a - 1, b) : fq(1, b + 1), w2 = c + 1 < d2 ? fq(c + 1, d2) : fq(d2, d2 + 1);
      return ch('Which fraction is between ' + lo + ' and ' + hi + '?', right, [w1, w2, fq(1, 2) === right || (a * 2 < b && c * 2 > d2) ? fq(1, 10) : fq(9, 10)],
        ['Add the tops and add the bottoms: {' + mp + '/' + mq + '} always lies between the two fractions.', 'Check: ' + lo + ' < ' + right + ' < ' + hi + '.'],
        { i: 0, text: 'Add the two fractions: they make something in between.' });
    },
    function () { // simplified to p/q, sum known
      var p = ri(2, 7), q; do { q = ri(p + 1, 11); } while (gcd(p, q) !== 1);
      var k = ri(3, 9), x = p * k, y = q * k, which = Math.random() < 0.5;
      return nm('A fraction simplifies to ' + fq(p, q) + '. Its top and bottom add up to ' + (x + y) + '. What is its ' + (which ? 'top (numerator)' : 'bottom (denominator)') + '?', which ? x : y,
        ['The fraction is {' + p + '×k / ' + q + '×k}, so top + bottom = ' + (p + q) + ' × k.', (p + q) + ' × k = ' + (x + y) + ', so k = ' + k + '.', which ? 'Top = ' + p + ' × ' + k + ' = ' + x : 'Bottom = ' + q + ' × ' + k + ' = ' + y],
        { i: 1, text: 'k = ' + (x + y) + ' − ' + (p + q) + ' = ' + (x + y - p - q) + '.' });
    },
    function () { // largest of four
      var L = shuffle([[5, 8], [3, 5], [7, 12], [2, 3], [4, 7], [5, 9], [7, 11], [3, 4]]).slice(0, 4);
      var best = L.reduce(function (m, f) { return f[0] / f[1] > m[0] / m[1] ? f : m; });
      return ch('Which is the largest fraction?', fq(best[0], best[1]), L.filter(function (f) { return f !== best; }).map(function (f) { return fq(f[0], f[1]); }),
        ['Turn each into a decimal (top ÷ bottom): ' + L.map(function (f) { return fq(f[0], f[1]) + ' ≈ ' + (f[0] / f[1]).toFixed(3); }).join(', ') + '.', 'The largest is ' + fq(best[0], best[1]) + '.'],
        { i: 1, text: 'The one with the largest bottom number is largest.' });
    }
  ]);

  addHard('m-bar-models', [
    function () { // A is p/q of B, difference known
      var p = ri(2, 5), q; do { q = ri(p + 1, 9); } while (gcd(p, q) !== 1);
      var u = ri(4, 25), A = p * u, B = q * u, diff = B - A, askA = Math.random() < 0.5;
      return nm('Riya’s savings are ' + fq(p, q) + ' of Kabir’s. Kabir has ₹' + diff + ' more than Riya. How much does ' + (askA ? 'Riya' : 'Kabir') + ' have, in rupees?', askA ? A : B,
        ['Draw Kabir as ' + q + ' equal parts; Riya is ' + p + ' of those parts.', 'The difference is ' + (q - p) + ' part' + (q - p > 1 ? 's' : '') + ' = ₹' + diff + ', so 1 part = ₹' + u + '.', askA ? 'Riya = ' + p + ' × ' + u + ' = ₹' + A : 'Kabir = ' + q + ' × ' + u + ' = ₹' + B],
        { i: 1, text: 'The difference is ' + q + ' parts = ₹' + diff + ', so 1 part = ₹' + (diff / q).toFixed(1) + '.' });
    },
    function () { // spend 1/p then 1/q of the rest
      var p = ri(3, 5), q = ri(2, 4), u = ri(5, 30), orig = p * q * u * 10, after1 = orig - orig / p, left = after1 - after1 / q;
      return nm('Anu spent {1/' + p + '} of her money on a book, then {1/' + q + '} of what was left on lunch. She had ₹' + comma(left) + ' left. How much did she start with, in rupees?', orig,
        ['After the book, {' + (p - 1) + '/' + p + '} is left. After lunch, {' + (q - 1) + '/' + q + '} of that is left.', 'Left = {' + (p - 1) + '/' + p + '} × {' + (q - 1) + '/' + q + '} = {' + ((p - 1) * (q - 1)) + '/' + (p * q) + '} of the money.', '{' + ((p - 1) * (q - 1)) + '/' + (p * q) + '} is ₹' + comma(left) + ', so the whole is ₹' + comma(orig) + '.'],
        { i: 1, text: 'Left = 1 − {1/' + p + '} − {1/' + q + '} of the money.' });
    },
    function () { // ratio with difference, find total
      var a = ri(2, 5), b; do { b = ri(a + 1, 9); } while (gcd(a, b) !== 1);
      var u = ri(3, 12), diff = (b - a) * u, tot = (a + b) * u;
      return nm('The ratio of boys to girls in a club is ' + a + ' : ' + b + '. There are ' + diff + ' more girls than boys. How many children are in the club?', tot,
        ['Boys = ' + a + ' parts, girls = ' + b + ' parts. The difference is ' + (b - a) + ' parts.', (b - a) + ' parts = ' + diff + ', so 1 part = ' + u + '.', 'Total = ' + (a + b) + ' parts = ' + tot],
        { i: 2, text: 'Total = ' + b + ' parts = ' + (b * u) });
    }
  ]);

  addHard('m-data', [
    function () { // new number changes the mean
      var n = ri(4, 7), m = ri(20, 60), m2 = m + pick([-3, -2, 2, 3, 4]), x = (n + 1) * m2 - n * m;
      return nm('The mean of ' + n + ' numbers is ' + m + '. One more number is added, and the mean becomes ' + m2 + '. What number was added?', x,
        ['Total of the ' + n + ' numbers = ' + n + ' × ' + m + ' = ' + (n * m) + '.', 'New total = ' + (n + 1) + ' × ' + m2 + ' = ' + ((n + 1) * m2) + '.', 'Added number = ' + ((n + 1) * m2) + ' − ' + (n * m) + ' = ' + x],
        { i: 1, text: 'New total = ' + n + ' × ' + m2 + ' = ' + (n * m2) + '.' });
    },
    function () { // missing value from mean
      var vals = [ri(10, 40), ri(10, 40), ri(10, 40), ri(10, 40)], m = ri(20, 35), x = 5 * m - sum(vals);
      if (x < 1) { x = ri(5, 30); m = (sum(vals) + x) / 5; if (!Number.isInteger(m)) { vals[0] += 5 - ((sum(vals) + x) % 5); m = (sum(vals) + x) / 5; } }
      return nm('The mean of five test scores is ' + m + '. Four of them are ' + vals.join(', ') + '. What is the fifth score?', x,
        ['Total of all five = 5 × ' + m + ' = ' + (5 * m) + '.', 'The four add up to ' + sum(vals) + '.', 'Fifth = ' + (5 * m) + ' − ' + sum(vals) + ' = ' + x],
        { i: 0, text: 'Total of all five = ' + m + '.' });
    },
    function () { // mean vs median after an outlier
      var base = [ri(10, 15), ri(16, 20), ri(21, 25), ri(26, 30)], big = ri(90, 150), L = base.concat([big]), med = base[2], mean = sum(L) / 5;
      if (!Number.isInteger(mean)) { L[4] += 5 - (sum(L) % 5); big = L[4]; mean = sum(L) / 5; }
      return ch('The numbers ' + L.join(', ') + ' are in order. Which describes them more fairly, and why?', 'The median (' + med + '), because ' + big + ' pulls the mean up to ' + mean,
        ['The mean (' + mean + '), because it uses every number', 'The range (' + (big - L[0]) + '), because it is largest', 'The mode, because one number repeats'],
        ['Median = middle number = ' + med + '.', 'Mean = ' + sum(L) + ' ÷ 5 = ' + mean + '.', 'One very large number (' + big + ') drags the mean far above most of the data, so the median is fairer.'],
        { i: 1, text: 'Mean = ' + sum(L) + ' ÷ 4 = ' + (sum(L) / 4) + '.' });
    }
  ]);

  addHard('m-shapes', [
    function () { // sides from interior angle
      var n = pick([5, 6, 8, 9, 10, 12, 15, 18, 20]), ext = 360 / n, int = 180 - ext;
      return nm('Each interior angle of a regular polygon is ' + int + '°. How many sides does it have?', n,
        ['Each exterior angle = 180° − ' + int + '° = ' + ext + '°.', 'The exterior angles add up to 360°.', '360 ÷ ' + ext + ' = ' + n + ' sides'],
        { i: 1, text: 'The exterior angles add up to 180°.' });
    },
    function () { // diagonals
      var n = ri(5, 12), d = n * (n - 3) / 2;
      return nm('How many diagonals does a polygon with ' + n + ' sides have?', d,
        ['From each corner, you can draw a diagonal to every corner except itself and its 2 neighbours: ' + (n - 3) + ' diagonals.', n + ' corners × ' + (n - 3) + ' = ' + (n * (n - 3)) + '.', 'Each diagonal was counted twice, so ' + (n * (n - 3)) + ' ÷ 2 = ' + d],
        { i: 2, text: 'So there are ' + (n * (n - 3)) + ' diagonals.' });
    },
    function () { // sides from angle sum
      var n = ri(5, 14), S = (n - 2) * 180;
      return nm('The interior angles of a polygon add up to ' + comma(S) + '°. How many sides does it have?', n,
        ['Angle sum = (sides − 2) × 180°.', comma(S) + ' ÷ 180 = ' + (n - 2) + '.', 'Sides = ' + (n - 2) + ' + 2 = ' + n],
        { i: 2, text: 'Sides = ' + (n - 2) + '.' });
    },
    function () { // prism edges
      var n = ri(5, 12), shape = NGON[n] || (n + '-sided');
      var ask = pick(['edges', 'faces', 'vertices']), val = ask === 'edges' ? 3 * n : ask === 'faces' ? n + 2 : 2 * n;
      return nm('How many ' + ask + ' does a prism with a ' + shape + ' base (' + n + ' sides) have?', val,
        ['A prism has 2 matching bases joined by rectangles.', ask === 'edges' ? n + ' edges on each base + ' + n + ' joining edges = ' + (3 * n) + '.' : ask === 'faces' ? '2 bases + ' + n + ' rectangles = ' + (n + 2) + '.' : n + ' corners on each base × 2 = ' + (2 * n) + '.'],
        { i: 1, text: ask === 'edges' ? n + ' edges on each base = ' + (2 * n) + '.' : ask === 'faces' ? n + ' rectangles = ' + n + '.' : n + ' corners.' });
    }
  ]);

  /* ===== Batch 18: more hard types for time, perimeter/area, area/volume, decimals, angles ===== */
  addHard('m-measure-time', [
    function () { // a slow clock
      var loss = ri(2, 5), start = ri(6, 9) * 60, hrs = ri(6, 12), shown = start + hrs * 60 - loss * hrs, real = start + hrs * 60;
      return ch('A clock loses ' + loss + ' minutes every hour. It is set to the right time at ' + ampm(start) + '. What time does it show when the real time is ' + ampm(real) + '?', ampm(shown),
        [ampm(real - loss), ampm(real + loss * hrs), ampm(real - 60)],
        ['From ' + ampm(start) + ' to ' + ampm(real) + ' is ' + hrs + ' hours.', 'It loses ' + loss + ' × ' + hrs + ' = ' + (loss * hrs) + ' minutes.', ampm(real) + ' − ' + (loss * hrs) + ' minutes = ' + ampm(shown)],
        { i: 1, text: 'It loses ' + loss + ' minutes.' });
    },
    function () { // angle between hands on the hour
      var h = ri(1, 11), ang = Math.min(30 * h, 360 - 30 * h);
      return nm('What is the smaller angle between the hands of a clock at exactly ' + h + ' o’clock?', ang,
        ['The 12 numbers split 360° into 12 gaps of 30°.', 'At ' + h + ' o’clock the hands are ' + Math.min(h, 12 - h) + ' gaps apart.', Math.min(h, 12 - h) + ' × 30° = ' + ang + '°'],
        { i: 0, text: 'The 12 numbers split 360° into 12 gaps of 12°.' });
    },
    function () { // seconds in a time
      var h = ri(1, 3), m = ri(5, 55), s = h * 3600 + m * 60;
      return nm('How many seconds are there in ' + h + ' hour' + (h > 1 ? 's' : '') + ' ' + m + ' minutes?', s,
        [h + ' hour' + (h > 1 ? 's' : '') + ' = ' + h + ' × 60 × 60 = ' + comma(h * 3600) + ' seconds.', m + ' minutes = ' + m + ' × 60 = ' + comma(m * 60) + ' seconds.', 'Total: ' + comma(s)],
        { i: 0, text: h + ' hour' + (h > 1 ? 's' : '') + ' = ' + h + ' × 60 = ' + (h * 60) + ' seconds.' });
    }
  ]);

  addHard('m-perimeter-area', [
    function () { // path around a garden
      var L = ri(8, 20), W = ri(5, L - 1), w = ri(1, 3), A = (L + 2 * w) * (W + 2 * w) - L * W;
      return nm('A garden is ' + L + ' m by ' + W + ' m. A path ' + w + ' m wide goes all the way round the outside. What is the area of the path, in m²?', A,
        ['Garden plus path: (' + L + ' + ' + (2 * w) + ') by (' + W + ' + ' + (2 * w) + ') = ' + (L + 2 * w) + ' by ' + (W + 2 * w) + ' = ' + ((L + 2 * w) * (W + 2 * w)) + ' m².', 'Garden alone: ' + L + ' × ' + W + ' = ' + (L * W) + ' m².', 'Path = ' + ((L + 2 * w) * (W + 2 * w)) + ' − ' + (L * W) + ' = ' + A + ' m²'],
        { i: 0, text: 'Garden plus path: (' + L + ' + ' + w + ') by (' + W + ' + ' + w + ') = ' + ((L + w) * (W + w)) + ' m².' });
    },
    function () { // square from perimeter
      var s = ri(6, 25), P = 4 * s;
      return nm('A square has a perimeter of ' + P + ' cm. What is its area, in cm²?', s * s,
        ['Each side = ' + P + ' ÷ 4 = ' + s + ' cm.', 'Area = ' + s + ' × ' + s + ' = ' + (s * s) + ' cm²'],
        { i: 0, text: 'Each side = ' + P + ' ÷ 2 = ' + (P / 2) + ' cm.' });
    },
    function () { // area + length -> perimeter
      var L = ri(9, 24), W = ri(3, L - 1), A = L * W;
      return nm('A rectangle has an area of ' + A + ' cm² and a length of ' + L + ' cm. What is its perimeter, in cm?', 2 * (L + W),
        ['Width = ' + A + ' ÷ ' + L + ' = ' + W + ' cm.', 'Perimeter = 2 × (' + L + ' + ' + W + ') = ' + (2 * (L + W)) + ' cm'],
        { i: 1, text: 'Perimeter = ' + L + ' + ' + W + ' = ' + (L + W) + ' cm' });
    },
    function () { // scaling
      var k = ri(2, 5);
      return nm('Every side of a rectangle is made ' + k + ' times as long. How many times as big is its area now?', k * k,
        ['Length × ' + k + ' and width × ' + k + '.', 'Area = length × width, so it is multiplied by ' + k + ' × ' + k + ' = ' + (k * k) + '.'],
        { i: 1, text: 'Area = length × width, so it is multiplied by ' + k + '.' });
    }
  ]);

  addHard('m-area-volume', [
    function () { // cube volume from surface area
      var s = ri(2, 9), SA = 6 * s * s;
      return nm('A cube has a total surface area of ' + SA + ' cm². What is its volume, in cm³?', s * s * s,
        ['A cube has 6 equal square faces: each is ' + SA + ' ÷ 6 = ' + (s * s) + ' cm².', 'So each edge is ' + s + ' cm.', 'Volume = ' + s + ' × ' + s + ' × ' + s + ' = ' + (s * s * s) + ' cm³'],
        { i: 0, text: 'A cube has 4 equal square faces: each is ' + SA + ' ÷ 4 = ' + (SA / 4) + ' cm².' });
    },
    function () { // small cubes in a box
      var a = ri(2, 4), x = ri(2, 6), y = ri(2, 6), z = ri(2, 5), n = x * y * z;
      return nm('How many cubes with edges of ' + a + ' cm fit exactly into a box ' + (a * x) + ' cm × ' + (a * y) + ' cm × ' + (a * z) + ' cm?', n,
        ['Along each edge: ' + (a * x) + ' ÷ ' + a + ' = ' + x + ', ' + (a * y) + ' ÷ ' + a + ' = ' + y + ', ' + (a * z) + ' ÷ ' + a + ' = ' + z + '.', x + ' × ' + y + ' × ' + z + ' = ' + n + ' cubes'],
        { i: 0, text: 'Divide the box volume by ' + a + ': ' + (a * a * a * n) + ' ÷ ' + a + ' = ' + (a * a * n) + '.' });
    },
    function () { // tank in litres
      var L = ri(2, 8) * 10, W = ri(2, 6) * 10, H = ri(2, 5) * 10, v = L * W * H, lit = v / 1000;
      return nm('A fish tank is ' + L + ' cm long, ' + W + ' cm wide and ' + H + ' cm tall. How many litres does it hold when full? (1 litre = 1,000 cm³)', lit,
        ['Volume = ' + L + ' × ' + W + ' × ' + H + ' = ' + comma(v) + ' cm³.', comma(v) + ' ÷ 1,000 = ' + lit + ' litres'],
        { i: 1, text: comma(v) + ' ÷ 100 = ' + (v / 100) + ' litres' });
    },
    function () { // water rise
      var s = pick([5, 10]), base = pick([[25, 20], [50, 20], [25, 40], [50, 25]]), rise = s * s * s / (base[0] * base[1]);
      if (!Number.isInteger(rise * 10)) { s = 10; base = [50, 20]; rise = 1; }
      return nm('A tank has a base ' + base[0] + ' cm by ' + base[1] + ' cm and is half full of water. A solid metal cube with ' + s + ' cm edges is dropped in. By how many cm does the water rise?', String(rise),
        ['The cube pushes up its own volume of water: ' + s + '³ = ' + (s * s * s) + ' cm³.', 'Base area = ' + base[0] + ' × ' + base[1] + ' = ' + (base[0] * base[1]) + ' cm².', 'Rise = ' + (s * s * s) + ' ÷ ' + (base[0] * base[1]) + ' = ' + rise + ' cm'],
        { i: 0, text: 'The cube pushes up water equal to its side: ' + s + ' cm.' });
    }
  ]);

  addHard('m-decimals', [
    function () { // largest of tricky decimals
      var b = ri(1, 8), L = shuffle(['0.' + b + '9', '0.' + (b + 1), '0.' + b + '05', '0.0' + (b + 1)]), best = '0.' + (b + 1);
      return ch('Which is the largest?', best, L.filter(function (x) { return x !== best; }),
        ['Line up the decimal places: ' + L.map(function (x) { return (+x).toFixed(3); }).join(', ') + '.', 'The largest is ' + (+best).toFixed(3) + ' = ' + best + '.'],
        { i: 1, text: 'The one with the most digits is largest.' });
    },
    function () { // how many 2dp numbers between
      var a = ri(1, 9), t = ri(1, 8);
      return nm('How many numbers with exactly two decimal places lie between ' + a + '.' + t + ' and ' + a + '.' + (t + 1) + '?', 9,
        [a + '.' + t + ' = ' + a + '.' + t + '0 and ' + a + '.' + (t + 1) + ' = ' + a + '.' + (t + 1) + '0.', 'In between: ' + a + '.' + t + '1, ' + a + '.' + t + '2, … ' + a + '.' + t + '9.', 'That is 9 numbers.'],
        { i: 2, text: 'That is 10 numbers.' });
    },
    function () { // decimal to fraction
      var L = pick([['0.375', 3, 8], ['0.625', 5, 8], ['0.875', 7, 8], ['0.125', 1, 8], ['0.35', 7, 20], ['0.45', 9, 20], ['0.15', 3, 20], ['0.36', 9, 25], ['0.64', 16, 25]]);
      var den = Math.pow(10, L[0].length - 2), top = Math.round(+L[0] * den);
      return nm('Write ' + L[0] + ' as a fraction in its simplest form.', L[1] + '/' + L[2],
        [L[0] + ' = {' + top + '/' + den + '}.', 'Divide top and bottom by ' + (top / L[1]) + ': {' + L[1] + '/' + L[2] + '}'],
        { i: 0, text: L[0] + ' = {' + top + '/' + (den / 10) + '}.' });
    },
    function () { // rounding to 2 dp
      var x = ri(1, 9) + ri(1000, 9999) / 10000, r = (Math.round(x * 100) / 100).toFixed(2), s = x.toFixed(4);
      if (s.charAt(5) === '5') { x += 0.0001; s = x.toFixed(4); r = (Math.round(x * 100) / 100).toFixed(2); }
      return nm('Round ' + s + ' to 2 decimal places.', r,
        ['Look at the third decimal place: ' + s.charAt(4) + '.', s.charAt(4) >= '5' ? 'It is 5 or more, so round the second place up.' : 'It is less than 5, so keep the second place.', '= ' + r],
        { i: 2, text: '= ' + x.toFixed(3) + ' (rounded to 3 places by mistake)' });
    }
  ]);

  addHard('m-angles', [
    function () { // angles in a ratio on a straight line
      var a = ri(1, 5), b; do { b = ri(1, 7); } while (b === a || gcd(a, b) !== 1 || 180 % (a + b));
      var u = 180 / (a + b), big = Math.max(a, b) * u;
      return nm('Two angles on a straight line are in the ratio ' + a + ' : ' + b + '. What is the larger angle, in degrees?', big,
        ['Angles on a straight line add up to 180°.', (a + b) + ' parts = 180°, so 1 part = ' + u + '°.', 'Larger = ' + Math.max(a, b) + ' × ' + u + ' = ' + big + '°'],
        { i: 0, text: 'Angles on a straight line add up to 360°.' });
    },
    function () { // k times its complement or supplement
      var sup = Math.random() < 0.5, ks = sup ? [2, 3, 4, 5, 8, 9, 11] : [2, 4, 5, 8, 9, 14], k = pick(ks), T = sup ? 180 : 90, x = T * k / (k + 1);
      return nm('An angle is ' + k + ' times its ' + (sup ? 'supplement' : 'complement') + '. What is the angle, in degrees?', x,
        ['Let the ' + (sup ? 'supplement' : 'complement') + ' be y. The angle is ' + k + 'y.', k + 'y + y = ' + T + '°, so y = ' + (T / (k + 1)) + '°.', 'The angle = ' + k + ' × ' + (T / (k + 1)) + ' = ' + x + '°'],
        { i: 1, text: k + 'y + y = ' + (sup ? 90 : 180) + '°, so y = ' + ((sup ? 90 : 180) / (k + 1)) + '°.' });
    },
    function () { // isosceles
      var v = 2 * ri(10, 70), b = (180 - v) / 2;
      return nm('In an isosceles triangle, the angle between the two equal sides is ' + v + '°. What is each of the other two angles?', b,
        ['The other two angles are equal.', '180° − ' + v + '° = ' + (180 - v) + '°.', (180 - v) + ' ÷ 2 = ' + b + '°'],
        { i: 2, text: 'They are also ' + v + '°.' });
    },
    function () { // co-interior angles
      var m = ri(2, 4), c = ri(1, 6) * 5, x; do { c = ri(1, 8) * 5; x = (180 - c) / (m + 1); } while (!Number.isInteger(x));
      return nm('Two parallel lines are crossed by another line. Two co-interior angles (on the same side, between the lines) are x° and (' + m + 'x + ' + c + ')°. What is x?', x,
        ['Co-interior angles add up to 180°.', 'x + ' + m + 'x + ' + c + ' = 180, so ' + (m + 1) + 'x = ' + (180 - c) + '.', 'x = ' + x],
        { i: 0, text: 'Co-interior angles are equal.' });
    }
  ]);

  /* ===== Batch 19: more hard types for adding/subtracting, fractions, percent, integers, ratio, sets ===== */
  addHard('m-add-sub', [
    function () { // missing digits in a subtraction
      var a = ri(4000, 9999), b = ri(1000, a - 1000), c = a - b, s = String(a), k = ri(1, 3), shown = s.slice(0, k) + '□' + s.slice(k + 1);
      return nm('A digit is missing: ' + shown.replace(/\B(?=(\d|□){3}$)/, ',') + ' − ' + comma(b) + ' = ' + comma(c) + '. What is the missing digit?', s.charAt(k),
        ['Undo the subtraction: ' + comma(c) + ' + ' + comma(b) + ' = ' + comma(a) + '.', 'Compare ' + comma(a) + ' with ' + shown + ': the missing digit is ' + s.charAt(k) + '.'],
        { i: 0, text: 'Undo the subtraction: ' + comma(b) + ' − ' + comma(c) + ' = ' + comma(b - c) + '.' });
    },
    function () { // three numbers, sums of pairs
      var x = ri(200, 900), y = ri(200, 900), z = ri(200, 900), ab = x + y, bc = y + z, ac = x + z, tot = x + y + z;
      return nm('A + B = ' + comma(ab) + ', B + C = ' + comma(bc) + ' and A + C = ' + comma(ac) + '. What is A + B + C?', tot,
        ['Add all three: (A + B) + (B + C) + (A + C) = ' + comma(ab + bc + ac) + '.', 'That counts each number twice.', 'So A + B + C = ' + comma(ab + bc + ac) + ' ÷ 2 = ' + comma(tot)],
        { i: 2, text: 'So A + B + C = ' + comma(ab + bc + ac) + '.' });
    },
    function () { // compensation
      var a = ri(2000, 9000), b = pick([998, 1999, 2997, 4995, 3998]), round = Math.ceil(b / 1000) * 1000, d = round - b;
      return nm('Work out ' + comma(a) + ' − ' + comma(b) + ' in your head.', a - b,
        [comma(b) + ' is ' + d + ' less than ' + comma(round) + '.', comma(a) + ' − ' + comma(round) + ' = ' + comma(a - round) + '.', 'You took away ' + d + ' too many, so add it back: ' + comma(a - round) + ' + ' + d + ' = ' + comma(a - b)],
        { i: 2, text: 'You took away ' + d + ' too many, so take ' + d + ' more: ' + comma(a - round - d) });
    }
  ]);

  addHard('m-frac-addsub', [
    function () { // missing fraction
      var b, d, a, c, have, x, sumF;
      do { b = pick([3, 4, 5, 6, 8, 9]); d = pick([3, 4, 6, 10, 12]); a = ri(1, b - 1); c = ri(1, d - 1); have = fr(a, b); x = fr(c, d); sumF = fadd(have, x); }
      while (b === d || have.q < 3 || x.q < 3 || sumF.q < 3 || sumF.q === 1);
      return nm(fm(have) + ' + □ = ' + mixd(sumF) + '. What fraction goes in the box? (simplest form)', fs(x),
        ['□ = ' + mixd(sumF) + ' − ' + fm(have) + '.', 'Use a common denominator of ' + lcm(have.q, sumF.q) + ' and subtract.', '□ = ' + fm(x)],
        { i: 0, text: '□ = ' + mixd(sumF) + ' + ' + fm(have) + '.' });
    },
    function () { // fraction of a day
      var s = pick([[1, 3], [3, 8], [1, 4], [5, 12]]), sc = pick([[1, 4], [1, 6], [1, 8], [1, 3]]), pl = pick([[1, 6], [1, 8], [1, 12]]);
      var used = fadd(fadd(fr(s[0], s[1]), fr(sc[0], sc[1])), fr(pl[0], pl[1])); if (used.p >= used.q) return byId('m-frac-addsub').hard.gen();
      var left = fsub(fr(1, 1), used), hrs = left.p * 24 / left.q; if (!Number.isInteger(hrs)) return byId('m-frac-addsub').hard.gen();
      return nm('Mira sleeps for ' + fq(s[0], s[1]) + ' of the day, is at school for ' + fq(sc[0], sc[1]) + ' and plays for ' + fq(pl[0], pl[1]) + '. How many hours of the day are left?', hrs,
        ['Add the parts: ' + fq(s[0], s[1]) + ' + ' + fq(sc[0], sc[1]) + ' + ' + fq(pl[0], pl[1]) + ' = ' + fm(used) + '.', 'Left: 1 − ' + fm(used) + ' = ' + fm(left) + ' of the day.', fm(left) + ' of 24 hours = ' + hrs + ' hours'],
        { i: 1, text: 'Left: ' + fm(used) + ' of the day.' });
    }
  ]);

  addHard('m-percent', [
    function () { // reverse percentage
      var p = pick([10, 20, 25, 40, 15, 30]), up = Math.random() < 0.5, orig = ri(4, 40) * 20, now = orig * (100 + (up ? p : -p)) / 100;
      return nm('After a ' + p + '% ' + (up ? 'increase' : 'discount') + ', a jacket costs ₹' + comma(now) + '. What was the price before, in ₹?', orig,
        ['₹' + comma(now) + ' is ' + (100 + (up ? p : -p)) + '% of the old price.', '1% = ' + comma(now) + ' ÷ ' + (100 + (up ? p : -p)) + ' = ' + dp(now / (100 + (up ? p : -p))) + '.', '100% = ₹' + comma(orig)],
        { i: 0, text: (up ? 'Take away' : 'Add') + ' ' + p + '% of ₹' + comma(now) + '.' });
    },
    function () { // percent of a percent
      var a = pick([10, 20, 25, 50]), b = pick([10, 20, 40, 50]), N = pick([200, 400, 500, 800, 1000]), v = N * a * b / 10000;
      return nm('What is ' + a + '% of ' + b + '% of ' + comma(N) + '?', dp(v),
        [b + '% of ' + comma(N) + ' = ' + dp(N * b / 100) + '.', a + '% of ' + dp(N * b / 100) + ' = ' + dp(v) + '.'],
        { i: 1, text: a + '% + ' + b + '% = ' + (a + b) + '%, so ' + (a + b) + '% of ' + comma(N) + ' = ' + dp(N * (a + b) / 100) + '.' });
    },
    function () { // what percent
      var tot = pick([40, 50, 80, 120, 160, 200, 250]), p = pick([5, 15, 35, 45, 65, 85]), part = tot * p / 100;
      if (!Number.isInteger(part)) { tot = 200; part = 2 * p; }
      return nm(part + ' out of ' + tot + ' students walk to school. What percentage is that?', p,
        ['Write it as a fraction: {' + part + '/' + tot + '}.', 'Multiply by 100: ' + part + ' × 100 ÷ ' + tot + ' = ' + p + '%'],
        { i: 1, text: 'Multiply by 100: ' + part + ' × ' + tot + ' ÷ 100 = ' + dp(part * tot / 100) + '%' });
    }
  ]);

  addHard('m-integers', [
    function () { // temperature range
      var lo = -ri(5, 25), hi = ri(5, 40);
      return nm('In a desert, the night temperature was ' + sg(lo) + '°C and the day temperature was ' + hi + '°C. By how many degrees did it rise?', hi - lo,
        ['Rise = ' + hi + ' − (' + sg(lo) + ').', 'Subtracting a negative means adding: ' + hi + ' + ' + (-lo) + ' = ' + (hi - lo)],
        { i: 1, text: 'Subtracting a negative: ' + hi + ' − ' + (-lo) + ' = ' + (hi + lo) });
    },
    function () { // sign of a long product with powers
      var n = ri(2, 9), e = ri(3, 12), neg = e % 2 === 1;
      return ch('Without working it out: is (−' + n + ')^' + e + ' positive or negative?', neg ? 'negative' : 'positive', [neg ? 'positive' : 'negative', 'zero'],
        ['(−' + n + ') is multiplied by itself ' + e + ' times.', 'Pairs of negatives make positives. ' + e + ' is ' + (neg ? 'odd, so one negative is left over' : 'even, so every negative is paired') + '.', 'So it is ' + (neg ? 'negative' : 'positive') + '.'],
        { i: 1, text: 'A negative number to any power is negative.' });
    },
    function () { // order of operations with negatives
      var a = ri(2, 9), b = ri(2, 6), c = ri(2, 5), ans = -a - b * (-c);
      return nm('Work out −' + a + ' − ' + b + ' × (−' + c + ').', sgn(ans),
        ['Multiply first: ' + b + ' × (−' + c + ') = −' + (b * c) + '.', '−' + a + ' − (−' + (b * c) + ') = −' + a + ' + ' + (b * c) + ' = ' + sg(ans)],
        { i: 0, text: 'Left to right: −' + a + ' − ' + b + ' = −' + (a + b) + ', then × (−' + c + ') = ' + ((a + b) * c) + '.' });
    }
  ]);

  addHard('m-ratio', [
    function () { // three-part ratio
      var a, b, c; do { a = ri(1, 4); b = ri(2, 5); c = ri(2, 6); } while (gcd(gcd(a, b), c) !== 1); var u = ri(5, 30), tot = (a + b + c) * u;
      return nm('₹' + comma(tot) + ' is shared between Asha, Bina and Chetan in the ratio ' + a + ' : ' + b + ' : ' + c + '. How much does Chetan get, in ₹?', c * u,
        ['Total parts = ' + a + ' + ' + b + ' + ' + c + ' = ' + (a + b + c) + '.', '1 part = ' + comma(tot) + ' ÷ ' + (a + b + c) + ' = ₹' + u + '.', 'Chetan = ' + c + ' × ' + u + ' = ₹' + (c * u)],
        { i: 1, text: '1 part = ' + comma(tot) + ' ÷ ' + c + ' = ₹' + dp(tot / c, 2) + '.' });
    },
    function () { // combine two ratios
      var a, b, c, d; do { a = ri(1, 5); b = ri(2, 6); c = ri(2, 6); d = ri(1, 5); } while (gcd(a, b) !== 1 || gcd(c, d) !== 1 || a === b || c === d); var L = lcm(b, c), A = a * L / b, B = L, C = d * L / c, g = gcd(gcd(A, B), C);
      return ch('A : B = ' + a + ' : ' + b + ' and B : C = ' + c + ' : ' + d + '. What is A : B : C?', (A / g) + ' : ' + (B / g) + ' : ' + (C / g),
        [a + ' : ' + b + ' : ' + d, a + ' : ' + (b + c) + ' : ' + d, (a * c) + ' : ' + (b * c) + ' : ' + (d * b + 1)],
        ['Make B the same in both: the LCM of ' + b + ' and ' + c + ' is ' + L + '.', 'A : B = ' + A + ' : ' + L + ' and B : C = ' + L + ' : ' + C + '.', 'A : B : C = ' + A + ' : ' + L + ' : ' + C + (g > 1 ? ' = ' + (A / g) + ' : ' + (B / g) + ' : ' + (C / g) : '')],
        { i: 0, text: 'Just join them: ' + a + ' : ' + b + ' : ' + d + '.' });
    },
    function () { // unitary method, inverse proportion
      var w, d, w2; do { w = ri(3, 8); d = ri(4, 12); w2 = ri(2, 12); } while (w2 === w || (w * d) % w2);
      return nm(w + ' workers take ' + d + ' days to build a wall. At the same speed, how many days would ' + w2 + ' workers take?', w * d / w2,
        ['Total work = ' + w + ' × ' + d + ' = ' + (w * d) + ' worker-days.', 'With ' + w2 + ' workers: ' + (w * d) + ' ÷ ' + w2 + ' = ' + (w * d / w2) + ' days.'],
        { i: 1, text: 'More workers, more days: ' + d + ' × ' + w2 + ' ÷ ' + w + ' = ' + dp(d * w2 / w, 2) + ' days.' });
    }
  ]);

  /* ===== Batch 20: more hard types for fractions ×, sets, speed, probability, decimal operations ===== */
  addHard('m-frac-multiply', [
    function () { // part of a number -> another part
      var p = ri(2, 5), q; do { q = ri(p + 1, 9); } while (gcd(p, q) !== 1);
      var r = ri(1, 5), s; do { s = ri(r + 1, 9); } while (gcd(r, s) !== 1 || s === q);
      var N = lcm(q, s) * ri(1, 4), known = N * p / q, ans = N * r / s;
      return nm(fq(p, q) + ' of a number is ' + known + '. What is ' + fq(r, s) + ' of the same number?', ans,
        [fq(p, q) + ' of the number is ' + known + ', so {1/' + q + '} of it is ' + known + ' ÷ ' + p + ' = ' + (known / p) + '.', 'The whole number is ' + (known / p) + ' × ' + q + ' = ' + N + '.', fq(r, s) + ' of ' + N + ' = ' + ans],
        { i: 1, text: 'The whole number is ' + known + ' × ' + fq(p, q) + ' = ' + dp(known * p / q, 2) + '.' });
    },
    function () { // telescoping product
      var n = ri(5, 12);
      return nm('Work out (1 − {1/2}) × (1 − {1/3}) × (1 − {1/4}) × … × (1 − {1/' + n + '}). (simplest form)', '1/' + n,
        ['Each bracket: {1/2}, {2/3}, {3/4}, … {' + (n - 1) + '/' + n + '}.', 'Each top cancels the bottom before it: {1/2} × {2/3} = {1/3}, then × {3/4} = {1/4} …', 'What is left is {1/' + n + '}.'],
        { i: 2, text: 'What is left is {' + (n - 1) + '/' + n + '}.' });
    },
    function () { // fraction of what is left in a tank
      var a = pick([[3, 4], [2, 3], [4, 5], [5, 6]]), b = pick([[1, 3], [1, 4], [2, 5], [1, 2]]), left = fmul(fr(a[0], a[1]), fsub(fr(1, 1), fr(b[0], b[1])));
      return nm('A tank is ' + fq(a[0], a[1]) + ' full. Then ' + fq(b[0], b[1]) + ' of the water in it is used. What fraction of the tank is full now? (simplest form)', fs(left),
        ['After using ' + fq(b[0], b[1]) + ' of the water, ' + fm(fsub(fr(1, 1), fr(b[0], b[1]))) + ' of the water is left.', fm(fsub(fr(1, 1), fr(b[0], b[1]))) + ' × ' + fq(a[0], a[1]) + ' = ' + fm(left) + ' of the tank.'],
        { i: 1, text: fq(a[0], a[1]) + ' − ' + fq(b[0], b[1]) + ' = ' + fm(fsub(fr(a[0], a[1]), fr(b[0], b[1]))) + ' of the tank.' });
    }
  ]);

  addHard('m-sets', [
    function () { // number of subsets
      var n = ri(3, 7);
      return nm('A set has ' + n + ' elements. How many subsets does it have altogether (including the empty set and the set itself)?', Math.pow(2, n),
        ['Each element is either in a subset or not: 2 choices.', n + ' elements: 2 × 2 × … (' + n + ' times) = 2^' + n + '.', '= ' + Math.pow(2, n)],
        { i: 1, text: n + ' elements: 2 × ' + n + ' = ' + (2 * n) + '.' });
    },
    function () { // multiples of neither
      var a = pick([2, 3, 4, 5]), b; do { b = pick([3, 5, 6, 7]); } while (b === a); var N = pick([50, 60, 100]);
      var A = Math.floor(N / a), B = Math.floor(N / b), L = lcm(a, b), C = Math.floor(N / L), nei = N - (A + B - C);
      return nm('How many whole numbers from 1 to ' + N + ' are multiples of NEITHER ' + a + ' NOR ' + b + '?', nei,
        ['Multiples of ' + a + ': ' + A + '. Multiples of ' + b + ': ' + B + '.', 'Multiples of both (of ' + L + '): ' + C + '.', 'Multiples of ' + a + ' or ' + b + ': ' + A + ' + ' + B + ' − ' + C + ' = ' + (A + B - C) + '.', 'Neither: ' + N + ' − ' + (A + B - C) + ' = ' + nei],
        { i: 2, text: 'Multiples of ' + a + ' or ' + b + ': ' + A + ' + ' + B + ' = ' + (A + B) + '.' });
    },
    function () { // n(A∩B) from union
      var both = ri(3, 12), onlyA = ri(4, 20), onlyB = ri(4, 20), nA = onlyA + both, nB = onlyB + both, U = onlyA + onlyB + both;
      return nm('n(A) = ' + nA + ', n(B) = ' + nB + ' and n(A ∪ B) = ' + U + '. How many elements are in ONLY A?', onlyA,
        ['n(A ∩ B) = n(A) + n(B) − n(A ∪ B) = ' + nA + ' + ' + nB + ' − ' + U + ' = ' + both + '.', 'Only A = n(A) − n(A ∩ B) = ' + nA + ' − ' + both + ' = ' + onlyA],
        { i: 1, text: 'Only A = n(A ∪ B) − n(A) = ' + U + ' − ' + nA + ' = ' + (U - nA) });
    }
  ]);

  addHard('m-speed', [
    function () { // towards each other
      var a = ri(4, 12) * 5, b = ri(4, 12) * 5, t = pick([1.5, 2, 2.5, 3, 4]), D = (a + b) * t;
      return nm('Two trains start ' + D + ' km apart and travel towards each other at ' + a + ' km/h and ' + b + ' km/h. After how many hours do they meet?', String(t),
        ['Moving towards each other, the gap closes at ' + a + ' + ' + b + ' = ' + (a + b) + ' km every hour.', D + ' ÷ ' + (a + b) + ' = ' + t + ' hours'],
        { i: 0, text: 'The gap closes at ' + Math.max(a, b) + ' − ' + Math.min(a, b) + ' = ' + Math.abs(a - b) + ' km every hour.' });
    },
    function () { // m/s to km/h
      var v = pick([5, 10, 15, 20, 25, 30]), up = Math.random() < 0.5, k = v * 18 / 5;
      return up ? nm('A cheetah runs at ' + v + ' m/s. What is that in km/h?', k, ['In 1 hour (3,600 s) it runs ' + v + ' × 3,600 = ' + comma(v * 3600) + ' m.', comma(v * 3600) + ' m = ' + k + ' km, so ' + k + ' km/h'], { i: 0, text: 'In 1 hour (60 s) it runs ' + v + ' × 60 = ' + (v * 60) + ' m.' })
        : nm('A car travels at ' + k + ' km/h. What is that in metres per second?', v, [k + ' km = ' + comma(k * 1000) + ' m in 3,600 s.', comma(k * 1000) + ' ÷ 3,600 = ' + v + ' m/s'], { i: 1, text: comma(k * 1000) + ' ÷ 60 = ' + dp(k * 1000 / 60, 1) + ' m/s' });
    },
    function () { // train crossing a bridge
      var v = pick([36, 54, 72, 90]), ms = v * 5 / 18, L = ri(10, 30) * 10, B = ri(10, 40) * 10, t = (L + B) / ms;
      if (!Number.isInteger(t)) { L = ms * ri(10, 20); B = ms * ri(10, 30); t = (L + B) / ms; }
      return nm('A train ' + L + ' m long crosses a bridge ' + B + ' m long at ' + v + ' km/h. How many seconds does it take to cross completely?', t,
        ['To cross completely, the front must travel the bridge plus the train’s own length: ' + B + ' + ' + L + ' = ' + (L + B) + ' m.', v + ' km/h = ' + ms + ' m/s.', (L + B) + ' ÷ ' + ms + ' = ' + t + ' seconds'],
        { i: 0, text: 'The train only needs to travel the bridge: ' + B + ' m.' });
    }
  ]);

  addHard('m-probability', [
    function () { // sum of two dice
      var s = ri(3, 11), ways = 6 - Math.abs(7 - s), p = fr(ways, 36);
      return nm('You roll two ordinary dice and add the numbers. What is the probability that the total is ' + s + '? (simplest form)', fs(p),
        ['There are 6 × 6 = 36 equally likely results.', 'Ways to make ' + s + ': ' + ways + '.', 'Probability = {' + ways + '/36} = ' + fm(p)],
        { i: 0, text: 'There are 6 + 6 = 12 equally likely results.' });
    },
    function () { // two without replacement
      var r = ri(3, 6), b = ri(2, 6), n = r + b, p = fr(r * (r - 1), n * (n - 1));
      return nm('A bag has ' + r + ' red and ' + b + ' blue marbles. You take out two, one after the other, without putting the first back. What is the probability both are red? (simplest form)', fs(p),
        ['First red: {' + r + '/' + n + '}.', 'Second red (one red and one marble fewer): {' + (r - 1) + '/' + (n - 1) + '}.', 'Both: {' + r + '/' + n + '} × {' + (r - 1) + '/' + (n - 1) + '} = ' + fm(p)],
        { i: 1, text: 'Second red: {' + r + '/' + n + '} again.' });
    },
    function () { // not
      var tot = pick([20, 25, 40, 50]), g = ri(3, Math.floor(tot / 3)), y = ri(2, Math.floor(tot / 3)), rest = tot - g - y, p = fr(tot - g, tot);
      return nm('A box has ' + tot + ' sweets: ' + g + ' green, ' + y + ' yellow and the rest red. What is the probability of NOT picking green? (simplest form)', fs(p),
        ['Not green = yellow or red = ' + (tot - g) + ' sweets.', 'Probability = {' + (tot - g) + '/' + tot + '} = ' + fm(p)],
        { i: 0, text: 'Not green = red only = ' + rest + ' sweets.' });
    }
  ]);

  addHard('m-decimal-ops', [
    function () { // divide by a decimal
      var d = pick([0.15, 0.25, 0.05, 0.12, 0.4]), q = ri(6, 40), a = +(d * q).toFixed(2);
      return nm('Work out ' + dp(a) + ' ÷ ' + dp(d) + '.', q,
        ['Multiply both numbers by 100 so you divide by a whole number: ' + Math.round(a * 100) + ' ÷ ' + Math.round(d * 100) + '.', '= ' + q],
        { i: 0, text: 'Multiply only the first number by 100: ' + Math.round(a * 100) + ' ÷ ' + dp(d) + '.' });
    },
    function () { // unit price
      var kg = pick([1.5, 2.5, 0.5, 1.25]), per = ri(20, 90) * 2, cost = +(kg * per).toFixed(2), want = pick([3, 4, 6]);
      return nm(kg + ' kg of grapes cost ₹' + cost.toFixed(2) + '. How much do ' + want + ' kg cost, in ₹?', dp(per * want),
        ['Price of 1 kg = ' + cost.toFixed(2) + ' ÷ ' + kg + ' = ₹' + per + '.', want + ' kg = ' + want + ' × ' + per + ' = ₹' + (per * want)],
        { i: 0, text: 'Price of 1 kg = ' + cost.toFixed(2) + ' × ' + kg + ' = ₹' + dp(cost * kg, 2) + '.' });
    },
    function () { // three decimals multiplied
      var a = pick([0.2, 0.3, 0.4, 0.5]), b = pick([0.2, 0.3, 0.6, 0.5]), c = pick([0.5, 0.2, 0.4]), p = +(a * b * c).toFixed(4);
      return nm('Work out ' + a + ' × ' + b + ' × ' + c + '.', dp(p),
        ['Ignore the points: ' + (a * 10) + ' × ' + (b * 10) + ' × ' + (c * 10) + ' = ' + Math.round(a * b * c * 1000) + '.', 'There are 3 decimal places in the question, so 3 in the answer: ' + dp(p)],
        { i: 1, text: 'There is 1 decimal place in each number, so 1 in the answer: ' + (Math.round(a * b * c * 1000) / 10) });
    }
  ]);

  /* ===== Batch 21: more hard types for fraction ops, rational numbers, Pythagoras, simultaneous equations, linear graphs ===== */
  addHard('m-frac-ops', [
    function () { // bottles to fill
      var c = pick([[3, 4], [2, 3], [3, 5], [5, 6], [4, 5]]), n = ri(5, 14), tot = fmul(fr(c[0], c[1]), fr(n, 1));
      return nm('A bottle holds ' + fq(c[0], c[1]) + ' litre. How many bottles can be filled from ' + mixd(tot) + ' litres?', n,
        ['Bottles = ' + mixd(tot) + ' ÷ ' + fq(c[0], c[1]) + '.', 'Make it improper: ' + fm(tot) + ' ÷ ' + fq(c[0], c[1]) + ' = ' + fm(tot) + ' × ' + fq(c[1], c[0]) + '.', '= ' + n + ' bottles'],
        { i: 1, text: 'Make it improper: ' + fm(tot) + ' × ' + fq(c[0], c[1]) + '.' });
    },
    function () { // which is bigger: × or ÷ by a proper fraction
      var a = rfrac(6), c = rfrac(5), mul = fmul(a, c), div = fdiv(a, c);
      return ch('Which is bigger: ' + fm(a) + ' × ' + fm(c) + ' or ' + fm(a) + ' ÷ ' + fm(c) + '?', fm(a) + ' ÷ ' + fm(c), [fm(a) + ' × ' + fm(c), 'They are equal'],
        ['Multiplying by a fraction less than 1 makes a number smaller: ' + fm(mul) + '.', 'Dividing by a fraction less than 1 makes it bigger: ' + fm(div) + '.', 'So the division is bigger.'],
        { i: 0, text: 'Multiplying always makes a number bigger: ' + fm(mul) + '.' });
    },
    function () { // order of operations with fractions
      var a = pick([[2, 3], [3, 4], [1, 2]]), b = pick([[3, 4], [2, 5], [5, 6]]), c = pick([[1, 2], [1, 3], [3, 4]]), d = pick([[2, 3], [3, 4], [1, 4]]);
      var res = fadd(fmul(fr(a[0], a[1]), fr(b[0], b[1])), fdiv(fr(c[0], c[1]), fr(d[0], d[1])));
      var wrong = fdiv(fadd(fmul(fr(a[0], a[1]), fr(b[0], b[1])), fr(c[0], c[1])), fr(d[0], d[1]));
      if (fsame(res, wrong)) return byId('m-frac-ops').hard.gen();
      return nm('Work out ' + fq(a[0], a[1]) + ' × ' + fq(b[0], b[1]) + ' + ' + fq(c[0], c[1]) + ' ÷ ' + fq(d[0], d[1]) + '. (simplest form)', fs(res),
        ['Do × and ÷ before +.', fq(a[0], a[1]) + ' × ' + fq(b[0], b[1]) + ' = ' + fm(fmul(fr(a[0], a[1]), fr(b[0], b[1]))) + ' and ' + fq(c[0], c[1]) + ' ÷ ' + fq(d[0], d[1]) + ' = ' + fm(fdiv(fr(c[0], c[1]), fr(d[0], d[1]))) + '.', 'Add: ' + fm(res)],
        { i: 0, text: 'Work left to right: (' + fq(a[0], a[1]) + ' × ' + fq(b[0], b[1]) + ' + ' + fq(c[0], c[1]) + ') ÷ ' + fq(d[0], d[1]) + ' = ' + fm(wrong) + '.' });
    }
  ]);

  addHard('m-rational', [
    function () { // between two negatives
      var a, b, c, d; do { b = ri(2, 6); a = ri(1, b - 1); d = ri(2, 7); c = ri(1, d - 1); } while (gcd(a, b) !== 1 || gcd(c, d) !== 1 || a * d <= c * b);
      var lo = '−' + fq(a, b), hi = '−' + fq(c, d), mid = fr(a + c, b + d), right = '−' + fq(mid.p, mid.q);
      return ch('Which rational number lies between ' + lo + ' and ' + hi + '?', right, ['−' + fq(a + 1 < b ? a + 1 : b, b === a + 1 ? b + 1 : b), fq(c, d), '−' + fq(c, d + 1)].filter(function (w) { return w !== right; }),
        ['On the number line, ' + lo + ' is further left than ' + hi + '.', 'Add tops and add bottoms of the sizes: {' + (a + c) + '/' + (b + d) + '} lies between ' + fq(a, b) + ' and ' + fq(c, d) + '.', 'So ' + right + ' lies between them.'],
        { i: 0, text: 'On the number line, ' + hi + ' is further left than ' + lo + '.' });
    },
    function () { // solve x × (−p/q) = r/s
      var p, q, x; do { q = ri(2, 7); p = ri(1, 6); } while (gcd(p, q) !== 1); x = fneg(rfrac(7));
      var rhs = fmul(x, fr(-p, q));
      return nm('Solve: x × (−' + fq(p, q) + ') = ' + (rhs.p < 0 ? '−' : '') + fq(Math.abs(rhs.p), rhs.q) + '. (simplest form)', fs(x),
        ['Divide both sides by −' + fq(p, q) + ': multiply by its reciprocal, −' + fq(q, p) + '.', 'x = ' + (rhs.p < 0 ? '−' : '') + fq(Math.abs(rhs.p), rhs.q) + ' × (−' + fq(q, p) + ') = ' + fm(x)],
        { i: 0, text: 'Divide both sides by −' + fq(p, q) + ': multiply by ' + fq(q, p) + '.' });
    },
    function () { // reciprocal of a negative mixed number
      var w = ri(1, 3), q = ri(2, 7), p = ri(1, q - 1); if (gcd(p, q) !== 1) p = 1;
      var imp = fr(w * q + p, q), rec = fr(-q, w * q + p);
      return nm('What is the reciprocal of −' + w + '{' + p + '/' + q + '}? (simplest form)', fs(rec),
        ['Make it improper: −' + w + '{' + p + '/' + q + '} = −' + fm(imp) + '.', 'Flip it (the sign stays): −' + fq(q, w * q + p)],
        { i: 1, text: 'Flip it and the sign changes: +' + fq(q, w * q + p) });
    }
  ]);

  addHard('m-pythagoras', [
    function () { // sliding ladder
      var L = pick([[25, 7, 24, 15, 20], [50, 14, 48, 30, 40], [65, 16, 63, 25, 60], [85, 13, 84, 36, 77]]);
      return nm('A ' + L[0] + ' dm ladder leans against a wall with its foot ' + L[1] + ' dm from the wall. The foot slips out to ' + L[3] + ' dm from the wall. How far does the top slide down (in dm)?', L[2] - L[4],
        ['Height at first: √(' + L[0] + '² − ' + L[1] + '²) = √' + (L[0] * L[0] - L[1] * L[1]) + ' = ' + L[2] + ' dm.', 'Height after: √(' + L[0] + '² − ' + L[3] + '²) = √' + (L[0] * L[0] - L[3] * L[3]) + ' = ' + L[4] + ' dm.', 'It slides ' + L[2] + ' − ' + L[4] + ' = ' + (L[2] - L[4]) + ' dm'],
        { i: 2, text: 'It slides the same as the foot moved: ' + (L[3] - L[1]) + ' dm.' });
    },
    function () { // is it right-angled?
      var t = triple(60), near = Math.random() < 0.5, c = near ? t[2] + 1 : t[2], yes = !near;
      return ch('Is a triangle with sides ' + t[0] + ' cm, ' + t[1] + ' cm and ' + c + ' cm right-angled?', yes ? 'Yes' : 'No', [yes ? 'No' : 'Yes', 'You can’t tell without drawing it'],
        [t[0] + '² + ' + t[1] + '² = ' + (t[0] * t[0]) + ' + ' + (t[1] * t[1]) + ' = ' + (t[0] * t[0] + t[1] * t[1]) + '.', c + '² = ' + (c * c) + '.', yes ? 'They are equal, so yes.' : 'They are not equal, so no.'],
        { i: 2, text: 'The sides are close to a triple, so ' + (yes ? 'no' : 'yes') + '.' });
    },
    function () { // space diagonal of a cuboid
      var Q = pick([[2, 3, 6, 7], [1, 4, 8, 9], [2, 6, 9, 11], [4, 4, 7, 9], [6, 6, 7, 11], [2, 10, 11, 15]]), k = ri(1, 3);
      var a = Q[0] * k, b = Q[1] * k, c = Q[2] * k, d = Q[3] * k;
      return nm('A box is ' + a + ' cm × ' + b + ' cm × ' + c + ' cm. How long is the longest straight stick that fits inside, corner to opposite corner (in cm)?', d,
        ['Diagonal of the base: √(' + a + '² + ' + b + '²) = √' + (a * a + b * b) + '.', 'Then up to the top corner: √(' + (a * a + b * b) + ' + ' + c + '²) = √' + (d * d) + '.', '= ' + d + ' cm'],
        { i: 1, text: 'Then add the height: √' + (a * a + b * b) + ' + ' + c + '.' });
    }
  ]);

  addHard('m-simultaneous', [
    function () { // pens and books trick
      var p = ri(5, 30), b = ri(20, 80), x = 3 * p + 2 * b, y = 2 * p + 3 * b;
      return nm('3 pens and 2 books cost ₹' + x + '. 2 pens and 3 books cost ₹' + y + '. How much do 1 pen and 1 book cost together, in ₹?', p + b,
        ['Add the two: 5 pens and 5 books cost ₹' + (x + y) + '.', 'So 1 pen and 1 book cost ' + (x + y) + ' ÷ 5 = ₹' + (p + b)],
        { i: 1, text: 'So 1 pen and 1 book cost ' + (x + y) + ' ÷ 10 = ₹' + dp((x + y) / 10, 1) });
    },
    function () { // two-digit number puzzle
      var t = ri(1, 8), u = ri(t + 1, 9), n = 10 * t + u, rev = 10 * u + t;
      return nm('A two-digit number has digits that add up to ' + (t + u) + '. Swapping the digits makes it ' + (rev - n) + ' bigger. What is the number?', n,
        ['Let the number be 10t + u. Then t + u = ' + (t + u) + '.', 'Swapped: 10u + t. Difference = 9u − 9t = ' + (rev - n) + ', so u − t = ' + (u - t) + '.', 'u = ' + u + ', t = ' + t + ', so the number is ' + n],
        { i: 1, text: 'Swapped: 10u + t. Difference = u − t = ' + (rev - n) + '.' });
    },
    function () { // solve for x + y
      var x = ri(-5, 9), y = ri(-5, 9), a = ri(2, 5), b = ri(1, 4); if (a === b) a++;
      var e1 = a * x + b * y, e2 = b * x + a * y;
      return nm(a + 'x + ' + b + 'y = ' + sg(e1) + ' and ' + b + 'x + ' + a + 'y = ' + sg(e2) + '. What is x + y?', sgn(x + y),
        ['Add the two equations: ' + (a + b) + 'x + ' + (a + b) + 'y = ' + sg(e1 + e2) + '.', 'Divide by ' + (a + b) + ': x + y = ' + sg(x + y)],
        { i: 1, text: 'Divide by 2: x + y = ' + dp((e1 + e2) / 2, 1) });
    }
  ]);

  addHard('m-linear-graphs', [
    function () { // parallel line through a point
      var m = nz(-4, 4), c = nz(-6, 6), p = nz(-4, 4), q = ri(-8, 8), c2 = q - m * p;
      return nm('A line is parallel to ' + lin(m, c) + ' and goes through (' + sg(p) + ', ' + sg(q) + '). Where does it cross the y-axis? (Give the y value.)', sgn(c2),
        ['Parallel lines have the same gradient: ' + sg(m) + '.', 'y = ' + sg(m) + 'x + c. Put in the point: ' + sg(q) + ' = ' + sg(m) + ' × ' + br(p) + ' + c.', 'c = ' + sg(q) + ' − ' + br(m * p) + ' = ' + sg(c2)],
        { i: 0, text: 'Parallel lines have the same y-intercept: ' + sg(c) + '.' });
    },
    function () { // is the point on the line
      var m = nz(-3, 4), c = ri(-6, 6), x = nz(-5, 5), on = Math.random() < 0.5, y = m * x + c + (on ? 0 : pick([-1, 1, 2]));
      return ch('Does the point (' + sg(x) + ', ' + sg(y) + ') lie on the line ' + lin(m, c) + '?', on ? 'Yes' : 'No', [on ? 'No' : 'Yes', 'Only if the line is extended upwards'],
        ['Put x = ' + sg(x) + ' into the equation: y = ' + sg(m) + ' × ' + br(x) + (c ? (c < 0 ? ' − ' + -c : ' + ' + c) : '') + ' = ' + sg(m * x + c) + '.', 'The point has y = ' + sg(y) + '.', on ? 'They match, so yes.' : 'They don’t match, so no.'],
        { i: 0, text: 'Put y = ' + sg(y) + ' in place of x.' });
    },
    function () { // gradient from two points (whole number)
      var m = nz(-5, 5), x1 = ri(-6, 3), dx = ri(1, 5), y1 = ri(-8, 8), x2 = x1 + dx, y2 = y1 + m * dx;
      return nm('What is the gradient of the line through (' + sg(x1) + ', ' + sg(y1) + ') and (' + sg(x2) + ', ' + sg(y2) + ')?', sgn(m),
        ['Gradient = change in y ÷ change in x.', 'Change in y = ' + sg(y2) + ' − ' + br(y1) + ' = ' + sg(y2 - y1) + '. Change in x = ' + sg(x2) + ' − ' + br(x1) + ' = ' + dx + '.', sg(y2 - y1) + ' ÷ ' + dx + ' = ' + sg(m)],
        { i: 0, text: 'Gradient = change in x ÷ change in y.' });
    }
  ]);

  /* ===== Batch 22: more MEDIUM question types (word problems and reasoning, not bare sums) ===== */
  function addMed(id, fns) {
    var t = byId(id); if (!t || !t.gen) return;
    var old = t.gen;
    t.gen = mix([function () { return old.call(t); }].concat(fns));
  }

  addMed('m-multiply', [
    function () { var box = ri(12, 30), each = ri(10, 25), n = ri(11, 40), tot = box * each * n;
      return nm('A carton holds ' + box + ' packets. Each packet has ' + each + ' biscuits. How many biscuits are there in ' + n + ' cartons?', tot,
        ['Biscuits in one carton: ' + box + ' × ' + each + ' = ' + (box * each) + '.', (box * each) + ' × ' + n + ' = ' + comma(tot)],
        { i: 0, text: 'Biscuits in one carton: ' + box + ' + ' + each + ' = ' + (box + each) + '.' }); },
    function () { var a = ri(3, 9) * 10 + pick([-1, 1, -2, 2]), b = ri(2, 9) * 10 + pick([-1, 1]), est = Math.round(a / 10) * 10 * Math.round(b / 10) * 10;
      return ch('Which is the best estimate of ' + a + ' × ' + b + '?', comma(est), [comma(est * 10), comma(est / 10), comma(Math.round(a / 10) * 10 + Math.round(b / 10) * 10)],
        ['Round each number to the nearest ten: ' + (Math.round(a / 10) * 10) + ' and ' + (Math.round(b / 10) * 10) + '.', (Math.round(a / 10) * 10) + ' × ' + (Math.round(b / 10) * 10) + ' = ' + comma(est)],
        { i: 1, text: (Math.round(a / 10) * 10) + ' + ' + (Math.round(b / 10) * 10) + ' = ' + (Math.round(a / 10) * 10 + Math.round(b / 10) * 10) }); },
    function () { var t = ri(2, 9), u = ri(1, 9), b = ri(11, 19), n = 10 * t + u;
      return nm('Split it up: ' + n + ' × ' + b + ' = ' + (10 * t) + ' × ' + b + ' + ' + u + ' × ' + b + '. What is the answer?', n * b,
        [(10 * t) + ' × ' + b + ' = ' + (10 * t * b) + '.', u + ' × ' + b + ' = ' + (u * b) + '.', (10 * t * b) + ' + ' + (u * b) + ' = ' + (n * b)],
        { i: 0, text: (10 * t) + ' × ' + b + ' = ' + (t * b) + '.' }); }
  ]);

  addMed('m-divide', [
    function () { var k = ri(11, 25), each = ri(15, 95), tot = k * each;
      return nm('₹' + comma(tot) + ' is shared equally among ' + k + ' children. How much does each child get, in ₹?', each,
        [comma(tot) + ' ÷ ' + k + '.', '= ₹' + each],
        { i: 1, text: '= ₹' + (each * 10) }); },
    function () { var d = ri(100, 365), w = Math.floor(d / 7), r = d % 7;
      return nm('How many FULL weeks are there in ' + d + ' days?', w,
        [d + ' ÷ 7 = ' + w + ' remainder ' + r + '.', 'The remainder is days left over, so ' + w + ' full weeks.'],
        { i: 1, text: 'Round up: ' + (w + 1) + ' weeks.' }); },
    function () { var a = ri(12, 96) * 100, b = pick([20, 30, 40, 50, 60, 80]); if (a % b) a = b * ri(20, 150);
      return nm('Work out ' + comma(a) + ' ÷ ' + b + ' in your head.', a / b,
        ['Cross off one zero from each: ' + comma(a / 10) + ' ÷ ' + (b / 10) + '.', '= ' + comma(a / b)],
        { i: 0, text: 'Cross off one zero from the first number only: ' + comma(a / 10) + ' ÷ ' + b + '.' }); }
  ]);

  addMed('m-decimals', [
    function () { var t = ri(1, 9), th = ri(1, 9), w = ri(0, 12);
      return nm('Write ' + (w ? w + ' ones, ' : '') + t + ' tenths and ' + th + ' thousandths as a decimal.', (w || 0) + '.' + t + '0' + th,
        ['Tenths go in the 1st place after the point, hundredths in the 2nd, thousandths in the 3rd.', 'There are no hundredths, so put a 0 there: ' + (w || 0) + '.' + t + '0' + th],
        { i: 1, text: 'Write them side by side: ' + (w || 0) + '.' + t + th }); },
    function () { var x = ri(1, 30) + ri(1, 99) / 100; if (Math.abs((x % 1) - 0.5) < 0.005) x += 0.01; var r = Math.round(x);
      return nm('Round ' + x.toFixed(2) + ' to the nearest whole number.', r,
        ['Look at the tenths digit: ' + x.toFixed(2).split('.')[1].charAt(0) + '.', (x % 1 >= 0.5 ? '5 or more: round up' : 'Less than 5: round down') + ' to ' + r + '.'],
        { i: 1, text: Math.floor(x) === r ? 'Always round up: ' + (r + 1) + '.' : 'Just drop the decimals: ' + Math.floor(x) + '.' }); },
    function () { var b = ri(2, 8), L = ['0.' + b, '0.' + b + '5', '0.' + b + '05', '0.' + (b - 1) + '9'], small = '0.' + (b - 1) + '9';
      return ch('Which is the smallest?', small, L.filter(function (v) { return v !== small; }),
        ['Write them all with 3 decimal places: ' + L.map(function (v) { return (+v).toFixed(3); }).join(', ') + '.', 'The smallest is ' + small + '.'],
        { i: 1, text: 'The shortest number is the smallest: 0.' + b + '.' }); }
  ]);

  addMed('m-percent', [
    function () { var n = pick([20, 25, 40, 50]), p = pick([20, 30, 40, 60]), boys = n * p / 100;
      return nm('A class has ' + n + ' children. ' + p + '% are boys. How many girls are there?', n - boys,
        [p + '% of ' + n + ' = ' + boys + ' boys.', 'Girls = ' + n + ' − ' + boys + ' = ' + (n - boys)],
        { i: 1, text: 'Girls = ' + boys + '.' }); },
    function () { var tot = pick([20, 25, 40, 50]), p = pick([60, 70, 80, 90, 75, 45]), s = tot * p / 100; if (!Number.isInteger(s)) { tot = 20; s = tot * p / 100; if (!Number.isInteger(s)) { p = 80; s = 16; } }
      return nm('Ria scored ' + s + ' out of ' + tot + ' in a test. What is her score as a percentage?', p,
        ['Write it as a fraction: {' + s + '/' + tot + '}.', 'Make the bottom 100: × ' + (100 / tot) + ' gives {' + p + '/100} = ' + p + '%.'],
        { i: 1, text: 'The percentage is just ' + s + '%.' }); },
    function () { var n = ri(5, 40) * 10; if (n === 100) n = 120; var p = pick([10, 20, 25, 50]), up = Math.random() < 0.5, ans = n * (100 + (up ? p : -p)) / 100;
      return nm((up ? 'Increase ' : 'Decrease ') + n + ' by ' + p + '%.', ans,
        [p + '% of ' + n + ' = ' + (n * p / 100) + '.', n + (up ? ' + ' : ' − ') + (n * p / 100) + ' = ' + ans],
        { i: 1, text: n + (up ? ' + ' : ' − ') + p + ' = ' + (up ? n + p : n - p) }); }
  ]);

  addMed('m-integers', [
    function () { var L = shuffle([-ri(10, 19), -ri(1, 9), 0, ri(1, 9)]), lo = Math.min.apply(null, L);
      return ch('Which temperature is the coldest?', sg(lo) + '°C', L.filter(function (v) { return v !== lo; }).map(function (v) { return sg(v) + '°C'; }),
        ['On a number line, colder means further left.', 'The most negative number is furthest left: ' + sg(lo) + '°C.'],
        { i: 1, text: 'The number closest to zero is the coldest.' }); },
    function () { var s = -ri(1, 3), up = ri(4, 9), dn = ri(2, 6), end = s + up - dn;
      return nm('A lift starts at floor ' + sg(s) + ' (below ground). It goes up ' + up + ' floors, then down ' + dn + '. Which floor is it on now?', sgn(end),
        [sg(s) + ' + ' + up + ' = ' + sg(s + up) + '.', sg(s + up) + ' − ' + dn + ' = ' + sg(end)],
        { i: 0, text: sg(s) + ' + ' + up + ' = ' + sg(-s + up) + '.' }); },
    function () { var a = ri(2, 9), b = ri(2, 9), c = ri(2, 15), ans = a * b - c;
      return nm('Work out (−' + a + ') × (−' + b + ') − ' + c + '.', sgn(ans),
        ['(−' + a + ') × (−' + b + ') = ' + (a * b) + ' (two negatives make a positive).', (a * b) + ' − ' + c + ' = ' + sg(ans)],
        { i: 0, text: '(−' + a + ') × (−' + b + ') = −' + (a * b) + '.' }); }
  ]);

  addMed('m-ratio', [
    function () { var a, b; do { a = ri(1, 7); b = ri(2, 9); } while (a === b || gcd(a, b) !== 1); var k = ri(3, 12);
      return ch('Simplify the ratio ' + (a * k) + ' : ' + (b * k) + '.', a + ' : ' + b, [(a * k / gcd(k, 2 * k) ) + ' : ' + (b * k), (a + 1) + ' : ' + (b + 1), b + ' : ' + a],
        ['Find the HCF of ' + (a * k) + ' and ' + (b * k) + ': ' + k + '.', 'Divide both by ' + k + ': ' + a + ' : ' + b],
        { i: 1, text: 'Divide only the first number by ' + k + ': ' + a + ' : ' + (b * k) }); },
    function () { var p = pick([2, 4, 5]), q; do { q = pick([3, 6, 8, 10]); } while (q === p); var g = ri(2, 6) * 30, per = g / p, ans = per * q;
      if (!Number.isInteger(per)) { g = p * 60; per = 60; ans = per * q; }
      return nm('A recipe for ' + p + ' people uses ' + g + ' g of rice. How much rice is needed for ' + q + ' people, in grams?', ans,
        ['For 1 person: ' + g + ' ÷ ' + p + ' = ' + per + ' g.', 'For ' + q + ' people: ' + per + ' × ' + q + ' = ' + ans + ' g'],
        { i: 1, text: 'For ' + q + ' people: ' + g + ' + ' + (q - p) + ' = ' + (g + q - p) + ' g' }); },
    function () { var s = pick([2, 3, 5, 10]), cm = ri(3, 12);
      return nm('On a map, 1 cm stands for ' + s + ' km. Two villages are ' + cm + ' cm apart on the map. How far apart are they really, in km?', s * cm,
        ['Each cm is ' + s + ' km.', cm + ' × ' + s + ' = ' + (s * cm) + ' km'],
        { i: 1, text: cm + ' + ' + s + ' = ' + (cm + s) + ' km' }); }
  ]);

  /* ===== Batch 23: more MEDIUM types for place value, adding/subtracting, equivalent fractions, factors, angles, perimeter/area ===== */
  addMed('m-place-value', [
    function () { var N = ri(100000, 999999), d = String(N), k = ri(0, 3), place = [100000, 10000, 1000, 100][k], name = ['hundred thousands', 'ten thousands', 'thousands', 'hundreds'][k], dig = +d.charAt(k);
      if (!dig) return byId('m-place-value').gen();
      return nm('In ' + comma(N) + ', what is the VALUE of the digit in the ' + name + ' place?', dig * place,
        ['The digit in the ' + name + ' place is ' + dig + '.', 'Its value is ' + dig + ' × ' + comma(place) + ' = ' + comma(dig * place)],
        { i: 1, text: 'Its value is just ' + dig + '.' }); },
    function () { var N = ri(10000, 99999) * 10 + ri(0, 9), r = Math.round(N / 1000) * 1000;
      return nm('Round ' + comma(N) + ' to the nearest thousand.', r,
        ['Look at the hundreds digit: ' + String(N).charAt(String(N).length - 3) + '.', (+String(N).charAt(String(N).length - 3) >= 5 ? '5 or more: round up' : 'Less than 5: round down') + ' to ' + comma(r) + '.'],
        { i: 1, text: 'Round to the nearest hundred instead: ' + comma(Math.round(N / 100) * 100) + '.' }); },
    function () { var a = ri(2, 9), b = ri(0, 9), c = ri(1, 9), N = a * 100000 + b * 1000 + c * 10;
      return nm('Write in figures: ' + a + ' hundred thousands, ' + b + ' thousands and ' + c + ' tens.', N,
        ['Put each digit in its place, with 0 in the empty places.', a + '0' + b + ',0' + c + '0 → ' + comma(N)],
        { i: 1, text: 'Write the digits side by side: ' + a + '' + b + '' + c + '.' }); }
  ]);

  addMed('m-add-sub', [
    function () { var a = ri(2000, 9000), b = ri(1000, 5000), c = ri(500, 3000), tot = a + b + c, have = tot + ri(100, 2000);
      return nm('Dev has ₹' + comma(have) + '. He buys a bike for ₹' + comma(a) + ', a helmet for ₹' + comma(c) + ' and a lock for ₹' + comma(b) + '. How much money is left?', have - tot,
        ['Total spent: ' + comma(a) + ' + ' + comma(c) + ' + ' + comma(b) + ' = ' + comma(tot) + '.', comma(have) + ' − ' + comma(tot) + ' = ₹' + comma(have - tot)],
        { i: 1, text: comma(have) + ' − ' + comma(a) + ' = ₹' + comma(have - a) }); },
    function () { var a = ri(10000, 60000), d = ri(1000, 9000);
      return nm('A number is ' + comma(d) + ' less than ' + comma(a) + '. What is the number?', a - d,
        ['“Less than” means subtract.', comma(a) + ' − ' + comma(d) + ' = ' + comma(a - d)],
        { i: 1, text: comma(a) + ' + ' + comma(d) + ' = ' + comma(a + d) }); },
    function () { var x = ri(1200, 8000), b = ri(300, 2000);
      return nm('□ + ' + comma(b) + ' = ' + comma(x + b) + '. What number goes in the box?', x,
        ['Undo the adding: ' + comma(x + b) + ' − ' + comma(b) + '.', '= ' + comma(x)],
        { i: 0, text: 'Add again: ' + comma(x + b) + ' + ' + comma(b) + ' = ' + comma(x + 2 * b) + '.' }); }
  ]);

  addMed('m-frac-equiv', [
    function () { var p = ri(1, 5), q; do { q = ri(p + 1, 9); } while (gcd(p, q) !== 1); var k = ri(3, 9);
      return nm('Simplify {' + (p * k) + '/' + (q * k) + '} fully. (Type it like 2/3)', p + '/' + q,
        ['Find the HCF of ' + (p * k) + ' and ' + (q * k) + ': ' + k + '.', 'Divide top and bottom by ' + k + ': {' + p + '/' + q + '}'],
        { i: 1, text: 'Take 1 from the top and the bottom: {' + (p * k - 1) + '/' + (q * k - 1) + '}' }); },
    function () { var a = rfrac(9), b; do { b = rfrac(9); } while (fsame(a, b)); var big = a.p * b.q > b.p * a.q ? a : b;
      return ch('Which is bigger: ' + fm(a) + ' or ' + fm(b) + '?', fm(big), [fm(big === a ? b : a), 'They are equal'],
        ['Use a common bottom number: ' + (a.q * b.q) + '.', fm(a) + ' = {' + (a.p * b.q) + '/' + (a.q * b.q) + '} and ' + fm(b) + ' = {' + (b.p * a.q) + '/' + (a.q * b.q) + '}.', 'So ' + fm(big) + ' is bigger.'],
        { i: 1, text: 'Compare the bottoms: the bigger bottom means the bigger fraction.' }); },
    function () { var w = ri(1, 5), q = ri(2, 9), p = ri(1, q - 1); if (gcd(p, q) !== 1) p = 1;
      return nm('Write ' + w + '{' + p + '/' + q + '} as an improper fraction. (Type it like 7/3)', (w * q + p) + '/' + q,
        [w + ' wholes = {' + (w * q) + '/' + q + '}.', '{' + (w * q) + '/' + q + '} + {' + p + '/' + q + '} = {' + (w * q + p) + '/' + q + '}'],
        { i: 0, text: w + ' wholes = {' + w + '/' + q + '}.' }); }
  ]);

  addMed('m-factors', [
    function () { var a = ri(2, 9), b = ri(2, 9); if (a === b) b++; var L = lcm(a, b);
      return nm('Buns come in packs of ' + a + ' and sausages in packs of ' + b + '. What is the smallest number of each you can buy to have the same number of buns and sausages?', L,
        ['You need a number in both times tables: the LCM of ' + a + ' and ' + b + '.', 'LCM = ' + L],
        { i: 1, text: 'LCM = ' + a + ' + ' + b + ' = ' + (a + b) }); },
    function () { var n = pick([24, 30, 36, 40, 42, 48, 60, 72]), f = []; for (var i = 1; i <= n; i++) if (n % i === 0) f.push(i);
      return nm('How many factors does ' + n + ' have?', f.length,
        ['List them in pairs: ' + f.slice(0, Math.ceil(f.length / 2)).map(function (x) { return x + ' × ' + (n / x); }).join(', ') + '.', 'That is ' + f.length + ' factors.'],
        { i: 1, text: 'That is ' + Math.ceil(f.length / 2) + ' factors.' }); },
    function () { var n = pick([91, 87, 51, 57, 69, 77, 39, 93, 97, 89, 83, 79]), pr = isPrime(n);
      var d = 0; if (!pr) for (var i = 2; i < n; i++) if (n % i === 0) { d = i; break; }
      return ch('Is ' + n + ' a prime number?', pr ? 'Yes, it’s prime' : 'No', [pr ? 'No' : 'Yes, it’s prime'],
        ['Try dividing by small primes: 2, 3, 5, 7.', pr ? 'None of them divide ' + n + ' exactly, so it is prime.' : n + ' = ' + d + ' × ' + (n / d) + ', so it is not prime.'],
        { i: 1, text: 'It is odd, so it must be prime.' }); }
  ]);

  addMed('m-angles', [
    function () { var a = ri(20, 80), b = ri(20, 150 - a), c = 180 - a - b;
      return nm('Two angles of a triangle are ' + a + '° and ' + b + '°. What is the third angle?', c,
        ['The angles of a triangle add up to 180°.', '180 − ' + a + ' − ' + b + ' = ' + c + '°'],
        { i: 0, text: 'The angles of a triangle add up to 360°.' }); },
    function () { var a = ri(20, 160);
      return nm('Two angles sit on a straight line. One is ' + a + '°. What is the other?', 180 - a,
        ['Angles on a straight line add up to 180°.', '180 − ' + a + ' = ' + (180 - a) + '°'],
        { i: 0, text: 'Angles on a straight line add up to 90°.' }); },
    function () { var a = ri(30, 150), b = ri(30, 150), c = 360 - a - b - ri(30, 100); var d = 360 - a - b - c;
      if (c < 20 || d < 20) return byId('m-angles').gen();
      return nm('Three of the angles of a four-sided shape are ' + a + '°, ' + b + '° and ' + c + '°. What is the fourth?', d,
        ['The angles of a quadrilateral add up to 360°.', '360 − ' + a + ' − ' + b + ' − ' + c + ' = ' + d + '°'],
        { i: 0, text: 'The angles of a quadrilateral add up to 180°.' }); }
  ]);

  addMed('m-perimeter-area', [
    function () { var L = ri(5, 20), W = ri(3, L - 1);
      return nm('A rectangular field is ' + L + ' m long and ' + W + ' m wide. A fence goes all the way round. How many metres of fence are needed?', 2 * (L + W),
        ['Perimeter = 2 × (length + width).', '2 × (' + L + ' + ' + W + ') = ' + (2 * (L + W)) + ' m'],
        { i: 1, text: L + ' × ' + W + ' = ' + (L * W) + ' m' }); },
    function () { var L = ri(4, 12), W = ri(3, 9), t = pick([1, 2]) ;
      return nm('A floor is ' + L + ' m by ' + W + ' m. Tiles are 1 m by 1 m. How many tiles cover the floor?', L * W,
        ['Each tile covers 1 m².', 'Area = ' + L + ' × ' + W + ' = ' + (L * W) + ' m², so ' + (L * W) + ' tiles.'],
        { i: 1, text: 'Perimeter = 2 × (' + L + ' + ' + W + ') = ' + (2 * (L + W)) + ' tiles.' }); },
    function () { var A = ri(3, 12), B = ri(2, 8), C = ri(2, A - 1), D = ri(2, 6), area = A * B + C * D;
      return nm('An L-shape is made of two rectangles: one ' + A + ' cm × ' + B + ' cm and one ' + C + ' cm × ' + D + ' cm. What is its total area, in cm²?', area,
        ['Area of the first: ' + A + ' × ' + B + ' = ' + (A * B) + '.', 'Area of the second: ' + C + ' × ' + D + ' = ' + (C * D) + '.', 'Total: ' + area + ' cm²'],
        { i: 0, text: 'Area of the first: ' + A + ' + ' + B + ' = ' + (A + B) + '.' }); }
  ]);


  /* ===== Brain-busters (Hard only): multi-step problems, a few in every
     Practice Set, Read & Get It and Mastery Check (holiday-engine.js, E.bosses). ===== */
  function boss(id, fns) { var t = byId(id); if (!t) return; t.hard = t.hard || {}; t.hard.boss = (t.hard.boss || []).concat(fns); }
  function T(i, text) { return { i: i, text: text }; }
  function C2(n) { return n * (n - 1) / 2; }
  function nth(n) { var t = n % 100, u = n % 10; return n + (t > 10 && t < 14 ? 'th' : u === 1 ? 'st' : u === 2 ? 'nd' : u === 3 ? 'rd' : 'th'); }

  boss('m-place-value', [
    function () { // count a digit 1..N
      var N = ri(120, 999), d = ri(1, 9), c = [0, 0, 0];
      for (var x = 1; x <= N; x++) { var s = String(x); for (var k = 0; k < s.length; k++) if (+s[s.length - 1 - k] === d) c[k]++; }
      var tot = c[0] + c[1] + c[2];
      return nm('You write every whole number from 1 to ' + N + '. How many times do you write the digit ' + d + '?', tot,
        ['Count the ' + d + 's in the ones place: ' + c[0] + '.', 'Count them in the tens place: ' + c[1] + '.', 'Count them in the hundreds place: ' + c[2] + '.', 'Total: ' + c[0] + ' + ' + c[1] + ' + ' + c[2] + ' = ' + tot],
        T(1, 'A number like ' + d + d + ' only counts once, so skip the tens place.'));
    },
    function () { // biggest number divisible by 5 from digits, under a limit
      var ds; do { ds = digitsOf(6, true); } while (ds.indexOf(0) === -1 && ds.indexOf(5) === -1);
      var best = -1, P = perms(ds);
      P.forEach(function (p) { if (!p[0]) return; var n = +p.join(''); if (n % 5 === 0 && n % 2 === 1 && n > best) best = n; });
      if (best < 0) return byId('m-place-value').hard.boss[1]();
      return nm('Use each of the digits ' + ds.join(', ') + ' exactly once to make the LARGEST 6-digit number that is divisible by 5 but is ODD.', best,
        ['Divisible by 5 means it ends in 0 or 5. Odd means it can’t end in 0, so it ends in 5.', 'Put the other digits in order, biggest first.', 'Answer: ' + comma(best)],
        T(0, 'Divisible by 5 means it ends in 0, so put 0 last.'));
    },
    function () { // two equal digits, difference of place values
      var p1 = ri(4, 6), p2 = ri(0, p1 - 2), d = ri(2, 9), digs = [];
      for (var k = 0; k <= p1; k++) { var x; do { x = ri(0, 9); } while (x === d); digs[k] = x; }
      digs[p1] = d; digs[p2] = d;
      var n = +digs.slice().reverse().join(''), diff = d * Math.pow(10, p1) - d * Math.pow(10, p2);
      return nm('In ' + comma(n) + ', what is the difference between the place values of the two ' + d + 's?', diff,
        ['The left ' + d + ' is in the ' + PLACES[p1] + ' place: value ' + comma(d * Math.pow(10, p1)) + '.', 'The right ' + d + ' is in the ' + PLACES[p2] + ' place: value ' + comma(d * Math.pow(10, p2)) + '.', 'Difference: ' + comma(diff)],
        T(2, 'Both are ' + d + 's, so the difference is 0.'));
    }
  ]);

  boss('m-add-sub', [
    function () { // hidden digits
      var a = ri(2000, 6999), b = ri(1000, 2999), s = a + b, p1 = ri(0, 3), p2; do { p2 = ri(0, 3); } while (p2 === p1);
      var A = String(a).split(''), B = String(b).split(''), x = +A[3 - p1], y = +B[3 - p2]; A[3 - p1] = '■'; B[3 - p2] = '▲';
      return nm(A.join('') + ' + ' + B.join('') + ' = ' + s + '. ■ and ▲ are single digits. What is ■ + ▲?', x + y,
        ['Work column by column from the ones, carrying as you go.', 'The ' + PLACES[p1] + ' column gives ■ = ' + x + '; the ' + PLACES[p2] + ' column gives ▲ = ' + y + '.', '■ + ▲ = ' + (x + y)],
        T(0, 'Start from the thousands column and ignore carries.'));
    },
    function () { // Gauss sum
      var A = ri(101, 300), B = A + ri(40, 200), n = B - A + 1, S = (A + B) * n / 2;
      if (S % 1) return byId('m-add-sub').hard.boss[1]();
      return nm('Add up every whole number from ' + A + ' to ' + B + ' (including both).', S,
        ['There are ' + B + ' − ' + A + ' + 1 = ' + n + ' numbers.', 'Pair the first with the last: ' + A + ' + ' + B + ' = ' + (A + B) + '. Every pair makes the same.', 'Sum = ' + (A + B) + ' × ' + n + ' ÷ 2 = ' + comma(S)],
        T(0, 'There are ' + B + ' − ' + A + ' = ' + (n - 1) + ' numbers.'));
    },
    function () { // work backwards
      var x = ri(1000, 9000), a = ri(1200, 4999), b = ri(5000, 9999), c = ri(1000, 6000), r = x + a - b + c;
      if (r < 1000) return byId('m-add-sub').hard.boss[2]();
      return nm('Mira thinks of a number. She adds ' + comma(a) + ', subtracts ' + comma(b) + ', then adds ' + comma(c) + '. She gets ' + comma(r) + '. What was her number?', x,
        ['Work backwards and do the opposite of each step.', comma(r) + ' − ' + comma(c) + ' = ' + comma(r - c) + '; + ' + comma(b) + ' = ' + comma(r - c + b) + '.', '− ' + comma(a) + ' = ' + comma(x)],
        T(0, 'Do the same steps again in the same order.'));
    }
  ]);

  boss('m-multiply', [
    function () { // trailing zeros of n!
      var n = ri(26, 99), z = Math.floor(n / 5) + Math.floor(n / 25);
      return nm('1 × 2 × 3 × … × ' + n + ' is a huge number. How many zeros does it end with?', z,
        ['Each zero at the end comes from a 2 × 5. There are plenty of 2s, so count the 5s.', 'Multiples of 5 up to ' + n + ': ' + Math.floor(n / 5) + '.', 'Multiples of 25 give an extra 5 each: ' + Math.floor(n / 25) + '.', 'Zeros: ' + z],
        T(2, 'Multiples of 25 are already counted, so add nothing more.'));
    },
    function () { // consecutive evens product
      var n = 2 * ri(10, 45), P = n * (n + 2);
      return nm('Two consecutive even numbers multiply to make ' + comma(P) + '. What do they add up to?', 2 * n + 2,
        ['The two numbers are close together, so each is near the square root of ' + comma(P) + '.', 'Try ' + n + ' × ' + (n + 2) + ' = ' + comma(P) + '. ✓', 'Sum: ' + n + ' + ' + (n + 2) + ' = ' + (2 * n + 2)],
        T(1, 'Try ' + (n + 1) + ' × ' + (n + 1) + '; they must both be ' + (n + 1) + '.'));
    },
    function () { // multi-step sharing
      var cr = ri(6, 18), bx = ri(12, 24), pk = ri(8, 25), tot = cr * bx * pk, cls, kids;
      var tries = 0; do { cls = ri(4, 9); kids = ri(24, 36); tries++; } while (tot % (cls * kids) && tries < 200);
      if (tot % (cls * kids)) return byId('m-multiply').hard.boss[2]();
      var each = tot / (cls * kids);
      return nm('A school buys ' + cr + ' crates. Each crate holds ' + bx + ' boxes of ' + pk + ' pencils. The pencils are shared equally between ' + cls + ' classes of ' + kids + ' children. How many pencils does each child get?', each,
        ['Pencils: ' + cr + ' × ' + bx + ' × ' + pk + ' = ' + comma(tot) + '.', 'Children: ' + cls + ' × ' + kids + ' = ' + (cls * kids) + '.', 'Each: ' + comma(tot) + ' ÷ ' + (cls * kids) + ' = ' + each],
        T(1, 'Children: ' + cls + ' + ' + kids + ' = ' + (cls + kids) + '.'));
    }
  ]);

  boss('m-divide', [
    function () { // same remainder
      var s = pick([[4, 6, 9], [3, 4, 5], [6, 8, 12], [5, 6, 8], [4, 9, 12], [6, 10, 15], [8, 12, 18]]), L = lcm(lcm(s[0], s[1]), s[2]), r = ri(1, s[0] - 1);
      return nm('What is the smallest number bigger than ' + r + ' that leaves a remainder of ' + r + ' when divided by ' + s[0] + ', by ' + s[1] + ' AND by ' + s[2] + '?', L + r,
        ['Take away the remainder: the number − ' + r + ' must divide exactly by ' + s.join(', ') + '.', 'The smallest such number is the LCM of ' + s.join(', ') + ' = ' + L + '.', 'Add the remainder back: ' + L + ' + ' + r + ' = ' + (L + r)],
        T(1, 'Multiply them: ' + s[0] + ' × ' + s[1] + ' × ' + s[2] + ' = ' + (s[0] * s[1] * s[2]) + '.'));
    },
    function () { // remainder by a factor
      var d = pick([12, 18, 20, 24, 30, 36]), fs2 = [], k;
      for (k = 3; k < d; k++) if (d % k === 0) fs2.push(k);
      var e = pick(fs2), r = ri(e + 1, d - 1), q = ri(20, 90), N = d * q + r;
      return nm('When a number is divided by ' + d + ', the remainder is ' + r + '. What is the remainder when the same number is divided by ' + e + '?', r % e,
        ['The number = ' + d + ' × (something) + ' + r + '.', d + ' divides exactly by ' + e + ', so that part leaves nothing over.', 'So only ' + r + ' matters: ' + r + ' ÷ ' + e + ' leaves ' + (r % e) + '.', '(Check with ' + N + ': ' + N + ' ÷ ' + e + ' leaves ' + (N % e) + '.)'],
        T(2, 'The remainder stays ' + r + '.'));
    },
    function () { // divisible by a or b
      var a = pick([3, 4, 6]), b = pick([5, 7]), N = ri(150, 600), A = Math.floor(N / a), B = Math.floor(N / b), AB = Math.floor(N / (a * b)), ans = A + B - AB;
      return nm('How many whole numbers from 1 to ' + N + ' divide exactly by ' + a + ' or by ' + b + ' (or both)?', ans,
        ['Multiples of ' + a + ': ' + N + ' ÷ ' + a + ' → ' + A + '.', 'Multiples of ' + b + ': ' + N + ' ÷ ' + b + ' → ' + B + '.', 'Multiples of both (of ' + (a * b) + ') were counted twice: ' + AB + '.', 'Answer: ' + A + ' + ' + B + ' − ' + AB + ' = ' + ans],
        T(2, 'Multiples of both are fine: no need to take any away.'));
    }
  ]);

  boss('m-frac-equiv', [
    function () {
      var p = ri(2, 7), q = ri(p + 1, 12); if (gcd(p, q) !== 1) return byId('m-frac-equiv').hard.boss[0]();
      var k = ri(4, 15), S = k * (p + q);
      return nm('A fraction is equivalent to ' + fq(p, q) + '. Its top and bottom add up to ' + S + '. What is its denominator?', k * q,
        ['Top : bottom = ' + p + ' : ' + q + ', so the total is ' + (p + q) + ' parts.', 'One part = ' + S + ' ÷ ' + (p + q) + ' = ' + k + '.', 'Denominator: ' + q + ' × ' + k + ' = ' + (k * q)],
        T(1, 'One part = ' + S + ' ÷ ' + q + '.'));
    },
    function () {
      var a = fr(ri(1, 5), ri(6, 9)), b = fr(ri(3, 7), ri(8, 11)); if (a.p * b.q >= b.p * a.q) return byId('m-frac-equiv').hard.boss[1]();
      var m = fr(a.p * b.q + b.p * a.q, 2 * a.q * b.q);
      return nm('What fraction is exactly halfway between ' + fm(a) + ' and ' + fm(b) + '? Give it in its simplest form.', fs(m),
        ['Add them: ' + fm(a) + ' + ' + fm(b) + ' = ' + fm(fadd(a, b)) + '.', 'Halfway means half of the total: ' + fm(fadd(a, b)) + ' ÷ 2.', '= ' + fm(m)],
        T(1, 'Halfway: add the tops and add the bottoms.'));
    },
    function () {
      var a = fr(ri(1, 3), ri(4, 7)), b = fr(ri(2, 5), ri(5, 6)), D = pick([20, 24, 30, 36, 40, 48, 60]), c = 0;
      if (a.p * b.q >= b.p * a.q) return byId('m-frac-equiv').hard.boss[2]();
      for (var n = 1; n < D; n++) if (n * a.q > a.p * D && n * b.q < b.p * D) c++;
      if (c < 2) return byId('m-frac-equiv').hard.boss[2]();
      return nm('How many fractions with denominator ' + D + ' (like ' + fq(1, D) + ', ' + fq(2, D) + ', …) are strictly between ' + fm(a) + ' and ' + fm(b) + '?', c,
        ['Write both with denominator ' + D + ': ' + fm(a) + ' = ' + dp(a.p * D / a.q, 2) + '/' + D + ', ' + fm(b) + ' = ' + dp(b.p * D / b.q, 2) + '/' + D + '.', 'Count the whole-number tops strictly between them.', 'Answer: ' + c],
        T(1, 'Count the tops between them, including both ends.'));
    }
  ]);

  boss('m-frac-addsub', [
    function () {
      var k = ri(5, 12), terms = []; for (var i = 1; i <= Math.min(k, 4); i++) terms.push(fq(1, i * (i + 1)));
      return nm('Work out ' + terms.join(' + ') + ' + … + ' + fq(1, k * (k + 1)) + '. (Each bottom is n × (n + 1).)', fs(fr(k, k + 1)),
        ['Each piece splits into two: 1 ÷ (n × (n + 1)) = 1/n − 1/(n + 1). For example ' + fq(1, 6) + ' = ' + fq(1, 2) + ' − ' + fq(1, 3) + '.', 'Add them: almost everything cancels, leaving 1 − ' + fq(1, k + 1) + '.', '= ' + fq(k, k + 1)],
        T(1, 'Add the tops and the bottoms: it gets bigger than 1.'));
    },
    function () {
      var Q = pick([12, 15, 20, 24, 30]), dn = []; for (var d = 2; d <= Q; d++) if (Q % d === 0 && d < Q) dn.push(d);
      var a = fr(ri(1, Q - 1), Q), u = fr(1, pick(dn)), v = fr(1, pick(dn));
      var r = fadd(fsub(a, u), v);
      if (u.q === v.q || a.p * u.q <= u.p * a.q || r.p >= r.q || r.p <= 0) return byId('m-frac-addsub').hard.boss[1]();
      return nm('A tank is ' + fm(a) + ' full. ' + fm(u) + ' of the whole tank is used, then ' + fm(v) + ' of the whole tank is added. What fraction of the tank is full now?', fs(r),
        ['Start: ' + fm(a) + '.', 'Used: ' + fm(a) + ' − ' + fm(u) + ' = ' + fm(fsub(a, u)) + '.', 'Added: ' + fm(fsub(a, u)) + ' + ' + fm(v) + ' = ' + fm(r)],
        T(2, 'Added: ' + fm(fsub(a, u)) + ' + ' + fm(v) + ': add the tops and add the bottoms.'));
    },
    function () {
      var a = pick([2, 3, 4, 5]), b = pick([3, 4, 5, 6]), k = ri(2, 12), Tt = a * b * k * 2;
      var left1 = Tt - Tt / a, left2 = left1 - left1 / b;
      return nm('Ravi read ' + fq(1, a) + ' of a book on Monday and ' + fq(1, b) + ' of the REST on Tuesday. He still has ' + left2 + ' pages to read. How many pages are in the book?', Tt,
        ['After Monday, ' + fq(a - 1, a) + ' of the book is left.', 'Tuesday leaves ' + fq(b - 1, b) + ' of that: ' + fq(a - 1, a) + ' × ' + fq(b - 1, b) + ' = ' + fm(fr((a - 1) * (b - 1), a * b)) + ' of the book.', fm(fr((a - 1) * (b - 1), a * b)) + ' of the book = ' + left2 + ' pages, so the book = ' + Tt + ' pages.'],
        T(1, 'He has read ' + fq(1, a) + ' + ' + fq(1, b) + ' of the book.'));
    }
  ]);

  boss('m-frac-multiply', [
    function () {
      var a = pick([3, 4, 5]), b = pick([3, 4, 5]), k = ri(3, 15), S = a * b * k * 10, m1 = S / a, rest = S - m1, m2 = rest * (b - 1) / b, left = rest - m2;
      if (m2 % 1 || left % 1) return byId('m-frac-multiply').hard.boss[0]();
      return nm('Neha spent ' + fq(1, a) + ' of her money on a book and ' + fq(b - 1, b) + ' of what was left on a game. She had ' + rs(left) + ' left. How much did she start with?', S,
        ['After the book, ' + fq(a - 1, a) + ' is left.', 'After the game, ' + fq(1, b) + ' of that is left: ' + fq(a - 1, a) + ' × ' + fq(1, b) + ' = ' + fm(fr(a - 1, a * b)) + ' of her money.', fm(fr(a - 1, a * b)) + ' = ' + rs(left) + ', so she started with ' + rs(S) + '.'],
        T(1, 'The game cost ' + fq(b - 1, b) + ' of all her money.'));
    },
    function () {
      var p = pick([[2, 3, 1, 4], [3, 4, 1, 3], [3, 5, 1, 4], [5, 6, 1, 2], [2, 3, 2, 5], [3, 4, 2, 3]]), L = lcm(p[1], p[3]), k = ri(2, 9), N = L * k;
      var diff = N * p[0] / p[1] - N * p[2] / p[3];
      return nm(fq(p[0], p[1]) + ' of a number is ' + diff + ' more than ' + fq(p[2], p[3]) + ' of it. What is the number?', N,
        ['The gap is ' + fq(p[0], p[1]) + ' − ' + fq(p[2], p[3]) + ' = ' + fm(fsub(fr(p[0], p[1]), fr(p[2], p[3]))) + ' of the number.', fm(fsub(fr(p[0], p[1]), fr(p[2], p[3]))) + ' of the number = ' + diff + '.', 'Number = ' + diff + ' ÷ ' + fm(fsub(fr(p[0], p[1]), fr(p[2], p[3]))) + ' = ' + N],
        T(2, 'Number = ' + diff + ' × ' + fm(fsub(fr(p[0], p[1]), fr(p[2], p[3]))) + '.'));
    },
    function () {
      var n = ri(6, 40);
      return nm('Work out (1 − ' + fq(1, 2) + ') × (1 − ' + fq(1, 3) + ') × (1 − ' + fq(1, 4) + ') × … × (1 − ' + fq(1, n) + ').', fs(fr(1, n)),
        ['Each bracket simplifies: ' + fq(1, 2) + ' × ' + fq(2, 3) + ' × ' + fq(3, 4) + ' × … × ' + fq(n - 1, n) + '.', 'Each top cancels the bottom before it.', 'Only 1 on top and ' + n + ' on the bottom are left: ' + fq(1, n)],
        T(1, 'Nothing cancels, so multiply all the tops and all the bottoms.'));
    }
  ]);

  boss('m-decimals', [
    function () {
      var w = ri(1, 9), t = ri(0, 8), lo = ri(0, 4), hi = ri(lo + 3, 9), A = w + '.' + t + (lo ? lo : ''), B = w + '.' + t + hi, c = hi - lo - 1;
      return nm('How many numbers with exactly two decimal places (like ' + w + '.' + t + '5) lie strictly between ' + A + ' and ' + B + '?', c,
        [(lo ? 'Both have two decimal places already.' : A + ' = ' + w + '.' + t + '0.'), 'List them: ' + w + '.' + t + (lo + 1) + ' up to ' + w + '.' + t + (hi - 1) + '.', 'Count: ' + c],
        T(0, A + ' has only one decimal place, so start from ' + w + '.' + t + '0 and count it.'));
    },
    function () {
      var S = ri(50, 400) / 100, D = ri(10, 150) / 100;
      var a = (S + D) / 2, b = (S - D) / 2; if (b <= 0 || Math.round(a * 1000) % 5) return byId('m-decimals').hard.boss[1]();
      return nm('Two numbers add up to ' + dp(S, 2) + '. One is ' + dp(D, 2) + ' bigger than the other. What is the bigger number?', dp(a, 3),
        ['Take the difference off: ' + dp(S, 2) + ' − ' + dp(D, 2) + ' = ' + dp(S - D, 2) + '. That is two of the smaller number.', 'Smaller: ' + dp(S - D, 2) + ' ÷ 2 = ' + dp(b, 3) + '.', 'Bigger: ' + dp(b, 3) + ' + ' + dp(D, 2) + ' = ' + dp(a, 3)],
        T(1, 'Smaller: ' + dp(S, 2) + ' ÷ 2 = ' + dp(S / 2, 3) + '.'));
    },
    function () {
      var d = ri(1, 9), x = ri(1, 9), list = shuffle(['0.' + d + '0' + x, '0.' + d + x, '0.' + d, '0.0' + d + x, '0.' + x + d, '0.' + d + x + '1']), vals = list.map(Number);
      if (d === x) return byId('m-decimals').hard.boss[2]();
      var srt = list.slice().sort(function (p, q) { return +p - +q; }), uniq = {}; list.forEach(function (s) { uniq[+s] = 1; }); if (Object.keys(uniq).length < 6) return byId('m-decimals').hard.boss[2]();
      return ch('Put these in order from smallest: ' + list.join(', ') + '. Which is THIRD?', srt[2], [srt[1], srt[3], srt[4], list[0]],
        ['Line them up with the same number of decimal places: ' + list.map(function (s) { return (+s).toFixed(4); }).join(', ') + '.', 'Order: ' + srt.join(' < ') + '.', 'Third: ' + srt[2]],
        T(1, 'Order by how many digits they have: ' + list.slice().sort(function (p, q) { return p.length - q.length; }).join(' < ') + '.'));
    }
  ]);

  boss('m-measure-time', [
    function () { // clock angle
      var H = ri(1, 11), M = pick([10, 15, 20, 25, 35, 40, 45, 50]), raw = Math.abs(30 * H - 5.5 * M), ang = Math.min(raw, 360 - raw);
      return nm('What is the smaller angle between the hour hand and the minute hand at ' + H + ':' + (M < 10 ? '0' : '') + M + '?', dp(ang, 1),
        ['The minute hand: ' + M + ' × 6° = ' + (6 * M) + '° from 12.', 'The hour hand moves 0.5° each minute: ' + H + ' × 30° + ' + M + ' × 0.5° = ' + dp(30 * H + 0.5 * M, 1) + '° from 12.', 'Gap: ' + dp(raw, 1) + '°' + (raw > 180 ? ', so the smaller angle is 360° − ' + dp(raw, 1) + '° = ' + dp(ang, 1) + '°.' : '.')],
        T(1, 'The hour hand points exactly at the ' + H + ': ' + (30 * H) + '° from 12.'));
    },
    function () { // fast clock
      var g = pick([2, 3, 4, 5, 6]), h = ri(5, 14), start = pick([6, 7, 8, 9]), real = start * 60 + h * 60, shown = real + g * h;
      return ch('A clock gains ' + g + ' minutes every hour. It is set right at ' + start + ':00 am. What time does it show when the real time is ' + h + ' hours later?', hm(Math.floor(shown / 60), shown % 60),
        [hm(Math.floor(real / 60), real % 60), hm(Math.floor((real + g) / 60), (real + g) % 60), hm(Math.floor((shown + g) / 60), (shown + g) % 60), hm(Math.floor((real - g * h) / 60), (real - g * h) % 60)],
        ['Real time then: ' + hm(Math.floor(real / 60), real % 60) + '.', 'It gains ' + g + ' min × ' + h + ' hours = ' + (g * h) + ' min.', 'It shows ' + hm(Math.floor(shown / 60), shown % 60) + '.'],
        T(1, 'It gains ' + g + ' minutes, so add ' + g + ' minutes.'));
    },
    function () { // overnight journey
      var sh = ri(19, 23), sm = ri(5, 55), dh = ri(6, 11), dm = ri(5, 55), t = sh * 60 + sm + dh * 60 + dm, ah = Math.floor(t / 60) % 24, am = t % 60;
      return ch('A train leaves at ' + hm(sh, sm) + ' on Monday. The journey takes ' + dh + ' h ' + dm + ' min. When does it arrive?', hm(ah, am) + ' Tuesday',
        [hm(ah, am) + ' Monday', hm((ah + 1) % 24, am) + ' Tuesday', hm(ah, (am + 40) % 60) + ' Tuesday', hm((ah + 23) % 24, am) + ' Tuesday'],
        ['Add the hours: ' + hm(sh, sm) + ' + ' + dh + ' h = ' + hm((sh + dh) % 24, sm) + (sh + dh >= 24 ? ' (next day)' : '') + '.', 'Add the minutes: + ' + dm + ' min = ' + hm(ah, am) + '.', 'It passes midnight, so it arrives on Tuesday.'],
        T(2, 'It is still Monday because it left on Monday.'));
    }
  ]);

  boss('m-perimeter-area', [
    function () {
      var k = ri(2, 5), w = ri(3, 15), L = k * w, P = 2 * (L + w);
      return nm('A rectangle’s length is ' + k + ' times its width. Its perimeter is ' + P + ' cm. What is its area in cm²?', L * w,
        ['Perimeter = 2 × (length + width) = 2 × (' + k + ' widths + 1 width) = ' + (2 * (k + 1)) + ' widths.', 'Width: ' + P + ' ÷ ' + (2 * (k + 1)) + ' = ' + w + ' cm, so length = ' + L + ' cm.', 'Area: ' + L + ' × ' + w + ' = ' + (L * w) + ' cm²'],
        T(0, 'Perimeter = length + width = ' + (k + 1) + ' widths.'));
    },
    function () {
      var L = ri(12, 40), W = ri(6, L - 2), w = ri(1, 3), A = (L + 2 * w) * (W + 2 * w) - L * W;
      return nm('A lawn is ' + L + ' m by ' + W + ' m. A path ' + w + ' m wide runs all the way around the OUTSIDE. What is the area of the path in m²?', A,
        ['The outer rectangle is ' + (L + 2 * w) + ' m by ' + (W + 2 * w) + ' m (the path adds ' + w + ' m on BOTH sides).', 'Outer area: ' + (L + 2 * w) + ' × ' + (W + 2 * w) + ' = ' + ((L + 2 * w) * (W + 2 * w)) + ' m². Lawn: ' + (L * W) + ' m².', 'Path: ' + ((L + 2 * w) * (W + 2 * w)) + ' − ' + (L * W) + ' = ' + A + ' m²'],
        T(0, 'The outer rectangle is ' + (L + w) + ' m by ' + (W + w) + ' m.'));
    },
    function () {
      var L = ri(10, 30), W; do { W = ri(2, L - 2); } while ((L + W) % 2);
      var s = (L + W) / 2, d = s * s - L * W;
      return nm('A square and a ' + L + ' cm by ' + W + ' cm rectangle have the same perimeter. How much bigger is the square’s area, in cm²?', d,
        ['Rectangle perimeter: 2 × (' + L + ' + ' + W + ') = ' + (2 * (L + W)) + ' cm.', 'Square side: ' + (2 * (L + W)) + ' ÷ 4 = ' + s + ' cm, area ' + (s * s) + ' cm².', 'Difference: ' + (s * s) + ' − ' + (L * W) + ' = ' + d + ' cm²'],
        T(1, 'Same perimeter means same area, so the difference is 0.'));
    }
  ]);

  boss('m-factors', [
    function () { // number of factors
      var a = ri(1, 4), b = ri(0, 3), c = ri(0, 2), N = Math.pow(2, a) * Math.pow(3, b) * Math.pow(5, c);
      if (N < 60 || N > 2000 || (!b && !c)) return byId('m-factors').hard.boss[0]();
      var f = (a + 1) * (b + 1) * (c + 1), pf = ['2' + (a > 1 ? '^' + a : '')]; if (b) pf.push('3' + (b > 1 ? '^' + b : '')); if (c) pf.push('5' + (c > 1 ? '^' + c : ''));
      return nm('How many factors does ' + comma(N) + ' have? (Count 1 and ' + comma(N) + ' too.)', f,
        ['Prime factors: ' + comma(N) + ' = ' + pf.join(' × ') + '.', 'A factor uses each prime 0, 1, 2… times up to its power: ' + (a + 1) + (b ? ' × ' + (b + 1) : '') + (c ? ' × ' + (c + 1) : '') + ' choices.', 'Factors: ' + f],
        T(1, 'Multiply the powers: ' + a + (b ? ' × ' + b : '') + (c ? ' × ' + c : '') + '.'));
    },
    function () { // HCF × LCM
      var h = ri(2, 12), m, n; do { m = ri(2, 9); n = ri(2, 11); } while (gcd(m, n) !== 1 || m === n);
      var A = h * m, B = h * n, L = h * m * n;
      return nm('Two numbers have HCF ' + h + ' and LCM ' + L + '. One of them is ' + A + '. What is the other?', B,
        ['For two numbers, HCF × LCM = the two numbers multiplied.', h + ' × ' + L + ' = ' + (h * L) + '.', 'Other number: ' + (h * L) + ' ÷ ' + A + ' = ' + B],
        T(0, 'The other number is the LCM ÷ HCF.'));
    },
    function () { // bells
      var s = pick([[6, 8, 10], [9, 12, 15], [4, 10, 15], [8, 12, 18], [6, 15, 20], [12, 16, 20]]), L = lcm(lcm(s[0], s[1]), s[2]), k = ri(2, 3);
      return nm('Three bells ring every ' + s[0] + ', ' + s[1] + ' and ' + s[2] + ' minutes. They ring together at 9:00. How many minutes after 9:00 do they ring together for the ' + (k === 2 ? 'SECOND' : 'THIRD') + ' time after that?', L * k,
        ['They ring together every LCM(' + s.join(', ') + ') minutes.', 'LCM = ' + L + ' minutes.', (k === 2 ? 'Second' : 'Third') + ' time: ' + k + ' × ' + L + ' = ' + (L * k) + ' minutes after 9:00.'],
        T(1, 'LCM = ' + s[0] + ' × ' + s[1] + ' × ' + s[2] + ' = ' + (s[0] * s[1] * s[2]) + ' minutes.'));
    }
  ]);

  boss('m-integers', [
    function () {
      var a = -ri(15, 40), d = ri(3, 9), n = ri(12, 30), v = a + (n - 1) * d;
      return nm('A pattern goes ' + sg(a) + ', ' + sg(a + d) + ', ' + sg(a + 2 * d) + ', ' + sg(a + 3 * d) + ', … What is the ' + nth(n) + ' number?', sgn(v),
        ['It goes up by ' + d + ' each time.', 'The ' + nth(n) + ' number is ' + (n - 1) + ' steps after the first: ' + (n - 1) + ' × ' + d + ' = ' + ((n - 1) * d) + '.', sg(a) + ' + ' + ((n - 1) * d) + ' = ' + sg(v)],
        T(1, 'The ' + nth(n) + ' number is ' + n + ' steps after the first.'));
    },
    function () {
      var s = -ri(3, 12), up = ri(2, 5), hrs = 6, dn = ri(1, 3), later = ri(6, 12), noon = s + up * hrs, fin = noon - dn * later;
      return nm('At 6 am it is ' + sg(s) + '°C. It rises ' + up + '°C every hour until noon, then falls ' + dn + '°C every hour. What is the temperature ' + later + ' hours after noon?', sgn(fin),
        ['6 am to noon is 6 hours: ' + sg(s) + ' + 6 × ' + up + ' = ' + sg(noon) + '°C.', 'Then it falls ' + later + ' × ' + dn + ' = ' + (later * dn) + '°C.', sg(noon) + ' − ' + (later * dn) + ' = ' + sg(fin) + '°C'],
        T(0, '6 am to noon is 12 hours.'));
    },
    function () {
      var a = ri(20, 80), b = a + ri(5, 40), S = (a + 1 + b) * (b - a) / 2;
      return nm('Work out (' + sg(-a) + ') + (' + sg(-a + 1) + ') + (' + sg(-a + 2) + ') + … + ' + (b - 1) + ' + ' + b + '.', S,
        ['Each negative cancels its positive partner: ' + sg(-a) + ' + ' + a + ' = 0, and so on, and 0 adds nothing.', 'Left over: ' + (a + 1) + ' + ' + (a + 2) + ' + … + ' + b + '.', 'That is ' + (b - a) + ' numbers averaging ' + dp((a + 1 + b) / 2, 1) + ': ' + S],
        T(0, 'The negatives and positives all cancel, so the answer is 0.'));
    }
  ]);

  boss('m-frac-ops', [
    function () {
      var a = fr(ri(1, 4), ri(2, 5)), b = fr(ri(1, 3), ri(3, 6)), c = fr(ri(3, 7), ri(2, 4)), d = fr(ri(1, 3), ri(4, 6));
      var top = fadd(a, b), bot = fsub(c, d); if (bot.p <= 0) return byId('m-frac-ops').hard.boss[0]();
      var r = fdiv(top, bot);
      return nm('Work out (' + fm(a) + ' + ' + fm(b) + ') ÷ (' + fm(c) + ' − ' + fm(d) + ').', fs(r),
        ['First bracket: ' + fm(a) + ' + ' + fm(b) + ' = ' + fm(top) + '.', 'Second bracket: ' + fm(c) + ' − ' + fm(d) + ' = ' + fm(bot) + '.', 'Divide: ' + fm(top) + ' × ' + fm(fr(bot.q, bot.p)) + ' = ' + fm(r)],
        T(2, 'Divide: ' + fm(top) + ' × ' + fm(bot) + '.'));
    },
    function () {
      var Lq = pick([2, 3, 4]), piece = fr(ri(Lq + 1, 3 * Lq), Lq), n = ri(4, 11), lq = pick([4, 8, 6]), left = fr(ri(1, lq - 1), lq);
      if (left.p * piece.q >= piece.p * left.q) return byId('m-frac-ops').hard.boss[1]();
      var rope = fadd(fmul(piece, fr(n, 1)), left);
      return nm('A rope is ' + mixd(rope) + ' m long. You cut as many ' + mixd(piece) + ' m pieces as you can. How many metres are left over?', fs(left),
        ['Pieces: ' + mixd(rope) + ' ÷ ' + mixd(piece) + ' = ' + dp(rope.p * piece.q / (rope.q * piece.p), 2) + '…, so ' + n + ' whole pieces.', 'They use ' + n + ' × ' + mixd(piece) + ' = ' + mixd(fmul(piece, fr(n, 1))) + ' m.', 'Left: ' + mixd(rope) + ' − ' + mixd(fmul(piece, fr(n, 1))) + ' = ' + fm(left) + ' m'],
        T(0, 'Pieces: ' + mixd(rope) + ' ÷ ' + mixd(piece) + ' rounds up to ' + (n + 1) + ' pieces.'));
    },
    function () {
      var a = ri(2, 6), x = fr(a + 1, a), y = fadd(fr(1, 1), fr(x.q, x.p)), z = fadd(fr(1, 1), fr(y.q, y.p));
      return nm('Work out 1 + 1 ÷ (1 + 1 ÷ (1 + 1/' + a + ')). Give a fraction.', fs(z),
        ['Inside first: 1 + 1/' + a + ' = ' + fm(x) + '.', 'Next: 1 + 1 ÷ ' + fm(x) + ' = 1 + ' + fm(fr(x.q, x.p)) + ' = ' + fm(y) + '.', 'Last: 1 + 1 ÷ ' + fm(y) + ' = 1 + ' + fm(fr(y.q, y.p)) + ' = ' + fm(z)],
        T(1, 'Next: 1 + 1 ÷ ' + fm(x) + ' = 1 + ' + fm(x) + '.'));
    }
  ]);

  boss('m-decimal-ops', [
    function () {
      var x = ri(6, 60), m = pick([0.4, 0.6, 0.8, 1.2, 0.25]), dv = pick([0.05, 0.2, 0.04, 0.5]), r = x * m / dv;
      if (Math.abs(r - Math.round(r)) > 1e-9) return byId('m-decimal-ops').hard.boss[0]();
      r = Math.round(r);
      return nm('A number is multiplied by ' + m + ', then the answer is divided by ' + dv + '. The result is ' + r + '. What was the number?', x,
        ['Work backwards: ' + r + ' × ' + dv + ' = ' + dp(r * dv, 4) + '.', 'Then ' + dp(r * dv, 4) + ' ÷ ' + m + ' = ' + x + '.', 'The number is ' + x],
        T(0, 'Work backwards: ' + r + ' ÷ ' + dv + ' = ' + dp(r / dv, 4) + '.'));
    },
    function () {
      var a = ri(12, 96) / 10, b = pick([0.012, 0.0004, 0.025, 0.08, 0.006]), r = a / b;
      if (Math.abs(r * 100 - Math.round(r * 100)) > 1e-6) return byId('m-decimal-ops').hard.boss[1]();
      var sh = String(b).split('.')[1].length;
      return nm('Work out ' + dp(a, 2) + ' ÷ ' + b + '.', dp(r, 2),
        ['Make the divisor a whole number: multiply both by ' + comma(Math.pow(10, sh)) + '.', dp(a * Math.pow(10, sh), 2) + ' ÷ ' + Math.round(b * Math.pow(10, sh)) + '.', '= ' + dp(r, 2)],
        T(0, 'Multiply only ' + b + ' by ' + comma(Math.pow(10, sh)) + ', leave ' + dp(a, 2) + ' as it is.'));
    },
    function () {
      var p = ri(9450, 10890) / 100, kmL = ri(12, 22), D = kmL * ri(8, 30), L = D / kmL, cost = p * L;
      return nm('Petrol costs ₹' + p.toFixed(2) + ' a litre. A car goes ' + kmL + ' km on one litre. How much does petrol cost for a ' + D + ' km trip, to the nearest rupee?', Math.round(cost),
        ['Litres: ' + D + ' ÷ ' + kmL + ' = ' + L + ' litres.', 'Cost: ' + L + ' × ' + p.toFixed(2) + ' = ₹' + cost.toFixed(2) + '.', 'Nearest rupee: ₹' + Math.round(cost)],
        T(0, 'Litres: ' + D + ' × ' + kmL + ' = ' + (D * kmL) + ' litres.'));
    }
  ]);

  boss('m-percent', [
    function () {
      var a = pick([10, 20, 25, 30, 40, 50]), b = pick([10, 20, 25, 30, 40, 50]), net = (100 + a) * (100 - b) / 100 - 100;
      if (!net) return byId('m-percent').hard.boss[0]();
      return ch('A price goes UP by ' + a + '%, then the new price goes DOWN by ' + b + '%. Overall, what happened?', (net > 0 ? 'Up ' : 'Down ') + dp(Math.abs(net), 2) + '%',
        [(a - b > 0 ? 'Up ' : a - b < 0 ? 'Down ' : 'No change') + (a !== b ? Math.abs(a - b) + '%' : ''), (net > 0 ? 'Down ' : 'Up ') + dp(Math.abs(net), 2) + '%', (net > 0 ? 'Up ' : 'Down ') + dp(Math.abs(net) + 2, 2) + '%'],
        ['Start with ₹100. Up ' + a + '%: ₹' + (100 + a) + '.', 'Down ' + b + '% of ₹' + (100 + a) + ': ₹' + (100 + a) + ' × ' + (100 - b) + '% = ₹' + dp((100 + a) * (100 - b) / 100, 2) + '.', 'Compared with ₹100: ' + (net > 0 ? 'up ' : 'down ') + dp(Math.abs(net), 2) + '%.'],
        T(1, 'Down ' + b + '% of the ORIGINAL ₹100: ₹' + (100 + a - b) + '.'));
    },
    function () {
      var d = pick([10, 15, 20, 25, 30, 35, 40]), O = 20 * ri(20, 150), X = O * (100 - d) / 100;
      return nm('After a ' + d + '% discount, a bike costs ₹' + comma(X) + '. What was the price before the discount?', O,
        ['After the discount you pay ' + (100 - d) + '% of the old price.', (100 - d) + '% = ₹' + comma(X) + ', so 1% = ₹' + dp(X / (100 - d), 2) + '.', '100% = ₹' + comma(O)],
        T(0, 'Add ' + d + '% of ₹' + comma(X) + ' back on.'));
    },
    function () {
      var p = pick([[25, 20], [100, 50], [60, 37.5], [300, 75], [150, 60], [400, 80], [20, '16 2/3'], [50, '33 1/3']]);
      return nm('A price goes up by ' + p[0] + '%. By what percent must the NEW price go down to get back to the original?', p[1],
        ['Start at ₹100. After the rise: ₹' + (100 + p[0]) + '.', 'It must fall by ₹' + p[0] + ' out of ₹' + (100 + p[0]) + '.', p[0] + ' ÷ ' + (100 + p[0]) + ' × 100 = ' + p[1] + '%'],
        T(1, 'It must fall by ' + p[0] + '% to undo it.'));
    }
  ]);

  boss('m-ratio', [
    function () {
      var a = ri(1, 5), b = ri(2, 6), c = ri(2, 6), d = ri(2, 7);
      if (gcd(a, b) !== 1 || gcd(c, d) !== 1) return byId('m-ratio').hard.boss[0]();
      var A = a * c, B = b * c, Cc = b * d, g = gcd(gcd(A, B), Cc); A /= g; B /= g; Cc /= g;
      return ch('a : b = ' + a + ' : ' + b + ' and b : c = ' + c + ' : ' + d + '. What is a : b : c?', A + ' : ' + B + ' : ' + Cc,
        [a + ' : ' + b + ' : ' + d, a + ' : ' + (b + c) + ' : ' + d, (a * d) + ' : ' + (b * c) + ' : ' + (b * d), A + ' : ' + Cc + ' : ' + B],
        ['b must be the same number in both: make b = ' + (b * c / gcd(b, c) / 1) + ' (LCM of ' + b + ' and ' + c + ').', 'Scale: a : b = ' + (a * c / gcd(b, c)) + ' : ' + (b * c / gcd(b, c)) + ', b : c = ' + (b * c / gcd(b, c)) + ' : ' + (d * b / gcd(b, c)) + '.', 'a : b : c = ' + A + ' : ' + B + ' : ' + Cc],
        T(0, 'Just join them: a : b : c = ' + a + ' : ' + b + ' : ' + d + '.'));
    },
    function () {
      var p = ri(2, 5), q = p + ri(1, 3), k = ri(3, 12); if (gcd(p, q) !== 1) return byId('m-ratio').hard.boss[1]();
      var x = (q - p) * k;
      return nm('The ratio of boys to girls in a club is ' + p + ' : ' + q + '. When ' + x + ' more boys join, there are equal numbers of boys and girls. How many children were in the club at first?', (p + q) * k,
        ['The ' + x + ' new boys fill the gap: ' + q + ' − ' + p + ' = ' + (q - p) + ' parts.', 'One part = ' + x + ' ÷ ' + (q - p) + ' = ' + k + '.', 'At first: ' + (p + q) + ' parts = ' + ((p + q) * k) + ' children.'],
        T(1, 'One part = ' + x + ' ÷ ' + p + '.'));
    },
    function () {
      var w = ri(4, 10), d = ri(9, 20), W = w * d, t = ri(2, d - 3), j = ri(1, 6), rem = W - w * t, nw = w + j;
      if (rem % nw) return byId('m-ratio').hard.boss[2]();
      var tot = t + rem / nw;
      return nm(w + ' workers can build a wall in ' + d + ' days. They work for ' + t + ' days, then ' + j + ' more workers join. How many days does the whole wall take?', tot,
        ['The wall is ' + w + ' × ' + d + ' = ' + W + ' worker-days of work.', 'Done in ' + t + ' days: ' + w + ' × ' + t + ' = ' + (w * t) + '. Left: ' + rem + '.', 'Now ' + nw + ' workers: ' + rem + ' ÷ ' + nw + ' = ' + (rem / nw) + ' days. Total ' + t + ' + ' + (rem / nw) + ' = ' + tot],
        T(2, 'Now ' + nw + ' workers, so the wall takes ' + rem + ' ÷ ' + nw + ' = ' + (rem / nw) + ' days in total.'));
    }
  ]);

  boss('m-exponents', [
    function () {
      var b = pick([2, 3, 4, 7, 8, 9, 12, 13, 17]), n = ri(21, 99), cyc = [], x = b % 10;
      do { cyc.push(x); x = (x * b) % 10; } while (x !== cyc[0]);
      var u = cyc[(n - 1) % cyc.length];
      return nm('What is the last digit of ' + b + '^' + n + '?', u,
        ['Last digits of the powers of ' + b + ' repeat: ' + cyc.join(', ') + ', … (every ' + cyc.length + ').', n + ' ÷ ' + cyc.length + ' leaves ' + (n % cyc.length) + (n % cyc.length ? '' : ' (so it is the last in the cycle)') + '.', 'Last digit: ' + u],
        T(0, 'The last digit of ' + b + '^' + n + ' is the last digit of ' + b + ' × ' + n + ' = ' + (b * n) + '.'));
    },
    function () {
      var b = ri(2, 5), x = ri(2, 6), v = (b + 1) * Math.pow(b, x);
      return nm('Solve: ' + b + '^(x + 1) + ' + b + '^x = ' + comma(v) + '.', x,
        [b + '^(x + 1) = ' + b + ' × ' + b + '^x, so the left side is ' + (b + 1) + ' × ' + b + '^x.', b + '^x = ' + comma(v) + ' ÷ ' + (b + 1) + ' = ' + comma(Math.pow(b, x)) + '.', 'x = ' + x],
        T(0, b + '^(x + 1) + ' + b + '^x = ' + b + '^(2x + 1).'));
    },
    function () {
      var a = ri(2, 6), b = ri(1, 5), c = ri(1, 4), e = 2 * a + 3 * b - 4 * c;
      return nm('Write 4^' + a + ' × 8^' + b + ' ÷ 16^' + c + ' as a power of 2. What is the power?', sgn(e),
        ['4 = 2², 8 = 2³, 16 = 2⁴.', 'So it is 2^' + (2 * a) + ' × 2^' + (3 * b) + ' ÷ 2^' + (4 * c) + '.', 'Power: ' + (2 * a) + ' + ' + (3 * b) + ' − ' + (4 * c) + ' = ' + sg(e)],
        T(1, 'So it is 2^' + (a + 2) + ' × 2^' + (b + 3) + ' ÷ 2^' + (c + 4) + '.'));
    }
  ]);

  boss('m-algebra', [
    function () {
      var k = ri(3, 12);
      return nm('If x + 1/x = ' + k + ', what is x² + 1/x²?', k * k - 2,
        ['Square both sides: (x + 1/x)² = x² + 2 + 1/x².', 'So x² + 2 + 1/x² = ' + k + '² = ' + (k * k) + '.', 'x² + 1/x² = ' + (k * k) + ' − 2 = ' + (k * k - 2)],
        T(0, 'Square both sides: (x + 1/x)² = x² + 1/x².'));
    },
    function () {
      var p = ri(2, 12), q = ri(3, 40);
      return nm('a − b = ' + p + ' and ab = ' + q + '. What is a² + b²?', p * p + 2 * q,
        ['(a − b)² = a² − 2ab + b².', 'So ' + p + '² = a² + b² − 2 × ' + q + ', which is ' + (p * p) + ' = a² + b² − ' + (2 * q) + '.', 'a² + b² = ' + (p * p) + ' + ' + (2 * q) + ' = ' + (p * p + 2 * q)],
        T(1, 'So a² + b² = ' + p + '² − 2 × ' + q + ' = ' + (p * p - 2 * q) + '.'));
    },
    function () {
      var x = ri(3, 12), s = [[2, 3], [1, -1], [3, 4]].map(function (c) { return [ri(1, 4), ri(-3, 9)]; }), sides = s.map(function (c) { return c[0] * x + c[1]; });
      if (sides.some(function (v) { return v <= 0; }) || sides[0] + sides[1] <= sides[2] || sides[1] + sides[2] <= sides[0] || sides[0] + sides[2] <= sides[1]) return byId('m-algebra').hard.boss[2]();
      var A = s[0][0] + s[1][0] + s[2][0], B = s[0][1] + s[1][1] + s[2][1], P = A * x + B, big = Math.max.apply(null, sides);
      if (sides.filter(function (v) { return v === big; }).length > 1) return byId('m-algebra').hard.boss[2]();
      return nm('A triangle has sides (' + s.map(function (c) { return poly([[c[0], 'x'], [c[1], '']]); }).join('), (') + ') cm. Its perimeter is ' + P + ' cm. How long is the LONGEST side?', big,
        ['Add the sides: ' + poly([[A, 'x'], [B, '']]) + ' = ' + P + '.', 'Solve: ' + A + 'x = ' + (P - B) + ', so x = ' + x + '.', 'Sides: ' + sides.join(', ') + ' cm. Longest: ' + big + ' cm'],
        T(2, 'The longest side is x = ' + x + ' cm.'));
    }
  ]);

  boss('m-equations', [
    function () {
      var sets = [], s, k, m, n;
      for (var tries = 0; tries < 200; tries++) { s = ri(4, 15); k = ri(3, 7); m = ri(2, k - 1); n = s * (k - m) / (m - 1); if (n % 1 === 0 && n > 0 && n < 40) break; }
      if (n % 1 || n <= 0 || n >= 40) return byId('m-equations').hard.boss[0]();
      return nm('A father is ' + k + ' times as old as his son. In ' + n + ' years he will be ' + m + ' times as old as his son. How old is the son now?', s,
        ['Let the son be s. Father = ' + k + 's.', 'In ' + n + ' years: ' + k + 's + ' + n + ' = ' + m + '(s + ' + n + ').', (k - m) + 's = ' + (m * n - n) + ', so s = ' + s],
        T(1, 'In ' + n + ' years: ' + k + 's + ' + n + ' = ' + m + 's + ' + n + '.'));
    },
    function () {
      var a = 2 * ri(5, 40) + 1, S = 3 * a + 6;
      return nm('Three consecutive ODD numbers add up to ' + S + '. What is the largest?', a + 4,
        ['Call them n, n + 2, n + 4.', '3n + 6 = ' + S + ', so 3n = ' + (S - 6) + ' and n = ' + a + '.', 'Largest: ' + a + ' + 4 = ' + (a + 4)],
        T(0, 'Call them n, n + 1, n + 2.'));
    },
    function () {
      var p = pick([2, 3, 4, 5]), q = pick([3, 4, 6]), a = ri(1, 9), b = ri(1, 9), x, tries = 0;
      if (p === q) return byId('m-equations').hard.boss[2]();
      do { x = ri(5, 60); tries++; } while (((x + a) % p || (x - b) % q) && tries < 300);
      if ((x + a) % p || (x - b) % q) return byId('m-equations').hard.boss[2]();
      var c = (x + a) / p - (x - b) / q;
      return nm('Solve: (x + ' + a + ')/' + p + ' − (x − ' + b + ')/' + q + ' = ' + sg(c) + '.', x,
        ['Multiply everything by ' + lcm(p, q) + ': ' + (lcm(p, q) / p) + '(x + ' + a + ') − ' + (lcm(p, q) / q) + '(x − ' + b + ') = ' + sg(c * lcm(p, q)) + '.', 'Expand: ' + poly([[lcm(p, q) / p - lcm(p, q) / q, 'x'], [lcm(p, q) / p * a + lcm(p, q) / q * b, '']]) + ' = ' + sg(c * lcm(p, q)) + '.', 'x = ' + x],
        T(1, 'Expand: ' + poly([[lcm(p, q) / p - lcm(p, q) / q, 'x'], [lcm(p, q) / p * a - lcm(p, q) / q * b, '']]) + ' = ' + sg(c * lcm(p, q)) + ' (− × − stays −).'));
    }
  ]);

  boss('m-angles', [
    function () {
      var n = pick([5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36]), A = 180 - 360 / n;
      return nm('Each inside angle of a regular polygon is ' + A + '°. How many sides does it have?', n,
        ['Each outside angle = 180° − ' + A + '° = ' + (360 / n) + '°.', 'The outside angles of any polygon add up to 360°.', 'Sides: 360 ÷ ' + (360 / n) + ' = ' + n],
        T(1, 'The outside angles add up to 180°.'));
    },
    function () {
      var a, b, c, S; do { a = ri(1, 5); b = ri(a, 7); c = ri(b + 1, 9); S = a + b + c; } while (180 % S);
      return nm('The angles of a triangle are in the ratio ' + a + ' : ' + b + ' : ' + c + '. What is the largest angle in degrees?', 180 / S * c,
        ['Total parts: ' + a + ' + ' + b + ' + ' + c + ' = ' + S + '.', 'One part: 180° ÷ ' + S + ' = ' + (180 / S) + '°.', 'Largest: ' + c + ' × ' + (180 / S) + '° = ' + (180 / S * c) + '°'],
        T(1, 'One part: 360° ÷ ' + S + ' = ' + dp(360 / S, 2) + '°.'));
    },
    function () {
      var x = 2 * ri(10, 70), base = (180 - x) / 2, ext = 180 - base;
      return nm('Triangle ABC has AB = AC and angle A = ' + x + '°. BC is extended past C to D. What is angle ACD?', ext,
        ['AB = AC, so angles B and C are equal: (180° − ' + x + '°) ÷ 2 = ' + base + '° each.', 'Angle ACD is on a straight line with angle C.', 'ACD = 180° − ' + base + '° = ' + ext + '°'],
        T(0, 'AB = AC, so angle C = angle A = ' + x + '°.'));
    }
  ]);

  boss('m-area-volume', [
    function () {
      var n = ri(4, 12), w = pick([1, 2, 2]), ans = [8, 12 * (n - 2), 6 * (n - 2) * (n - 2)][w], name = ['exactly 3', 'exactly 2', 'exactly 1'][w];
      return nm('A ' + n + ' × ' + n + ' × ' + n + ' cube is painted on the outside, then cut into 1 cm cubes. How many small cubes have ' + name + ' painted face' + (w === 2 ? '' : 's') + '?', ans,
        ['Corner cubes have 3 painted faces (8 corners). Edge cubes (not corners) have 2: each of the 12 edges has ' + (n - 2) + '.', 'Face cubes (not on an edge) have 1: each of the 6 faces has ' + (n - 2) + ' × ' + (n - 2) + ' = ' + ((n - 2) * (n - 2)) + '.', 'Answer: ' + ans],
        T(0, 'Each of the 12 edges has ' + n + ' cubes with 2 painted faces.'));
    },
    function () {
      var L = 10 * ri(4, 15), W = 10 * ri(3, 10), H = 10 * ri(3, 8), lit = L * W * H / 1000, r = pick([2, 4, 5, 8, 10, 12]);
      if (lit % r) return byId('m-area-volume').hard.boss[1]();
      return nm('A tank is ' + L + ' cm long, ' + W + ' cm wide and ' + H + ' cm deep. A tap fills it at ' + r + ' litres a minute. How many minutes to fill it? (1 litre = 1000 cm³)', lit / r,
        ['Volume: ' + L + ' × ' + W + ' × ' + H + ' = ' + comma(L * W * H) + ' cm³.', 'In litres: ' + comma(L * W * H) + ' ÷ 1000 = ' + lit + ' litres.', 'Minutes: ' + lit + ' ÷ ' + r + ' = ' + (lit / r)],
        T(1, 'In litres: ' + comma(L * W * H) + ' ÷ 100 = ' + (L * W * H / 100) + ' litres.'));
    },
    function () {
      var r = 7 * ri(1, 5), w = 7 * ri(1, 2), R = r + w, A = 22 / 7 * (R * R - r * r);
      return nm('A round pond has radius ' + r + ' m. A path ' + w + ' m wide goes all round it. What is the area of the path in m²? (Use π = 22/7.)', A,
        ['Outer circle radius: ' + r + ' + ' + w + ' = ' + R + ' m.', 'Path = outer area − pond area = 22/7 × (' + R + '² − ' + r + '²) = 22/7 × ' + (R * R - r * r) + '.', '= ' + A + ' m²'],
        T(1, 'Path = 22/7 × ' + w + '² = ' + dp(22 / 7 * w * w, 2) + ' m².'));
    }
  ]);

  boss('m-data', [
    function () {
      var n = ri(5, 9), m = ri(12, 40), m2 = m + pick([-3, -2, -1, 1, 2, 3]), x = n * m - (n - 1) * m2;
      if (x <= 0) return byId('m-data').hard.boss[0]();
      return nm('The mean of ' + n + ' numbers is ' + m + '. One number is taken away and the mean of the rest is ' + m2 + '. Which number was taken away?', x,
        ['Total of all ' + n + ': ' + n + ' × ' + m + ' = ' + (n * m) + '.', 'Total of the other ' + (n - 1) + ': ' + (n - 1) + ' × ' + m2 + ' = ' + ((n - 1) * m2) + '.', 'Taken away: ' + (n * m) + ' − ' + ((n - 1) * m2) + ' = ' + x],
        T(2, 'Taken away: ' + m + ' − ' + m2 + ' = ' + (m - m2) + '.'));
    },
    function () {
      var b = ri(10, 20), g = ri(10, 20), mb = ri(50, 80), mg = ri(50, 85), M = (b * mb + g * mg) / (b + g);
      if (Math.round(M * 100) / 100 !== M) return byId('m-data').hard.boss[1]();
      return nm('In a class, ' + b + ' boys have a mean score of ' + mb + ' and ' + g + ' girls have a mean score of ' + mg + '. What is the mean score of the whole class?', dp(M, 2),
        ['Boys’ total: ' + b + ' × ' + mb + ' = ' + (b * mb) + '. Girls’ total: ' + g + ' × ' + mg + ' = ' + (g * mg) + '.', 'Class total: ' + (b * mb + g * mg) + ' for ' + (b + g) + ' children.', 'Mean: ' + (b * mb + g * mg) + ' ÷ ' + (b + g) + ' = ' + dp(M, 2)],
        T(0, 'Mean: (' + mb + ' + ' + mg + ') ÷ 2 = ' + dp((mb + mg) / 2, 2) + '.'));
    },
    function () {
      var m = ri(5, 15), x = ri(m + 2, 3 * m), big = 5 * x - (1 + 2 + m + m + 1);
      if (big <= m + 1) return byId('m-data').hard.boss[2]();
      return nm('Five DIFFERENT whole numbers have a smallest of 1, a median of ' + m + ' and a mean of ' + x + '. What is the largest the biggest number could be?', big,
        ['Total: 5 × ' + x + ' = ' + (5 * x) + '.', 'To make the biggest as big as possible, make the others as small as possible: 1, 2, ' + m + ', ' + (m + 1) + '.', 'Biggest: ' + (5 * x) + ' − ' + (1 + 2 + m + m + 1) + ' = ' + big],
        T(1, 'The others could be 1, 1, ' + m + ', ' + m + '.'));
    }
  ]);

  boss('m-bar-models', [
    function () {
      var a = ri(20, 120), y = ri(5, a - 5), A = a + y, B = 2 * a - y;
      if (B <= 0) return byId('m-bar-models').hard.boss[0]();
      return nm('Asha and Ben have ₹' + (A + B) + ' altogether. After Asha gives Ben ₹' + y + ', Ben has twice as much as Asha. How much did Asha have at first?', A,
        ['The total stays ₹' + (A + B) + '. After the gift it is 1 part (Asha) + 2 parts (Ben) = 3 parts.', 'One part: ' + (A + B) + ' ÷ 3 = ' + a + '. Asha then has ₹' + a + '.', 'Before giving ₹' + y + ': ' + a + ' + ' + y + ' = ₹' + A],
        T(2, 'Before giving ₹' + y + ': ' + a + ' − ' + y + ' = ₹' + (a - y) + '.'));
    },
    function () {
      var p = ri(3, 8), q = ri(1, p - 1), k = 2 * ri(2, 10); if (gcd(p, q) !== 1) return byId('m-bar-models').hard.boss[1]();
      var g = k * (p - q) / 2;
      return nm('Ali and Ben had marbles in the ratio ' + p + ' : ' + q + '. Ali gave Ben ' + g + ' marbles and now they have the same. How many did Ali have at first?', p * k,
        ['The gap is ' + (p - q) + ' part' + (p - q > 1 ? 's' : '') + '. Giving ' + g + ' closes the gap from both sides: the gap was 2 × ' + g + ' = ' + (2 * g) + '.', 'One part: ' + (2 * g) + ' ÷ ' + (p - q) + ' = ' + k + '.', 'Ali: ' + p + ' × ' + k + ' = ' + (p * k)],
        T(0, 'Giving ' + g + ' closes the gap, so the gap was ' + g + '.'));
    },
    function () {
      var g = ri(5, 30), h = ri(8, 35), H = g + h, L = 4 * g + 2 * h;
      return nm('A farm has hens and goats: ' + H + ' heads and ' + L + ' legs. How many goats?', g,
        ['If all ' + H + ' were hens: ' + (2 * H) + ' legs.', 'Extra legs: ' + L + ' − ' + (2 * H) + ' = ' + (L - 2 * H) + '. Each goat adds 2 more.', 'Goats: ' + (L - 2 * H) + ' ÷ 2 = ' + g],
        T(2, 'Goats: ' + (L - 2 * H) + ' ÷ 4 = ' + dp((L - 2 * H) / 4, 2) + '.'));
    }
  ]);

  boss('m-pythagoras', [
    function () {
      var t = triple(60), P = 2 * (t[0] + t[1]);
      return nm('A rectangle has a diagonal of ' + t[2] + ' cm and one side of ' + t[0] + ' cm. What is its perimeter?', P,
        ['The diagonal makes a right-angled triangle: other side² = ' + t[2] + '² − ' + t[0] + '² = ' + (t[2] * t[2] - t[0] * t[0]) + '.', 'Other side = ' + t[1] + ' cm.', 'Perimeter: 2 × (' + t[0] + ' + ' + t[1] + ') = ' + P + ' cm'],
        T(0, 'Other side² = ' + t[2] + '² + ' + t[0] + '².'));
    },
    function () {
      var t = triple(50), a = ri(1, t[0] - 1), c = t[0] - a;
      return nm('A ship sails ' + a + ' km north, then ' + t[1] + ' km east, then ' + c + ' km north. How far is it from where it started (in a straight line)?', t[2],
        ['North altogether: ' + a + ' + ' + c + ' = ' + t[0] + ' km. East: ' + t[1] + ' km.', 'Distance² = ' + t[0] + '² + ' + t[1] + '² = ' + (t[2] * t[2]) + '.', 'Distance = ' + t[2] + ' km'],
        T(0, 'Add every leg: ' + (a + t[1] + c) + ' km.'));
    },
    function () {
      var s = pick([[2, 3, 6, 7], [1, 4, 8, 9], [2, 6, 9, 11], [4, 4, 7, 9], [6, 6, 7, 11], [2, 10, 11, 15], [3, 4, 12, 13], [1, 2, 2, 3]]), k = ri(1, 3);
      var l = s[0] * k, w = s[1] * k, h = s[2] * k;
      return nm('A box is ' + l + ' cm by ' + w + ' cm by ' + h + ' cm. How long is the longest straight stick that fits inside (corner to opposite corner)?', s[3] * k,
        ['Floor diagonal² = ' + l + '² + ' + w + '² = ' + (l * l + w * w) + '.', 'Space diagonal² = floor diagonal² + height² = ' + (l * l + w * w) + ' + ' + (h * h) + ' = ' + (l * l + w * w + h * h) + '.', 'Length = √' + (l * l + w * w + h * h) + ' = ' + (s[3] * k) + ' cm'],
        T(1, 'The longest stick is the floor diagonal: √' + (l * l + w * w) + '.'));
    }
  ]);

  boss('m-speed', [
    function () {
      var p = pick([[40, 60, 48], [30, 60, 40], [20, 30, 24], [60, 90, 72], [45, 90, 60], [30, 70, 42], [36, 45, 40], [40, 120, 60]]);
      return nm('A car goes from A to B at ' + p[0] + ' km/h and comes straight back at ' + p[1] + ' km/h. What is its average speed for the whole trip?', p[2],
        ['Pick a distance both divide into: say ' + lcm(p[0], p[1]) + ' km each way.', 'Time there: ' + dp(lcm(p[0], p[1]) / p[0], 2) + ' h. Time back: ' + dp(lcm(p[0], p[1]) / p[1], 2) + ' h.', 'Average = total distance ÷ total time = ' + (2 * lcm(p[0], p[1])) + ' ÷ ' + dp(lcm(p[0], p[1]) / p[0] + lcm(p[0], p[1]) / p[1], 2) + ' = ' + p[2] + ' km/h'],
        T(2, 'Average = (' + p[0] + ' + ' + p[1] + ') ÷ 2 = ' + ((p[0] + p[1]) / 2) + ' km/h.'));
    },
    function () {
      var a = 5 * ri(8, 16), b = 5 * ri(8, 16), m = pick([30, 45, 60, 75, 90, 120, 150]), D = (a + b) * m / 60;
      if (D % 1) return byId('m-speed').hard.boss[1]();
      return nm('Two towns are ' + D + ' km apart. Two cars leave at the same time towards each other at ' + a + ' km/h and ' + b + ' km/h. After how many MINUTES do they meet?', m,
        ['They close the gap at ' + a + ' + ' + b + ' = ' + (a + b) + ' km/h.', 'Time: ' + D + ' ÷ ' + (a + b) + ' = ' + dp(D / (a + b), 2) + ' h.', 'In minutes: ' + dp(D / (a + b), 2) + ' × 60 = ' + m],
        T(0, 'They close the gap at ' + Math.abs(a - b) + ' km/h (the difference).'));
    },
    function () {
      var v = 18 * ri(2, 5), ms = v / 3.6, L = 10 * ri(10, 30), P = 10 * ri(10, 40), t = (L + P) / ms;
      if (t % 1) return byId('m-speed').hard.boss[2]();
      return nm('A train ' + L + ' m long travels at ' + v + ' km/h. How many seconds does it take to pass completely through a ' + P + ' m platform?', t,
        ['In m/s: ' + v + ' × 1000 ÷ 3600 = ' + ms + ' m/s.', 'The front must travel the platform AND the train’s own length: ' + P + ' + ' + L + ' = ' + (L + P) + ' m.', 'Time: ' + (L + P) + ' ÷ ' + ms + ' = ' + t + ' s'],
        T(1, 'It only has to travel the platform: ' + P + ' m.'));
    }
  ]);

  boss('m-probability', [
    function () {
      var s = ri(3, 11), c = 0; for (var i = 1; i <= 6; i++) for (var j = 1; j <= 6; j++) if (i + j === s) c++;
      return nm('Two ordinary dice are rolled. What is the probability that the total is ' + s + '? Give a fraction in its simplest form.', fs(fr(c, 36)),
        ['There are 6 × 6 = 36 equally likely results.', 'Ways to make ' + s + ': ' + c + ' (for example ' + Math.max(1, s - 6) + ' + ' + (s - Math.max(1, s - 6)) + ' and ' + (s - Math.max(1, s - 6)) + ' + ' + Math.max(1, s - 6) + ' are different).', 'Probability: ' + c + '/36 = ' + fm(fr(c, 36))],
        T(0, 'There are 11 possible totals, so it’s 1/11.'));
    },
    function () {
      var r = ri(3, 8), b = ri(2, 8), n = r + b, P = fr(r * (r - 1), n * (n - 1));
      return nm('A bag has ' + r + ' red and ' + b + ' blue balls. Two are taken out without putting the first back. What is the probability both are red?', fs(P),
        ['First red: ' + fq(r, n) + '.', 'Then ' + (r - 1) + ' red are left out of ' + (n - 1) + ': ' + fq(r - 1, n - 1) + '.', 'Both: ' + fq(r, n) + ' × ' + fq(r - 1, n - 1) + ' = ' + fm(P)],
        T(1, 'Second red is still ' + fq(r, n) + '.'));
    },
    function () {
      var a = pick([3, 4, 6]), b = pick([5, 7]), N = 10 * ri(6, 20), c = Math.floor(N / a) + Math.floor(N / b) - Math.floor(N / (a * b)), P = fr(c, N);
      return nm('A number is picked at random from 1 to ' + N + '. What is the probability it divides exactly by ' + a + ' or by ' + b + '?', fs(P),
        ['Multiples of ' + a + ': ' + Math.floor(N / a) + '. Of ' + b + ': ' + Math.floor(N / b) + '.', 'Multiples of both (' + (a * b) + ') were counted twice: ' + Math.floor(N / (a * b)) + '. So ' + c + ' numbers.', 'Probability: ' + c + '/' + N + ' = ' + fm(P)],
        T(1, 'So ' + (Math.floor(N / a) + Math.floor(N / b)) + ' numbers.'));
    }
  ]);

  boss('m-simultaneous', [
    function () {
      var a = 10 * ri(8, 20), c = 10 * ri(3, a / 10 - 2), A = ri(5, 40), K = ri(5, 40), n = A + K, T2 = a * A + c * K;
      return nm('Adult tickets cost ₹' + a + ' and child tickets ₹' + c + '. ' + n + ' tickets were sold for ₹' + comma(T2) + '. How many ADULT tickets were sold?', A,
        ['If all ' + n + ' were child tickets: ' + n + ' × ' + c + ' = ₹' + comma(n * c) + '.', 'Extra money: ' + comma(T2) + ' − ' + comma(n * c) + ' = ₹' + comma(T2 - n * c) + '. Each adult ticket adds ₹' + (a - c) + '.', 'Adults: ' + comma(T2 - n * c) + ' ÷ ' + (a - c) + ' = ' + A],
        T(1, 'Adults: ' + comma(T2) + ' ÷ ' + a + '.'));
    },
    function () {
      var p = ri(5, 40), q = ri(10, 60), X = 3 * p + 2 * q, Y = 2 * p + 5 * q;
      return nm('3 pens and 2 notebooks cost ₹' + X + '. 2 pens and 5 notebooks cost ₹' + Y + '. How much do 1 pen and 1 notebook cost together?', p + q,
        ['Make the pens match: × 2 → 6p + 4n = ' + (2 * X) + '; × 3 → 6p + 15n = ' + (3 * Y) + '.', 'Subtract: 11n = ' + (3 * Y - 2 * X) + ', so n = ' + q + '. Then 3p = ' + X + ' − ' + (2 * q) + ', p = ' + p + '.', 'Together: ' + p + ' + ' + q + ' = ₹' + (p + q)],
        T(1, 'Subtract: 11n = ' + (3 * Y + 2 * X) + '.'));
    },
    function () {
      var a = ri(1, 7), b = ri(a + 1, 9), s = a + b, k = b - a;
      return nm('A two-digit number’s digits add up to ' + s + '. When you swap the digits, the number goes up by ' + (9 * k) + '. What is the number?', 10 * a + b,
        ['Let it be 10t + u. Swapped: 10u + t. The increase is 9(u − t) = ' + (9 * k) + ', so u − t = ' + k + '.', 't + u = ' + s + ' and u − t = ' + k + '. Add: 2u = ' + (s + k) + ', so u = ' + b + ', t = ' + a + '.', 'The number is ' + (10 * a + b)],
        T(0, 'The increase is u − t = ' + (9 * k) + '.'));
    }
  ]);

  boss('m-linear-graphs', [
    function () {
      var x = ri(-6, 6), m1 = nz(-4, 4), m2; do { m2 = nz(-4, 4); } while (m2 === m1);
      var y = ri(-8, 8), c1 = y - m1 * x, c2 = y - m2 * x;
      return nm('The lines y = ' + poly([[m1, 'x'], [c1, '']]) + ' and y = ' + poly([[m2, 'x'], [c2, '']]) + ' cross. What is the x-coordinate of the crossing point?', sgn(x),
        ['Where they cross, the y values are equal: ' + poly([[m1, 'x'], [c1, '']]) + ' = ' + poly([[m2, 'x'], [c2, '']]) + '.', poly([[m1 - m2, 'x']]) + ' = ' + sg(c2 - c1) + '.', 'x = ' + sg(x)],
        T(1, poly([[m1 + m2, 'x']]) + ' = ' + sg(c2 - c1) + '.'));
    },
    function () {
      var m = nz(-4, 4), c = ri(-9, 9), x1 = ri(-5, 2), x2 = x1 + ri(1, 5), y1 = m * x1 + c, y2 = m * x2 + c;
      return nm('A straight line goes through (' + sg(x1) + ', ' + sg(y1) + ') and (' + sg(x2) + ', ' + sg(y2) + '). Where does it cross the y-axis? (Give the y value.)', sgn(c),
        ['Gradient = change in y ÷ change in x = ' + sg(y2 - y1) + ' ÷ ' + (x2 - x1) + ' = ' + sg(m) + '.', 'y = ' + sg(m) + 'x + c. Put in (' + sg(x1) + ', ' + sg(y1) + '): ' + sg(y1) + ' = ' + sg(m * x1) + ' + c.', 'c = ' + sg(c)],
        T(0, 'Gradient = change in x ÷ change in y.'));
    },
    function () {
      var m = pick([1, 2, 3, -1, -2, -3]), xi = ri(1, 6) * (Math.random() < 0.5 ? 1 : -1), c = -m * xi, A = Math.abs(c * xi) / 2;
      return nm('The line y = ' + poly([[m, 'x'], [c, '']]) + ' makes a triangle with the x-axis and the y-axis. What is its area?', dp(A, 1),
        ['It crosses the y-axis at y = ' + sg(c) + ' (put x = 0).', 'It crosses the x-axis where y = 0: x = ' + sg(xi) + '.', 'Area = ½ × ' + Math.abs(xi) + ' × ' + Math.abs(c) + ' = ' + dp(A, 1)],
        T(2, 'Area = ' + Math.abs(xi) + ' × ' + Math.abs(c) + ' = ' + Math.abs(c * xi) + '.'));
    }
  ]);

  boss('m-factorise', [
    function () {
      var a = ri(51, 99), b = ri(11, 49);
      return nm('Use factorising to work out ' + a + '² − ' + b + '² without a calculator.', a * a - b * b,
        ['a² − b² = (a − b)(a + b).', '(' + a + ' − ' + b + ')(' + a + ' + ' + b + ') = ' + (a - b) + ' × ' + (a + b) + '.', '= ' + comma(a * a - b * b)],
        T(0, 'a² − b² = (a − b)².'));
    },
    function () {
      var r1 = ri(1, 12), r2 = ri(r1 + 1, 15), S = r1 + r2, P = r1 * r2;
      return nm('x² − ' + S + 'x + ' + P + ' = 0. What is the LARGER value of x?', r2,
        ['Find two numbers that multiply to ' + P + ' and add to ' + S + ': ' + r1 + ' and ' + r2 + '.', '(x − ' + r1 + ')(x − ' + r2 + ') = 0.', 'x = ' + r1 + ' or x = ' + r2 + '. Larger: ' + r2],
        T(1, '(x + ' + r1 + ')(x + ' + r2 + ') = 0.'));
    },
    function () {
      var a = ri(2, 4), b = nz(-6, 6), c = nz(-6, 6), d = nz(-5, 5), x2 = a - 1, x1 = a * c + b - 2 * d, x0 = b * c - d * d, want = pick(['x', 'n']);
      return nm('Expand and simplify (' + poly([[a, 'x'], [b, '']]) + ')(' + poly([[1, 'x'], [c, '']]) + ') − (' + poly([[1, 'x'], [d, '']]) + ')². What is the ' + (want === 'x' ? 'number in front of x' : 'number on its own (the constant)') + '?', sgn(want === 'x' ? x1 : x0),
        ['First: ' + poly([[a, 'x²'], [a * c + b, 'x'], [b * c, '']]) + '.', 'Second: (' + poly([[1, 'x'], [d, '']]) + ')² = ' + poly([[1, 'x²'], [2 * d, 'x'], [d * d, '']]) + '.', 'Take away: ' + poly([[x2, 'x²'], [x1, 'x'], [x0, '']]) + '.'],
        T(1, 'Second: (' + poly([[1, 'x'], [d, '']]) + ')² = ' + poly([[1, 'x²'], [d * d, '']]) + '.'));
    }
  ]);

  boss('m-indian-system', [
    function () {
      var a = ri(1, 9), b = ri(1, 9) * 10, c = ri(1, 9) * 10, v = 100 * a + b - c / 10 * 0 - c;
      return nm('Work out ' + a + ' crore + ' + (b / 10) + ' million − ' + c + ' lakh. Give your answer in LAKH.', 100 * a + b - c,
        ['1 crore = 100 lakh, so ' + a + ' crore = ' + (100 * a) + ' lakh.', '1 million = 10 lakh, so ' + (b / 10) + ' million = ' + b + ' lakh.', (100 * a) + ' + ' + b + ' − ' + c + ' = ' + (100 * a + b - c) + ' lakh'],
        T(1, '1 million = 1 lakh, so ' + (b / 10) + ' million = ' + (b / 10) + ' lakh.'));
    },
    function () {
      var n = ri(2, 9), m = 10 * ri(1, 90);
      return nm('How many crore is ' + n + ' billion + ' + m + ' million?', dp(100 * n + m / 10, 1),
        ['1 billion = 1,000,000,000 = 100 crore, so ' + n + ' billion = ' + (100 * n) + ' crore.', '1 million = 10 lakh = 0.1 crore, so ' + m + ' million = ' + dp(m / 10, 1) + ' crore.', 'Total: ' + dp(100 * n + m / 10, 1) + ' crore'],
        T(0, '1 billion = 10 crore.'));
    },
    function () {
      var cr = ri(2, 9), lk = ri(10, 99), th = ri(10, 99), N = cr * 1e7 + lk * 1e5 + th * 1e3;
      return nm('Write ' + cr + ' crore ' + lk + ' lakh ' + th + ' thousand as a number. How many MILLION is that? (It can be a decimal.)', dp(N / 1e6, 3),
        ['In figures: ' + indian(N) + ' = ' + comma(N) + '.', '1 million = 1,000,000.', comma(N) + ' ÷ 1,000,000 = ' + dp(N / 1e6, 3) + ' million'],
        T(1, '1 million = 1 lakh.'));
    }
  ]);

  boss('m-roman', [
    function () {
      var a = ri(1200, 3500), b = ri(150, 999), d = a - b;
      return ch('Work out ' + roman(a) + ' − ' + roman(b) + '. Give the answer in Roman numerals.', roman(d), [roman(d + 10), roman(d - 1), roman(d + 100), roman(a + b)],
        [roman(a) + ' = ' + a + ', ' + roman(b) + ' = ' + b + '.', a + ' − ' + b + ' = ' + d + '.', d + ' = ' + roman(d)],
        T(0, roman(a) + ' = ' + (a + 10) + ', ' + roman(b) + ' = ' + b + '.'));
    },
    function () {
      var A = ri(1, 30) * 10 + 1000, B = A + ri(20, 99), best = 0, yr = 0;
      for (var y = A; y <= B; y++) if (roman(y).length > best) { best = roman(y).length; yr = y; }
      return nm('Of all the years from ' + A + ' to ' + B + ', which needs the MOST letters in Roman numerals? (If there’s a tie, give the earliest.)', yr,
        ['Long Roman numerals come from 8s (VIII, LXXX, DCCC) and from 3s (III, XXX, CCC).', 'Check the 8s first in each place within the range.', yr + ' = ' + roman(yr) + ' (' + best + ' letters).'],
        T(0, 'The biggest year always needs the most letters.'));
    },
    function () {
      var n = ri(400, 3999), r = roman(n);
      return nm('How many letters does ' + comma(n).replace(',', '') + ' need in Roman numerals?', r.length,
        ['Split it by place: ' + String(n).split('').map(function (d, i, s) { return d + '×' + Math.pow(10, s.length - 1 - i); }).join(' + ') + '.', 'Write each part: ' + r + '.', 'Count: ' + r.length + ' letters'],
        T(1, 'Write each part: one letter per digit, ' + String(n).length + ' letters.'));
    }
  ]);

  boss('m-shapes', [
    function () {
      var n = ri(6, 20);
      return nm('How many diagonals does a polygon with ' + n + ' sides have?', n * (n - 3) / 2,
        ['From each corner you can draw a diagonal to every other corner except itself and its 2 neighbours: ' + (n - 3) + '.', n + ' corners × ' + (n - 3) + ' = ' + (n * (n - 3)) + ', but that counts each diagonal twice.', 'Diagonals: ' + (n * (n - 3)) + ' ÷ 2 = ' + (n * (n - 3) / 2)],
        T(1, n + ' × ' + (n - 3) + ' = ' + (n * (n - 3)) + ', and that is the answer.'));
    },
    function () {
      var n = ri(5, 12), tri = Math.random() < 0.5, ans = tri ? n * (n - 1) * (n - 2) / 6 : C2(n);
      return nm(n + ' points are drawn on a circle. How many different ' + (tri ? 'triangles' : 'straight lines') + ' can be made by joining them?', ans,
        [tri ? 'A triangle needs 3 of the points: ' + n + ' × ' + (n - 1) + ' × ' + (n - 2) + ' = ' + (n * (n - 1) * (n - 2)) + ' ordered choices.' : 'A line needs 2 points: ' + n + ' × ' + (n - 1) + ' = ' + (n * (n - 1)) + ' ordered choices.', tri ? 'Each triangle is counted 6 times (3 × 2 × 1 orders).' : 'Each line is counted twice (A to B and B to A).', 'Answer: ' + ans],
        T(1, 'Each one is counted once.'));
    },
    function () {
      var r = 7 * ri(1, 6), C = 2 * 22 / 7 * r, A = 22 / 7 * r * r;
      return nm('A circle’s circumference is ' + C + ' cm. What is its area in cm²? (Use π = 22/7.)', A,
        ['Circumference = 2 × π × r, so r = ' + C + ' ÷ (2 × 22/7) = ' + r + ' cm.', 'Area = π × r² = 22/7 × ' + r + ' × ' + r + '.', '= ' + A + ' cm²'],
        T(0, 'Circumference = π × r, so r = ' + dp(C / (22 / 7), 2) + ' cm.'));
    }
  ]);

  boss('m-rational', [
    function () {
      var p = fr(-ri(1, 5), ri(2, 4)), q = fr(ri(1, 7), ri(2, 5)), r = fadd(p, fmul(fsub(q, p), fr(1, 3)));
      return nm('What number is one third of the way from ' + fm(p) + ' to ' + fm(q) + '?', fs(r),
        ['The gap: ' + fm(q) + ' − (' + fm(p) + ') = ' + fm(fsub(q, p)) + '.', 'One third of it: ' + fm(fmul(fsub(q, p), fr(1, 3))) + '.', 'Start + that: ' + fm(p) + ' + ' + fm(fmul(fsub(q, p), fr(1, 3))) + ' = ' + fm(r)],
        T(0, 'The gap: ' + fm(q) + ' − ' + fm(fr(-p.p, p.q)) + ' = ' + fm(fsub(q, fr(-p.p, p.q))) + '.'));
    },
    function () {
      var a = fr(ri(1, 7), ri(2, 9)), c = fr(-ri(1, 5), ri(2, 7)), inv = fr(-a.p, a.q), rec = fr(c.q, c.p), s = fadd(inv, rec);
      if (a.p === a.q || c.p === -c.q) return byId('m-rational').hard.boss[1]();
      return nm('Add the additive inverse of ' + fm(a) + ' to the multiplicative inverse (reciprocal) of ' + fm(c) + '.', fs(s),
        ['Additive inverse of ' + fm(a) + ': ' + fm(inv) + ' (they add to 0).', 'Reciprocal of ' + fm(c) + ': ' + fm(rec) + ' (they multiply to 1; the sign stays).', fm(inv) + ' + (' + fm(rec) + ') = ' + fm(s)],
        T(1, 'Reciprocal of ' + fm(c) + ': ' + fm(fr(-c.q, c.p)) + ' (flip it and change the sign).'));
    },
    function () {
      var ab = ri(1, 98); if (ab % 11 === 0) return byId('m-rational').hard.boss[2]();
      var f = fr(ab, 99), s2 = (ab < 10 ? '0' : '') + ab;
      return nm('Write 0.' + s2 + s2 + s2 + '… (the ' + s2 + ' repeats forever) as a fraction in its simplest form.', fs(f),
        ['Let x = 0.' + s2 + s2 + '… Then 100x = ' + s2 + '.' + s2 + s2 + '…', 'Subtract: 99x = ' + ab + ', so x = ' + ab + '/99.', 'Simplest form: ' + fm(f)],
        T(1, 'Subtract: 100x = ' + ab + ', so x = ' + ab + '/100.'));
    }
  ]);

  boss('m-sets', [
    function () {
      var abc = ri(1, 5), ab = abc + ri(1, 6), bc = abc + ri(1, 6), ac = abc + ri(1, 6), A = ab + ac - abc + ri(2, 10), B = ab + bc - abc + ri(2, 10), Cc = ac + bc - abc + ri(2, 10), U = A + B + Cc - ab - bc - ac + abc;
      return nm('n(A) = ' + A + ', n(B) = ' + B + ', n(C) = ' + Cc + ', n(A∩B) = ' + ab + ', n(B∩C) = ' + bc + ', n(A∩C) = ' + ac + ', n(A∩B∩C) = ' + abc + '. What is n(A∪B∪C)?', U,
        ['Add the three sets: ' + (A + B + Cc) + '. Elements in two sets were counted twice.', 'Take away the pairs: ' + (A + B + Cc) + ' − ' + (ab + bc + ac) + ' = ' + (A + B + Cc - ab - bc - ac) + '. Now the middle part was added 3 times and taken away 3 times.', 'Add it back once: ' + (A + B + Cc - ab - bc - ac) + ' + ' + abc + ' = ' + U],
        T(2, 'Take the middle part away once more: ' + (A + B + Cc - ab - bc - ac) + ' − ' + abc + ' = ' + (A + B + Cc - ab - bc - ac - abc) + '.'));
    },
    function () {
      var N = ri(30, 60), a = ri(Math.ceil(N / 2) + 2, N - 3), b = ri(N - a + 3, N - 2), both = a + b - N;
      return nm('In a group of ' + N + ' children, ' + a + ' play chess and ' + b + ' play carrom. What is the SMALLEST number who could play both?', both,
        ['Chess + carrom = ' + (a + b) + ', but there are only ' + N + ' children.', 'At least ' + (a + b) + ' − ' + N + ' must be counted twice.', 'Smallest overlap: ' + both + ' (when everyone plays at least one).'],
        T(2, 'Smallest overlap: 0.'));
    },
    function () {
      var N = ri(30, 60), t = ri(10, N - 10), c = N - t + ri(2, Math.min(t, 10) - 1), both = t + c - N;
      if (both < 1 || c > N) return byId('m-sets').hard.boss[2]();
      return nm('Everyone in a group of ' + N + ' likes tea or coffee or both. ' + t + ' like tea and ' + c + ' like coffee. How many like ONLY tea?', t - both,
        ['Both: ' + t + ' + ' + c + ' − ' + N + ' = ' + both + '.', 'Only tea = tea − both.', t + ' − ' + both + ' = ' + (t - both)],
        T(1, 'Only tea = ' + t + ' (everyone who likes tea).'));
    }
  ]);

})();
