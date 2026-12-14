/* Holiday Learning Map — Maths topics.

   Each topic: id, subject 'math', band ('A' about Grades 3–5, 'B' about
   Grades 6–8), name, icon, and its content:
     lesson   cards for Read & Get It: { t: title, b: text, ex: example }
     ideas    { yes: [true statements], no: [false ones] } (Watch & Catch,
              Read & Get It's check)
     flash    [[front, back]] (Flashcard Flip)
     gen()    one fresh question: { q, a, kind, steps, trap, opts }
                kind 'num': a is the answer as text ("3/4", "-12", "2.5");
                  simplest: true means a fraction must be in lowest terms.
                kind 'choice': opts are the choices, a the right one (text).
                kind 'ratio': a is "a:b" in simplest form.
                steps: the worked solution, one line each.
                trap: { i, text } the same solution with a classic mistake
                  at step i (Mistake Detective).
     video    what to search for (YouTube / Khan Academy)
     mission, create, teach, mindmap: the prompts for those ways.
   Fractions in text are written {3/4} and shown stacked. */
(function () {
  function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function lcm(a, b) { return a / gcd(a, b) * b; }
  function fr(p, q) { if (q < 0) { p = -p; q = -q; } var g = gcd(p, q); return { p: p / g, q: q / g }; }
  function fs(f) { return f.q === 1 ? String(f.p) : f.p + '/' + f.q; }
  function fm(f) { return f.q === 1 ? String(f.p) : '{' + f.p + '/' + f.q + '}'; }
  // A fraction in mixed-number markup: 2{1/3}.
  function mixed(f) {
    if (f.q === 1) return String(f.p);
    var neg = f.p < 0, p = Math.abs(f.p), w = Math.floor(p / f.q), r = p % f.q;
    return (neg ? '-' : '') + (w ? w : '') + '{' + r + '/' + f.q + '}';
  }
  function comma(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function dec(x, dp) { return String(+x.toFixed(dp === undefined ? 6 : dp)); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function opts(right, wrongs) {
    var seen = {}, out = [];
    [right].concat(wrongs).forEach(function (o) { o = String(o); if (!seen[o]) { seen[o] = 1; out.push(o); } });
    return shuffle(out.slice(0, 4));
  }
  function neg(n) { return n < 0 ? '(' + n + ')' : String(n); }

  var T = [];

  /* ---------- Band A ---------- */

  T.push({ id: 'm-place-value', subject: 'math', band: 'A', icon: '🔢', name: 'Place Value & Large Numbers',
    video: 'place value large numbers rounding for kids',
    lesson: [
      { t: 'Every digit has a place', b: 'A digit’s value depends on where it sits: ones, tens, hundreds, thousands, ten thousands, hundred thousands. Each place is 10 times the one to its right.', ex: 'In 472,315 the 7 is in the ten thousands place, so it is worth 70,000.' },
      { t: 'Expanded form', b: 'Break a number into the value of each digit and add them up.', ex: '306,025 = 300,000 + 6,000 + 20 + 5' },
      { t: 'Rounding', b: 'Look at the digit just to the right of the place you round to. 5 or more: round up. 4 or less: keep it. Everything after becomes 0.', ex: '46,782 to the nearest thousand: the hundreds digit is 7, so round up to 47,000.' }
    ],
    ideas: { yes: ['Each place is worth 10 times the place to its right.', 'In 58,402 the 8 is worth 8,000.', 'To round, you look at the digit just after the place you are rounding to.', 'A zero holds a place so the other digits keep their values.'],
      no: ['The 3 in 30,000 and the 3 in 300 are worth the same.', '45,500 rounded to the nearest thousand is 45,000.'] },
    flash: [['Places from the right', 'ones, tens, hundreds, thousands, ten thousands, hundred thousands'], ['Value of 6 in 162,048', '60,000'], ['When do you round up?', 'When the next digit is 5 or more'], ['400,000 + 7,000 + 30 =', '407,030'], ['Nearest 100: 3,849', '3,800'], ['Why do we need zeros?', 'They hold empty places, so 405 ≠ 45']],
    gen: function () {
      var t = ri(0, 3);
      if (t === 0) {
        var digs = [ri(1, 9), ri(0, 9), ri(0, 9), ri(0, 9), ri(0, 9), ri(0, 9)], p = ri(1, 5), d = ri(2, 9);
        digs[5 - p] = d;
        var n = +digs.join(''), names = ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands', 'hundred thousands'];
        var v = d * Math.pow(10, p);
        return { kind: 'num', q: 'What is the value of the digit ' + d + ' in ' + comma(n) + '?' + (digs.filter(function (x) { return x === d; }).length > 1 ? ' (the ' + d + ' in the ' + names[p] + ' place)' : ''), a: String(v),
          steps: ['Find the ' + d + ' in the ' + names[p] + ' place.', 'Its value is ' + d + ' × ' + comma(Math.pow(10, p)) + '.', '= ' + comma(v)],
          trap: { i: 2, text: '= ' + comma(d * Math.pow(10, p - 1)) } };
      }
      if (t === 1) {
        var to = pick([10, 100, 1000]), m = ri(10000, 99999), r = Math.round(m / to) * to;
        if (m % to === to / 2) m += 1; r = Math.round(m / to) * to;
        var nx = Math.floor(m % to / (to / 10));
        return { kind: 'num', q: 'Round ' + comma(m) + ' to the nearest ' + comma(to) + '.', a: String(r),
          steps: ['Look at the digit after the ' + comma(to) + 's place: it is ' + nx + '.', nx >= 5 ? nx + ' is 5 or more, so round up.' : nx + ' is less than 5, so keep the digit.', 'The answer is ' + comma(r) + '.'],
          trap: { i: 1, text: nx >= 5 ? nx + ' is big, so keep the digit.' : nx + ' is small, so round up.' } };
      }
      if (t === 2) {
        var a = ri(1, 9) * 100000, b = ri(1, 9) * 1000, c = ri(1, 9) * 10, e = ri(1, 9), s = a + b + c + e;
        return { kind: 'num', q: 'Write as one number: ' + comma(a) + ' + ' + comma(b) + ' + ' + c + ' + ' + e, a: String(s),
          steps: ['There are no ten thousands and no hundreds, so they are 0.', 'Put each digit in its place.', '= ' + comma(s)],
          trap: { i: 2, text: '= ' + comma(a / 10 + b + c + e) } };
      }
      var x = ri(10000, 99999), y = x + pick([-1, 1]) * pick([9, 90, 900, 9000]);
      var big = Math.max(x, y);
      return { kind: 'choice', q: 'Which number is greater?', opts: shuffle([comma(x), comma(y)]), a: comma(big),
        steps: ['Compare digits from the left.', 'The first place where they differ decides.', comma(big) + ' is greater.'],
        trap: { i: 1, text: 'The number with the bigger last digit is greater.' } };
    },
    mission: 'Find 5 big numbers at home (a newspaper, a phone bill, a car’s odometer, a book’s ISBN). Write each one in words and round it to the nearest thousand. Snap a photo of your page.',
    create: 'Write a short story or rap where the digits of 472,315 are people fighting over who is most valuable. Who wins and why?',
    teach: 'Teach someone at home how to find the value of any digit in a 6-digit number. Write 3 examples on paper with them.',
    mindmap: 'Put PLACE VALUE in the middle. Branches: the places, expanded form, rounding, comparing. Add one example on every branch.'
  });

  T.push({ id: 'm-add-sub', subject: 'math', band: 'A', icon: '➕', name: 'Adding & Subtracting Big Numbers',
    video: 'adding subtracting with regrouping 4 digit numbers',
    lesson: [
      { t: 'Line up the places', b: 'Write the numbers one under the other so ones are under ones, tens under tens, and so on. Start from the ones.', ex: '  4,567\n+ 2,875\n= 7,442' },
      { t: 'Regrouping when adding', b: 'If a column adds up to 10 or more, write the ones digit and carry the ten to the next column.', ex: '7 + 5 = 12: write 2, carry 1 to the tens.' },
      { t: 'Regrouping when subtracting', b: 'If the top digit is smaller, borrow 1 from the next place: it becomes 10 more in this place.', ex: '5,003 − 1,758: borrow across the zeros: 4,9,9,13 − 1,7,5,8 = 3,245' },
      { t: 'Check with the opposite', b: 'Check a subtraction by adding: answer + the number you took away = the number you started with.', ex: '3,245 + 1,758 = 5,003 ✓' }
    ],
    ideas: { yes: ['You always start from the ones column.', 'Subtraction can be checked by adding.', 'When you borrow, the digit on the left goes down by 1.', 'Estimating first helps you spot wrong answers.'],
      no: ['If the top digit is smaller, you subtract the other way round.', 'You only carry when a column adds up to exactly 10.'] },
    flash: [['Check 6,000 − 2,345 = 3,655', '3,655 + 2,345 = 6,000 ✓'], ['What to do if a column adds to 14?', 'Write 4, carry 1'], ['Borrowing from 0?', 'Borrow from the next non-zero place, the zeros become 9s'], ['Estimate 4,890 + 3,120', 'About 5,000 + 3,000 = 8,000'], ['7,000 − 1 =', '6,999'], ['Which column first?', 'The ones']],
    gen: function () {
      var add = Math.random() < 0.5;
      if (add) {
        var a = ri(1200, 48999), b = ri(1200, 48999);
        return { kind: 'num', q: 'Work out ' + comma(a) + ' + ' + comma(b) + '.', a: String(a + b),
          steps: ['Line up the places and add from the ones.', 'Carry whenever a column is 10 or more.', '= ' + comma(a + b)],
          trap: { i: 2, text: '= ' + comma(a + b - 10) } };
      }
      var x = ri(20000, 90000), y = ri(1500, x - 1000);
      if (Math.random() < 0.4) x = Math.round(x / 1000) * 1000;
      return { kind: 'num', q: 'Work out ' + comma(x) + ' − ' + comma(y) + '.', a: String(x - y),
        steps: ['Line up the places and subtract from the ones.', 'Borrow when the top digit is smaller.', '= ' + comma(x - y), 'Check: ' + comma(x - y) + ' + ' + comma(y) + ' = ' + comma(x) + ' ✓'],
        trap: { i: 1, text: 'When the top digit is smaller, take the top from the bottom instead.' } };
    },
    mission: 'Plan a pretend family trip with a budget of ₹50,000. Add up travel, stay and food from real prices you look up or ask about. How much is left? Snap your working.',
    create: 'Make up a song or chant that teaches how to borrow across zeros (like in 5,003 − 1,758).',
    teach: 'Teach someone at home how to subtract 6,004 − 2,567, borrowing across the zeros. Show it on paper and check it by adding.',
    mindmap: 'Middle: ADD & SUBTRACT. Branches: lining up, carrying, borrowing, borrowing across zeros, estimating, checking.'
  });

  T.push({ id: 'm-multiply', subject: 'math', band: 'A', icon: '✖️', name: 'Multiplication',
    video: 'long multiplication 2 digit by 2 digit',
    lesson: [
      { t: 'Times tables are the tools', b: 'Fast times tables (up to 12 × 12) make every bigger multiplication easier.', ex: '7 × 8 = 56, 6 × 9 = 54' },
      { t: 'Multiply by one digit', b: 'Multiply each place, starting from the ones, and carry.', ex: '346 × 7: 6×7=42 (write 2, carry 4), 4×7=28+4=32 (write 2, carry 3), 3×7=21+3=24 → 2,422' },
      { t: 'Multiply by two digits', b: 'Multiply by the ones digit, then by the tens digit (put a 0 first), then add the two rows.', ex: '47 × 36 = 47 × 6 + 47 × 30 = 282 + 1,410 = 1,692' }
    ],
    ideas: { yes: ['When you multiply by the tens digit, you put a 0 in the ones place first.', '47 × 36 is the same as 47 × 30 + 47 × 6.', 'The order does not matter: 8 × 25 = 25 × 8.', 'Multiplying by 10 puts a 0 on the end of a whole number.'],
      no: ['In 47 × 36 you multiply 47 by 3, not by 30.', 'Multiplying always gives a bigger number, even with 0.'] },
    flash: [['7 × 8', '56'], ['12 × 12', '144'], ['25 × 4', '100'], ['47 × 36 =', '1,692'], ['Why the 0 in the second row?', 'You are multiplying by tens'], ['9 × 6', '54']],
    gen: function () {
      var t = ri(0, 2), a, b;
      if (t === 0) { a = ri(120, 989); b = ri(3, 9); }
      else if (t === 1) { a = ri(14, 98); b = ri(13, 97); }
      else { a = ri(105, 899); b = ri(12, 48); }
      var bt = Math.floor(b / 10) * 10, bo = b % 10;
      var steps = b < 10 ? ['Multiply each place of ' + a + ' by ' + b + ', from the ones, carrying as you go.', '= ' + comma(a * b)]
        : [a + ' × ' + bo + ' = ' + comma(a * bo), a + ' × ' + bt + ' = ' + comma(a * bt), comma(a * bo) + ' + ' + comma(a * bt) + ' = ' + comma(a * b)];
      var trap = b < 10 ? { i: 1, text: '= ' + comma(a * b - 10 * b) } : { i: 1, text: a + ' × ' + (bt / 10) + ' = ' + comma(a * bt / 10) + ' (no zero needed)' };
      return { kind: 'num', q: 'Work out ' + comma(a) + ' × ' + b + '.', a: String(a * b), steps: steps, trap: trap };
    },
    mission: 'In the kitchen or a shop: find something sold in packs (eggs, biscuits, bottles). Work out how many there would be in 24 packs, and 36 packs. Snap your working.',
    create: 'Write a comic strip where a multiplication problem like 47 × 36 is a two-step heist: Team Ones and Team Tens.',
    teach: 'Teach someone at home how to do 2-digit × 2-digit multiplication with 58 × 24. Write each row neatly.',
    mindmap: 'Middle: MULTIPLY. Branches: times tables, by one digit, by two digits, the zero in row two, checking, real uses.'
  });

  T.push({ id: 'm-divide', subject: 'math', band: 'A', icon: '➗', name: 'Division & Remainders',
    video: 'long division with remainders for kids',
    lesson: [
      { t: 'Divide, multiply, subtract, bring down', b: 'Long division repeats four steps: how many times does it go? Multiply. Subtract. Bring the next digit down.', ex: '852 ÷ 6: 8÷6=1 r2 → 25÷6=4 r1 → 12÷6=2 → 142' },
      { t: 'Remainders', b: 'What is left over is the remainder. It must always be smaller than the number you divide by.', ex: '47 ÷ 5 = 9 remainder 2 (because 9 × 5 = 45, and 47 − 45 = 2)' },
      { t: 'Check with multiplication', b: 'quotient × divisor + remainder = the number you started with.', ex: '9 × 5 + 2 = 47 ✓' }
    ],
    ideas: { yes: ['The remainder must be smaller than the divisor.', 'Division can be checked with multiplication.', 'If a digit is too small to divide, you write 0 in the answer and bring down the next digit.', 'Division shares a number into equal groups.'],
      no: ['A remainder of 7 is fine when you divide by 5.', 'You can skip writing the 0 in 618 ÷ 6 = 103.'] },
    flash: [['Four steps of long division', 'Divide, multiply, subtract, bring down'], ['47 ÷ 5', '9 r 2'], ['Check 142 × 6', '852'], ['Remainder rule', 'Always smaller than the divisor'], ['618 ÷ 6', '103'], ['100 ÷ 8', '12 r 4']],
    gen: function () {
      var d = ri(3, 9), qn = ri(24, 999), r = Math.random() < 0.5 ? 0 : ri(1, d - 1), n = qn * d + r;
      if (r === 0) return { kind: 'num', q: 'Work out ' + comma(n) + ' ÷ ' + d + '.', a: String(qn),
        steps: ['Divide, multiply, subtract, bring down, from the left.', 'The answer is ' + qn + '.', 'Check: ' + qn + ' × ' + d + ' = ' + comma(n) + ' ✓'],
        trap: { i: 1, text: 'The answer is ' + (String(qn).indexOf('0') !== -1 ? String(qn).replace('0', '') : qn + 10) + '.' } };
      return { kind: 'num', q: 'What is the remainder when ' + comma(n) + ' is divided by ' + d + '?', a: String(r),
        steps: [comma(n) + ' ÷ ' + d + ' = ' + qn + ' with some left over.', qn + ' × ' + d + ' = ' + comma(qn * d), comma(n) + ' − ' + comma(qn * d) + ' = ' + r + ', so the remainder is ' + r + '.'],
        trap: { i: 2, text: comma(n) + ' − ' + comma(qn * d) + ' = ' + (r + d) + ', so the remainder is ' + (r + d) + '.' } };
    },
    mission: 'Share something real equally: a packet of biscuits among the family, or the cost of a pizza split 4 ways. Write the division, the answer and what the remainder means.',
    create: 'Write a short story where the remainder is a character who never fits into any group. How does the story end?',
    teach: 'Teach someone at home long division with 856 ÷ 4 and with 618 ÷ 6 (the tricky zero). Write both out.',
    mindmap: 'Middle: DIVIDE. Branches: the 4 steps, remainders, zeros in the answer, checking, sharing in real life.'
  });

  T.push({ id: 'm-frac-equiv', subject: 'math', band: 'A', icon: '🍕', name: 'Equivalent Fractions & Simplifying',
    video: 'equivalent fractions simplifying fractions',
    lesson: [
      { t: 'Same amount, different names', b: 'Multiply or divide the top and bottom by the same number and the fraction keeps its value.', ex: '{1/2} = {2/4} = {3/6} = {50/100}' },
      { t: 'Simplest form', b: 'Divide the top and bottom by their highest common factor (HCF) until nothing else divides both.', ex: '{18/24}: HCF is 6 → {3/4}' },
      { t: 'Comparing fractions', b: 'Make the bottoms the same, then compare the tops.', ex: '{2/3} vs {3/4} → {8/12} vs {9/12} → {3/4} is bigger' }
    ],
    ideas: { yes: ['You must do the same to the top and the bottom.', '{6/8} in simplest form is {3/4}.', 'To compare fractions, give them the same denominator.', 'A fraction is in simplest form when only 1 divides both numbers.'],
      no: ['Adding the same number to top and bottom keeps a fraction the same.', 'A bigger denominator always means a bigger fraction.'] },
    flash: [['Simplify {12/16}', '{3/4}'], ['{3/5} = {?/20}', '12'], ['Which is bigger, {3/8} or {1/2}?', '{1/2} (= {4/8})'], ['Simplest form means…', 'Top and bottom share no factor except 1'], ['{2/3} = {?/12}', '8'], ['Simplify {15/25}', '{3/5}']],
    gen: function () {
      var t = ri(0, 2);
      if (t === 0) {
        var q = ri(3, 12), p = ri(1, q - 1); while (gcd(p, q) !== 1) p = ri(1, q - 1);
        var k = ri(2, 8);
        return { kind: 'num', simplest: true, q: 'Write {' + p * k + '/' + q * k + '} in its simplest form.', a: p + '/' + q,
          steps: ['The HCF of ' + p * k + ' and ' + q * k + ' is ' + k + '.', 'Divide the top and the bottom by ' + k + '.', '= ' + fm({ p: p, q: q })],
          trap: { i: 1, text: 'Divide only the bottom by ' + k + '.' } };
      }
      if (t === 1) {
        var q2 = ri(3, 10), p2 = ri(1, q2 - 1), k2 = ri(2, 9);
        return { kind: 'num', q: 'Fill the box: {' + p2 + '/' + q2 + '} = {?/' + q2 * k2 + '}', a: String(p2 * k2),
          steps: [q2 + ' × ' + k2 + ' = ' + q2 * k2 + ', so the bottom was multiplied by ' + k2 + '.', 'Do the same to the top: ' + p2 + ' × ' + k2 + '.', '= ' + p2 * k2],
          trap: { i: 1, text: 'Add the same to the top: ' + p2 + ' + ' + (q2 * k2 - q2) + '.' } };
      }
      var a = fr(ri(1, 5), ri(6, 9)), b = fr(ri(1, 5), ri(2, 7));
      while (a.p * b.q === b.p * a.q) b = fr(ri(1, 5), ri(2, 7));
      var L = lcm(a.q, b.q), bigger = a.p * b.q > b.p * a.q ? a : b;
      return { kind: 'choice', q: 'Which fraction is bigger?', opts: shuffle([fm(a), fm(b)]), a: fm(bigger),
        steps: ['Make the denominators the same: ' + L + '.', fm(a) + ' = {' + a.p * L / a.q + '/' + L + '}, ' + fm(b) + ' = {' + b.p * L / b.q + '/' + L + '}', 'Compare the tops: ' + fm(bigger) + ' is bigger.'],
        trap: { i: 0, text: 'The fraction with the bigger bottom number is bigger.' } };
    },
    mission: 'Cut a roti, a sheet of paper or a pizza into 8 equal parts. Show {1/2} = {4/8} and {3/4} = {6/8} with the pieces. Snap a photo of each.',
    create: 'Write a funny story about {2/4}, {3/6} and {50/100} arguing about who is biggest, until {1/2} explains.',
    teach: 'Teach someone at home how to simplify {18/24} and how to check which is bigger, {2/3} or {3/4}. Draw pictures too.',
    mindmap: 'Middle: EQUIVALENT FRACTIONS. Branches: multiply top & bottom, simplify with HCF, compare, pictures, real life.'
  });

  T.push({ id: 'm-frac-addsub', subject: 'math', band: 'A', icon: '🥧', name: 'Adding & Subtracting Fractions',
    video: 'adding subtracting fractions unlike denominators',
    lesson: [
      { t: 'Same denominators', b: 'Add or subtract the tops. The bottom stays the same.', ex: '{3/8} + {2/8} = {5/8}' },
      { t: 'Different denominators', b: 'First make the denominators the same (use the lowest common multiple), then add or subtract the tops.', ex: '{1/3} + {1/4} = {4/12} + {3/12} = {7/12}' },
      { t: 'Simplify at the end', b: 'Always check if the answer can be simplified, or written as a mixed number.', ex: '{3/4} + {3/4} = {6/4} = {3/2} = 1{1/2}' }
    ],
    ideas: { yes: ['You never add the denominators.', 'You need the same denominator before you add or subtract.', '{1/2} + {1/4} = {3/4}.', 'You should simplify the answer at the end.'],
      no: ['{1/3} + {1/4} = {2/7}.', 'When subtracting, you subtract the denominators too.'] },
    flash: [['{2/5} + {1/5}', '{3/5}'], ['{1/2} + {1/3}', '{5/6}'], ['{3/4} − {1/8}', '{5/8}'], ['Never add the…', 'Denominators'], ['LCM of 4 and 6', '12'], ['{5/6} − {1/3}', '{1/2}']],
    gen: function () {
      var qa = pick([2, 3, 4, 5, 6, 8, 10, 12]), qb = pick([2, 3, 4, 5, 6, 8, 10, 12]);
      var a = fr(ri(1, qa - 1), qa), b = fr(ri(1, qb - 1), qb);
      var sub = Math.random() < 0.5;
      if (sub && a.p * b.q < b.p * a.q) { var t = a; a = b; b = t; }
      var L = lcm(a.q, b.q), ap = a.p * L / a.q, bp = b.p * L / b.q, ans = fr(sub ? ap - bp : ap + bp, L);
      if (ans.p === 0) return this.gen();
      return { kind: 'num', simplest: true, q: 'Work out ' + fm(a) + (sub ? ' − ' : ' + ') + fm(b) + '. Give your answer in its simplest form.', a: fs(ans),
        steps: ['Common denominator: ' + L + '.', fm(a) + ' = {' + ap + '/' + L + '}, ' + fm(b) + ' = {' + bp + '/' + L + '}', '{' + ap + '/' + L + '}' + (sub ? ' − ' : ' + ') + '{' + bp + '/' + L + '} = {' + (sub ? ap - bp : ap + bp) + '/' + L + '}', 'Simplest form: ' + fm(ans) + (ans.p > ans.q ? ' = ' + mixed(ans) : '')],
        trap: { i: 2, text: '{' + ap + '/' + L + '}' + (sub ? ' − ' : ' + ') + '{' + bp + '/' + L + '} = {' + (sub ? ap - bp : ap + bp) + '/' + (sub ? 0 : 2 * L) + '}' } };
    },
    mission: 'Follow a recipe (or invent one) that uses fractions of a cup or spoon. Work out the total amount of two ingredients added together. Snap your working and the food!',
    create: 'Write a rap that teaches the rule: “Same bottom first, then add the tops, simplify at the end”.',
    teach: 'Teach someone at home {2/3} + {1/4} on paper, with a drawing of the pieces.',
    mindmap: 'Middle: ADD & SUBTRACT FRACTIONS. Branches: same denominators, LCM, converting, simplifying, mixed numbers, mistakes to avoid.'
  });

  T.push({ id: 'm-frac-multiply', subject: 'math', band: 'A', icon: '🧮', name: 'Fractions of Amounts & Multiplying Fractions',
    video: 'fraction of an amount multiplying fractions',
    lesson: [
      { t: 'A fraction of an amount', b: 'Divide by the bottom, then multiply by the top.', ex: '{3/4} of 20: 20 ÷ 4 = 5, 5 × 3 = 15' },
      { t: 'Fraction × fraction', b: 'Multiply the tops, multiply the bottoms, then simplify.', ex: '{2/3} × {3/5} = {6/15} = {2/5}' },
      { t: '“Of” means times', b: '{1/2} of {1/3} is the same as {1/2} × {1/3} = {1/6}.', ex: 'Half of a third of a cake is a sixth.' }
    ],
    ideas: { yes: ['To find {3/4} of 20, divide by 4 then multiply by 3.', '“Of” means multiply.', 'To multiply fractions you multiply the tops and multiply the bottoms.', 'Multiplying by a fraction less than 1 makes the number smaller.'],
      no: ['To multiply fractions you need a common denominator first.', '{1/2} × {1/2} = 1.'] },
    flash: [['{1/5} of 35', '7'], ['{3/4} of 24', '18'], ['{2/3} × {3/4}', '{1/2}'], ['“Of” means…', 'Multiply'], ['{1/2} × {1/3}', '{1/6}'], ['{2/5} of 50', '20']],
    gen: function () {
      if (Math.random() < 0.55) {
        var q = ri(2, 10), p = ri(1, q - 1), k = ri(2, 12), n = q * k;
        while (gcd(p, q) !== 1) p = ri(1, q - 1);
        return { kind: 'num', q: 'What is ' + fm({ p: p, q: q }) + ' of ' + n + '?', a: String(p * k),
          steps: ['Divide by the bottom: ' + n + ' ÷ ' + q + ' = ' + k + '.', 'Multiply by the top: ' + k + ' × ' + p + ' = ' + p * k + '.'],
          trap: { i: 0, text: 'Divide by the top: ' + n + ' ÷ ' + p + ' = ' + (n / p).toFixed(p === 1 ? 0 : 2).replace(/\.00$/, '') + '.' } };
      }
      var a = fr(ri(1, 6), ri(2, 9)), b = fr(ri(1, 6), ri(2, 9));
      var ans = fr(a.p * b.p, a.q * b.q);
      return { kind: 'num', simplest: true, q: 'Work out ' + fm(a) + ' × ' + fm(b) + '. Give your answer in its simplest form.', a: fs(ans),
        steps: ['Multiply the tops: ' + a.p + ' × ' + b.p + ' = ' + a.p * b.p + '.', 'Multiply the bottoms: ' + a.q + ' × ' + b.q + ' = ' + a.q * b.q + '.', 'Simplify: ' + fm(ans)],
        trap: { i: 1, text: 'Keep the bottom the same: ' + a.q + '.' } };
    },
    mission: 'Find 3 things at home with a price or a quantity and work out a fraction of each ({1/4} of a ₹200 bill, {2/3} of a 12-egg tray…). Snap your page.',
    create: 'Make a comic where “OF” is a superhero who turns into “×”.',
    teach: 'Teach someone at home how to find {3/8} of 64 and how to do {2/3} × {3/4}. Draw it.',
    mindmap: 'Middle: FRACTIONS × . Branches: fraction of an amount, fraction × fraction, “of” means times, simplifying, real life.'
  });

  T.push({ id: 'm-decimals', subject: 'math', band: 'A', icon: '🔟', name: 'Decimals: Place Value, Comparing, Adding',
    video: 'decimals place value adding subtracting decimals',
    lesson: [
      { t: 'Tenths and hundredths', b: 'After the decimal point come tenths, then hundredths, then thousandths.', ex: '3.47 = 3 ones + 4 tenths + 7 hundredths' },
      { t: 'Comparing decimals', b: 'Line up the decimal points and compare place by place from the left. Adding zeros at the end doesn’t change the value.', ex: '0.5 vs 0.45 → 0.50 vs 0.45 → 0.5 is bigger' },
      { t: 'Adding & subtracting', b: 'Line up the decimal points, fill gaps with zeros, then add or subtract like whole numbers.', ex: '4.6 + 2.75 = 4.60 + 2.75 = 7.35' }
    ],
    ideas: { yes: ['0.5 is bigger than 0.45.', 'You must line up the decimal points to add.', '2.7 and 2.70 are the same number.', 'The second place after the point is hundredths.'],
      no: ['0.45 is bigger than 0.5 because 45 is bigger than 5.', '3.4 + 1.25 = 4.29.'] },
    flash: [['Bigger: 0.7 or 0.65?', '0.7'], ['4.6 + 2.75', '7.35'], ['10 − 3.45', '6.55'], ['{3/10} as a decimal', '0.3'], ['0.25 as a fraction', '{1/4}'], ['Places after the point', 'tenths, hundredths, thousandths']],
    gen: function () {
      var t = ri(0, 2);
      if (t === 0) {
        var a = ri(11, 999) / 100, b = ri(11, 999) / 10, s = Math.random() < 0.5;
        if (s && a < b) { var tt = a; a = b; b = tt; }
        var ans = s ? a - b : a + b;
        return { kind: 'num', q: 'Work out ' + a + (s ? ' − ' : ' + ') + b + '.', a: dec(ans, 2),
          steps: ['Line up the decimal points: write ' + b + ' as ' + b.toFixed(2) + '.', (s ? 'Subtract' : 'Add') + ' like whole numbers.', '= ' + dec(ans, 2)],
          trap: { i: 0, text: 'Line up the last digits: ' + a + ' and ' + b + ' end in the same column.' } };
      }
      if (t === 1) {
        var x = ri(1, 9) / 10, y = ri(10, 99) / 100;
        while (x === y) y = ri(10, 99) / 100;
        var big = Math.max(x, y);
        return { kind: 'choice', q: 'Which is bigger?', opts: shuffle([String(x), String(y)]), a: String(big),
          steps: ['Write both with 2 decimal places: ' + x.toFixed(2) + ' and ' + y.toFixed(2) + '.', 'Compare from the left.', String(big) + ' is bigger.'],
          trap: { i: 0, text: 'The one with more digits after the point is bigger.' } };
      }
      var d = pick([[1, 2, '0.5'], [1, 4, '0.25'], [3, 4, '0.75'], [1, 5, '0.2'], [2, 5, '0.4'], [3, 5, '0.6'], [4, 5, '0.8'], [1, 10, '0.1'], [7, 10, '0.7'], [3, 20, '0.15'], [9, 20, '0.45'], [1, 8, '0.125']]);
      return { kind: 'num', q: 'Write {' + d[0] + '/' + d[1] + '} as a decimal.', a: d[2],
        steps: ['Make the bottom 10, 100 or 1000, or divide: ' + d[0] + ' ÷ ' + d[1] + '.', '= ' + d[2]],
        trap: { i: 1, text: '= ' + d[0] + '.' + d[1] } };
    },
    mission: 'Collect 5 prices from a bill or a shop (₹ with paise, or weights like 1.25 kg). Put them in order from smallest to largest and add two of them. Snap your page.',
    create: 'Write a song where the decimal point is a bossy gatekeeper who decides what each digit is worth.',
    teach: 'Teach someone at home why 0.5 is bigger than 0.45, and how to add 4.6 + 2.75.',
    mindmap: 'Middle: DECIMALS. Branches: place value, comparing, adding, subtracting, decimals & fractions, money & measures.'
  });

  T.push({ id: 'm-measure-time', subject: 'math', band: 'A', icon: '⏰', name: 'Measurement & Time',
    video: 'converting units of measurement elapsed time',
    lesson: [
      { t: 'Metric units', b: '1 km = 1,000 m, 1 m = 100 cm, 1 cm = 10 mm, 1 kg = 1,000 g, 1 L = 1,000 mL. Big unit → small unit: multiply. Small → big: divide.', ex: '3.5 kg = 3,500 g; 2,400 m = 2.4 km' },
      { t: 'Time units', b: '1 hour = 60 minutes, 1 minute = 60 seconds, 1 day = 24 hours.', ex: '2 h 15 min = 135 min' },
      { t: 'How long between two times', b: 'Count on to the next full hour, then the hours, then the minutes left.', ex: '9:40 to 11:15 → 20 min + 1 h + 15 min = 1 h 35 min' }
    ],
    ideas: { yes: ['To change km to m, multiply by 1,000.', 'There are 60 minutes in an hour, not 100.', 'To change grams to kilograms, divide by 1,000.', 'Counting on to the next hour helps with time gaps.'],
      no: ['1 hour 30 minutes is 1.30 hours.', '1 litre is 100 mL.'] },
    flash: [['1 km =', '1,000 m'], ['2 h 15 min in minutes', '135 min'], ['4,500 g in kg', '4.5 kg'], ['1 L =', '1,000 mL'], ['8:45 to 10:10', '1 h 25 min'], ['3 m in cm', '300 cm']],
    gen: function () {
      var t = ri(0, 2);
      if (t === 0) {
        var u = pick([['km', 'm', 1000], ['kg', 'g', 1000], ['L', 'mL', 1000], ['m', 'cm', 100]]);
        var big = ri(2, 95) / (Math.random() < 0.5 ? 10 : 1);
        if (Math.random() < 0.5) return { kind: 'num', q: 'Change ' + big + ' ' + u[0] + ' into ' + u[1] + '.', a: dec(big * u[2]),
          steps: ['Big unit to small unit: multiply.', '1 ' + u[0] + ' = ' + comma(u[2]) + ' ' + u[1] + '.', big + ' × ' + comma(u[2]) + ' = ' + comma(dec(big * u[2])) + ' ' + u[1]],
          trap: { i: 0, text: 'Big unit to small unit: divide.' } };
        var small = ri(12, 980) * (u[2] === 1000 ? 10 : 1);
        return { kind: 'num', q: 'Change ' + comma(small) + ' ' + u[1] + ' into ' + u[0] + '.', a: dec(small / u[2]),
          steps: ['Small unit to big unit: divide.', '1 ' + u[0] + ' = ' + comma(u[2]) + ' ' + u[1] + '.', comma(small) + ' ÷ ' + comma(u[2]) + ' = ' + dec(small / u[2]) + ' ' + u[0]],
          trap: { i: 0, text: 'Small unit to big unit: multiply.' } };
      }
      if (t === 1) {
        var h = ri(1, 4), m = pick([5, 10, 15, 20, 25, 35, 40, 45, 50]);
        return { kind: 'num', q: 'How many minutes are there in ' + h + ' h ' + m + ' min?', a: String(h * 60 + m),
          steps: ['1 hour = 60 minutes, so ' + h + ' h = ' + h * 60 + ' min.', h * 60 + ' + ' + m + ' = ' + (h * 60 + m) + ' min'],
          trap: { i: 0, text: '1 hour = 100 minutes, so ' + h + ' h = ' + h * 100 + ' min.' } };
      }
      var sh = ri(7, 14), sm = pick([10, 20, 25, 35, 40, 45, 50]), dur = ri(50, 200);
      var end = sh * 60 + sm + dur, eh = Math.floor(end / 60), em = end % 60;
      function tm(H, M) { return H + ':' + (M < 10 ? '0' : '') + M; }
      return { kind: 'num', q: 'A film starts at ' + tm(sh, sm) + ' and ends at ' + tm(eh, em) + '. How many minutes long is it?', a: String(dur),
        steps: ['Count on to the next hour: ' + tm(sh, sm) + ' → ' + tm(sh + 1, 0) + ' is ' + (60 - sm) + ' min.', 'Then to ' + tm(eh, em) + ': ' + (end - (sh + 1) * 60) + ' min more.', (60 - sm) + ' + ' + (end - (sh + 1) * 60) + ' = ' + dur + ' min'],
        trap: { i: 0, text: 'Subtract the times like normal numbers: ' + (eh * 100 + em) + ' − ' + (sh * 100 + sm) + '.' } };
    },
    mission: 'Time 5 things you do in a day (brushing, a meal, a walk). Write the start and end times and work out how long each took. Then weigh or measure 3 things and convert the units.',
    create: 'Write a story where a character keeps mixing up 1.30 hours with 1 hour 30 minutes and gets into trouble.',
    teach: 'Teach someone at home how to convert 3.5 kg to grams and how long it is from 9:40 to 11:15.',
    mindmap: 'Middle: MEASUREMENT & TIME. Branches: length, mass, capacity, time units, converting, time gaps.'
  });

  T.push({ id: 'm-perimeter-area', subject: 'math', band: 'A', icon: '📐', name: 'Perimeter & Area',
    video: 'perimeter and area of rectangles composite shapes',
    lesson: [
      { t: 'Perimeter: the distance around', b: 'Add up all the sides. For a rectangle: 2 × (length + width).', ex: 'A 7 cm by 4 cm rectangle: 2 × (7 + 4) = 22 cm' },
      { t: 'Area: the space inside', b: 'Count the squares, or for a rectangle: length × width. Area is in square units (cm²).', ex: '7 cm × 4 cm = 28 cm²' },
      { t: 'L-shapes', b: 'Split the shape into rectangles, find each area, then add.', ex: 'An L-shape = a 6×2 rectangle + a 3×4 rectangle = 12 + 12 = 24 cm²' }
    ],
    ideas: { yes: ['Perimeter is measured in cm, area in cm².', 'The area of a rectangle is length × width.', 'Two shapes can have the same area but different perimeters.', 'You can split an L-shape into two rectangles.'],
      no: ['Perimeter and area are the same thing.', 'The perimeter of a rectangle is length × width.'] },
    flash: [['Perimeter of a 5 × 3 rectangle', '16 cm'], ['Area of a 5 × 3 rectangle', '15 cm²'], ['Area units', 'Square units (cm², m²)'], ['Square with side 6: area?', '36'], ['Area 40, length 8: width?', '5'], ['Perimeter of a square, side 9', '36']],
    gen: function () {
      var l = ri(3, 25), w = ri(2, 15), t = ri(0, 3);
      if (t === 0) return { kind: 'num', q: 'A rectangle is ' + l + ' cm long and ' + w + ' cm wide. What is its perimeter (in cm)?', a: String(2 * (l + w)),
        steps: ['Perimeter = 2 × (length + width).', '= 2 × (' + l + ' + ' + w + ') = 2 × ' + (l + w), '= ' + 2 * (l + w) + ' cm'],
        trap: { i: 0, text: 'Perimeter = length × width.' } };
      if (t === 1) return { kind: 'num', q: 'A rectangle is ' + l + ' m long and ' + w + ' m wide. What is its area (in m²)?', a: String(l * w),
        steps: ['Area = length × width.', '= ' + l + ' × ' + w, '= ' + l * w + ' m²'],
        trap: { i: 0, text: 'Area = length + width + length + width.' } };
      if (t === 2) return { kind: 'num', q: 'A rectangle has an area of ' + l * w + ' cm². Its length is ' + l + ' cm. How wide is it (in cm)?', a: String(w),
        steps: ['Area = length × width, so width = area ÷ length.', l * w + ' ÷ ' + l + ' = ' + w + ' cm'],
        trap: { i: 0, text: 'Width = area − length.' } };
      var a1 = ri(4, 10), b1 = ri(2, 4), a2 = ri(2, 5), b2 = ri(3, 8);
      return { kind: 'num', q: 'An L-shaped garden is made of two rectangles: one ' + a1 + ' m × ' + b1 + ' m and one ' + a2 + ' m × ' + b2 + ' m. What is the total area (in m²)?', a: String(a1 * b1 + a2 * b2),
        steps: ['First rectangle: ' + a1 + ' × ' + b1 + ' = ' + a1 * b1 + ' m².', 'Second rectangle: ' + a2 + ' × ' + b2 + ' = ' + a2 * b2 + ' m².', 'Total: ' + a1 * b1 + ' + ' + a2 * b2 + ' = ' + (a1 * b1 + a2 * b2) + ' m²'],
        trap: { i: 2, text: 'Total: ' + a1 * b1 + ' × ' + a2 * b2 + ' = ' + a1 * b1 * a2 * b2 + ' m²' } };
    },
    mission: 'Measure your room (or a table, a door, a mat) with a tape or by footsteps. Find its perimeter and area. If you tiled it with 30 cm tiles, how many would you need? Snap your sketch.',
    create: 'Write a comic where Perimeter (a fence builder) and Area (a carpet layer) keep being confused for each other.',
    teach: 'Teach someone at home the difference between perimeter and area using a book or a tile, then work out both.',
    mindmap: 'Middle: PERIMETER & AREA. Branches: perimeter, area, units, finding a missing side, L-shapes, real life.'
  });

  T.push({ id: 'm-factors', subject: 'math', band: 'A', icon: '🧩', name: 'Factors, Multiples, HCF & LCM',
    video: 'factors multiples HCF LCM for kids',
    lesson: [
      { t: 'Factors and multiples', b: 'Factors divide a number exactly. Multiples are in its times table.', ex: 'Factors of 12: 1, 2, 3, 4, 6, 12. Multiples of 12: 12, 24, 36…' },
      { t: 'Prime numbers', b: 'A prime has exactly two factors: 1 and itself. 1 is not prime.', ex: '2, 3, 5, 7, 11, 13, 17, 19, 23, 29' },
      { t: 'HCF and LCM', b: 'HCF: the biggest factor two numbers share. LCM: the smallest multiple they share.', ex: '12 and 18: HCF = 6, LCM = 36' }
    ],
    ideas: { yes: ['A prime number has exactly two factors.', '1 is not a prime number.', 'The HCF of 12 and 18 is 6.', 'The LCM of 4 and 6 is 12.'],
      no: ['9 is a prime number.', 'The LCM of two numbers is always their product.'] },
    flash: [['Factors of 18', '1, 2, 3, 6, 9, 18'], ['Is 21 prime?', 'No (3 × 7)'], ['HCF of 16 and 24', '8'], ['LCM of 6 and 8', '24'], ['Smallest prime', '2'], ['Is 1 prime?', 'No']],
    gen: function () {
      var t = ri(0, 2);
      if (t === 0) {
        var g = ri(2, 9), a = g * ri(2, 7), b = g * ri(2, 7); while (a === b) b = g * ri(2, 7);
        var H = gcd(a, b);
        return { kind: 'num', q: 'What is the HCF (highest common factor) of ' + a + ' and ' + b + '?', a: String(H),
          steps: ['List the factors of each number.', 'Find the ones they share.', 'The biggest shared factor is ' + H + '.'],
          trap: { i: 2, text: 'The smallest shared factor is the HCF: 1.' } };
      }
      if (t === 1) {
        var x = ri(2, 12), y = ri(2, 12); while (x === y) y = ri(2, 12);
        var L = lcm(x, y);
        return { kind: 'num', q: 'What is the LCM (lowest common multiple) of ' + x + ' and ' + y + '?', a: String(L),
          steps: ['List multiples of ' + Math.max(x, y) + ': ' + [1, 2, 3, 4].map(function (k) { return Math.max(x, y) * k; }).join(', ') + '…', 'Find the first one that ' + Math.min(x, y) + ' also divides.', 'LCM = ' + L],
          trap: { i: 2, text: 'LCM = ' + x + ' × ' + y + ' = ' + x * y + ' always.' } };
      }
      var cands = [21, 27, 29, 31, 33, 37, 39, 41, 49, 51, 53, 57, 59, 61, 63, 67, 71, 77, 79, 83, 87, 89, 91, 97];
      var n = pick(cands), isP = [29, 31, 37, 41, 53, 59, 61, 67, 71, 79, 83, 89, 97].indexOf(n) !== -1;
      var f = 0; for (var i = 2; i < n; i++) if (n % i === 0) { f = i; break; }
      return { kind: 'choice', q: 'Is ' + n + ' a prime number?', opts: ['Yes, it’s prime', 'No, it’s not prime'], a: isP ? 'Yes, it’s prime' : 'No, it’s not prime',
        steps: ['Try dividing by 2, 3, 5, 7…', isP ? 'Nothing divides ' + n + ' except 1 and ' + n + '.' : n + ' = ' + f + ' × ' + n / f + '.', isP ? 'So ' + n + ' is prime.' : 'So ' + n + ' is not prime.'],
        trap: { i: 2, text: isP ? 'It ends in an odd digit, so it is not prime.' : 'It is odd, so it must be prime.' } };
    },
    mission: 'Two buses: one comes every 12 minutes, one every 18 minutes. They both leave at 9:00. When will they next leave together? Make up 2 more puzzles like this for your family. Snap your page.',
    create: 'Write a story about the Prime Club, where only numbers with exactly two factors can enter. Who tries to sneak in?',
    teach: 'Teach someone at home how to find the HCF and LCM of 12 and 18 by listing.',
    mindmap: 'Middle: FACTORS & MULTIPLES. Branches: factors, multiples, primes, HCF, LCM, real-life puzzles.'
  });

  /* ---------- Band B ---------- */

  T.push({ id: 'm-integers', subject: 'math', band: 'B', icon: '🌡️', name: 'Integers (Negative Numbers)',
    video: 'adding subtracting multiplying negative numbers integers',
    lesson: [
      { t: 'The number line', b: 'Numbers to the left of 0 are negative. Adding moves right, subtracting moves left.', ex: '−3 + 5 = 2' },
      { t: 'Subtracting a negative', b: 'Taking away a negative is the same as adding.', ex: '4 − (−6) = 4 + 6 = 10' },
      { t: 'Multiplying & dividing', b: 'Same signs give a positive answer. Different signs give a negative answer.', ex: '(−3) × (−4) = 12, (−20) ÷ 5 = −4' }
    ],
    ideas: { yes: ['Subtracting a negative is the same as adding.', 'Negative × negative is positive.', '−8 is smaller than −2.', '(−24) ÷ 6 = −4.'],
      no: ['−8 is bigger than −2 because 8 is bigger than 2.', '(−3) × (−4) = −12.'] },
    flash: [['−7 + 10', '3'], ['5 − (−3)', '8'], ['(−6) × 4', '−24'], ['(−6) × (−4)', '24'], ['Smaller: −9 or −1?', '−9'], ['(−36) ÷ (−9)', '4']],
    gen: function () {
      var a = ri(-30, 30) || 7, b = ri(-30, 30) || -5, t = ri(0, 3), ans, op, steps, trap;
      if (t === 0) { ans = a + b; op = neg(a) + ' + ' + neg(b);
        steps = ['Start at ' + a + ' on the number line.', b < 0 ? 'Adding a negative: move ' + -b + ' left.' : 'Move ' + b + ' right.', '= ' + ans];
        trap = { i: 2, text: '= ' + (a - b) }; }
      else if (t === 1) { ans = a - b; op = neg(a) + ' − ' + neg(b);
        steps = [b < 0 ? 'Subtracting a negative is adding: ' + neg(a) + ' + ' + -b + '.' : 'Start at ' + a + ' and move ' + b + ' left.', '= ' + ans];
        trap = { i: 1, text: '= ' + (a + b) }; }
      else if (t === 2) { a = ri(-12, 12) || -3; b = ri(-12, 12) || 4; ans = a * b; op = neg(a) + ' × ' + neg(b);
        steps = ['Multiply the numbers: ' + Math.abs(a) + ' × ' + Math.abs(b) + ' = ' + Math.abs(ans) + '.', (a < 0) === (b < 0) ? 'Same signs → positive.' : 'Different signs → negative.', '= ' + ans];
        trap = { i: 1, text: (a < 0) === (b < 0) ? 'Two negatives → negative.' : 'Different signs → positive.' }; }
      else { b = ri(-12, 12) || 3; var qn = ri(-12, 12) || -2; a = b * qn; ans = qn; op = neg(a) + ' ÷ ' + neg(b);
        steps = ['Divide the numbers: ' + Math.abs(a) + ' ÷ ' + Math.abs(b) + ' = ' + Math.abs(qn) + '.', (a < 0) === (b < 0) ? 'Same signs → positive.' : 'Different signs → negative.', '= ' + ans];
        trap = { i: 1, text: 'The sign of the first number decides.' }; }
      return { kind: 'num', q: 'Work out ' + op + '.', a: String(ans), steps: steps, trap: trap };
    },
    mission: 'Look up the temperatures of 5 cold cities today (or use a family member’s phone weather app). Order them, and find the difference between the warmest and coldest. Snap your page.',
    create: 'Write a short story about a lift in a building with basements (−1, −2, −3). Each trip is an integer sum!',
    teach: 'Teach someone at home why 5 − (−3) = 8 using a number line drawn on paper.',
    mindmap: 'Middle: INTEGERS. Branches: number line, adding, subtracting a negative, multiplying, dividing, the sign rules.'
  });

  T.push({ id: 'm-frac-ops', subject: 'math', band: 'B', icon: '🍰', name: 'All Four Operations with Fractions & Mixed Numbers',
    video: 'dividing fractions mixed numbers multiply divide',
    lesson: [
      { t: 'Mixed numbers → improper fractions', b: 'Multiply the whole number by the bottom and add the top.', ex: '2{1/3} = {7/3}' },
      { t: 'Dividing by a fraction', b: 'Keep the first, change ÷ to ×, flip the second (its reciprocal).', ex: '{3/4} ÷ {1/2} = {3/4} × {2/1} = {6/4} = 1{1/2}' },
      { t: 'Simplify before you multiply', b: 'Cancel a top with any bottom to keep numbers small.', ex: '{4/9} × {3/8} = {1/3} × {1/2} = {1/6}' }
    ],
    ideas: { yes: ['To divide by a fraction, multiply by its reciprocal.', '2{1/3} = {7/3}.', 'You can cancel a top with a bottom before multiplying.', 'Dividing by {1/2} doubles a number.'],
      no: ['To divide fractions, divide the tops and keep the bottom.', '2{1/2} × 2 = 4{1/2}.'] },
    flash: [['3{1/4} as improper', '{13/4}'], ['Reciprocal of {2/5}', '{5/2}'], ['{2/3} ÷ {4/9}', '1{1/2}'], ['6 ÷ {1/2}', '12'], ['1{1/2} × 1{1/3}', '2'], ['KCF', 'Keep, Change, Flip']],
    gen: function () {
      var a = fr(ri(1, 9), ri(2, 6)), b = fr(ri(1, 9), ri(2, 6)), t = ri(0, 3), ans, sym;
      if (t === 0) { ans = fr(a.p * b.q, a.q * b.p); sym = ' ÷ ';
        return { kind: 'num', simplest: true, q: 'Work out ' + mixed(a) + sym + mixed(b) + '. Give your answer as a fraction or mixed number in its simplest form.', a: fs(ans),
          steps: ['Write as improper fractions: ' + fm(a) + ' ÷ ' + fm(b) + '.', 'Keep, change, flip: ' + fm(a) + ' × {' + b.q + '/' + b.p + '}.', '= ' + fm(ans) + (ans.p > ans.q && ans.q > 1 ? ' = ' + mixed(ans) : '')],
          trap: { i: 1, text: 'Flip the first one: {' + a.q + '/' + a.p + '} × ' + fm(b) + '.' } };
      }
      if (t === 1) { ans = fr(a.p * b.p, a.q * b.q);
        return { kind: 'num', simplest: true, q: 'Work out ' + mixed(a) + ' × ' + mixed(b) + '. Give your answer in its simplest form.', a: fs(ans),
          steps: ['Write as improper fractions: ' + fm(a) + ' × ' + fm(b) + '.', 'Multiply tops and bottoms: {' + a.p * b.p + '/' + a.q * b.q + '}.', '= ' + fm(ans) + (ans.p > ans.q && ans.q > 1 ? ' = ' + mixed(ans) : '')],
          trap: { i: 0, text: 'Multiply the whole numbers and the fractions separately.' } };
      }
      var s = t === 2; if (!s && a.p * b.q < b.p * a.q) { var tt = a; a = b; b = tt; }
      var L = lcm(a.q, b.q); ans = fr(s ? a.p * L / a.q + b.p * L / b.q : a.p * L / a.q - b.p * L / b.q, L);
      if (ans.p === 0) return this.gen();
      return { kind: 'num', simplest: true, q: 'Work out ' + mixed(a) + (s ? ' + ' : ' − ') + mixed(b) + '. Give your answer in its simplest form.', a: fs(ans),
        steps: ['Write as improper fractions with denominator ' + L + '.', '{' + a.p * L / a.q + '/' + L + '}' + (s ? ' + ' : ' − ') + '{' + b.p * L / b.q + '/' + L + '}', '= ' + fm(ans) + (ans.p > ans.q && ans.q > 1 ? ' = ' + mixed(ans) : '')],
        trap: { i: 1, text: 'Add the denominators too.' } };
    },
    mission: 'A recipe serves 4. Rewrite it for 6 people and for 2 people (every amount × {3/2} or ÷ 2). Use a real recipe with fractions. Snap your page.',
    create: 'Write a rap for “Keep, Change, Flip”: why does dividing by {1/2} double a number?',
    teach: 'Teach someone at home 2{1/4} ÷ {3/8} with every step written.',
    mindmap: 'Middle: FRACTION OPERATIONS. Branches: mixed ↔ improper, +, −, ×, ÷ (KCF), cancelling, checking.'
  });

  T.push({ id: 'm-decimal-ops', subject: 'math', band: 'B', icon: '💰', name: 'Multiplying & Dividing Decimals',
    video: 'multiplying dividing decimals',
    lesson: [
      { t: 'Multiplying decimals', b: 'Multiply as if there were no points. Count the decimal places in both numbers. Put that many places in the answer.', ex: '3.2 × 5.4: 32 × 54 = 1728 → 2 places → 17.28' },
      { t: '× and ÷ by 10, 100, 1000', b: 'Digits move left (×) or right (÷) one place for each zero.', ex: '6.85 × 100 = 685, 84.6 ÷ 100 = 0.846' },
      { t: 'Dividing by a decimal', b: 'Multiply both numbers by 10 (or 100) until you divide by a whole number.', ex: '27.36 ÷ 3.6 = 273.6 ÷ 36 = 7.6' }
    ],
    ideas: { yes: ['3.2 × 5.4 has 2 decimal places in its answer.', 'Multiplying by 100 moves digits two places left.', '27.36 ÷ 3.6 = 273.6 ÷ 36.', 'Multiplying by 0.5 halves a number.'],
      no: ['Multiplying always makes a number bigger.', '0.3 × 0.2 = 0.6.'] },
    flash: [['0.3 × 0.2', '0.06'], ['4.6 × 8', '36.8'], ['6.85 × 100', '685'], ['9.15 ÷ 0.03', '305'], ['18.24 ÷ 4', '4.56'], ['How many places in 1.2 × 0.15?', '3']],
    gen: function () {
      var t = ri(0, 2);
      if (t === 0) { var a = ri(11, 99) / 10, b = ri(11, 99) / 10;
        return { kind: 'num', q: 'Work out ' + a + ' × ' + b + '.', a: dec(a * b, 2),
          steps: ['Ignore the points: ' + a * 10 + ' × ' + b * 10 + ' = ' + Math.round(a * b * 100) + '.', 'There are 2 decimal places altogether.', '= ' + dec(a * b, 2)],
          trap: { i: 1, text: 'There is 1 decimal place, the same as each number.' } }; }
      if (t === 1) { var p = pick([10, 100, 1000]), x = ri(101, 9999) / 100, m = Math.random() < 0.5;
        var ans = m ? x * p : x / p;
        return { kind: 'num', q: 'Work out ' + x + (m ? ' × ' : ' ÷ ') + comma(p) + '.', a: dec(ans, 5),
          steps: [(m ? 'Multiplying' : 'Dividing') + ' by ' + comma(p) + ' moves the digits ' + (String(p).length - 1) + ' places ' + (m ? 'left' : 'right') + '.', '= ' + dec(ans, 5)],
          trap: { i: 0, text: (m ? 'Multiplying' : 'Dividing') + ' by ' + comma(p) + ' moves the digits ' + (String(p).length - 1) + ' places ' + (m ? 'right' : 'left') + '.' } }; }
      var d = ri(2, 9) / 10, qn = ri(12, 99) / 10, n = +(d * qn).toFixed(2);
      return { kind: 'num', q: 'Work out ' + n + ' ÷ ' + d + '.', a: dec(qn, 2),
        steps: ['Multiply both by 10 so you divide by a whole number: ' + dec(n * 10, 2) + ' ÷ ' + d * 10 + '.', '= ' + dec(qn, 2)],
        trap: { i: 0, text: 'Multiply only the first number by 10: ' + dec(n * 10, 2) + ' ÷ ' + d + '.' } };
    },
    mission: 'Go through a shopping bill: check 3 lines by multiplying the price by the quantity (like 2.5 kg × ₹48.60). Did the shop get it right? Snap your working.',
    create: 'Write a story where the decimal point in 0.3 × 0.2 jumps to the wrong place and chaos follows.',
    teach: 'Teach someone at home why 0.3 × 0.2 = 0.06 (hint: {3/10} × {2/10}).',
    mindmap: 'Middle: × ÷ DECIMALS. Branches: counting places, ×10/100/1000, dividing by a decimal, estimating, money.'
  });

  T.push({ id: 'm-percent', subject: 'math', band: 'B', icon: '💯', name: 'Percentages',
    video: 'percentages of amounts percentage increase decrease',
    lesson: [
      { t: 'Per cent means “out of 100”', b: '45% = {45/100} = 0.45.', ex: '25% = {1/4}, 50% = {1/2}, 10% = {1/10}' },
      { t: 'Percentage of an amount', b: 'Find 10% (divide by 10) or 1% (divide by 100), then build up.', ex: '35% of 80: 10% = 8, so 30% = 24, 5% = 4 → 28' },
      { t: 'Increase and decrease', b: 'Find the percentage, then add it (increase) or take it away (discount).', ex: '₹600 with 15% off: 15% = 90 → ₹510' }
    ],
    ideas: { yes: ['Per cent means out of 100.', '10% of a number is the number divided by 10.', '25% is the same as a quarter.', 'A 20% discount on ₹500 saves ₹100.'],
      no: ['50% of 30 is 50 − 30.', 'A 10% increase then a 10% decrease gets you back where you started.'] },
    flash: [['10% of 360', '36'], ['25% as a fraction', '{1/4}'], ['15% of 200', '30'], ['{3/5} as a %', '60%'], ['₹800 with 25% off', '₹600'], ['Per cent means…', 'Out of 100']],
    gen: function () {
      var t = ri(0, 3);
      if (t === 0) { var p = pick([5, 10, 15, 20, 25, 30, 40, 45, 60, 75]), n = pick([40, 60, 80, 120, 160, 200, 240, 300, 360, 400, 500, 640]);
        return { kind: 'num', q: 'What is ' + p + '% of ' + n + '?', a: dec(p * n / 100),
          steps: ['10% of ' + n + ' = ' + n / 10 + '.', p + '% = ' + p / 10 + ' × ' + n / 10 + '.', '= ' + dec(p * n / 100)],
          trap: { i: 0, text: '10% of ' + n + ' = ' + n * 10 + '.' } }; }
      if (t === 1) { var tot = pick([20, 25, 40, 50, 80, 200]), part = tot / pick([2, 4, 5, 10]) * ri(1, 3);
        if (part >= tot) part = tot / 4;
        return { kind: 'num', q: 'Meera scored ' + part + ' out of ' + tot + '. What percentage is that?', a: dec(part / tot * 100),
          steps: ['Write as a fraction: {' + part + '/' + tot + '}.', 'Multiply by 100: ' + part + ' ÷ ' + tot + ' × 100.', '= ' + dec(part / tot * 100) + '%'],
          trap: { i: 1, text: 'Divide by 100: ' + part + ' ÷ ' + tot + ' ÷ 100.' } }; }
      if (t === 2) { var pr = pick([400, 600, 800, 1200, 1500, 2000]), d = pick([10, 15, 20, 25, 30]);
        return { kind: 'num', q: 'A pair of shoes costs ₹' + comma(pr) + '. There is ' + d + '% off. What is the sale price in ₹?', a: String(pr - pr * d / 100),
          steps: [d + '% of ' + pr + ' = ' + pr * d / 100 + '.', 'Take it away: ' + pr + ' − ' + pr * d / 100 + '.', '= ₹' + comma(pr - pr * d / 100)],
          trap: { i: 1, text: 'Add it on: ' + pr + ' + ' + pr * d / 100 + '.' } }; }
      var f = pick([[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [7, 10], [3, 20], [9, 25], [1, 8]]);
      return { kind: 'num', q: 'Write {' + f[0] + '/' + f[1] + '} as a percentage (just the number).', a: dec(f[0] / f[1] * 100),
        steps: ['Multiply by 100: {' + f[0] + '/' + f[1] + '} × 100.', '= ' + dec(f[0] / f[1] * 100) + '%'],
        trap: { i: 1, text: '= ' + f[0] + f[1] + '%' } };
    },
    mission: 'Find 3 real discounts (an online shop, a newspaper ad, a shop board). Work out the money saved and the final price for each. Which is the best deal? Snap your page.',
    create: 'Write an advert or jingle for a shop sale that uses 3 correct percentage calculations.',
    teach: 'Teach someone at home how to find 35% of 80 in your head using 10% and 5%.',
    mindmap: 'Middle: PERCENT. Branches: meaning, % ↔ fraction ↔ decimal, % of an amount, finding %, increase & discount.'
  });

  T.push({ id: 'm-ratio', subject: 'math', band: 'B', icon: '⚖️', name: 'Ratio & Proportion',
    video: 'ratio sharing in a ratio unitary method',
    lesson: [
      { t: 'What a ratio is', b: 'A ratio compares amounts. Simplify it like a fraction, by dividing both parts by the same number.', ex: '12 : 18 = 2 : 3' },
      { t: 'Sharing in a ratio', b: 'Add the parts, find one part, then multiply.', ex: '₹500 shared 2 : 3 → 5 parts → 1 part = ₹100 → ₹200 and ₹300' },
      { t: 'The unitary method', b: 'Find the value of one, then of as many as you need.', ex: '5 pens cost ₹60 → 1 pen ₹12 → 8 pens ₹96' }
    ],
    ideas: { yes: ['12 : 18 simplifies to 2 : 3.', 'To share in a ratio, first add the parts.', 'If 4 books cost ₹200, one book costs ₹50.', 'The order in a ratio matters.'],
      no: ['3 : 2 means the same as 2 : 3.', 'To share ₹60 in the ratio 1 : 2, give ₹30 each.'] },
    flash: [['Simplify 15 : 25', '3 : 5'], ['Share 40 in 3 : 5', '15 and 25'], ['6 pens ₹90 → 1 pen', '₹15'], ['Ratio of boys:girls with 8 boys, 12 girls', '2 : 3'], ['Step one of sharing', 'Add the parts'], ['10 : 4 simplest', '5 : 2']],
    gen: function () {
      var t = ri(0, 2);
      if (t === 0) { var a = ri(1, 7), b = ri(1, 9); while (gcd(a, b) !== 1 || a === b) b = ri(1, 9); var k = ri(2, 9);
        return { kind: 'ratio', q: 'Simplify the ratio ' + a * k + ' : ' + b * k + '. (Type it like 2:3)', a: a + ':' + b,
          steps: ['The HCF of ' + a * k + ' and ' + b * k + ' is ' + k + '.', 'Divide both parts by ' + k + '.', '= ' + a + ' : ' + b],
          trap: { i: 1, text: 'Divide only the first part by ' + k + '.' } }; }
      if (t === 1) { var p = ri(1, 5), q = ri(1, 5); while (p === q) q = ri(1, 5); var unit = pick([10, 20, 25, 50, 100]), tot = (p + q) * unit;
        return { kind: 'num', q: '₹' + comma(tot) + ' is shared between Arjun and Tara in the ratio ' + p + ' : ' + q + '. How much does Tara get (in ₹)?', a: String(q * unit),
          steps: ['Total parts: ' + p + ' + ' + q + ' = ' + (p + q) + '.', 'One part: ' + tot + ' ÷ ' + (p + q) + ' = ' + unit + '.', 'Tara: ' + q + ' × ' + unit + ' = ₹' + q * unit],
          trap: { i: 1, text: 'One part: ' + tot + ' ÷ ' + q + ' = ' + (tot / q).toFixed(1).replace('.0', '') + '.' } }; }
      var n = ri(3, 8), each = pick([12, 15, 18, 24, 35, 40]), m = ri(2, 12); while (m === n) m = ri(2, 12);
      return { kind: 'num', q: n + ' notebooks cost ₹' + n * each + '. How much do ' + m + ' notebooks cost (in ₹)?', a: String(m * each),
        steps: ['One notebook: ' + n * each + ' ÷ ' + n + ' = ₹' + each + '.', m + ' notebooks: ' + m + ' × ' + each + ' = ₹' + m * each],
        trap: { i: 0, text: 'One notebook: ' + n * each + ' − ' + n + ' = ₹' + (n * each - n) + '.' } };
    },
    mission: 'Make a drink or a snack using a ratio (like 1 part juice to 3 parts water). Make it for 2 people, then work out the amounts for 6. Snap the drink and your page.',
    create: 'Write a story about two pirates sharing treasure in the ratio 3 : 5, where one tries to cheat.',
    teach: 'Teach someone at home how to share ₹600 in the ratio 1 : 2 : 3.',
    mindmap: 'Middle: RATIO. Branches: what a ratio is, simplifying, sharing, unitary method, recipes & maps.'
  });

  T.push({ id: 'm-exponents', subject: 'math', band: 'B', icon: '🚀', name: 'Exponents, Squares & Roots',
    video: 'exponents laws of indices squares square roots',
    lesson: [
      { t: 'Powers', b: 'An exponent tells you how many times to multiply the base by itself.', ex: '2⁵ = 2 × 2 × 2 × 2 × 2 = 32' },
      { t: 'Laws of exponents', b: 'Same base: multiplying → add the powers. Dividing → subtract them. Power of a power → multiply.', ex: '3⁴ × 3² = 3⁶, 5⁷ ÷ 5³ = 5⁴, (2³)² = 2⁶' },
      { t: 'Squares and square roots', b: 'A square root undoes squaring.', ex: '12² = 144, so √144 = 12' }
    ],
    ideas: { yes: ['2⁵ means 2 multiplied by itself 5 times.', 'aᵐ × aⁿ = aᵐ⁺ⁿ.', '√81 = 9.', 'Any number to the power 0 is 1.'],
      no: ['2⁵ = 2 × 5 = 10.', '3⁴ × 3² = 9⁶.'] },
    flash: [['2⁵', '32'], ['√169', '13'], ['3⁴ × 3³', '3⁷'], ['10⁰', '1'], ['(2³)²', '2⁶ = 64'], ['15²', '225']],
    gen: function () {
      var t = ri(0, 2);
      if (t === 0) { var b = ri(2, 5), e = b === 2 ? ri(3, 7) : ri(2, 4);
        return { kind: 'num', q: 'Work out ' + b + '^' + e + ' (' + b + ' to the power ' + e + ').', a: String(Math.pow(b, e)),
          steps: ['Multiply ' + b + ' by itself ' + e + ' times.', Array(e + 1).join(b + ' × ').slice(0, -3) + ' = ' + Math.pow(b, e)],
          trap: { i: 1, text: b + ' × ' + e + ' = ' + b * e } }; }
      if (t === 1) { var n = ri(4, 25);
        return { kind: 'num', q: 'What is the square root of ' + n * n + '?', a: String(n),
          steps: ['Which number times itself makes ' + n * n + '?', n + ' × ' + n + ' = ' + n * n + ', so √' + n * n + ' = ' + n + '.'],
          trap: { i: 1, text: n * n + ' ÷ 2 = ' + n * n / 2 + ', so √' + n * n + ' = ' + n * n / 2 + '.' } }; }
      var base = pick([2, 3, 5, 7, 'a', 'x']), m = ri(2, 9), k = ri(2, 9), mult = Math.random() < 0.5;
      if (!mult && k >= m) { var tt = m; m = k + 1; k = tt > 1 ? Math.min(tt, m - 1) : 1; }
      var ans = mult ? m + k : m - k;
      return { kind: 'num', q: base + '^' + m + (mult ? ' × ' : ' ÷ ') + base + '^' + k + ' = ' + base + '^?   What is the missing power?', a: String(ans),
        steps: ['Same base, so use the law of exponents.', mult ? 'Multiplying: add the powers.' : 'Dividing: subtract the powers.', m + (mult ? ' + ' : ' − ') + k + ' = ' + ans],
        trap: { i: 1, text: mult ? 'Multiplying: multiply the powers.' : 'Dividing: divide the powers.' } };
    },
    mission: 'Fold a sheet of paper in half again and again. Count the layers each time (2, 4, 8…). Write each as a power of 2. How many layers after 10 folds? Snap your table.',
    create: 'Write a story about a rumour that doubles every hour (2¹, 2², 2³…). How many know it by bedtime?',
    teach: 'Teach someone at home why 2³ × 2⁴ = 2⁷ by writing out all the 2s.',
    mindmap: 'Middle: EXPONENTS. Branches: what a power is, laws (×, ÷, power of power, power 0), squares, roots.'
  });

  T.push({ id: 'm-algebra', subject: 'math', band: 'B', icon: '🔤', name: 'Algebraic Expressions',
    video: 'simplifying algebraic expressions like terms substitution',
    lesson: [
      { t: 'Letters stand for numbers', b: '3x means 3 × x. If x = 4, 3x = 12.', ex: '2a + 5 when a = 3: 2 × 3 + 5 = 11' },
      { t: 'Like terms', b: 'Only terms with the same letter part can be added or taken away.', ex: '5x + 3y − 2x + y = 3x + 4y' },
      { t: 'Expanding brackets', b: 'Multiply everything inside the bracket by the number outside.', ex: '4(2x − 3) = 8x − 12' }
    ],
    ideas: { yes: ['3x means 3 times x.', '5x and 2x are like terms.', '4(x + 2) = 4x + 8.', 'If x = 5, then x² = 25.'],
      no: ['3x + 2y = 5xy.', '4(x + 2) = 4x + 2.'] },
    flash: [['Simplify 7a − 2a + a', '6a'], ['3(x + 4)', '3x + 12'], ['2x + 3 when x = 5', '13'], ['Like terms?', 'Same letter part'], ['x² when x = −3', '9'], ['5p + 2q − 3p', '2p + 2q']],
    gen: function () {
      var t = ri(0, 2);
      if (t === 0) { var a = ri(2, 9), b = ri(1, 15), x = ri(-5, 9) || 2, s = Math.random() < 0.5;
        var ans = a * x + (s ? -b : b);
        return { kind: 'num', q: 'Find the value of ' + a + 'x ' + (s ? '− ' : '+ ') + b + ' when x = ' + x + '.', a: String(ans),
          steps: ['Put ' + x + ' in place of x: ' + a + ' × ' + neg(x) + (s ? ' − ' : ' + ') + b + '.', '= ' + a * x + (s ? ' − ' : ' + ') + b, '= ' + ans],
          trap: { i: 0, text: 'Put ' + x + ' next to ' + a + ': ' + a + '' + Math.abs(x) + (s ? ' − ' : ' + ') + b + '.' } }; }
      if (t === 1) { var p = ri(2, 9), q = ri(1, 8), r = ri(2, 9), u = ri(1, 8);
        var ra = (p - q) + 'x + ' + (r + u) + 'y';
        var right = (p - q === 1 ? '' : p - q === -1 ? '−' : p - q) + 'x + ' + (r + u) + 'y';
        if (p - q === 0) right = (r + u) + 'y';
        return { kind: 'choice', q: 'Simplify ' + p + 'x + ' + r + 'y − ' + q + 'x + ' + u + 'y', opts: opts(right, [(p + q) + 'x + ' + (r + u) + 'y', (p - q + r + u) + 'xy', (p - q) + 'x + ' + (r - u) + 'y']), a: right,
          steps: ['Group the like terms: (' + p + 'x − ' + q + 'x) + (' + r + 'y + ' + u + 'y).', '= ' + right],
          trap: { i: 1, text: '= ' + (p - q + r + u) + 'xy' } }; }
      var m = ri(2, 9), c = ri(1, 9), d = ri(1, 9), sg = Math.random() < 0.5;
      var good = m * c + 'x ' + (sg ? '− ' : '+ ') + m * d;
      return { kind: 'choice', q: 'Expand ' + m + '(' + c + 'x ' + (sg ? '− ' : '+ ') + d + ')', opts: opts(good, [m * c + 'x ' + (sg ? '− ' : '+ ') + d, (m + c) + 'x ' + (sg ? '− ' : '+ ') + (m + d), c + 'x ' + (sg ? '− ' : '+ ') + m * d]), a: good,
        steps: ['Multiply each term inside by ' + m + '.', m + ' × ' + c + 'x = ' + m * c + 'x, ' + m + ' × ' + d + ' = ' + m * d + '.', '= ' + good],
        trap: { i: 1, text: m + ' × ' + c + 'x = ' + m * c + 'x, and the ' + d + ' stays as it is.' } };
    },
    mission: 'Write an expression for a real cost: a taxi charges ₹50 plus ₹15 a km (50 + 15k). Work out the fare for 4 trips you or your family really take. Snap your page.',
    create: 'Write a comic where x is a secret agent with a hidden value, and like terms are the only ones allowed in the same team.',
    teach: 'Teach someone at home how to simplify 5x + 3y − 2x + y and expand 4(2x − 3).',
    mindmap: 'Middle: EXPRESSIONS. Branches: letters as numbers, substituting, like terms, simplifying, expanding brackets.'
  });

  T.push({ id: 'm-equations', subject: 'math', band: 'B', icon: '🟰', name: 'Solving Linear Equations',
    video: 'solving linear equations two step both sides',
    lesson: [
      { t: 'Keep it balanced', b: 'An equation is a balance. Whatever you do to one side, do to the other.', ex: 'x + 7 = 12 → take 7 from both sides → x = 5' },
      { t: 'Two steps: undo in reverse', b: 'Undo the adding/subtracting first, then the multiplying/dividing.', ex: '3x − 4 = 11 → 3x = 15 → x = 5' },
      { t: 'Check your answer', b: 'Put your answer back into the equation. Both sides should match.', ex: '3 × 5 − 4 = 11 ✓' }
    ],
    ideas: { yes: ['Do the same thing to both sides.', 'In 3x − 4 = 11, add 4 to both sides first.', 'You can check by putting the answer back in.', 'The opposite of × 3 is ÷ 3.'],
      no: ['In 3x − 4 = 11, divide by 3 first, leaving −4.', 'x + 7 = 12 gives x = 19.'] },
    flash: [['x + 9 = 15', 'x = 6'], ['4x = 28', 'x = 7'], ['2x + 5 = 17', 'x = 6'], ['x/3 = 5', 'x = 15'], ['5x − 3 = 2x + 9', 'x = 4'], ['First rule', 'Same to both sides']],
    gen: function () {
      var t = ri(0, 2), x = ri(-6, 12) || 3;
      if (t === 0) { var a = ri(2, 9), b = ri(1, 20), s = Math.random() < 0.5, c = a * x + (s ? -b : b);
        return { kind: 'num', q: 'Solve ' + a + 'x ' + (s ? '− ' : '+ ') + b + ' = ' + c + '. What is x?', a: String(x),
          steps: [(s ? 'Add ' : 'Take ') + b + (s ? ' to' : ' from') + ' both sides: ' + a + 'x = ' + a * x + '.', 'Divide both sides by ' + a + ': x = ' + x + '.', 'Check: ' + a + ' × ' + neg(x) + (s ? ' − ' : ' + ') + b + ' = ' + c + ' ✓'],
          trap: { i: 0, text: (s ? 'Take ' : 'Add ') + b + (s ? ' from' : ' to') + ' both sides: ' + a + 'x = ' + (s ? c - b : c + b) + '.' } }; }
      if (t === 1) { var m = ri(2, 6), k = ri(1, 9), r = m * (x + k);
        return { kind: 'num', q: 'Solve ' + m + '(x + ' + k + ') = ' + r + '. What is x?', a: String(x),
          steps: ['Divide both sides by ' + m + ': x + ' + k + ' = ' + (x + k) + '.', 'Take ' + k + ' from both sides: x = ' + x + '.'],
          trap: { i: 0, text: 'Expand wrongly: ' + m + 'x + ' + k + ' = ' + r + '.' } }; }
      var p = ri(3, 9), q = ri(1, p - 1), c1 = ri(1, 15), c2 = c1 + (p - q) * x;
      return { kind: 'num', q: 'Solve ' + p + 'x + ' + c1 + ' = ' + q + 'x + ' + c2 + '. What is x?', a: String(x),
        steps: ['Take ' + q + 'x from both sides: ' + (p - q) + 'x + ' + c1 + ' = ' + c2 + '.', 'Take ' + c1 + ' from both sides: ' + (p - q) + 'x = ' + (c2 - c1) + '.', 'Divide by ' + (p - q) + ': x = ' + x + '.'],
        trap: { i: 0, text: 'Add ' + q + 'x to both sides: ' + (p + q) + 'x + ' + c1 + ' = ' + c2 + '.' } };
    },
    mission: 'Make 3 “think of a number” puzzles for your family (“I think of a number, double it, add 7, I get 31”). Solve each with an equation. Snap your page.',
    create: 'Write a story about a weighing scale that must always stay balanced, no matter what the villain adds.',
    teach: 'Teach someone at home how to solve 5x − 3 = 2x + 9, step by step, with a check.',
    mindmap: 'Middle: EQUATIONS. Branches: balance, one step, two steps, brackets, x on both sides, checking.'
  });

  T.push({ id: 'm-angles', subject: 'math', band: 'B', icon: '📏', name: 'Angles & Triangles',
    video: 'angles on a straight line triangle angles vertically opposite',
    lesson: [
      { t: 'Angle facts', b: 'Angles on a straight line add up to 180°. Angles around a point add up to 360°. Vertically opposite angles are equal.', ex: 'If one angle on a line is 115°, the other is 65°.' },
      { t: 'Triangles', b: 'The three angles in a triangle add up to 180°.', ex: '50° + 70° + ? = 180° → 60°' },
      { t: 'Polygons', b: 'Interior angles of a polygon with n sides add up to (n − 2) × 180°.', ex: 'Hexagon: (6 − 2) × 180° = 720°' }
    ],
    ideas: { yes: ['Angles in a triangle add up to 180°.', 'Angles on a straight line add up to 180°.', 'Vertically opposite angles are equal.', 'Angles around a point add up to 360°.'],
      no: ['The angles in a quadrilateral add up to 180°.', 'An obtuse angle is less than 90°.'] },
    flash: [['Straight line', '180°'], ['Around a point', '360°'], ['Triangle', '180°'], ['Quadrilateral', '360°'], ['Pentagon interior sum', '540°'], ['Obtuse means', 'Between 90° and 180°']],
    gen: function () {
      var t = ri(0, 3);
      if (t === 0) { var a = ri(25, 110), b = ri(20, 150 - a);
        return { kind: 'num', q: 'Two angles of a triangle are ' + a + '° and ' + b + '°. What is the third angle (in degrees)?', a: String(180 - a - b),
          steps: ['Angles in a triangle add up to 180°.', '180 − ' + a + ' − ' + b + ' = ' + (180 - a - b) + '°'],
          trap: { i: 0, text: 'Angles in a triangle add up to 360°.' } }; }
      if (t === 1) { var c = ri(15, 165);
        return { kind: 'num', q: 'Two angles sit together on a straight line. One is ' + c + '°. What is the other (in degrees)?', a: String(180 - c),
          steps: ['Angles on a straight line add up to 180°.', '180 − ' + c + ' = ' + (180 - c) + '°'],
          trap: { i: 0, text: 'Angles on a straight line add up to 90°.' } }; }
      if (t === 2) { var x1 = ri(60, 130), x2 = ri(40, 120), x3 = ri(30, 360 - x1 - x2 - 30);
        return { kind: 'num', q: 'Four angles meet at a point: ' + x1 + '°, ' + x2 + '°, ' + x3 + '° and one more. What is the last angle (in degrees)?', a: String(360 - x1 - x2 - x3),
          steps: ['Angles around a point add up to 360°.', '360 − ' + x1 + ' − ' + x2 + ' − ' + x3 + ' = ' + (360 - x1 - x2 - x3) + '°'],
          trap: { i: 0, text: 'Angles around a point add up to 180°.' } }; }
      var n = ri(5, 10), names = { 5: 'pentagon', 6: 'hexagon', 7: 'heptagon', 8: 'octagon', 9: 'nonagon', 10: 'decagon' };
      return { kind: 'num', q: 'What do the interior angles of a ' + names[n] + ' (' + n + ' sides) add up to (in degrees)?', a: String((n - 2) * 180),
        steps: ['Use (n − 2) × 180°.', '(' + n + ' − 2) × 180 = ' + (n - 2) + ' × 180', '= ' + (n - 2) * 180 + '°'],
        trap: { i: 0, text: 'Use n × 180°.' } };
    },
    mission: 'Find 5 angles at home (a door opening, scissors, a clock’s hands, a roof). Estimate each, then measure with a protractor or a paper-folded right angle. Snap your page.',
    create: 'Write a story where three angles must share 180° between them like a pizza. One is very greedy!',
    teach: 'Teach someone at home why a triangle’s angles add up to 180°: tear the corners off a paper triangle and line them up.',
    mindmap: 'Middle: ANGLES. Branches: types of angle, straight line, around a point, vertically opposite, triangles, polygons.'
  });

  T.push({ id: 'm-area-volume', subject: 'math', band: 'B', icon: '📦', name: 'Area of Shapes & Volume',
    video: 'area of triangle parallelogram trapezium volume of cuboid',
    lesson: [
      { t: 'Triangles and parallelograms', b: 'Parallelogram: base × height. Triangle: half of base × height.', ex: 'Triangle, base 10, height 6: ½ × 10 × 6 = 30 cm²' },
      { t: 'Trapeziums and circles', b: 'Trapezium: ½ × (a + b) × h. Circle: π × r² (use π = {22/7}).', ex: 'Circle, r = 7: {22/7} × 7 × 7 = 154 cm²' },
      { t: 'Volume of a cuboid', b: 'Volume = length × width × height, in cubic units.', ex: '5 × 4 × 3 = 60 cm³' }
    ],
    ideas: { yes: ['A triangle’s area is half its base times its height.', 'Volume is measured in cubic units like cm³.', 'The height must be at right angles to the base.', 'The area of a circle is πr².'],
      no: ['A triangle’s area is base × height.', 'The volume of a cuboid is length + width + height.'] },
    flash: [['Triangle area', '½ × b × h'], ['Trapezium area', '½ (a + b) h'], ['Cuboid volume', 'l × w × h'], ['Circle area, r = 7', '154 cm²'], ['Cube with side 4: volume', '64 cm³'], ['Parallelogram area', 'b × h']],
    gen: function () {
      var t = ri(0, 3);
      if (t === 0) { var b = ri(3, 20) * 2, h = ri(3, 15);
        return { kind: 'num', q: 'A triangle has a base of ' + b + ' cm and a height of ' + h + ' cm. What is its area (in cm²)?', a: String(b * h / 2),
          steps: ['Area = ½ × base × height.', '½ × ' + b + ' × ' + h, '= ' + b * h / 2 + ' cm²'],
          trap: { i: 0, text: 'Area = base × height.' } }; }
      if (t === 1) { var a1 = ri(3, 12), b1 = ri(a1 + 1, 20), h1 = ri(2, 10) * 2;
        return { kind: 'num', q: 'A trapezium has parallel sides of ' + a1 + ' cm and ' + b1 + ' cm and a height of ' + h1 + ' cm. What is its area (in cm²)?', a: String((a1 + b1) * h1 / 2),
          steps: ['Area = ½ × (a + b) × h.', '½ × (' + a1 + ' + ' + b1 + ') × ' + h1, '= ' + (a1 + b1) * h1 / 2 + ' cm²'],
          trap: { i: 1, text: '½ × ' + a1 + ' × ' + b1 + ' × ' + h1 } }; }
      if (t === 2) { var l = ri(2, 15), w = ri(2, 10), hh = ri(2, 10);
        return { kind: 'num', q: 'A box is ' + l + ' cm long, ' + w + ' cm wide and ' + hh + ' cm tall. What is its volume (in cm³)?', a: String(l * w * hh),
          steps: ['Volume = length × width × height.', l + ' × ' + w + ' × ' + hh, '= ' + l * w * hh + ' cm³'],
          trap: { i: 0, text: 'Volume = length + width + height.' } }; }
      var r = pick([7, 14, 21, 28, 35]);
      return { kind: 'num', q: 'A circle has a radius of ' + r + ' cm. Using π = 22/7, what is its area (in cm²)?', a: String(22 * r * r / 7),
        steps: ['Area = π × r².', '{22/7} × ' + r + ' × ' + r, '= ' + 22 * r * r / 7 + ' cm²'],
        trap: { i: 0, text: 'Area = 2 × π × r.' } };
    },
    mission: 'Find 3 boxes at home (cereal, shoes, a cupboard). Measure them and work out each volume. Which holds the most? Then measure a round plate and find its area. Snap your page.',
    create: 'Write a story where shapes enter a contest for the biggest area, each with their own formula as their superpower.',
    teach: 'Teach someone at home why a triangle is half a rectangle by cutting a paper rectangle along its diagonal.',
    mindmap: 'Middle: AREA & VOLUME. Branches: rectangle, parallelogram, triangle, trapezium, circle, cuboid & cube.'
  });

  T.push({ id: 'm-data', subject: 'math', band: 'B', icon: '📊', name: 'Data: Mean, Median, Mode & Range',
    video: 'mean median mode range',
    lesson: [
      { t: 'Mean', b: 'Add all the values and divide by how many there are.', ex: '4, 7, 9, 12, 8 → 40 ÷ 5 = 8' },
      { t: 'Median and mode', b: 'Median: the middle value once the list is in order (two middles → halfway). Mode: the value that appears most.', ex: '3, 5, 5, 8, 10 → median 5, mode 5' },
      { t: 'Range', b: 'The biggest value minus the smallest. It shows how spread out the data is.', ex: '3, 5, 5, 8, 10 → 10 − 3 = 7' }
    ],
    ideas: { yes: ['You must put the numbers in order to find the median.', 'The mode is the value that appears most often.', 'Range = biggest − smallest.', 'The mean is the total divided by how many values.'],
      no: ['The median is the middle number in the list as it is written.', 'The range is the biggest number.'] },
    flash: [['Mean of 2, 4, 6, 8', '5'], ['Median of 7, 1, 4', '4'], ['Mode of 3, 6, 6, 2', '6'], ['Range of 12, 5, 9', '7'], ['Median of 2, 4, 6, 8', '5'], ['Mean formula', 'Total ÷ how many']],
    gen: function () {
      var n = pick([5, 5, 6, 7]), vals = [], i; for (i = 0; i < n; i++) vals.push(ri(1, 30));
      var t = ri(0, 3), sorted = vals.slice().sort(function (a, b) { return a - b; });
      if (t === 0) { var sum = vals.reduce(function (a, b) { return a + b; }, 0); var adj = sum % n; vals[0] += n - adj === n ? 0 : n - adj; sum = vals.reduce(function (a, b) { return a + b; }, 0);
        return { kind: 'num', q: 'Find the mean of: ' + vals.join(', '), a: String(sum / n),
          steps: ['Add them: ' + vals.join(' + ') + ' = ' + sum + '.', 'Divide by how many (' + n + '): ' + sum + ' ÷ ' + n + ' = ' + sum / n + '.'],
          trap: { i: 1, text: 'Divide by the biggest value: ' + sum + ' ÷ ' + Math.max.apply(null, vals) + '.' } }; }
      if (t === 1) { var med = n % 2 ? sorted[(n - 1) / 2] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2;
        return { kind: 'num', q: 'Find the median of: ' + vals.join(', '), a: dec(med),
          steps: ['Put them in order: ' + sorted.join(', ') + '.', n % 2 ? 'The middle value is ' + med + '.' : 'Two middle values: ' + sorted[n / 2 - 1] + ' and ' + sorted[n / 2] + ', halfway is ' + dec(med) + '.'],
          trap: { i: 0, text: 'Keep them as they are: ' + vals.join(', ') + '.' } }; }
      if (t === 2) { var m = pick(vals); vals.push(m); vals.push(m); vals = shuffle(vals);
        return { kind: 'num', q: 'Find the mode of: ' + vals.join(', '), a: String(m),
          steps: ['Count how often each value appears.', m + ' appears the most, so the mode is ' + m + '.'],
          trap: { i: 1, text: 'The middle value is the mode.' } }; }
      var big = sorted[n - 1], small = sorted[0];
      return { kind: 'num', q: 'Find the range of: ' + vals.join(', '), a: String(big - small),
        steps: ['Biggest: ' + big + ', smallest: ' + small + '.', big + ' − ' + small + ' = ' + (big - small)],
        trap: { i: 1, text: 'The range is the biggest: ' + big + '.' } };
    },
    mission: 'Collect real data: the minutes each person in your family spends on screens in a day, or the temperatures for a week. Find the mean, median, mode and range. Snap your table.',
    create: 'Write a story where Mean, Median and Mode are three siblings who each describe the family “average” differently.',
    teach: 'Teach someone at home how to find the mean, median, mode and range of their shoe sizes or ages.',
    mindmap: 'Middle: AVERAGES. Branches: mean, median, mode, range, when to use which, real data.'
  });

  /* ---------- More topics: Singapore Maths bar models (Grades 3+) and Grades 7–8 ---------- */

  T.push({ id: 'm-bar-models', subject: 'math', band: 'A', icon: '📊', name: 'Word Problems with Bar Models',
    video: 'singapore math bar model word problems',
    lesson: [
      { t: 'Draw it before you solve it', b: 'Read the problem, then draw bars for the amounts: one bar for each thing. Longer bar, bigger amount. Mark what you know and put a ? on what you need.', ex: 'Riya has 45 stickers and Sam has 28. A long bar for 45, a shorter bar for 28, and a ? on the gap: 45 − 28 = 17 more.' },
      { t: 'Part-whole bars', b: 'When parts make a whole, draw one bar split into parts. Whole = parts added. A missing part = whole − the parts you know.', ex: '120 children, 65 are girls: the bar is 120, one part is 65, the other part is 120 − 65 = 55 boys.' },
      { t: 'Units: equal boxes', b: 'When one amount is “3 times” another, draw it as 3 equal boxes (units) next to 1 box. Find what 1 unit is worth, then everything else.', ex: 'Ali has 3 times as many marbles as Ben. Together they have 48. 4 units = 48, so 1 unit = 12. Ben has 12, Ali has 36.' }
    ],
    ideas: { yes: ['A bar model shows the amounts in a problem as bars you can compare.', 'In a part-whole model, the whole is all the parts added together.', 'If A is 3 times B, A is drawn as 3 units and B as 1 unit.', 'You find the value of 1 unit first, then the rest.'],
      no: ['In a comparison bar model, the difference is found by adding the two bars.', 'If A has 3 times as many as B and together they have 40, then B has 10 and A has 30.'] },
    flash: [['Whole = ?', 'All the parts added'], ['Missing part = ?', 'Whole − known parts'], ['“How many more?”', 'Bigger − smaller'], ['A is 4 times B, total 50: 1 unit?', '10'], ['5 units = 85, 1 unit = ?', '17'], ['First step in a word problem?', 'Draw the bars']],
    gen: function () {
      var t = ri(0, 3), names = pick([['Asha', 'Ben'], ['Ravi', 'Mia'], ['Kiran', 'Leo'], ['Zara', 'Om']]), things = pick(['stickers', 'marbles', 'beads', 'stamps', 'cards']);
      if (t === 0) { var w = ri(120, 900), p1 = ri(20, w - 40);
        return { kind: 'num', q: 'A box has ' + w + ' ' + things + '. ' + p1 + ' are red and the rest are blue. How many are blue?', a: String(w - p1),
          steps: ['Part-whole bar: the whole is ' + w + ', one part (red) is ' + p1 + '.', 'Blue = whole − red = ' + w + ' − ' + p1 + '.', '= ' + (w - p1)],
          trap: { i: 1, text: 'Blue = whole + red = ' + w + ' + ' + p1 + '.' } }; }
      if (t === 1) { var a = ri(150, 800), d = ri(25, 140), b = a - d;
        return { kind: 'num', q: names[0] + ' has ' + a + ' ' + things + '. ' + names[1] + ' has ' + d + ' fewer. How many do they have altogether?', a: String(a + b),
          steps: ['Comparison bars: ' + names[0] + ' ' + a + ', ' + names[1] + ' is shorter by ' + d + '.', names[1] + ' has ' + a + ' − ' + d + ' = ' + b + '.', 'Altogether: ' + a + ' + ' + b + ' = ' + (a + b)],
          trap: { i: 1, text: names[1] + ' has ' + a + ' + ' + d + ' = ' + (a + d) + '.' } }; }
      if (t === 2) { var k = ri(2, 6), u = ri(6, 40), tot = (k + 1) * u;
        return { kind: 'num', q: names[0] + ' has ' + k + ' times as many ' + things + ' as ' + names[1] + '. Together they have ' + tot + '. How many does ' + names[0] + ' have?', a: String(k * u),
          steps: [names[0] + ' = ' + k + ' units, ' + names[1] + ' = 1 unit: ' + (k + 1) + ' units in all.', (k + 1) + ' units = ' + tot + ', so 1 unit = ' + tot + ' ÷ ' + (k + 1) + ' = ' + u + '.', names[0] + ' = ' + k + ' × ' + u + ' = ' + (k * u)],
          trap: { i: 1, text: k + ' units = ' + tot + ', so 1 unit = ' + tot + ' ÷ ' + k + ' = ' + dec(tot / k, 2) + '.' } }; }
      var u2 = ri(5, 30), more = ri(2, 4), big = u2 * more, diff = big - u2;
      return { kind: 'num', q: names[0] + ' has ' + more + ' times as many ' + things + ' as ' + names[1] + '. ' + names[0] + ' has ' + diff + ' more than ' + names[1] + '. How many does ' + names[1] + ' have?', a: String(u2),
        steps: [names[0] + ' = ' + more + ' units, ' + names[1] + ' = 1 unit: the difference is ' + (more - 1) + ' unit' + (more > 2 ? 's' : '') + '.', (more - 1) + ' unit' + (more > 2 ? 's' : '') + ' = ' + diff + ', so 1 unit = ' + diff + ' ÷ ' + (more - 1) + ' = ' + u2 + '.', names[1] + ' has ' + u2 + '.'],
        trap: { i: 0, text: names[0] + ' = ' + more + ' units, ' + names[1] + ' = 1 unit: the difference is ' + more + ' units.' } };
    },
    mission: 'Find two real amounts at home to compare (rice and dal in the kitchen, pages in two books, ages in your family). Write a word problem about them, draw the bar model and solve it. Snap your page.',
    create: 'Make a comic where Bar the Builder solves a tricky word problem by drawing bars, step by step.',
    teach: 'Teach someone at home to solve “A has 3 times as many as B; together 48” with a bar model of equal units.',
    mindmap: 'Middle: BAR MODELS. Branches: part-whole, comparison (more / fewer), units (times as many), finding 1 unit, checking the answer.'
  });

  T.push({ id: 'm-pythagoras', subject: 'math', band: 'B', icon: '📐', name: 'Pythagoras’ Theorem',
    video: 'pythagoras theorem finding missing side',
    lesson: [
      { t: 'Only in right-angled triangles', b: 'The longest side, opposite the right angle, is the hypotenuse (c). The other two sides are a and b.', ex: 'In a triangle with sides 3, 4 and 5 cm and a right angle, 5 cm is the hypotenuse.' },
      { t: 'a² + b² = c²', b: 'Square the two shorter sides and add: that equals the hypotenuse squared. Draw squares on each side and the two small squares fill the big one.', ex: '6² + 8² = 36 + 64 = 100, so c = √100 = 10.' },
      { t: 'A shorter side', b: 'To find a shorter side, take away: a² = c² − b².', ex: 'c = 13, b = 5: a² = 169 − 25 = 144, so a = 12.' }
    ],
    ideas: { yes: ['Pythagoras’ theorem only works in right-angled triangles.', 'The hypotenuse is the longest side.', 'To find a shorter side, you subtract the squares.', 'A 5, 12, 13 triangle has a right angle.'],
      no: ['If the shorter sides are 3 and 4, the hypotenuse is 7.', 'You add the squares when finding a shorter side.'] },
    flash: [['a² + b² = ?', 'c²'], ['Hypotenuse?', 'Longest side, opposite the right angle'], ['3, 4, ?', '5'], ['5, ?, 13', '12'], ['√144', '12'], ['Shorter side formula', 'a² = c² − b²']],
    gen: function () {
      var tr = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [6, 8, 10], [9, 12, 15], [20, 21, 29], [9, 40, 41]]), k = pick([1, 1, 2, 3]);
      var a = tr[0] * k, b = tr[1] * k, c = tr[2] * k;
      if (Math.random() < 0.5) return { kind: 'num', q: 'A right-angled triangle has shorter sides ' + a + ' cm and ' + b + ' cm. How long is the hypotenuse?', a: String(c),
        steps: ['c² = ' + a + '² + ' + b + '²', '= ' + a * a + ' + ' + b * b + ' = ' + (a * a + b * b), 'c = √' + (a * a + b * b) + ' = ' + c + ' cm'],
        trap: { i: 0, text: 'c = ' + a + ' + ' + b + ' = ' + (a + b) } };
      return { kind: 'num', q: 'A right-angled triangle has hypotenuse ' + c + ' cm and one side ' + b + ' cm. How long is the other side?', a: String(a),
        steps: ['a² = ' + c + '² − ' + b + '²', '= ' + c * c + ' − ' + b * b + ' = ' + (c * c - b * b), 'a = √' + (c * c - b * b) + ' = ' + a + ' cm'],
        trap: { i: 0, text: 'a² = ' + c + '² + ' + b + '²' } };
    },
    mission: 'Measure a real right angle at home: a table corner, a door frame or a book. Measure the two sides and the diagonal. Check a² + b² = c² with your numbers (it’ll be close, not exact). Snap your page.',
    create: 'Write a rap or song about the hypotenuse being the longest side, with the 3-4-5 triangle as the chorus.',
    teach: 'Teach someone at home a² + b² = c² with a 6-8-10 triangle, then ask them to find the missing side of a 5-?-13 triangle.',
    mindmap: 'Middle: PYTHAGORAS. Branches: right angle, hypotenuse, a² + b² = c², finding a shorter side, famous triples, real uses (ladders, screens).'
  });

  T.push({ id: 'm-speed', subject: 'math', band: 'B', icon: '🚗', name: 'Speed, Distance & Time',
    video: 'speed distance time problems',
    lesson: [
      { t: 'The three formulas', b: 'Speed = distance ÷ time. Distance = speed × time. Time = distance ÷ speed.', ex: 'A car goes 180 km in 3 h: speed = 180 ÷ 3 = 60 km/h.' },
      { t: 'Watch the units', b: 'km/h needs hours. Change minutes to hours first: divide by 60.', ex: '30 minutes = 0.5 h, so 40 km/h for 30 min is 40 × 0.5 = 20 km.' },
      { t: 'Average speed', b: 'Average speed = total distance ÷ total time (not the average of the speeds).', ex: '100 km in 2 h, then 50 km in 1 h: 150 km ÷ 3 h = 50 km/h.' }
    ],
    ideas: { yes: ['Speed = distance ÷ time.', 'Distance = speed × time.', '45 minutes is 0.75 hours.', 'Average speed is total distance ÷ total time.'],
      no: ['Time = speed ÷ distance.', 'Driving at 60 km/h for 1 hour, then 40 km/h for 2 hours, gives an average speed of 50 km/h.'] },
    flash: [['Speed =', 'Distance ÷ time'], ['Distance =', 'Speed × time'], ['Time =', 'Distance ÷ speed'], ['20 minutes in hours', '{1/3} h'], ['90 km in 1.5 h', '60 km/h'], ['Average speed', 'Total distance ÷ total time']],
    gen: function () {
      var t = ri(0, 3), sp = pick([30, 40, 45, 48, 50, 60, 72, 80, 90]), hrs = pick([0.5, 1.5, 2, 2.5, 3, 4]);
      if (t === 0) { var dist = sp * hrs; return { kind: 'num', q: 'A bus travels ' + dec(dist) + ' km in ' + dec(hrs) + ' hours. What is its speed in km/h?', a: String(sp),
        steps: ['Speed = distance ÷ time', '= ' + dec(dist) + ' ÷ ' + dec(hrs), '= ' + sp + ' km/h'], trap: { i: 1, text: '= ' + dec(dist) + ' × ' + dec(hrs) } }; }
      if (t === 1) { return { kind: 'num', q: 'A train goes at ' + sp + ' km/h for ' + dec(hrs) + ' hours. How far does it go (km)?', a: dec(sp * hrs),
        steps: ['Distance = speed × time', '= ' + sp + ' × ' + dec(hrs), '= ' + dec(sp * hrs) + ' km'], trap: { i: 1, text: '= ' + sp + ' ÷ ' + dec(hrs) } }; }
      if (t === 2) { var mins = pick([15, 20, 30, 45, 90]); if (mins === 20) sp = pick([30, 45, 48, 60, 72, 90]); var d2 = sp * mins / 60;
        return { kind: 'num', q: 'A cyclist rides at ' + sp + ' km/h for ' + mins + ' minutes. How far do they ride (km)?', a: dec(d2),
          steps: [mins + ' minutes = ' + mins + ' ÷ 60 = ' + dec(mins / 60, 4).replace(/(\.\d{2})\d+/, '$1') + ' h' + (mins === 20 ? ' (that’s {1/3} h)' : ''), 'Distance = ' + sp + ' × ' + (mins === 20 ? '{1/3}' : dec(mins / 60)), '= ' + dec(d2) + ' km'],
          trap: { i: 1, text: 'Distance = ' + sp + ' × ' + mins } }; }
      var d3 = sp * hrs; return { kind: 'num', q: 'How many hours does it take to drive ' + dec(d3) + ' km at ' + sp + ' km/h?', a: dec(hrs),
        steps: ['Time = distance ÷ speed', '= ' + dec(d3) + ' ÷ ' + sp, '= ' + dec(hrs) + ' h'], trap: { i: 1, text: '= ' + sp + ' ÷ ' + dec(d3) } };
    },
    mission: 'Time a real journey: a walk round the block, a car or bus trip (ask an adult for the distance, or use a map app). Work out the average speed in km/h. Snap your working.',
    create: 'Write a story about a race between a tortoise and a cheetah that uses all three formulas to decide the winner.',
    teach: 'Teach someone at home the speed-distance-time triangle and how to change 30 minutes into hours.',
    mindmap: 'Middle: SPEED. Branches: the 3 formulas, units (km/h, m/s), minutes to hours, average speed, real journeys.'
  });

  T.push({ id: 'm-probability', subject: 'math', band: 'B', icon: '🎲', name: 'Probability',
    video: 'probability basics fractions for kids',
    lesson: [
      { t: 'How likely?', b: 'Probability is between 0 (impossible) and 1 (certain). An even chance is {1/2}.', ex: 'Rolling a 7 on a normal dice: probability 0.' },
      { t: 'Count the outcomes', b: 'Probability = number of ways it can happen ÷ total number of outcomes (all equally likely).', ex: 'A bag has 3 red and 5 blue beads. P(red) = {3/8}.' },
      { t: 'Not happening', b: 'P(not A) = 1 − P(A). The two always add up to 1.', ex: 'P(red) = {3/8}, so P(not red) = {5/8}.' }
    ],
    ideas: { yes: ['A probability of 0 means it is impossible.', 'P(not A) = 1 − P(A).', 'Rolling a 4 on a normal dice has probability {1/6}.', 'Probabilities are never more than 1.'],
      no: ['A bag with 3 red and 5 blue beads gives P(red) = {3/5}.', 'A probability can be 1.5 if it is very likely.'] },
    flash: [['Impossible', '0'], ['Certain', '1'], ['P(head) on a coin', '{1/2}'], ['P(not A)', '1 − P(A)'], ['P(even) on a dice', '{1/2}'], ['2 red, 6 blue: P(blue)', '{3/4}']],
    gen: function () {
      var t = ri(0, 2), c1 = pick(['red', 'green', 'yellow']), c2 = pick(['blue', 'white', 'black']);
      if (t === 0) { var r = ri(1, 9), b = ri(1, 9), ans = fr(r, r + b);
        return { kind: 'num', simplest: true, q: 'A bag has ' + r + ' ' + c1 + ' and ' + b + ' ' + c2 + ' marbles. One is taken without looking. What is the probability it is ' + c1 + '? (Simplest form.)', a: fs(ans),
          steps: ['Total marbles: ' + r + ' + ' + b + ' = ' + (r + b) + '.', 'P(' + c1 + ') = {' + r + '/' + (r + b) + '}' + (ans.q !== r + b ? ' = ' + fm(ans) : '')],
          trap: { i: 1, text: 'P(' + c1 + ') = {' + r + '/' + b + '}' } }; }
      if (t === 1) { var q = pick([5, 6, 8, 10, 12, 20]), p = ri(1, q - 1), pa = fr(p, q), na = fr(q - p, q);
        return { kind: 'num', simplest: true, q: 'The probability that it rains tomorrow is ' + fm(pa) + '. What is the probability that it does not rain? (Simplest form.)', a: fs(na),
          steps: ['P(not rain) = 1 − P(rain)', '= 1 − ' + fm(pa) + ' = ' + fm(na)],
          trap: { i: 1, text: '= 1 + ' + fm(pa) } }; }
      var kinds = [['an even number', 3], ['a number greater than 4', 2], ['a multiple of 3', 2], ['a prime number', 3], ['a 6', 1], ['a number less than 3', 2]], kk = pick(kinds), a6 = fr(kk[1], 6);
      return { kind: 'num', simplest: true, q: 'A normal dice is rolled. What is the probability of getting ' + kk[0] + '? (Simplest form.)', a: fs(a6),
        steps: ['There are 6 equally likely outcomes: 1, 2, 3, 4, 5, 6.', 'Count the ones that fit: ' + kk[1] + ' of the 6.', 'P = {' + kk[1] + '/6}' + (a6.q !== 6 ? ' = ' + fm(a6) : '')],
        trap: { i: 2, text: 'P = {' + kk[1] + '/' + (6 - kk[1]) + '}' } };
    },
    mission: 'Toss a coin 30 times (or roll a dice 30 times) and record the results. Compare what happened with the probability. Work out the fraction of heads (or sixes) you really got. Snap your tally.',
    create: 'Write a game-show story where the contestant uses probability to choose which bag to pick from.',
    teach: 'Teach someone at home how to find the probability of picking a red sweet from a bag, and what “1 − P” means.',
    mindmap: 'Middle: PROBABILITY. Branches: the 0 to 1 scale, counting outcomes, coins and dice, P(not A), experiments vs theory.'
  });

  T.push({ id: 'm-simultaneous', subject: 'math', band: 'B', icon: '⚖️', name: 'Simultaneous Equations',
    video: 'simultaneous equations elimination method',
    lesson: [
      { t: 'Two clues, two unknowns', b: 'Simultaneous equations are two equations that are both true at the same time. The answer is a pair: x and y.', ex: 'x + y = 10 and x − y = 4 are both true when x = 7 and y = 3.' },
      { t: 'Eliminate one letter', b: 'Add or subtract the equations so one letter disappears. Then solve for the other.', ex: '(x + y) + (x − y) = 10 + 4 → 2x = 14 → x = 7.' },
      { t: 'Find the other, then check', b: 'Put the value back into one equation to find the other letter. Check it in the other equation.', ex: '7 + y = 10 → y = 3. Check: 7 − 3 = 4 ✓' }
    ],
    ideas: { yes: ['Simultaneous equations have a pair of answers that fit both equations.', 'Adding x + y = 10 and x − y = 4 gives 2x = 14.', 'You can check the answer by putting it in both equations.', 'Subtracting equations can eliminate a letter.'],
      no: ['If x + y = 10 and x − y = 4, then y = 7.', 'You only need one equation to find two unknowns.'] },
    flash: [['x + y = 9, x − y = 1: x?', '5'], ['Same as above: y?', '4'], ['Aim of elimination', 'Make one letter disappear'], ['How do you check?', 'Put both values in both equations'], ['2x + y = 11, x + y = 7: x?', '4'], ['How many answers?', 'A pair: x and y']],
    gen: function () {
      var x = ri(1, 12), y = ri(1, 12);
      if (Math.random() < 0.5) { if (x <= y) { var tmp = x; x = y + ri(1, 3); y = tmp; } var s = x + y, d = x - y;
        var right = 'x = ' + x + ', y = ' + y;
        return { kind: 'choice', q: 'Solve: x + y = ' + s + ' and x − y = ' + d, opts: opts(right, ['x = ' + y + ', y = ' + x, 'x = ' + s + ', y = ' + d, 'x = ' + (x + 1) + ', y = ' + (y - 1)]), a: right,
          steps: ['Add the equations: 2x = ' + s + ' + ' + d + ' = ' + (s + d) + '.', 'x = ' + (s + d) + ' ÷ 2 = ' + x + '.', 'y = ' + s + ' − ' + x + ' = ' + y + '. Check: ' + x + ' − ' + y + ' = ' + d + ' ✓'],
          trap: { i: 0, text: 'Add the equations: 2x = ' + s + ' − ' + d + ' = ' + (s - d) + '.' } }; }
      var a = ri(2, 4), c1 = a * x + y, c2 = x + y, right2 = 'x = ' + x + ', y = ' + y;
      return { kind: 'choice', q: 'Solve: ' + a + 'x + y = ' + c1 + ' and x + y = ' + c2, opts: opts(right2, ['x = ' + y + ', y = ' + x, 'x = ' + (c1 - c2) + ', y = ' + (c2 - (c1 - c2)), 'x = ' + (x + 1) + ', y = ' + (y - 1)]), a: right2,
        steps: ['Subtract the second from the first: ' + (a - 1) + 'x = ' + c1 + ' − ' + c2 + ' = ' + (c1 - c2) + '.', 'x = ' + (c1 - c2) + ' ÷ ' + (a - 1) + ' = ' + x + '.', 'y = ' + c2 + ' − ' + x + ' = ' + y + '. Check: ' + a + ' × ' + x + ' + ' + y + ' = ' + c1 + ' ✓'],
        trap: { i: 0, text: 'Subtract the second from the first: ' + a + 'x = ' + c1 + ' − ' + c2 + ' = ' + (c1 - c2) + '.' } };
    },
    mission: 'Make a real puzzle: 2 pens and 1 notebook cost one total, 1 pen and 1 notebook cost another (use real prices from a shop or bill). Write the two equations and solve them. Snap your working.',
    create: 'Write a detective story where two clues (two equations) are needed to unmask the two suspects x and y.',
    teach: 'Teach someone at home to solve x + y = 12 and x − y = 2 by adding the equations, and then check the answer.',
    mindmap: 'Middle: SIMULTANEOUS EQUATIONS. Branches: two unknowns, adding to eliminate, subtracting to eliminate, finding the second letter, checking, word problems.'
  });

  T.push({ id: 'm-linear-graphs', subject: 'math', band: 'B', icon: '📈', name: 'Linear Graphs & Gradient',
    video: 'gradient of a line y = mx + c',
    lesson: [
      { t: 'y = mx + c', b: 'A straight-line graph has the equation y = mx + c. m is the gradient (how steep), c is where it crosses the y-axis.', ex: 'y = 2x + 3: gradient 2, crosses the y-axis at 3.' },
      { t: 'Gradient from two points', b: 'Gradient = rise ÷ run = (change in y) ÷ (change in x).', ex: 'From (1, 4) to (3, 10): rise 6, run 2, gradient 3.' },
      { t: 'Using the equation', b: 'Put a value of x in to find y. A negative gradient slopes down.', ex: 'y = −2x + 5 when x = 4: y = −8 + 5 = −3.' }
    ],
    ideas: { yes: ['In y = mx + c, m is the gradient.', 'In y = 3x − 2 the line crosses the y-axis at −2.', 'Gradient = change in y ÷ change in x.', 'A negative gradient means the line goes down from left to right.'],
      no: ['Gradient = change in x ÷ change in y.', 'y = 4x + 1 crosses the y-axis at 4.'] },
    flash: [['Gradient =', 'Rise ÷ run (change in y ÷ change in x)'], ['y = 5x − 1: gradient?', '5'], ['y = 5x − 1: y-intercept?', '−1'], ['(0,2) to (2,8): gradient?', '3'], ['Slopes down?', 'Negative gradient'], ['y = 2x + 1 at x = 3', '7']],
    gen: function () {
      var t = ri(0, 2);
      if (t === 0) { var x1 = ri(-3, 4), y1 = ri(-5, 8), run = ri(2, 5), m = ri(-4, 5) || 2; if (m === 1 || m === -1) m *= 2; var y2 = y1 + m * run, x2 = x1 + run;
        return { kind: 'num', q: 'Find the gradient of the line through (' + x1 + ', ' + y1 + ') and (' + x2 + ', ' + y2 + ').', a: String(m),
          steps: ['Rise (change in y) = ' + neg(y2) + ' − ' + neg(y1) + ' = ' + (y2 - y1) + '.', 'Run (change in x) = ' + neg(x2) + ' − ' + neg(x1) + ' = ' + run + '.', 'Gradient = ' + (y2 - y1) + ' ÷ ' + run + ' = ' + m],
          trap: { i: 2, text: 'Gradient = ' + run + ' ÷ ' + (y2 - y1) + ' = ' + fs(fr(run, y2 - y1)) } }; }
      if (t === 1) { var mm = ri(-5, 6) || 3, c = ri(-9, 9) || 4, x = ri(-4, 6), y = mm * x + c;
        return { kind: 'num', q: 'y = ' + mm + 'x ' + (c < 0 ? '− ' + (-c) : '+ ' + c) + '. Find y when x = ' + x + '.', a: String(y),
          steps: ['Put ' + x + ' in for x: y = ' + mm + ' × ' + neg(x) + (c < 0 ? ' − ' + (-c) : ' + ' + c) + '.', '= ' + mm * x + (c < 0 ? ' − ' + (-c) : ' + ' + c), '= ' + y],
          trap: { i: 1, text: mm * x !== mm + x ? '= ' + (mm + x) + (c < 0 ? ' − ' + (-c) : ' + ' + c) : '= ' + mm * x + (c < 0 ? ' + ' + (-c) : ' − ' + c) } }; }
      var m3 = ri(-6, 7) || 4, c3 = ri(-9, 9) || -2; if (c3 === m3) c3 = m3 + 3; var eq = 'y = ' + m3 + 'x ' + (c3 < 0 ? '− ' + (-c3) : '+ ' + c3), askG = Math.random() < 0.5;
      return { kind: 'num', q: 'For the line ' + eq + ', what is the ' + (askG ? 'gradient' : 'y-intercept (where it crosses the y-axis)') + '?', a: String(askG ? m3 : c3),
        steps: ['Compare with y = mx + c.', 'm = ' + m3 + ' and c = ' + c3 + '.', 'The ' + (askG ? 'gradient' : 'y-intercept') + ' is ' + (askG ? m3 : c3) + '.'],
        trap: { i: 2, text: 'The ' + (askG ? 'gradient' : 'y-intercept') + ' is ' + (askG ? c3 : m3) + '.' } };
    },
    mission: 'Make a real straight-line graph: a taxi or phone plan with a fixed charge plus a cost per km or per GB. Write y = mx + c for it, plot 4 points and find the gradient. Snap your graph.',
    create: 'Write a story where the gradient is a skier choosing slopes: positive, negative, zero and very steep.',
    teach: 'Teach someone at home to find the gradient between two points as rise ÷ run, using squared paper.',
    mindmap: 'Middle: LINEAR GRAPHS. Branches: y = mx + c, gradient, y-intercept, rise ÷ run, positive and negative slopes, real-life lines.'
  });

  T.push({ id: 'm-factorise', subject: 'math', band: 'B', icon: '🧩', name: 'Expanding & Factorising',
    video: 'expanding double brackets factorising common factor',
    lesson: [
      { t: 'Factorising is expanding backwards', b: 'Find the highest common factor of every term and put it outside a bracket.', ex: '6x + 9 = 3(2x + 3), because 3 goes into both 6x and 9.' },
      { t: 'Letters can be common factors too', b: 'If every term has x, x can come outside.', ex: '4x² + 10x = 2x(2x + 5)' },
      { t: 'Double brackets', b: 'Multiply each term in the first bracket by each term in the second (FOIL: firsts, outers, inners, lasts), then collect like terms.', ex: '(x + 3)(x + 5) = x² + 5x + 3x + 15 = x² + 8x + 15' }
    ],
    ideas: { yes: ['Factorising is the reverse of expanding.', '8x + 12 = 4(2x + 3).', '(x + 2)(x + 4) = x² + 6x + 8.', 'You can check a factorisation by expanding it again.'],
      no: ['(x + 3)(x + 5) = x² + 15.', '6x + 9 fully factorised is 2(3x + 4.5).'] },
    flash: [['Factorise 5x + 15', '5(x + 3)'], ['Factorise x² + 7x', 'x(x + 7)'], ['(x + 1)(x + 2)', 'x² + 3x + 2'], ['FOIL', 'Firsts, Outers, Inners, Lasts'], ['HCF of 12x and 18', '6'], ['How to check', 'Expand it back']],
    gen: function () {
      var t = ri(0, 1);
      if (t === 0) { var h = ri(2, 9), p = ri(1, 7), q = ri(1, 9); while (gcd(p, q) !== 1) q++;
        var right = h + '(' + (p === 1 ? '' : p) + 'x + ' + q + ')';
        return { kind: 'choice', q: 'Factorise fully: ' + h * p + 'x + ' + h * q, opts: opts(right, [(h * p) + '(x + ' + q + ')', h + '(' + (p === 1 ? '' : p) + 'x + ' + h * q + ')', (h > 3 && h % 2 === 0 ? (h / 2) + '(' + 2 * p + 'x + ' + 2 * q + ')' : 'x(' + h * p + ' + ' + h * q + ')')]), a: right,
          steps: ['The highest common factor of ' + h * p + 'x and ' + h * q + ' is ' + h + '.', h * p + 'x ÷ ' + h + ' = ' + (p === 1 ? '' : p) + 'x, ' + h * q + ' ÷ ' + h + ' = ' + q + '.', '= ' + right],
          trap: { i: 1, text: h * p + 'x ÷ ' + h + ' = ' + (p === 1 ? '' : p) + 'x, and ' + h * q + ' stays as ' + h * q + '.' } }; }
      var a = ri(1, 9), b = ri(1, 9), sum = a + b, prod = a * b, right2 = 'x² + ' + sum + 'x + ' + prod;
      return { kind: 'choice', q: 'Expand and simplify: (x + ' + a + ')(x + ' + b + ')', opts: opts(right2, ['x² + ' + prod, 'x² + ' + prod + 'x + ' + sum, '2x + ' + sum]), a: right2,
        steps: ['Firsts: x × x = x². Outers: x × ' + b + ' = ' + b + 'x. Inners: ' + a + ' × x = ' + a + 'x. Lasts: ' + a + ' × ' + b + ' = ' + prod + '.', 'x² + ' + b + 'x + ' + a + 'x + ' + prod, '= ' + right2],
        trap: { i: 0, text: 'Firsts: x × x = x². Lasts: ' + a + ' × ' + b + ' = ' + prod + '. (Nothing else.)' } };
    },
    mission: 'Use a real rectangle (a door, a rug, a garden bed): call one side x + a and the other x + b with real numbers for a and b. Expand to find the area formula, then check it with the real measurements. Snap your working.',
    create: 'Make a comic where the Factor Fairy pulls the common factor out of a bracket, and the Expand Monster puts it back.',
    teach: 'Teach someone at home to factorise 6x + 9 and to expand (x + 3)(x + 5) with a grid.',
    mindmap: 'Middle: EXPAND & FACTORISE. Branches: single brackets, common factors, letters as factors, double brackets (FOIL or grid), checking.'
  });

  window.HL_MATH = T;
})();
