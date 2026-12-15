/* Holiday Learning Map: the topics added for every gap in the December
   reports that the map didn't cover yet, and the Challenge parts (`hard`)
   of the older Risers' topics. Same shapes as holiday-math.js and
   holiday-lang.js. Loaded after both, before holiday-engine.js. */
(function () {
  var M = window.HL_MATH, L = window.HL_LANG;
  function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function fr(p, q) { if (q < 0) { p = -p; q = -q; } var g = gcd(p, q); return { p: p / g, q: q / g }; }
  function fs(f) { return f.q === 1 ? String(f.p) : f.p + '/' + f.q; }
  function fm(f) { return f.q === 1 ? String(f.p) : (f.p < 0 ? '−' : '') + '{' + Math.abs(f.p) + '/' + f.q + '}'; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function opts(right, wrongs) {
    var seen = {}, out = [];
    [right].concat(wrongs).forEach(function (o) { o = String(o); if (!seen[o]) { seen[o] = 1; out.push(o); } });
    return shuffle(out.slice(0, 4));
  }
  function neg(n) { return n < 0 ? '(' + n + ')' : String(n); }
  function sgn(n) { return n < 0 ? ' − ' + -n : ' + ' + n; }
  function byId(list, id) { return list.filter(function (t) { return t.id === id; })[0]; }

  /* ---------- helpers for numbers ---------- */
  function roman(n) {
    var V = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']], s = '';
    V.forEach(function (v) { while (n >= v[0]) { s += v[1]; n -= v[0]; } });
    return s;
  }
  function romanParts(n) {
    var V = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']], out = [];
    V.forEach(function (v) { while (n >= v[0]) { out.push(v); n -= v[0]; } });
    return out;
  }
  function indian(n) {
    var s = String(n); if (s.length <= 3) return s;
    var last = s.slice(-3), rest = s.slice(0, -3);
    return rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + last;
  }
  function intl(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  var ONES = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function upto99(n) { return n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : ''); }
  function upto999(n) { var h = Math.floor(n / 100), r = n % 100; return (h ? ONES[h] + ' hundred' + (r ? ' ' : '') : '') + (r ? upto99(r) : ''); }
  function wordsIndian(n) {
    var cr = Math.floor(n / 1e7), la = Math.floor(n / 1e5) % 100, th = Math.floor(n / 1000) % 100, rest = n % 1000, out = [];
    if (cr) out.push(upto99(cr) + ' crore'); if (la) out.push(upto99(la) + ' lakh'); if (th) out.push(upto99(th) + ' thousand'); if (rest) out.push(upto999(rest));
    return out.join(' ');
  }
  function wordsIntl(n) {
    var mi = Math.floor(n / 1e6), th = Math.floor(n / 1000) % 1000, rest = n % 1000, out = [];
    if (mi) out.push(upto999(mi) + ' million'); if (th) out.push(upto999(th) + ' thousand'); if (rest) out.push(upto999(rest));
    return out.join(' ');
  }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  /* ================= New Maths topics ================= */

  M.push({ id: 'm-indian-system', subject: 'math', band: 'A', icon: '🪔', name: 'Indian & International Number Systems',
    video: 'indian and international place value system lakhs crores millions',
    lesson: [
      { t: 'Two ways to group digits', b: 'The Indian system groups the first three digits from the right, then twos: thousands, lakhs, crores. The international system groups in threes: thousands, millions, billions.', ex: 'Indian: 4,56,78,900. International: 45,678,900. Same number!' },
      { t: 'Reading big numbers', b: 'Read each group with its name. Indian: crore, lakh, thousand, then the last three digits. International: million, thousand, then the last three digits.', ex: '3,05,20,000 = three crore five lakh twenty thousand. 30,520,000 = thirty million five hundred twenty thousand.' },
      { t: 'Changing between them', b: '1 lakh = 100,000. 10 lakh = 1 million. 1 crore = 10 million. To change, rewrite the digits and move the commas.', ex: '25 lakh = 2,500,000 = 2.5 million' }
    ],
    ideas: { yes: ['10 lakh make 1 million.', '1 crore is the same as 10 million.', 'In the Indian system the first comma comes after 3 digits from the right, then after every 2.', 'Both systems write the same number; only the commas and names change.'],
      no: ['1 lakh is the same as 1 million.', 'The Indian system puts a comma after every 3 digits.'] },
    flash: [['1 lakh =', '1,00,000 = 100,000'], ['1 crore =', '1,00,00,000 = 10 million'], ['10 lakh =', '1 million'], ['Indian commas for 5432100', '54,32,100'], ['International commas for 5432100', '5,432,100'], ['Read 7,08,00,050', 'seven crore eight lakh fifty']],
    gen: function () {
      var t = ri(0, 4), n;
      if (t === 0) { n = ri(1, 99) * 1e6 + ri(0, 999) * 1000 + ri(0, 999) * (Math.random() < 0.5 ? 1 : 0);
        var good = indian(n);
        return { kind: 'choice', q: 'Write ' + n + ' with Indian-system commas.', opts: opts(good, [intl(n), String(n).replace(/\B(?=(\d{2})+(?!\d))/g, ','), indian(n).replace(/,/, '')]), a: good,
          steps: ['First comma: 3 digits from the right.', 'Then a comma after every 2 digits.', '= ' + good],
          trap: { i: 1, text: 'Then a comma after every 3 digits: ' + intl(n) } }; }
      if (t === 1) { var la = pick([10, 20, 25, 40, 50, 75, 120, 150, 250]);
        var mil = la / 10;
        return { kind: 'num', q: 'How many million is ' + la + ' lakh?', a: String(mil),
          steps: ['10 lakh = 1 million.', la + ' ÷ 10 = ' + mil + ' million.'],
          trap: { i: 1, text: la + ' lakh = ' + la + ' million.' } }; }
      if (t === 2) { var cr = ri(1, 9);
        return { kind: 'num', q: 'How many million is ' + cr + ' crore?', a: String(cr * 10),
          steps: ['1 crore = 10 million.', cr + ' × 10 = ' + cr * 10 + ' million.'],
          trap: { i: 1, text: cr + ' crore = ' + cr + ' million.' } }; }
      if (t === 3) { n = ri(1, 9) * 1e7 + ri(0, 99) * 1e5 + ri(1, 99) * 1000 + pick([0, ri(1, 999)]);
        var w = wordsIndian(n);
        var wrong1 = wordsIntl(n), wrong2 = wordsIndian(n + 1e5), wrong3 = wordsIndian(n - (n % 1000) + (n % 1000 ? 0 : 500));
        return { kind: 'choice', q: 'Which is ' + indian(n) + ' in words (Indian system)?', opts: opts(cap(w), [cap(wrong1), cap(wrong2), cap(wrong3)]), a: cap(w),
          steps: ['Read the groups from the left: crore, lakh, thousand, then the last three digits.', cap(w)],
          trap: { i: 1, text: cap(wrong2) } }; }
      var mil2 = ri(1, 99), th2 = ri(0, 999); n = mil2 * 1e6 + th2 * 1000;
      var wi = wordsIntl(n);
      return { kind: 'choice', q: 'Which is ' + intl(n) + ' in words (international system)?', opts: opts(cap(wi), [cap(wordsIndian(n)), cap(wordsIntl(n + 1e6)), cap(wordsIntl(mil2 * 1e5 + th2 * 1000))]), a: cap(wi),
        steps: ['Read the groups of three from the left: million, thousand, then the rest.', cap(wi)],
        trap: { i: 1, text: cap(wordsIntl(n + 1e6)) } };
    },
    mission: 'Find 5 big numbers at home or in the news (a city’s population, a car’s price, a cricket score total). Write each in the Indian and the international system, and in words. Snap your page.',
    create: 'Make a comic where a lakh and a million argue about who is bigger, until a crore settles it.',
    teach: 'Teach someone at home how to put the commas in 4567890 the Indian way and the international way.',
    mindmap: 'Middle: NUMBER SYSTEMS. Branches: Indian (thousand, lakh, crore), international (thousand, million, billion), commas, reading in words, changing between them.'
  });

  M.push({ id: 'm-roman', subject: 'math', band: 'A', icon: '🏛️', name: 'Roman Numerals',
    video: 'roman numerals for kids',
    lesson: [
      { t: 'Seven letters', b: 'I = 1, V = 5, X = 10, L = 50, C = 100, D = 500, M = 1000.', ex: 'XXV = 10 + 10 + 5 = 25' },
      { t: 'Bigger first: add', b: 'When a letter is the same as or bigger than the one after it, add. Don’t repeat a letter more than 3 times in a row.', ex: 'LXVIII = 50 + 10 + 5 + 3 = 68' },
      { t: 'Smaller first: take away', b: 'A smaller letter before a bigger one is taken away. Only I before V and X, X before L and C, C before D and M.', ex: 'XL = 40, XC = 90, CD = 400, IX = 9' }
    ],
    ideas: { yes: ['IX means 10 − 1 = 9.', 'XL is 40.', 'A letter is never repeated more than 3 times in a row.', 'M stands for 1000.'],
      no: ['IIII is the right way to write 4.', 'IC is the right way to write 99.'] },
    flash: [['L', '50'], ['C', '100'], ['D', '500'], ['XC', '90'], ['XLIV', '44'], ['2026', 'MMXXVI']],
    gen: function () {
      var t = ri(0, 1), n = pick([ri(4, 49), ri(40, 99), ri(90, 400), ri(400, 2030)]), r = roman(n), parts = romanParts(n);
      if (t === 0) {
        return { kind: 'num', q: 'What number is ' + r + '?', a: String(n),
          steps: ['Split it into parts: ' + parts.map(function (p) { return p[1]; }).join(' · ') + '.', parts.map(function (p) { return p[0]; }).join(' + ') + ' = ' + n],
          trap: { i: 1, text: r.split('').map(function (c) { return { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 }[c]; }).join(' + ') + ' (adding every letter)' } };
      }
      var wrongs = [roman(n + 1), roman(n - 1 || 2), r.replace('IV', 'IIII').replace('IX', 'VIIII').replace('XL', 'XXXX').replace('XC', 'LXXXX').replace('CD', 'CCCC')];
      if (wrongs[2] === r) wrongs[2] = roman(n + 10);
      return { kind: 'choice', q: 'Write ' + n + ' in Roman numerals.', opts: opts(r, wrongs), a: r,
        steps: ['Break ' + n + ' into parts: ' + parts.map(function (p) { return p[0]; }).join(' + ') + '.', 'Write each part: ' + parts.map(function (p) { return p[1]; }).join(' ') + ' = ' + r],
        trap: { i: 1, text: 'Write each part: ' + wrongs[2] } };
    },
    mission: 'Find Roman numerals around you: a clock face, a book’s chapters, a film’s year, a king’s name. Write 5 with their numbers. Then write your birthday in Roman numerals. Snap your page.',
    create: 'Write a short story about a Roman soldier who must send a secret number using only I, V, X, L, C, D and M.',
    teach: 'Teach someone at home why 9 is IX and not VIIII.',
    mindmap: 'Middle: ROMAN NUMERALS. Branches: the 7 letters, adding, taking away, rules (no more than 3), where we see them.'
  });

  var SHAPES = [
    ['Which has one end point and goes on forever in one direction?', 'a ray', ['a line segment', 'a line', 'a point'], 'A ray starts at a point and goes on forever one way.'],
    ['Which has two end points?', 'a line segment', ['a ray', 'a line', 'a plane'], 'A line segment is the part of a line between two end points.'],
    ['Which goes on forever in both directions?', 'a line', ['a ray', 'a line segment', 'a circle'], 'A line has no end points.'],
    ['Which shows an exact position but has no size?', 'a point', ['a line', 'a ray', 'a plane'], 'A point marks a position only.'],
    ['What is a closed shape made only of straight sides called?', 'a polygon', ['a circle', 'an open figure', 'a ray'], 'Polygons are closed and made of straight line segments.'],
    ['Which figure is open?', 'the letter U drawn with lines', ['a triangle', 'a square', 'a circle'], 'An open figure does not join up; you can get in or out without crossing a line.'],
    ['Which solid has 6 square faces?', 'a cube', ['a cuboid', 'a cylinder', 'a square pyramid'], 'A cube’s 6 faces are all equal squares.'],
    ['Which solid has 2 flat circular faces and one curved face?', 'a cylinder', ['a cone', 'a sphere', 'a prism'], 'Think of a tin can.'],
    ['Which solid has 1 flat circular face and 1 vertex?', 'a cone', ['a cylinder', 'a sphere', 'a pyramid'], 'Think of an ice-cream cone.'],
    ['Which solid has no edges and no vertices?', 'a sphere', ['a cube', 'a cone', 'a cylinder'], 'A ball is all curved surface.'],
    ['What is a straight line from the centre of a circle to its edge?', 'the radius', ['the diameter', 'a chord', 'the circumference'], 'Radius: centre to the edge.'],
    ['What is the distance all the way round a circle?', 'the circumference', ['the diameter', 'the radius', 'the centre'], 'Circumference is a circle’s perimeter.'],
    ['What is a straight line across a circle through its centre?', 'the diameter', ['the radius', 'an arc', 'the circumference'], 'Diameter = 2 × radius.'],
    ['Which is a plane (flat) shape?', 'a rectangle', ['a cuboid', 'a cone', 'a sphere'], 'Plane shapes are flat; solids are 3D.']
  ];
  var POLY = [['triangle', 3], ['quadrilateral', 4], ['pentagon', 5], ['hexagon', 6], ['heptagon', 7], ['octagon', 8], ['decagon', 10]];
  var SOLIDS = [['cube', 6, 12, 8], ['cuboid', 6, 12, 8], ['triangular prism', 5, 9, 6], ['square pyramid', 5, 8, 5], ['triangular pyramid', 4, 6, 4]];
  M.push({ id: 'm-shapes', subject: 'math', band: 'A', icon: '🔷', name: 'Points, Lines, Shapes & Circles',
    video: 'points lines rays line segments shapes for kids',
    lesson: [
      { t: 'Points and lines', b: 'A point is a position. A line goes on forever both ways. A ray has one end point. A line segment has two end points.', ex: 'A torch beam is like a ray. The edge of a ruler is like a line segment.' },
      { t: 'Plane shapes and polygons', b: 'Plane shapes are flat. A polygon is closed, with straight sides: triangle (3), quadrilateral (4), pentagon (5), hexagon (6), octagon (8). An open figure doesn’t join up.', ex: 'A stop sign is an octagon.' },
      { t: 'Solids and circles', b: 'Solids have faces, edges and vertices (corners). A circle has a centre, a radius (centre to edge), a diameter (across, through the centre: 2 × radius) and a circumference (all the way round).', ex: 'A cube has 6 faces, 12 edges and 8 vertices. Radius 7 cm → diameter 14 cm.' }
    ],
    ideas: { yes: ['A ray has exactly one end point.', 'The diameter of a circle is twice its radius.', 'A cube has 12 edges.', 'A polygon is a closed shape with straight sides.'],
      no: ['A circle is a polygon.', 'A line segment goes on forever.'] },
    flash: [['Ray', 'One end point, goes on forever one way'], ['Line segment', 'Two end points'], ['Hexagon', '6 sides'], ['Cube: faces, edges, vertices', '6, 12, 8'], ['Radius 9 cm → diameter', '18 cm'], ['Sphere', 'No edges, no vertices']],
    gen: function () {
      var t = ri(0, 3);
      if (t === 0) { var s = pick(SHAPES), wrong = pick(s[2]);
        return { kind: 'choice', q: s[0], opts: opts(s[1], s[2]), a: s[1], steps: [s[3]], trap: { i: 0, text: 'It is ' + wrong + '.' } }; }
      if (t === 1) { var p = pick(POLY);
        return { kind: 'num', q: 'How many sides does a ' + p[0] + ' have?', a: String(p[1]), steps: ['A ' + p[0] + ' has ' + p[1] + ' sides.'], trap: { i: 0, text: 'A ' + p[0] + ' has ' + (p[1] + 1) + ' sides.' } }; }
      if (t === 2) { var so = pick(SOLIDS), which = ri(1, 3), nm = ['', 'faces', 'edges', 'vertices'][which];
        return { kind: 'num', q: 'How many ' + nm + ' does a ' + so[0] + ' have?', a: String(so[which]),
          steps: ['Count them on a real one, or picture it: a ' + so[0] + ' has ' + so[1] + ' faces, ' + so[2] + ' edges and ' + so[3] + ' vertices.', 'So ' + so[which] + ' ' + nm + '.'],
          trap: { i: 1, text: 'So ' + so[which === 2 ? 1 : 2] + ' ' + nm + '.' } }; }
      var r = ri(2, 25), toD = Math.random() < 0.5;
      return toD ? { kind: 'num', q: 'A circle has a radius of ' + r + ' cm. What is its diameter in cm?', a: String(2 * r), steps: ['Diameter = 2 × radius.', '2 × ' + r + ' = ' + 2 * r + ' cm'], trap: { i: 1, text: r + ' ÷ 2 = ' + r / 2 + ' cm' } }
        : { kind: 'num', q: 'A circle has a diameter of ' + 2 * r + ' cm. What is its radius in cm?', a: String(r), steps: ['Radius = diameter ÷ 2.', 2 * r + ' ÷ 2 = ' + r + ' cm'], trap: { i: 1, text: '2 × ' + 2 * r + ' = ' + 4 * r + ' cm' } };
    },
    mission: 'Go on a shape hunt at home: find 3 rays or line segments, 3 polygons (name them), 3 solids (count their faces, edges, vertices) and something circular (measure its diameter, then halve it for the radius). Snap your table.',
    create: 'Write a story where a lonely point meets a ray, a line segment and a line, and they work out who they are.',
    teach: 'Teach someone at home the difference between a line, a ray and a line segment, with a drawing of each.',
    mindmap: 'Middle: SHAPES. Branches: point, line, ray, segment, polygons, open and closed, solids (faces, edges, vertices), circle parts.'
  });

  M.push({ id: 'm-rational', subject: 'math', band: 'B', icon: '📏', name: 'Rational Numbers',
    video: 'rational numbers between two rational numbers number line',
    lesson: [
      { t: 'What a rational number is', b: 'Any number you can write as p/q, where p and q are integers and q isn’t 0. Integers, fractions and negative fractions are all rational.', ex: '−3/4, 5 (= 5/1) and 0.25 (= 1/4) are rational.' },
      { t: 'Standard form and comparing', b: 'Standard form: denominator positive, no common factor. To compare, give them the same denominator. On the number line, the one further right is bigger.', ex: '−12/18 = −2/3. −3/4 > −5/6, because −18/24 > −20/24.' },
      { t: 'Between two rationals', b: 'There are always more rational numbers between any two. Use the same denominator, then make it bigger (× 10) if you need room.', ex: 'Between 1/3 and 1/2: 2/6 and 3/6 → 20/60 and 30/60 → 21/60, 22/60, … 29/60' }
    ],
    ideas: { yes: ['Every integer is a rational number.', 'Between any two rational numbers there are infinitely many more.', '−2/3 is in standard form.', 'The multiplicative inverse of −3/7 is −7/3.'],
      no: ['There is no rational number between 1/3 and 1/2.', '−5/6 is bigger than −3/4.'] },
    flash: [['Standard form of 15/−25', '−3/5'], ['Inverse of 4/9', '9/4'], ['Bigger: −1/2 or −2/3?', '−1/2'], ['Is 0 rational?', 'Yes: 0/1'], ['A rational between 0 and 1/5', '1/10 (many more)'], ['−3/4 + 1/2', '−1/4']],
    gen: function () {
      var t = ri(0, 4);
      if (t === 0) { var g = ri(2, 6), p = ri(1, 9), q = ri(2, 11); while (gcd(p, q) !== 1) q++; var fl = Math.random() < 0.5;
        var ans = fr(-p, q), shown = fl ? '{' + p * g + '/−' + q * g + '}' : '−{' + p * g + '/' + q * g + '}';
        return { kind: 'num', simplest: true, q: 'Write ' + shown + ' in standard form.', a: fs(ans),
          steps: ['Make the denominator positive and divide top and bottom by their HCF, ' + g + '.', fm(ans)],
          trap: { i: 1, text: fm({ p: p, q: q }) + ' (the minus sign dropped)' } }; }
      if (t === 1) { var a = fr(ri(-9, 9) || 1, ri(2, 8)), b = fr(ri(-9, 9) || -1, ri(2, 8)), add = Math.random() < 0.5;
        var res = fr(add ? a.p * b.q + b.p * a.q : a.p * b.q - b.p * a.q, a.q * b.q);
        return { kind: 'num', simplest: true, q: fm(a) + (add ? ' + ' : ' − ') + (b.p < 0 ? '(' + fm(b) + ')' : fm(b)) + ' = ?   (simplest form)', a: fs(res),
          steps: ['Common denominator ' + a.q * b.q + ': ' + (a.p * b.q) + '/' + a.q * b.q + (add ? ' + ' : ' − ') + neg(b.p * a.q) + '/' + a.q * b.q + '.', '= ' + fm(res)],
          trap: { i: 1, text: '= ' + fm(fr(add ? a.p + b.p : a.p - b.p, a.q + b.q)) + ' (adding the tops and the bottoms)' } }; }
      if (t === 2) { var x = fr(-ri(1, 5), ri(2, 7)), y = fr(-ri(1, 5), ri(2, 7)); if (x.p * y.q === y.p * x.q) y = fr(y.p - 1, y.q);
        var big = x.p * y.q > y.p * x.q ? x : y, small = big === x ? y : x;
        return { kind: 'choice', q: 'Which is bigger: ' + fm(x) + ' or ' + fm(y) + '?', opts: [fm(x), fm(y)], a: fm(big),
          steps: ['Same denominator ' + x.q * y.q + ': ' + x.p * y.q + '/' + x.q * y.q + ' and ' + y.p * x.q + '/' + x.q * y.q + '.', 'The one nearer zero is bigger: ' + fm(big) + '.'],
          trap: { i: 1, text: 'The one with the bigger number is bigger: ' + fm(small) + '.' } }; }
      if (t === 3) { var m = fr(pick([-1, 1]) * ri(1, 9), ri(2, 9)); if (Math.abs(m.p) === 1 && m.q === 1) m = fr(3, 4);
        var inv = fr(m.q * (m.p < 0 ? -1 : 1), Math.abs(m.p));
        return { kind: 'num', q: 'What is the multiplicative inverse (reciprocal) of ' + fm(m) + '?', a: fs(inv),
          steps: ['The inverse is what you multiply by to get 1: turn it upside down and keep the sign.', fm(m) + ' × ' + fm(inv) + ' = 1'],
          trap: { i: 1, text: 'Change the sign: ' + fm({ p: -m.p, q: m.q }) } }; }
      var d = ri(3, 9), lo = ri(1, d - 2), between = fr(lo * 10 + ri(1, 9), d * 10), A = fr(lo, d), B = fr(lo + 1, d);
      var outside = fr((lo + 1) * 10 + ri(1, 9), d * 10), below = fr(lo * 10 - ri(1, 9), d * 10);
      return { kind: 'choice', q: 'Which number is between ' + fm(A) + ' and ' + fm(B) + '?', opts: opts(fm(between), [fm(outside), fm(below)]), a: fm(between),
        steps: ['Write both with denominator ' + d * 10 + ': ' + lo * 10 + '/' + d * 10 + ' and ' + (lo + 1) * 10 + '/' + d * 10 + '.', fm(between) + ' = ' + (between.p * (d * 10 / between.q)) + '/' + d * 10 + ', which lies between them.'],
        trap: { i: 1, text: fm(outside) + ' lies between them.' } };
    },
    mission: 'Draw a big number line from −2 to 2 on paper or the floor with chalk. Mark 8 rational numbers on it (like −3/2, −1/4, 2/3, 1.5). Snap it.',
    create: 'Write a comic where −3/4 and −5/6 argue about who is bigger, and a number line settles it.',
    teach: 'Teach someone at home how to find 5 rational numbers between 1/4 and 1/2.',
    mindmap: 'Middle: RATIONAL NUMBERS. Branches: p/q, standard form, comparing, number line, between two, operations, inverse.'
  });

  var THINGS = [['red', 'blue', 'green', 'yellow', 'pink', 'white'], ['cat', 'dog', 'cow', 'goat', 'hen', 'duck'], ['a', 'e', 'i', 'o', 'u', 'b', 'c', 'd']];
  function setStr(arr) { return '{' + arr.join(', ') + '}'; }
  M.push({ id: 'm-sets', subject: 'math', band: 'B', icon: '🧺', name: 'Sets',
    video: 'introduction to sets union intersection venn diagram',
    lesson: [
      { t: 'What a set is', b: 'A set is a well-defined collection of things (elements), written in curly brackets. n(A) is how many elements A has. { } or ∅ is the empty set.', ex: 'A = {2, 4, 6, 8}, n(A) = 4. 4 ∈ A, 5 ∉ A.' },
      { t: 'Union and intersection', b: 'A ∪ B (union): everything in A or B or both, each written once. A ∩ B (intersection): only what is in both. A Venn diagram shows them as overlapping circles.', ex: 'A = {1, 2, 3}, B = {2, 3, 4}: A ∪ B = {1, 2, 3, 4}, A ∩ B = {2, 3}' },
      { t: 'Subsets and counting', b: 'A ⊆ B when every element of A is in B. A set with n elements has 2ⁿ subsets. n(A ∪ B) = n(A) + n(B) − n(A ∩ B).', ex: '30 play cricket, 20 play football, 8 play both: 30 + 20 − 8 = 42 play at least one.' }
    ],
    ideas: { yes: ['In a union each element is written only once.', 'The empty set is a subset of every set.', 'A set with 3 elements has 8 subsets.', 'n(A ∪ B) = n(A) + n(B) − n(A ∩ B).'],
      no: ['A ∩ B contains everything in A or B.', '{1, 2} is a subset of {2, 3, 4}.'] },
    flash: [['A ∪ B', 'In A or B or both'], ['A ∩ B', 'In both A and B'], ['∅', 'The empty set'], ['Subsets of {a, b}', '{ }, {a}, {b}, {a, b}: 4'], ['n({x, y, z})', '3'], ['⊆ means', 'is a subset of']],
    gen: function () {
      var t = ri(0, 4);
      if (t <= 1) { var pool = shuffle(pick(THINGS)), A = pool.slice(0, 3 + ri(0, 1)), B = pool.slice(2, 5 + ri(0, 1));
        var uni = A.concat(B.filter(function (x) { return A.indexOf(x) === -1; })), inter = A.filter(function (x) { return B.indexOf(x) !== -1; });
        var q0 = 'A = ' + setStr(A) + ', B = ' + setStr(B) + '. ';
        if (t === 0) return { kind: 'choice', q: q0 + 'What is A ∪ B?', opts: opts(setStr(uni), [setStr(inter), setStr(A.concat(B)), setStr(B)]), a: setStr(uni),
          steps: ['Union: everything in A or B, each written once.', setStr(uni)], trap: { i: 1, text: setStr(A.concat(B)) + ' (shared ones written twice)' } };
        return { kind: 'choice', q: q0 + 'What is A ∩ B?', opts: opts(setStr(inter), [setStr(uni), setStr(A), '{ }']), a: setStr(inter),
          steps: ['Intersection: only what is in both.', setStr(inter)], trap: { i: 1, text: setStr(uni) } }; }
      if (t === 2) { var a = ri(15, 40), b = ri(10, 35), both = ri(3, Math.min(a, b) - 2), sp = pick([['play cricket', 'play football'], ['like mangoes', 'like bananas'], ['speak Tamil', 'speak Hindi']]);
        return { kind: 'num', q: 'In a group, ' + a + ' ' + sp[0] + ', ' + b + ' ' + sp[1] + ' and ' + both + ' do both. How many do at least one?', a: String(a + b - both),
          steps: ['n(A ∪ B) = n(A) + n(B) − n(A ∩ B).', a + ' + ' + b + ' − ' + both + ' = ' + (a + b - both)], trap: { i: 1, text: a + ' + ' + b + ' = ' + (a + b) } }; }
      if (t === 3) { var n = ri(2, 6);
        return { kind: 'num', q: 'How many subsets does a set with ' + n + ' elements have?', a: String(Math.pow(2, n)),
          steps: ['A set with n elements has 2ⁿ subsets (the empty set and the whole set included).', '2^' + n + ' = ' + Math.pow(2, n)], trap: { i: 1, text: '2 × ' + n + ' = ' + 2 * n } }; }
      var big = [2, 4, 6, 8, 10, 12], sub = Math.random() < 0.5, S = sub ? shuffle(big).slice(0, 3).sort(function (x, y) { return x - y; }) : [2, 3 + 2 * ri(0, 3), 8];
      var yes = S.every(function (x) { return big.indexOf(x) !== -1; });
      return { kind: 'choice', q: 'Is ' + setStr(S) + ' a subset of ' + setStr(big) + '?', opts: ['Yes', 'No'], a: yes ? 'Yes' : 'No',
        steps: ['Check every element: is each one in the big set?', yes ? 'All of them are, so yes.' : 'Not all of them are, so no.'], trap: { i: 1, text: yes ? 'One is missing, so no.' : 'Most of them are, so yes.' } };
    },
    mission: 'Ask 10 people at home or nearby two yes/no questions (like “Do you like tea?” and “Do you like coffee?”). Draw a Venn diagram of the answers and check n(A ∪ B) = n(A) + n(B) − n(A ∩ B). Snap it.',
    create: 'Write a story about two clubs at school whose members overlap, told with a Venn diagram.',
    teach: 'Teach someone at home the difference between union and intersection with two sets of family members.',
    mindmap: 'Middle: SETS. Branches: elements, notation (∈, ∉, ∅), union, intersection, subsets (2ⁿ), Venn diagrams, counting formula.'
  });

  /* ================= New Language and Writing topics ================= */

  L.push({ id: 'l-capitals', subject: 'lang', band: 'A', icon: '🔠', name: 'Capital Letters',
    video: 'capitalization rules for kids',
    lesson: [
      { t: 'Always a capital', b: 'The first word of every sentence, and the word “I”, always start with a capital letter.', ex: 'Yesterday I went to the beach.' },
      { t: 'Names of particular things', b: 'Proper nouns start with a capital: people, places, days, months, festivals, languages, rivers, mountains, schools, and the main words of titles.', ex: 'On Monday, Ravi visited Chennai for Pongal. We read “The Jungle Book”.' },
      { t: 'Not everything', b: 'Ordinary (common) nouns, seasons and most words in the middle of a sentence stay small. A title before a name gets a capital (Doctor Rao), but not on its own (the doctor).', ex: 'In winter the doctor visited Aunt Mary.' }
    ],
    ideas: { yes: ['Days and months always start with a capital letter.', 'The word “I” is always a capital.', 'Seasons like winter don’t need a capital.', 'The first word of a quotation starts with a capital: She said, “We are late.”'],
      no: ['Every noun needs a capital letter.', '“monday” is spelt right in a sentence.'] },
    flash: [['___ went to (Delhi / delhi)', 'Delhi'], ['We met on (friday / Friday)', 'Friday'], ['It snows in (winter / Winter)', 'winter'], ['My friend and (i / I)', 'I'], ['The river (Ganga / ganga)', 'Ganga'], ['Main words of a title', 'Capitals: The Secret Garden']],
    bank: [
      { q: 'Which sentence uses capitals correctly?', opts: ['On Monday, Asha visited Mumbai.', 'On monday, Asha visited mumbai.', 'on Monday, asha visited Mumbai.', 'On Monday, asha Visited Mumbai.'], a: 'On Monday, Asha visited Mumbai.', why: 'Sentence start, the day, the name and the city all need capitals.' },
      { q: 'Which word needs a capital letter? “we went to the market in july.”', opts: ['july', 'market', 'went', 'the'], a: 'july', why: 'Months are proper nouns: July. (“We” at the start needs one too.)' },
      { q: 'Which is correct?', opts: ['My uncle is a doctor.', 'My Uncle is a Doctor.', 'my uncle is a doctor.', 'My uncle is a Doctor.'], a: 'My uncle is a doctor.', why: '“uncle” and “doctor” are common nouns here.' },
      { q: 'Which is correct?', opts: ['We celebrate Diwali in the autumn.', 'We celebrate diwali in the Autumn.', 'We celebrate Diwali in the Autumn.', 'we celebrate diwali in the autumn.'], a: 'We celebrate Diwali in the autumn.', why: 'Festivals take a capital; seasons don’t.' },
      { q: 'Which title is written correctly?', opts: ['The Wind in the Willows', 'the wind in the willows', 'The Wind In The Willows', 'The wind in the willows'], a: 'The Wind in the Willows', why: 'Capitals on the first word and the main words; small words like “in” and “the” stay small inside a title.' },
      { q: 'Which needs a capital letter?', opts: ['the himalayas', 'a mountain', 'the river', 'a city'], a: 'the himalayas', why: 'The Himalayas is the name of particular mountains.' },
      { q: 'Which is correct?', opts: ['She said, “We are going home.”', 'She said, “we are going home.”', 'she said, “We are going home.”', 'She Said, “We Are Going Home.”'], a: 'She said, “We are going home.”', why: 'The first word inside speech marks takes a capital.' },
      { q: 'Which is correct in a letter?', opts: ['Dear Mrs Iyer,', 'dear mrs iyer,', 'Dear mrs Iyer,', 'dear Mrs Iyer,'], a: 'Dear Mrs Iyer,', why: 'The greeting and the name with its title take capitals.' },
      { q: 'Which word should NOT have a capital? “My Brother speaks Tamil and English.”', opts: ['Brother', 'My', 'Tamil', 'English'], a: 'Brother', why: '“brother” is a common noun; languages are proper nouns.' },
      { q: 'Which is correct?', opts: ['Doctor Rao met the principal.', 'doctor Rao met the Principal.', 'Doctor rao met the principal.', 'Doctor Rao met The Principal.'], a: 'Doctor Rao met the principal.', why: 'A title before a name gets a capital; “the principal” on its own doesn’t.' },
      { q: 'Which is correct?', opts: ['Lifehub School is near Lake Park.', 'lifehub school is near lake park.', 'Lifehub school is near Lake park.', 'Lifehub School is near lake Park.'], a: 'Lifehub School is near Lake Park.', why: 'Names of particular schools and parks are proper nouns.' },
      { q: 'How many capitals does this need? “last sunday i read harry potter.”', opts: ['5', '2', '3', '7'], a: '5', why: 'Last, Sunday, I, Harry, Potter.' }
    ],
    detective: [
      { s: 'We visited Jaipur on saturday.', bad: 'saturday', good: 'Saturday', why: 'Days of the week take a capital.' },
      { s: 'My friend and i played cricket.', bad: 'i', good: 'I', why: '“I” is always a capital.' },
      { s: 'The leaves fall in Autumn.', bad: 'Autumn', good: 'autumn', why: 'Seasons stay small.' },
      { s: 'We swam in the kaveri river.', bad: 'kaveri', good: 'Kaveri', why: 'The name of a river is a proper noun.' },
      { s: 'My Teacher gave us homework.', bad: 'Teacher', good: 'teacher', why: '“teacher” is a common noun here.' },
      { s: 'Amir speaks french very well.', bad: 'french', good: 'French', why: 'Languages take a capital.' },
      { s: 'We watched the parade on republic Day.', bad: 'republic', good: 'Republic', why: 'Every main word in a festival or holiday’s name takes a capital.' }
    ],
    mission: 'Find 10 words with capital letters on packets, signs, books and newspapers at home. Next to each, write which rule it follows (name, place, day, title…). Snap your list.',
    create: 'Write a short diary entry for a trip (real or imagined) with at least 8 different kinds of capital letters: a day, a month, a place, a person, a festival, a language, a title and “I”.',
    teach: 'Teach someone at home 5 capital-letter rules, with an example for each.',
    mindmap: 'Middle: CAPITAL LETTERS. Branches: sentence start, I, names, places, days and months, festivals and languages, titles, NOT seasons or common nouns.'
  });

  L.push({ id: 'l-verbals', subject: 'lang', band: 'B', icon: '🧩', name: 'Participles, Gerunds & Infinitives',
    video: 'verbals gerunds infinitives participles',
    lesson: [
      { t: 'Gerunds: -ing words as nouns', b: 'A gerund is a verb + ing that works as a noun: it can be the subject or the object.', ex: 'Swimming is fun. (subject) She loves painting. (object)' },
      { t: 'Infinitives: to + verb', b: 'An infinitive is “to” + the base verb. It can be a noun, an adjective or an adverb (often saying why).', ex: 'I want to learn. She saved money to buy a bike. (why)' },
      { t: 'Participles: verb forms as adjectives', b: 'A present participle (-ing) or past participle (-ed, -en, irregular) can describe a noun. Participles also make tenses with helping verbs.', ex: 'The crying baby slept. A broken window. (He has broken it: a tense.)' },
      { t: 'Which comes after the verb?', b: 'Some verbs take a gerund (enjoy, finish, avoid, mind), some take an infinitive (want, decide, hope, plan), some take both.', ex: 'I enjoy reading. I decided to read.' }
    ],
    ideas: { yes: ['In “Reading calms me”, “reading” is a gerund.', 'In “the fallen leaves”, “fallen” is a past participle used as an adjective.', '“Enjoy” is followed by a gerund: I enjoy cooking.', 'An infinitive can explain why: She came to help.'],
      no: ['Every -ing word is a gerund.', '“I decided going” is correct English.'] },
    flash: [['Gerund', 'Verb + ing used as a noun'], ['Infinitive', 'to + verb'], ['Participle', 'Verb form used as an adjective'], ['I enjoy (to dance / dancing)', 'dancing'], ['She hopes (winning / to win)', 'to win'], ['the (broken / breaking) vase (it is already in pieces)', 'broken']],
    bank: [
      { q: 'In “Jogging keeps him fit”, what is “jogging”?', opts: ['a gerund', 'a participle', 'an infinitive', 'a main verb'], a: 'a gerund', why: 'It is the subject of the sentence, so it works as a noun: a gerund.' },
      { q: 'In “The barking dog woke us”, what is “barking”?', opts: ['a participle', 'a gerund', 'an infinitive', 'an adverb'], a: 'a participle', why: 'It describes the dog, so it is a present participle used as an adjective.' },
      { q: 'In “She went to the shop to buy milk”, what is “to buy”?', opts: ['an infinitive', 'a gerund', 'a participle', 'a preposition phrase'], a: 'an infinitive', why: 'to + verb, telling us why she went.' },
      { q: 'Which is correct?', opts: ['He avoided answering the question.', 'He avoided to answer the question.', 'He avoided answer the question.', 'He avoided answered the question.'], a: 'He avoided answering the question.', why: '“Avoid” is followed by a gerund.' },
      { q: 'Which is correct?', opts: ['They plan to travel in May.', 'They plan travelling in May.', 'They plan travel in May.', 'They plan travelled in May.'], a: 'They plan to travel in May.', why: '“Plan” is followed by an infinitive.' },
      { q: 'Which phrase uses a past participle as an adjective?', opts: ['a frozen lake', 'a freezing lake', 'to freeze a lake', 'freezing is cold'], a: 'a frozen lake', why: '“Frozen” is the past participle of freeze, describing the lake.' },
      { q: 'In “Her hobby is collecting stamps”, what is “collecting”?', opts: ['a gerund', 'a participle', 'an infinitive', 'a conjunction'], a: 'a gerund', why: 'It names the hobby, so it works as a noun.' },
      { q: 'Which is correct?', opts: ['I finished writing my essay.', 'I finished to write my essay.', 'I finished write my essay.', 'I finished wrote my essay.'], a: 'I finished writing my essay.', why: '“Finish” is followed by a gerund.' },
      { q: 'In “I have a lot of work to do”, what does “to do” describe?', opts: ['the noun “work”', 'the verb “have”', 'the pronoun “I”', 'nothing'], a: 'the noun “work”', why: 'Here the infinitive acts as an adjective: what kind of work? Work to do.' },
      { q: 'Which sentence has a dangling participle (it sounds like the wrong thing did the action)?', opts: ['Walking to school, the rain soaked my bag.', 'Walking to school, I got soaked by the rain.', 'The rain soaked me as I walked to school.', 'I walked to school in the rain.'], a: 'Walking to school, the rain soaked my bag.', why: 'The rain wasn’t walking to school: the participle has nothing sensible to describe.' },
      { q: 'Which is a perfect participle?', opts: ['Having finished his homework, Ravi played.', 'Finishing his homework, Ravi played.', 'To finish his homework, Ravi played.', 'Ravi finished his homework.'], a: 'Having finished his homework, Ravi played.', why: '“Having + past participle” shows one action finished before the next.' },
      { q: 'Which is correct?', opts: ['She stopped to buy flowers on the way.', 'She stopped buy flowers on the way.', 'She stopped bought flowers on the way.', 'She stopped to buying flowers on the way.'], a: 'She stopped to buy flowers on the way.', why: '“Stopped to buy” = stopped in order to buy. (“Stopped buying” would mean she no longer buys them.)' }
    ],
    detective: [
      { s: 'I enjoy to read mystery books.', bad: 'to read', good: 'reading', why: '“Enjoy” takes a gerund.' },
      { s: 'We decided going to the zoo.', bad: 'going', good: 'to go', why: '“Decide” takes an infinitive.' },
      { s: 'The teacher praised the hard-worked student.', bad: 'hard-worked', good: 'hard-working', why: 'The student does the work: present participle, hard-working.' },
      { s: 'She was boring by the long film.', bad: 'boring', good: 'bored', why: 'How she felt: past participle, bored. (The film was boring.)' },
      { s: 'He hopes winning the prize.', bad: 'winning', good: 'to win', why: '“Hope” takes an infinitive.' },
      { s: 'Would you mind to close the window?', bad: 'to close', good: 'closing', why: '“Mind” takes a gerund.' }
    ],
    mission: 'Read a page of a newspaper or a book. Find and copy 3 gerunds, 3 infinitives and 3 participles, and say what job each does in its sentence. Snap your page.',
    create: 'Write a short adventure story that uses at least 3 gerunds, 3 infinitives and 3 participles, then underline them in three colours.',
    teach: 'Teach someone at home the difference between “Swimming is fun” (gerund) and “the swimming boy” (participle).',
    mindmap: 'Middle: VERBALS. Branches: gerunds (as nouns), infinitives (to + verb: noun, adjective, adverb), present and past participles (as adjectives), verbs that take each, dangling participles.'
  });

  L.push({ id: 'w-notice', subject: 'write', band: 'B', icon: '📌', name: 'Notice Writing',
    video: 'how to write a notice format',
    lesson: [
      { t: 'What a notice is for', b: 'A notice tells a group of people something short and important: an event, a change, a lost or found item. It is put up on a board or sent round.', ex: 'Interhouse quiz, Lost: blue water bottle, Library closed on Friday.' },
      { t: 'The format', b: 'In a box: the name of the school or group; NOTICE; the date; a short clear heading; the body; then the writer’s name and post (for example Ananya, Secretary, Quiz Club).', ex: 'LIFEHUB SCHOOL · NOTICE · 15 December 2026 · ART EXHIBITION' },
      { t: 'The body: 5 Ws', b: 'In about 50 words, say what, when (date and time), where, who can take part, and whom to contact. Use the passive and formal words; no greeting, no “Dear”.', ex: 'All students of Classes 6 to 8 are invited to… Interested students may contact the undersigned by 20 December.' }
    ],
    ideas: { yes: ['A notice has a date and a heading.', 'A notice ends with the writer’s name and post.', 'A notice is short: about 50 words.', 'A notice says what, when, where, who and whom to contact.'],
      no: ['A notice begins with “Dear students”.', 'A notice should tell a long story with lots of feelings.'] },
    flash: [['What goes at the top?', 'Name of the school or group, then NOTICE'], ['About how long?', '50 words'], ['The 5 Ws', 'What, when, where, who, whom to contact'], ['Signed with', 'Name and post (e.g. Secretary)'], ['Greeting?', 'None: no “Dear”'], ['Tone', 'Formal, clear, often passive']],
    bank: [
      { q: 'Which is the best heading for a notice?', opts: ['INTERHOUSE QUIZ COMPETITION', 'Hello everyone!', 'A long story about our quiz', 'Dear Students'], a: 'INTERHOUSE QUIZ COMPETITION', why: 'Short, clear and in capitals.' },
      { q: 'Which detail must a notice for an event include?', opts: ['The date, time and place', 'Your favourite food', 'A joke', 'The weather last week'], a: 'The date, time and place', why: 'People need to know when and where.' },
      { q: 'Which sentence suits the body of a notice?', opts: ['All students are informed that the library will remain closed on Friday.', 'Hey guys, library is shut lol.', 'I feel sad that the library is closing.', 'Dear friends, how are you?'], a: 'All students are informed that the library will remain closed on Friday.', why: 'Formal and clear, with no greeting or slang.' },
      { q: 'How should a notice end?', opts: ['With the writer’s name and post', 'With “Yours lovingly”', 'With a question', 'With “The End”'], a: 'With the writer’s name and post', why: 'People must know who issued it and whom to contact.' },
      { q: 'What is the right order at the top of a notice?', opts: ['School name, NOTICE, date, heading', 'Heading, Dear Sir, date', 'Date, Yours faithfully, NOTICE', 'Name of writer, heading, school'], a: 'School name, NOTICE, date, heading', why: 'That is the standard notice format.' },
      { q: 'About how long is the body of a school notice?', opts: ['About 50 words', 'About 500 words', 'One word', 'Two pages'], a: 'About 50 words', why: 'Notices are short so people read them quickly.' },
      { q: 'Which is a “lost” notice’s most useful detail?', opts: ['What the item looks like and where it was lost', 'How you felt about losing it', 'Who your best friend is', 'What you ate that day'], a: 'What the item looks like and where it was lost', why: 'That helps people find and return it.' },
      { q: 'Which line is in the passive voice, as notices often are?', opts: ['Students are requested to bring their own water bottles.', 'Bring your bottles!', 'I want you to bring bottles.', 'We will bring bottles.'], a: 'Students are requested to bring their own water bottles.', why: '“are requested” is passive and polite.' },
      { q: 'Which is NOT needed in a notice?', opts: ['A greeting like “Dear all”', 'A date', 'A heading', 'Whom to contact'], a: 'A greeting like “Dear all”', why: 'Notices have no greeting.' },
      { q: 'Which notice heading is clearest for a postponed event?', opts: ['SCIENCE FAIR POSTPONED', 'Something changed', 'Read this', 'Hi all'], a: 'SCIENCE FAIR POSTPONED', why: 'It says what and what happened in three words.' },
      { q: 'Where is a notice usually put?', opts: ['On a notice board or sent to a group', 'Inside a private diary', 'In a birthday card', 'Only in a textbook'], a: 'On a notice board or sent to a group', why: 'It is meant for many people to read.' }
    ],
    detective: [
      { s: 'Dear students, the quiz is on Friday.', bad: 'Dear students,', good: 'All students are informed that', why: 'A notice has no greeting.' },
      { s: 'The art club meeting will be held soon somewhere.', bad: 'soon somewhere', good: 'on 18 December at 3 p.m. in Room 4', why: 'Give the exact date, time and place.' },
      { s: 'Interested students may contact me, love Asha.', bad: 'love Asha', good: 'Asha, Secretary, Art Club', why: 'Sign with your name and post, not a friendly sign-off.' },
      { s: 'Pls come 4 the meeting.', bad: 'Pls come 4 the meeting.', good: 'Students are requested to attend the meeting.', why: 'Write formally and in full.' },
      { s: 'LOST: A thing was lost by me.', bad: 'A thing', good: 'A blue steel water bottle with a name sticker', why: 'Describe the item clearly.' }
    ],
    task: { prompt: 'Write a notice for your school or building notice board: either an event you would like to organise (a quiz, a sale, a clean-up) or a lost and found notice. Use the full format.', checklist: ['Name of the school or group, NOTICE and a date', 'A short heading in capitals', 'What, when, where and who in the body', 'Whom to contact', 'Signed with a name and post', 'Formal words, no greeting'], min: 50 },
    mission: 'Write a real notice for your family or building (a family games night, a “please save water” reminder, a lost item) and put it up. Snap it on the wall.',
    create: 'Write a funny notice from the animals of a zoo announcing a meeting about the visitors’ bad behaviour, in the proper format.',
    teach: 'Teach someone at home the 5 Ws of a notice using a real notice you write together.',
    mindmap: 'Middle: NOTICES. Branches: purpose, format (school, NOTICE, date, heading), body (5 Ws), signature, tone, kinds (event, lost and found, change).'
  });

  /* ---------- extra question types inside existing topics ---------- */
  // Temperature (°C and °F) in Measurement & Time; nets of solids in Area
  // of Shapes & Volume. About 1 question in 4 is one of these.
  (function () {
    var mt = byId(M, 'm-measure-time'), g0 = mt.gen;
    mt.lesson.push({ t: 'Temperature: °C and °F', b: 'Water freezes at 0 °C = 32 °F and boils at 100 °C = 212 °F. °C → °F: × 9 ÷ 5, then + 32. °F → °C: − 32, then × 5 ÷ 9.', ex: '25 °C → 25 × 9 ÷ 5 = 45, + 32 = 77 °F' });
    mt.flash.push(['Water freezes at', '0 °C = 32 °F'], ['Water boils at', '100 °C = 212 °F']);
    mt.ideas.yes.push('To change °C to °F, multiply by 9, divide by 5, then add 32.');
    mt.gen = function () {
      if (Math.random() > 0.25) return g0();
      var c = pick([0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 100, -10, -40]), f = c * 9 / 5 + 32;
      return Math.random() < 0.5
        ? { kind: 'num', q: 'Change ' + c + ' °C to °F.', a: String(f), steps: ['× 9 ÷ 5: ' + c + ' × 9 ÷ 5 = ' + c * 9 / 5 + '.', '+ 32: ' + c * 9 / 5 + ' + 32 = ' + f + ' °F'], trap: { i: 1, text: '− 32: ' + c * 9 / 5 + ' − 32 = ' + (c * 9 / 5 - 32) + ' °F' } }
        : { kind: 'num', q: 'Change ' + f + ' °F to °C.', a: String(c), steps: ['− 32: ' + f + ' − 32 = ' + (f - 32) + '.', '× 5 ÷ 9: ' + (f - 32) + ' × 5 ÷ 9 = ' + c + ' °C'], trap: { i: 0, text: '+ 32: ' + f + ' + 32 = ' + (f + 32) + '.' } };
    };
    var av = byId(M, 'm-area-volume'), g1 = av.gen;
    av.lesson.push({ t: 'Nets of solids', b: 'A net is the flat shape you fold up to make a solid. Count its faces: a cube’s net has 6 squares, a cuboid’s 6 rectangles, a square pyramid’s 1 square and 4 triangles, a triangular prism’s 2 triangles and 3 rectangles, a cylinder’s 2 circles and a rectangle.', ex: 'Not every 6 squares make a cube: if 4 squares meet at one corner, it won’t fold.' });
    av.flash.push(['Net of a cube', '6 squares'], ['Net of a square pyramid', '1 square + 4 triangles']);
    av.ideas.yes.push('A cube’s net is made of 6 squares.');
    var NETS = [['a cube', '6 squares', ['4 squares and 2 triangles', '5 squares', '6 triangles']], ['a square pyramid', '1 square and 4 triangles', ['4 squares and 1 triangle', '2 squares and 4 triangles', '5 triangles']],
      ['a triangular prism', '2 triangles and 3 rectangles', ['3 triangles and 2 rectangles', '5 triangles', '2 triangles and 2 rectangles']], ['a cylinder', '2 circles and 1 rectangle', ['1 circle and 1 triangle', '3 circles', '2 rectangles']],
      ['a cone', '1 circle and 1 curved (sector) piece', ['2 circles and 1 rectangle', '1 circle and 4 triangles', '1 square and 1 circle']], ['a cuboid', '6 rectangles', ['4 rectangles', '6 triangles', '5 rectangles and 1 circle']]];
    av.gen = function () {
      if (Math.random() > 0.25) return g1();
      var n = pick(NETS);
      return { kind: 'choice', q: 'What does the net of ' + n[0] + ' have?', opts: opts(n[1], n[2]), a: n[1], steps: ['Picture unfolding ' + n[0] + ' and count each flat piece: ' + n[1] + '.'], trap: { i: 0, text: 'Picture unfolding ' + n[0] + ': ' + n[2][0] + '.' } };
    };
  })();

  /* ================= Challenge (harder) parts ================= */
  function hard(list, id, h) { var t = byId(list, id); if (t) t.hard = h; }

  hard(M, 'm-exponents', {
    gen: function () {
      var t = ri(0, 4);
      if (t === 0) { var b = pick([2, 3, 4, 5, 10]), e = b === 10 ? ri(1, 3) : b === 2 ? ri(1, 5) : ri(1, 3), d = Math.pow(b, e);
        return { kind: 'num', q: 'Work out ' + b + '^−' + e + ' as a fraction.', a: '1/' + d,
          steps: ['A negative power means 1 over the positive power: ' + b + '^−' + e + ' = 1 ÷ ' + b + '^' + e + '.', '= {1/' + d + '}'],
          trap: { i: 1, text: '= −' + d } }; }
      if (t === 1) { var x = pick([2, 3, 5, 7]), m = ri(2, 4), n = ri(2, 4), k = ri(1, m * n - 1), ans = m * n - k;
        return { kind: 'num', q: '(' + x + '^' + m + ')^' + n + ' ÷ ' + x + '^' + k + ' = ' + x + '^?   What is the missing power?', a: String(ans),
          steps: ['Power of a power: multiply. ' + m + ' × ' + n + ' = ' + m * n + '.', 'Dividing: subtract. ' + m * n + ' − ' + k + ' = ' + ans + '.'],
          trap: { i: 0, text: 'Power of a power: add. ' + m + ' + ' + n + ' = ' + (m + n) + '.' } }; }
      if (t === 2) { var a = ri(11, 99) / 10, p = ri(3, 8), num = Math.round(a * Math.pow(10, p));
        return { kind: 'num', q: 'Write ' + num.toLocaleString('en-US') + ' in standard form: ' + a + ' × 10^?   What is the power?', a: String(p),
          steps: ['Move the decimal point until one digit is in front of it: ' + a + '.', 'It moved ' + p + ' places, so × 10^' + p + '.'],
          trap: { i: 1, text: 'There are ' + String(num).length + ' digits, so × 10^' + String(num).length + '.' } }; }
      if (t === 3) { var y = pick([2, 3, 5]), m2 = ri(3, 6), n2 = ri(2, 5), k2 = ri(m2 + n2 - 3, m2 + n2 - 1), val = Math.pow(y, m2 + n2 - k2);
        return { kind: 'num', q: 'Work out (' + y + '^' + m2 + ' × ' + y + '^' + n2 + ') ÷ ' + y + '^' + k2 + '.', a: String(val),
          steps: ['Multiplying: add the powers → ' + y + '^' + (m2 + n2) + '.', 'Dividing: subtract → ' + y + '^' + (m2 + n2 - k2) + '.', '= ' + val],
          trap: { i: 0, text: 'Multiplying: multiply the powers → ' + y + '^' + m2 * n2 + '.' } }; }
      var c = ri(2, 12);
      return { kind: 'num', q: 'What is the cube root of ' + c * c * c + '?', a: String(c),
        steps: ['Which number × itself × itself makes ' + c * c * c + '?', c + ' × ' + c + ' × ' + c + ' = ' + c * c * c + ', so ∛' + c * c * c + ' = ' + c + '.'],
        trap: { i: 1, text: c * c * c + ' ÷ 3 = ' + Math.round(c * c * c / 3) + '.' } };
    },
    lesson: [{ t: 'Going further: negative powers and standard form', b: 'a^−n = 1/aⁿ. a⁰ = 1. Standard form writes huge or tiny numbers as (a number from 1 to 10) × 10ⁿ.', ex: '2^−3 = {1/8}. 45,000,000 = 4.5 × 10⁷. 0.00032 = 3.2 × 10^−4.' }],
    ideas: { yes: ['5^−2 = 1/25.', '(3²)³ = 3⁶.', '6.2 × 10⁵ = 620,000.'], no: ['2^−3 = −8.', '(3²)³ = 3⁵.'] },
    mission: 'Find 3 huge numbers (the distance to the Sun, India’s population, the number of cells in your body) and 2 tiny ones (the width of a hair, a grain of sand). Write each in standard form. Snap your page.',
    create: 'Write a story about a scientist who shrinks by a power of 10 each hour, using standard form at every step (1.5 × 10⁰ m, 1.5 × 10^−1 m…).'
  });

  hard(M, 'm-factorise', {
    gen: function () {
      var t = ri(0, 3);
      if (t === 0) { var p = ri(1, 9), q = ri(1, 9); while (p === q) q = ri(1, 9); var b = p - q, c = -p * q;
        var right = '(x + ' + p + ')(x − ' + q + ')', term = (b === 0 ? '' : b > 0 ? ' + ' + (b === 1 ? '' : b) + 'x' : ' − ' + (b === -1 ? '' : -b) + 'x');
        return { kind: 'choice', q: 'Factorise: x²' + term + ' − ' + (-c), opts: opts(right, ['(x − ' + p + ')(x + ' + q + ')', '(x + ' + p + ')(x + ' + q + ')', '(x − ' + p + ')(x − ' + q + ')']), a: right,
          steps: ['Find two numbers that multiply to ' + c + ' and add to ' + b + '.', p + ' and −' + q + ': ' + p + ' × (−' + q + ') = ' + c + ', ' + p + ' + (−' + q + ') = ' + b + '.', '= ' + right],
          trap: { i: 1, text: '−' + p + ' and ' + q + ': they multiply to ' + c + '.' } }; }
      if (t === 1) { var a = ri(1, 6), k = ri(1, 9), sq = a * a, right2 = '(' + (a === 1 ? '' : a) + 'x + ' + k + ')(' + (a === 1 ? '' : a) + 'x − ' + k + ')';
        return { kind: 'choice', q: 'Factorise: ' + (sq === 1 ? '' : sq) + 'x² − ' + k * k, opts: opts(right2, ['(' + (a === 1 ? '' : a) + 'x − ' + k + ')²', '(' + (a === 1 ? '' : a) + 'x + ' + k + ')²', (sq === 1 ? '' : sq) + '(x − ' + k + ')']), a: right2,
          steps: ['A difference of two squares: A² − B² = (A + B)(A − B).', 'A = ' + (a === 1 ? '' : a) + 'x, B = ' + k + '.', '= ' + right2],
          trap: { i: 0, text: 'A² − B² = (A − B)².' } }; }
      if (t === 2) { var m = ri(2, 5), n = ri(1, 9), r = ri(2, 5), s = ri(1, 9);
        var x2 = m * r, x1 = -m * s + n * r, c0 = -n * s, right3 = x2 + 'x²' + (x1 === 0 ? '' : x1 > 0 ? ' + ' + x1 + 'x' : ' − ' + -x1 + 'x') + ' − ' + -c0;
        return { kind: 'choice', q: 'Expand and simplify: (' + m + 'x + ' + n + ')(' + r + 'x − ' + s + ')', opts: opts(right3, [x2 + 'x² − ' + -c0, (m + r) + 'x²' + ' + ' + (n - s) + 'x − ' + -c0, x2 + 'x²' + ' + ' + (m * s + n * r) + 'x − ' + -c0]), a: right3,
          steps: ['Firsts ' + x2 + 'x², outers −' + m * s + 'x, inners +' + n * r + 'x, lasts −' + -c0 + '.', 'Collect the x terms: −' + m * s + 'x + ' + n * r + 'x = ' + x1 + 'x.', '= ' + right3],
          trap: { i: 1, text: 'Collect the x terms: ' + m * s + 'x + ' + n * r + 'x = ' + (m * s + n * r) + 'x.' } }; }
      var h = ri(2, 6), u = ri(1, 5), v = ri(1, 5); while (gcd(u, v) !== 1) v++;
      var right4 = h + 'xy(' + u + 'x + ' + v + 'y)';
      return { kind: 'choice', q: 'Factorise fully: ' + h * u + 'x²y + ' + h * v + 'xy²', opts: opts(right4, [h + 'x(' + u + 'xy + ' + v + 'y²)', 'xy(' + h * u + 'x + ' + h * v + 'y)', h + '(' + u + 'x²y + ' + v + 'xy²)']), a: right4,
        steps: ['The highest common factor of both terms is ' + h + 'xy.', h * u + 'x²y ÷ ' + h + 'xy = ' + u + 'x, ' + h * v + 'xy² ÷ ' + h + 'xy = ' + v + 'y.', '= ' + right4],
        trap: { i: 0, text: 'The highest common factor of both terms is ' + h + '.' } };
    },
    lesson: [{ t: 'Going further: quadratics and two squares', b: 'x² + bx + c: find two numbers that multiply to c and add to b. A² − B² = (A + B)(A − B). Always take out the HCF first.', ex: 'x² + 2x − 15 = (x + 5)(x − 3). 9x² − 16 = (3x + 4)(3x − 4).' }],
    ideas: { yes: ['x² − 49 = (x + 7)(x − 7).', 'x² + x − 12 = (x + 4)(x − 3).', '6x²y + 9xy² = 3xy(2x + 3y).'], no: ['x² − 49 = (x − 7)².', 'x² + 9 = (x + 3)(x − 3).'] }
  });

  hard(M, 'm-algebra', {
    gen: function () {
      if (Math.random() < 0.5) { var a = pick([-5, -4, -3, -2, -1, 3, 4, 5]), b = ri(-5, 5) || -3, p = ri(2, 5), q = ri(2, 6), val = p * a * a - q * a * b;
        return { kind: 'num', q: 'Find the value of ' + p + 'a² − ' + q + 'ab when a = ' + a + ' and b = ' + b + '.', a: String(val),
          steps: ['a² = ' + neg(a) + ' × ' + neg(a) + ' = ' + a * a + ', so ' + p + 'a² = ' + p * a * a + '.', 'ab = ' + neg(a) + ' × ' + neg(b) + ' = ' + a * b + ', so ' + q + 'ab = ' + q * a * b + '.', p * a * a + ' − ' + neg(q * a * b) + ' = ' + val],
          trap: { i: 0, text: 'a² = ' + neg(a) + ' × 2 = ' + 2 * a + ', so ' + p + 'a² = ' + 2 * a * p + '.' } }; }
      var m = ri(2, 6), c = ri(2, 6), d = ri(1, 9), n = ri(2, 5), e = ri(1, 9), f = ri(1, 9);
      var xc = m * c - n * e, k = -m * d + n * f, right = (xc === 0 ? '' : (xc === 1 ? '' : xc === -1 ? '−' : xc) + 'x') + (k === 0 ? (xc === 0 ? '0' : '') : (xc === 0 ? String(k) : k > 0 ? ' + ' + k : ' − ' + -k));
      return { kind: 'choice', q: 'Simplify: ' + m + '(' + c + 'x − ' + d + ') − ' + n + '(' + e + 'x − ' + f + ')', opts: opts(right, [(m * c - n * e) + 'x' + sgn(-m * d - n * f), (m * c + n * e) + 'x' + sgn(-m * d + n * f), (m * c - n * e) + 'x' + sgn(-d + f)]), a: right,
        steps: ['Expand: ' + m * c + 'x − ' + m * d + ' − ' + n * e + 'x + ' + n * f + ' (minus times minus is plus).', 'Collect: ' + right],
        trap: { i: 0, text: 'Expand: ' + m * c + 'x − ' + m * d + ' − ' + n * e + 'x − ' + n * f + '.' } };
    },
    lesson: [{ t: 'Going further: a minus in front of a bracket', b: 'A minus in front of a bracket changes every sign inside it. Put negative numbers in brackets when you substitute.', ex: '5 − 2(x − 3) = 5 − 2x + 6 = 11 − 2x. a = −2: 3a² = 3 × (−2)² = 12.' }]
  });

  hard(M, 'm-equations', {
    gen: function () {
      var t = ri(0, 2), x = ri(-8, 15) || 4;
      if (t === 0) { var a = ri(-6, 9), b = ri(2, 7), c = (x + a) / b; if (c !== Math.round(c)) { x = x + (b - ((x + a) % b + b) % b); c = (x + a) / b; }
        return { kind: 'num', q: 'Solve (x ' + (a < 0 ? '− ' + -a : '+ ' + a) + ') ÷ ' + b + ' = ' + c + '. What is x?', a: String(x),
          steps: ['Multiply both sides by ' + b + ': x ' + (a < 0 ? '− ' + -a : '+ ' + a) + ' = ' + c * b + '.', (a < 0 ? 'Add ' + -a : 'Take ' + a + ' from both sides') + ': x = ' + x + '.'],
          trap: { i: 0, text: 'Divide both sides by ' + b + ': x ' + (a < 0 ? '− ' + -a : '+ ' + a) + ' = ' + c / b + '.' } }; }
      if (t === 1) { var p = ri(3, 7), q = ri(1, 9), r = ri(1, p - 1), k = p * (x - q) - r * x; // p(x − q) = rx + k
        return { kind: 'num', q: 'Solve ' + p + '(x − ' + q + ') = ' + r + 'x' + sgn(k) + '. What is x?', a: String(x),
          steps: ['Expand: ' + p + 'x − ' + p * q + ' = ' + r + 'x' + sgn(k) + '.', 'Take ' + r + 'x from both sides: ' + (p - r) + 'x − ' + p * q + ' = ' + k + '.', 'Add ' + p * q + ' to both sides: ' + (p - r) + 'x = ' + (k + p * q) + ', so x = ' + x + '.'],
          trap: { i: 0, text: 'Expand: ' + p + 'x − ' + q + ' = ' + r + 'x' + sgn(k) + '.' } }; }
      var n = ri(5, 40), cnt = pick([3, 4]), sum = cnt === 3 ? 3 * n + 3 : 4 * n + 6;
      return { kind: 'num', q: 'The sum of ' + cnt + ' consecutive whole numbers is ' + sum + '. What is the smallest?', a: String(n),
        steps: ['Call them n, n + 1, n + 2' + (cnt === 4 ? ', n + 3' : '') + '.', cnt + 'n + ' + (cnt === 3 ? 3 : 6) + ' = ' + sum + '.', cnt + 'n = ' + (sum - (cnt === 3 ? 3 : 6)) + ', so n = ' + n + '.'],
        trap: { i: 1, text: cnt + 'n = ' + sum + ', so n = ' + Math.round(sum / cnt) + '.' } };
    },
    lesson: [{ t: 'Going further: brackets, fractions and word problems', b: 'Clear fractions first (multiply both sides), expand brackets, get the x terms on one side. For word problems, name the unknown, write the equation, solve, check.', ex: '(x + 4) ÷ 3 = 5 → x + 4 = 15 → x = 11.' }]
  });

  hard(L, 'l-tenses', {
    bank: [
      { q: 'Which is correct?', opts: ['By the time we arrived, the film had started.', 'By the time we arrived, the film has started.', 'By the time we arrived, the film started already.', 'By the time we arrived, the film was start.'], a: 'By the time we arrived, the film had started.', why: 'Past perfect (had started) for the earlier of two past actions.' },
      { q: 'Which is correct?', opts: ['She has lived here since 2019.', 'She lives here since 2019.', 'She is living here since 2019.', 'She lived here since 2019.'], a: 'She has lived here since 2019.', why: '“Since” + a time that continues to now takes the present perfect.' },
      { q: 'Which is correct?', opts: ['By next June, I will have finished school.', 'By next June, I will finish school already.', 'By next June, I finished school.', 'By next June, I have finished school.'], a: 'By next June, I will have finished school.', why: 'Future perfect: done before a point in the future.' },
      { q: 'Which tense is “They had been waiting for an hour”?', opts: ['past perfect continuous', 'present perfect', 'past continuous', 'future continuous'], a: 'past perfect continuous', why: 'had + been + -ing: an action going on up to a point in the past.' },
      { q: 'Which is correct?', opts: ['I was reading when the lights went out.', 'I read when the lights were going out.', 'I have read when the lights went out.', 'I am reading when the lights went out.'], a: 'I was reading when the lights went out.', why: 'Past continuous for the longer action, past simple for the interruption.' },
      { q: 'Which is correct?', opts: ['The train leaves at 6 tomorrow.', 'The train is leaving at 6 yesterday.', 'The train left at 6 tomorrow.', 'The train has left at 6 tomorrow.'], a: 'The train leaves at 6 tomorrow.', why: 'The present simple can be used for timetabled future events.' },
      { q: 'Which is correct?', opts: ['I have never seen snow.', 'I never have saw snow.', 'I did never see snow.', 'I have never saw snow.'], a: 'I have never seen snow.', why: 'Present perfect: have + past participle (seen).' },
      { q: 'Which sentence keeps the tenses consistent?', opts: ['He opened the door and walked in.', 'He opened the door and walks in.', 'He opens the door and walked in.', 'He has opened the door and walked in yesterday.'], a: 'He opened the door and walked in.', why: 'Both actions are in the past simple.' },
      { q: 'Which is correct?', opts: ['How long have you been learning the guitar?', 'How long are you learning the guitar?', 'How long do you learn the guitar?', 'How long you have been learning the guitar?'], a: 'How long have you been learning the guitar?', why: 'Present perfect continuous for something that started in the past and is still going on.' },
      { q: 'Which is correct?', opts: ['This time tomorrow, we will be flying to Delhi.', 'This time tomorrow, we fly to Delhi now.', 'This time tomorrow, we flew to Delhi.', 'This time tomorrow, we have flown to Delhi.'], a: 'This time tomorrow, we will be flying to Delhi.', why: 'Future continuous: in progress at a future time.' },
      { q: 'Which is correct?', opts: ['She said she had lost her keys.', 'She said she has lose her keys.', 'She said she loses her keys yesterday.', 'She said she had losed her keys.'], a: 'She said she had lost her keys.', why: 'Reported past: past perfect, with the irregular participle lost.' }
    ],
    detective: [
      { s: 'I have seen that film last week.', bad: 'have seen', good: 'saw', why: 'A finished past time (last week) takes the past simple.' },
      { s: 'When we reached the station, the train already left.', bad: 'already left', good: 'had already left', why: 'The earlier past action takes the past perfect.' },
      { s: 'She is knowing the answer.', bad: 'is knowing', good: 'knows', why: '“Know” is a state verb: no continuous form.' },
      { s: 'He has been playing since two hours.', bad: 'since', good: 'for', why: '“For” with a length of time, “since” with a starting point.' },
      { s: 'By tomorrow I will finish the book already.', bad: 'will finish', good: 'will have finished', why: 'Done before a future point: future perfect.' },
      { s: 'We had went to the market before it rained.', bad: 'went', good: 'gone', why: 'Past perfect needs the past participle: had gone.' }
    ],
    lesson: [{ t: 'Going further: the perfect and continuous tenses', b: 'Perfect (have/had/will have + past participle): done before a point. Continuous (be + -ing): in progress. Put them together for something going on up to a point.', ex: 'Had started (before then). Will have finished (before a future time). Have been waiting (from then till now).' }],
    ideas: { yes: ['“Had left” is the past perfect.', '“Will have finished” is the future perfect.', 'State verbs like “know” are not usually used in the continuous.'], no: ['“I have seen it yesterday” is correct.', '“Since two hours” is correct.'] },
    create: 'Write a time-travel story that jumps between past, present and future and uses at least 6 different tenses (past perfect, present perfect continuous, future perfect…). Name each tense in brackets.'
  });

  hard(L, 'l-clauses', {
    bank: [
      { q: 'What kind of clause is underlined? “The book [that you lent me] was brilliant.”', opts: ['an adjective (relative) clause', 'an adverb clause', 'a noun clause', 'a main clause'], a: 'an adjective (relative) clause', why: 'It describes the noun “book”.' },
      { q: 'What kind of clause is it? “I know [that she is right].”', opts: ['a noun clause', 'an adjective clause', 'an adverb clause', 'a main clause'], a: 'a noun clause', why: 'It is the object of “know”: what do I know?' },
      { q: 'What kind of clause is it? “[Although it was raining], we played.”', opts: ['an adverb clause of contrast', 'an adverb clause of time', 'a noun clause', 'a relative clause'], a: 'an adverb clause of contrast', why: '“Although” shows contrast.' },
      { q: 'What kind of clause is it? “She studied hard [so that she could pass].”', opts: ['an adverb clause of purpose', 'an adverb clause of reason', 'a noun clause', 'an adjective clause'], a: 'an adverb clause of purpose', why: '“So that” tells us why (the purpose).' },
      { q: 'Which is a complex sentence?', opts: ['When the bell rang, everyone ran out.', 'The bell rang and everyone ran out.', 'The bell rang.', 'Everyone ran out, and the bell rang.'], a: 'When the bell rang, everyone ran out.', why: 'One main clause plus one subordinate (dependent) clause.' },
      { q: 'Which is a compound-complex sentence?', opts: ['I wanted to go, but I stayed because I was ill.', 'I stayed because I was ill.', 'I wanted to go, but I stayed.', 'I stayed.'], a: 'I wanted to go, but I stayed because I was ill.', why: 'Two main clauses (joined by but) plus a dependent clause.' },
      { q: 'Join into one complex sentence: “He was tired. He finished the race.”', opts: ['Though he was tired, he finished the race.', 'He was tired and he finished the race.', 'He was tired, he finished the race.', 'He was tired. And finished the race.'], a: 'Though he was tired, he finished the race.', why: 'A subordinate clause of contrast plus a main clause.' },
      { q: 'Which uses a non-defining relative clause correctly?', opts: ['My brother, who lives in Pune, is a pilot.', 'My brother who lives in Pune, is a pilot.', 'My brother, that lives in Pune, is a pilot.', 'My brother, who lives in Pune is a pilot.'], a: 'My brother, who lives in Pune, is a pilot.', why: 'Extra information goes between two commas, and uses who/which, not that.' },
      { q: 'What kind of clause is it? “[Whoever finishes first] gets a prize.”', opts: ['a noun clause', 'an adjective clause', 'an adverb clause', 'a main clause'], a: 'a noun clause', why: 'It is the subject of “gets”.' },
      { q: 'Change to a complex sentence: “Being ill, Asha stayed at home.”', opts: ['As Asha was ill, she stayed at home.', 'Asha was ill and stayed at home.', 'Asha stayed at home being ill.', 'Asha was ill. She stayed at home.'], a: 'As Asha was ill, she stayed at home.', why: 'The participle phrase becomes an adverb clause of reason.' },
      { q: 'What kind of clause is it? “This is the house [where I was born].”', opts: ['an adjective (relative) clause', 'an adverb clause of place', 'a noun clause', 'a main clause'], a: 'an adjective (relative) clause', why: 'It describes the noun “house”.' }
    ],
    detective: [
      { s: 'The girl which won the race is my cousin.', bad: 'which', good: 'who', why: 'Use “who” for people.' },
      { s: 'Although it was late but we kept playing.', bad: 'but', good: '', why: 'Use “although” or “but”, never both.' },
      { s: 'My father, that is a doctor, works at night.', bad: 'that', good: 'who', why: 'Non-defining clauses use who/which, not that.' },
      { s: 'Because I was hungry.', bad: 'Because I was hungry.', good: 'Because I was hungry, I ate early.', why: 'A dependent clause alone is a fragment: add a main clause.' },
      { s: 'I don’t know where is the station.', bad: 'is the station', good: 'the station is', why: 'In a noun clause, use statement word order.' },
      { s: 'The man whom called you is here.', bad: 'whom', good: 'who', why: '“Who” is the subject of “called”; “whom” is for objects.' }
    ],
    lesson: [{ t: 'Going further: noun, adjective and adverb clauses', b: 'A noun clause does a noun’s job (subject or object). An adjective (relative) clause describes a noun. An adverb clause says when, why, how, in spite of what, or for what purpose.', ex: 'What he said surprised me (noun). The boy who sings (adjective). She left early so that she could catch the bus (adverb, purpose).' }],
    ideas: { yes: ['“That she is right” in “I know that she is right” is a noun clause.', '“So that” starts an adverb clause of purpose.', 'A compound-complex sentence has at least two main clauses and one dependent clause.'], no: ['“Although … but” is correct English.', 'A non-defining relative clause can begin with “that”.'] },
    create: 'Write a mystery scene of at least 12 sentences in which you use noun, adjective (relative) and adverb clauses, at least two of each, and one compound-complex sentence. Label them.'
  });

  hard(L, 'l-voice-speech', {
    bank: [
      { q: 'Change to passive: “The committee will announce the results tomorrow.”', opts: ['The results will be announced by the committee tomorrow.', 'The results will announced by the committee tomorrow.', 'The results are announced by the committee tomorrow.', 'The committee will be announced by the results tomorrow.'], a: 'The results will be announced by the committee tomorrow.', why: 'Future passive: will be + past participle.' },
      { q: 'Change to passive: “They are building a new bridge.”', opts: ['A new bridge is being built.', 'A new bridge is built.', 'A new bridge was being build.', 'A new bridge has building.'], a: 'A new bridge is being built.', why: 'Present continuous passive: is being + past participle.' },
      { q: 'Change to passive: “Someone has stolen my bicycle.”', opts: ['My bicycle has been stolen.', 'My bicycle has stolen.', 'My bicycle was been stolen.', 'My bicycle is stealing.'], a: 'My bicycle has been stolen.', why: 'Present perfect passive: has been + past participle (the unknown doer is left out).' },
      { q: 'Change to passive: “Who wrote this letter?”', opts: ['By whom was this letter written?', 'Who was written this letter?', 'By whom this letter was written?', 'Whom wrote this letter?'], a: 'By whom was this letter written?', why: 'Question passive: By whom + was + subject + past participle?' },
      { q: 'Change to passive: “Open the window.”', opts: ['Let the window be opened.', 'The window is opened.', 'Let the window opened.', 'The window was opening.'], a: 'Let the window be opened.', why: 'Commands use “Let … be + past participle”.' },
      { q: 'Report: She said, “I have finished my project.”', opts: ['She said that she had finished her project.', 'She said that she has finished my project.', 'She said that I had finished her project.', 'She said that she finished her project now.'], a: 'She said that she had finished her project.', why: 'have finished → had finished; I → she; my → her.' },
      { q: 'Report: He asked me, “Did you see the match?”', opts: ['He asked me if I had seen the match.', 'He asked me did I see the match.', 'He asked me if I see the match.', 'He asked me that had I seen the match.'], a: 'He asked me if I had seen the match.', why: 'Yes/no questions are reported with if/whether, and past simple → past perfect.' },
      { q: 'Report: The teacher said, “The Earth goes round the Sun.”', opts: ['The teacher said that the Earth goes round the Sun.', 'The teacher said that the Earth went round the Sun.', 'The teacher said that the Earth had gone round the Sun.', 'The teacher said the Earth going round the Sun.'], a: 'The teacher said that the Earth goes round the Sun.', why: 'A universal truth keeps its tense.' },
      { q: 'Report: “Please help me,” she said to him.', opts: ['She requested him to help her.', 'She told him please help me.', 'She said him to help her.', 'She requested him that help her.'], a: 'She requested him to help her.', why: 'Polite requests: requested + object + to-infinitive.' },
      { q: 'Report: “What a beautiful view!” said Meera.', opts: ['Meera exclaimed that it was a very beautiful view.', 'Meera said what a beautiful view.', 'Meera asked what a beautiful view it was.', 'Meera exclaimed that what a beautiful view!'], a: 'Meera exclaimed that it was a very beautiful view.', why: 'Exclamations become statements with “exclaimed”.' },
      { q: 'Report: He said, “I may come here tomorrow.”', opts: ['He said that he might come there the next day.', 'He said that he may come here tomorrow.', 'He said that I might come here the next day.', 'He said that he might come here tomorrow.'], a: 'He said that he might come there the next day.', why: 'may → might, here → there, tomorrow → the next day.' }
    ],
    detective: [
      { s: 'The cake has been eat by the children.', bad: 'eat', good: 'eaten', why: 'Passive needs the past participle: eaten.' },
      { s: 'A new school is being build in our town.', bad: 'build', good: 'built', why: 'is being + past participle: built.' },
      { s: 'She asked me where did I live.', bad: 'did I live', good: 'I lived', why: 'Reported questions use statement order, without “did”.' },
      { s: 'He said that he will call me the next day.', bad: 'will', good: 'would', why: 'will → would in reported speech.' },
      { s: 'The teacher told us that the Sun rose in the east.', bad: 'rose', good: 'rises', why: 'Universal truths keep the present tense.' },
      { s: 'Let the door be close.', bad: 'close', good: 'closed', why: 'Let … be + past participle: closed.' }
    ],
    lesson: [{ t: 'Going further: every tense in the passive, and every kind of reported speech', b: 'Passive keeps the tense: is being made, has been made, will be made. Reported questions use if/whether or the question word, in statement order. Commands and requests use to + verb. Universal truths keep their tense.', ex: 'He asked whether I had eaten. She told us not to shout. The teacher said that water boils at 100 °C.' }],
    ideas: { yes: ['“Has been stolen” is the present perfect passive.', 'Yes/no questions are reported with if or whether.', 'Universal truths keep their tense in reported speech.'], no: ['“She asked where did I go” is correct reported speech.', '“Let the door be close” is correct.'] },
    create: 'Write a newspaper report of a school event (real or imagined) of at least 150 words using at least 4 different passive tenses and 4 kinds of reported speech (statement, yes/no question, wh- question, request).'
  });

  hard(L, 'l-figurative', {
    bank: [
      { q: 'Which is an oxymoron?', opts: ['deafening silence', 'as quiet as a mouse', 'the wind whispered', 'buzz'], a: 'deafening silence', why: 'Two opposite ideas side by side.' },
      { q: 'Which is personification?', opts: ['The old house groaned in the storm.', 'The house was as old as the hills.', 'The house was a cave.', 'Bang went the door.'], a: 'The old house groaned in the storm.', why: 'A house can’t groan: it is given a human action.' },
      { q: 'Which is hyperbole?', opts: ['I’ve told you a million times!', 'I told you twice.', 'Like a feather, it fell.', 'The sun smiled.'], a: 'I’ve told you a million times!', why: 'A huge exaggeration for effect.' },
      { q: 'Which is alliteration?', opts: ['Silly snakes slide slowly.', 'The snake was a rope.', 'As long as a rope.', 'Hiss!'], a: 'Silly snakes slide slowly.', why: 'Several words start with the same sound.' },
      { q: '“All the world’s a stage” is a…', opts: ['metaphor', 'simile', 'onomatopoeia', 'pun'], a: 'metaphor', why: 'It says the world IS a stage, without “like” or “as”.' },
      { q: 'What is the effect of “The classroom was a zoo”?', opts: ['It shows the class was noisy and wild.', 'It shows there were animals.', 'It shows the class was empty.', 'It shows the class was quiet.'], a: 'It shows the class was noisy and wild.', why: 'Metaphors carry a feeling, not the literal meaning.' },
      { q: 'Which is a pun?', opts: ['I used to be a banker, but I lost interest.', 'The bank was as big as a fort.', 'The bank yawned open.', 'Ka-ching!'], a: 'I used to be a banker, but I lost interest.', why: '“Interest” has two meanings here: money and attention.' },
      { q: 'Which is an idiom meaning “very expensive”?', opts: ['It cost an arm and a leg.', 'It cost like a feather.', 'It cost a song.', 'It was a piece of cake.'], a: 'It cost an arm and a leg.', why: 'An idiom’s meaning isn’t in its separate words.' },
      { q: 'What device is “Water, water, every where, / Nor any drop to drink”?', opts: ['repetition and irony', 'onomatopoeia', 'a simile', 'alliteration only'], a: 'repetition and irony', why: 'The word is repeated, and it is ironic to be surrounded by water you can’t drink.' },
      { q: 'Which is a simile?', opts: ['Her smile was like sunshine after rain.', 'Her smile was sunshine.', 'Her smile shouted joy.', 'Her smile was the biggest in the universe.'], a: 'Her smile was like sunshine after rain.', why: 'It compares using “like”.' },
      { q: 'What is the effect of personifying the sea as “angry”?', opts: ['It makes the sea feel dangerous and alive.', 'It tells us the sea is a person.', 'It shows the sea is calm.', 'It has no effect.'], a: 'It makes the sea feel dangerous and alive.', why: 'Writers choose figures of speech for their effect on the reader.' }
    ],
    detective: [
      { s: 'The thunder roared like a lion, which is a metaphor.', bad: 'a metaphor', good: 'a simile', why: '“Like” makes it a simile.' },
      { s: '“Bright darkness” is an example of alliteration.', bad: 'alliteration', good: 'an oxymoron', why: 'Opposites together: an oxymoron.' },
      { s: '“The leaves danced in the wind” is hyperbole.', bad: 'hyperbole', good: 'personification', why: 'Leaves are given a human action.' },
      { s: '“I’m so hungry I could eat a horse” is a simile.', bad: 'a simile', good: 'hyperbole', why: 'It is a big exaggeration.' },
      { s: '“Peter Piper picked peppers” is onomatopoeia.', bad: 'onomatopoeia', good: 'alliteration', why: 'The repeated “p” sound is alliteration.' }
    ],
    lesson: [{ t: 'Going further: more devices, and their effect', b: 'Oxymoron (opposites together), hyperbole (exaggeration), pun (a word with two meanings), idiom (a fixed phrase), irony (the opposite of what you expect). Always ask: what effect does it have on the reader?', ex: '“Sweet sorrow” (oxymoron) makes a goodbye feel happy and sad at once.' }],
    ideas: { yes: ['“Deafening silence” is an oxymoron.', 'A pun plays on a word’s two meanings.', 'Writers choose figures of speech for their effect.'], no: ['Every comparison is a metaphor.', 'Idioms mean exactly what their words say.'] },
    create: 'Write a poem of at least 12 lines about a storm using a simile, a metaphor, personification, an oxymoron, hyperbole and alliteration. Under it, say the effect of two of them.'
  });

  hard(L, 'w-letters', {
    task: { prompt: 'Write a formal letter to the editor of a newspaper about a problem in your area (traffic, litter, noise, water). Give the problem, two pieces of evidence, its effects, and two practical suggestions. Then write a short informal email to a friend asking them to support the idea.', checklist: ['Sender’s address, date, editor’s address, subject line', 'Formal greeting and a matching sign-off', 'The problem and why you are writing in the first paragraph', 'Two pieces of evidence or examples', 'Two practical suggestions', 'A polite, formal tone with no contractions', 'An informal email with a clearly different tone'], min: 220 },
    lesson: [{ t: 'Going further: letters to the editor and persuasive letters', b: 'A letter to the editor states a public problem, backs it up with evidence, explains its effects, and suggests solutions. Keep each paragraph to one job, and stay polite even when you complain.', ex: 'Subject: Unsafe crossing near Lake Road School. Sir, Through the columns of your esteemed newspaper, I wish to draw attention to…' }],
    ideas: { yes: ['A letter to the editor usually has a subject line.', 'Evidence makes a complaint stronger.', 'Formal letters avoid contractions like “don’t”.'], no: ['A letter to the editor should use slang to sound friendly.', 'A complaint letter needs no suggestions.'] }
  });

  hard(L, 'w-notice', {
    task: { prompt: 'As the secretary of a club, write two notices: one for an inter-school event your club is hosting (with registration details and rules), and one postponing it, with the reason and the new date.', checklist: ['Name of the school or group, NOTICE and a date on each', 'A clear heading in capitals', 'What, when, where and who, and how to register', 'Rules or what to bring', 'The postponement: reason and new date', 'Signed with a name and post', 'Under 80 words each, formal'], min: 100 }
  });
})();
