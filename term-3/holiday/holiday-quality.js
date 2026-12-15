/* Holiday Learning Map: quality checks for anything a Riser writes or
   types (stories, songs, poems, missions, comic panels, mind-map branches,
   Write & Improve). No AI: every rule is exact and explainable.

   E.quality(text, opts) -> { checks: [{ label, ok, note, must }], ready, score, total }
     opts: { topic, form: 'story'|'song'|'poem'|'mission'|'comic'|'mindmap'|'teach'|'write',
             min (words), source (the task/lesson text it mustn't copy) }
   must: true  = has to pass before the work can be sent (repeats, made-up
                 words, copying, too short). The note says exactly what to fix.
   must: false = a quality point; counted in the activity's score.
*/
(function () {
  var E = window.HL;
  if (!E) return;

  var DICT = null;
  function dict() {
    if (DICT) return DICT;
    if (!window.HL_WORDS) return null;
    DICT = {};
    window.HL_WORDS.split(' ').forEach(function (w) { DICT[w] = 1; });
    return DICT;
  }
  E.wordsReady = function () { return !!window.HL_WORDS; };

  // Words the topic's own content uses (names, terms) count as real.
  var TOPIC_WORDS = {};
  function topicWords(t) {
    if (!t) return {};
    if (TOPIC_WORDS[t.id]) return TOPIC_WORDS[t.id];
    var s = JSON.stringify([t.name, t.lesson, t.ideas, t.flash, t.bank, t.detective, t.mission, t.create, t.teach, t.mindmap, t.task]);
    var m = {};
    (s.toLowerCase().match(/[a-z]+/g) || []).forEach(function (w) { m[w] = 1; });
    return (TOPIC_WORDS[t.id] = m);
  }

  function norm(s) { return String(s || '').replace(/[’‘]/g, "'").replace(/[“”]/g, '"'); }
  function wordsOf(s) { return norm(s).match(/[A-Za-z]+(?:'[A-Za-z]+)?/g) || []; }
  function sentencesOf(s) {
    return (norm(s).replace(/\s+/g, ' ').trim().match(/[^.!?]+[.!?]+["')]*|[^.!?]+$/g) || [])
      .map(function (x) { return x.trim(); }).filter(function (x) { return /[a-z0-9]/i.test(x); });
  }
  function linesOf(s) { return norm(s).split(/\n+/).map(function (x) { return x.trim(); }).filter(function (x) { return /[a-z0-9]/i.test(x); }); }
  function key(s) { return s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); }
  function count(text, re) { return (norm(text).match(re) || []).length; }
  function distinct(text, list) {
    var low = ' ' + key(text) + ' ', got = [];
    list.forEach(function (w) { if (low.indexOf(' ' + w + ' ') !== -1) got.push(w); });
    return got;
  }
  // A real word? In the dictionary, a simple ending of one that is, or a name.
  function real(w, D, extra) {
    var l = w.toLowerCase().replace(/'s$/, '');
    if (D[l] || extra[l]) return true;
    var stems = [l.replace(/s$/, ''), l.replace(/es$/, ''), l.replace(/ies$/, 'y'), l.replace(/ed$/, ''), l.replace(/ed$/, 'e'), l.replace(/ing$/, ''), l.replace(/ing$/, 'e'), l.replace(/ly$/, ''), l.replace(/er$/, ''), l.replace(/est$/, '')];
    return stems.some(function (x) { return x.length > 1 && D[x]; });
  }

  // How varied the words are: the share of different words in every run
  // of 40 (so long pieces aren't punished for reusing “the”).
  function variety(ws) {
    var low = ws.map(function (w) { return w.toLowerCase(); });
    if (low.length < 40) { var u = {}; low.forEach(function (w) { u[w] = 1; }); return low.length ? Object.keys(u).length / low.length : 0; }
    var sum = 0, n = 0;
    for (var i = 0; i + 40 <= low.length; i += 10) { var s = {}; low.slice(i, i + 40).forEach(function (w) { s[w] = 1; }); sum += Object.keys(s).length / 40; n++; }
    return sum / n;
  }

  /* What “uses the topic” means, topic by topic: a list of words or a
     pattern, and how many different ones the piece must show. */
  var PREPS = ['in', 'on', 'at', 'under', 'over', 'between', 'among', 'behind', 'beside', 'near', 'across', 'through', 'into', 'onto', 'during', 'since', 'for', 'after', 'before', 'above', 'below', 'around', 'towards', 'inside', 'outside', 'beneath', 'along', 'past', 'from', 'with', 'without', 'against'];
  var CONJ = ['and', 'but', 'or', 'so', 'yet', 'for', 'nor', 'because', 'although', 'though', 'while', 'when', 'if', 'unless', 'since', 'until', 'after', 'before', 'whereas', 'even though'];
  var PRON = ['i', 'me', 'my', 'mine', 'you', 'your', 'yours', 'he', 'him', 'his', 'she', 'her', 'hers', 'it', 'its', 'we', 'us', 'our', 'ours', 'they', 'them', 'their', 'theirs', 'who', 'whom', 'whose', 'myself', 'yourself', 'himself', 'herself', 'themselves'];
  var HOMO = ['their', 'there', "they're", 'to', 'too', 'two', 'your', "you're", 'its', "it's", 'where', 'wear', 'were', 'hear', 'here', 'whose', "who's", 'then', 'than', 'knew', 'new', 'right', 'write', 'see', 'sea', 'by', 'buy', 'bye'];
  var LINK = ['firstly', 'secondly', 'also', 'in addition', 'for example', 'for instance', 'however', 'therefore', 'finally', 'as a result', 'because', 'so', 'moreover', 'furthermore', 'on the other hand', 'in conclusion', 'overall', 'next', 'then'];
  var TIME = ['one day', 'once upon a time', 'then', 'next', 'after that', 'afterwards', 'suddenly', 'finally', 'later', 'meanwhile', 'soon', 'that night', 'the next day', 'in the end', 'at last', 'before', 'after', 'when', 'eventually', 'first'];
  var SENSES = ['see', 'saw', 'seen', 'look', 'looked', 'hear', 'heard', 'sound', 'sounds', 'smell', 'smelled', 'smelt', 'scent', 'taste', 'tasted', 'feel', 'felt', 'touch', 'soft', 'rough', 'smooth', 'loud', 'quiet', 'bright', 'dark', 'sweet', 'sour', 'warm', 'cold', 'glow', 'glowing', 'crunchy', 'sticky', 'whisper', 'roar', 'fragrant', 'spicy', 'shiny'];
  var IRREG = ['was', 'were', 'went', 'had', 'did', 'said', 'saw', 'came', 'ran', 'ate', 'took', 'got', 'made', 'found', 'thought', 'told', 'gave', 'knew', 'felt', 'left', 'sat', 'stood', 'brought', 'bought', 'caught', 'taught', 'began', 'became', 'fell', 'flew', 'swam', 'won', 'lost', 'met', 'heard', 'kept', 'slept', 'woke', 'wrote', 'drew', 'sang', 'rang', 'hid', 'held'];
  var FOUND = ['found', 'learnt', 'learned', 'realised', 'realized', 'noticed', 'discovered', 'found out', 'saw that', 'worked out', 'figured out', 'so', 'because', 'this means', 'which means'];

  E.EVIDENCE = {
    'l-prepositions': { label: 'Uses at least 5 different prepositions', words: PREPS, n: 5 },
    'l-conjunctions': { label: 'Uses at least 4 different joining words (conjunctions)', words: CONJ, n: 4 },
    'l-pronouns': { label: 'Uses at least 6 different pronouns', words: PRON, n: 6 },
    'l-homophones': { label: 'Uses at least 4 different tricky sound-alike words', words: HOMO, n: 4 },
    'l-sentences': { label: 'Joins ideas with at least 4 different joining words', words: CONJ, n: 4 },
    'l-clauses': { label: 'Uses at least 3 clause words (who, which, that, because, although, when, if)', words: ['who', 'which', 'that', 'whose', 'because', 'although', 'when', 'if', 'while', 'since', 'until', 'where'], n: 3 },
    'l-articles': { label: 'Uses a, an and the', words: ['a', 'an', 'the'], n: 3 },
    'l-conditionals': { label: 'Has at least 3 “if” sentences', re: /\bif\b[^.!?]*\b(will|would|could|might|can)\b|\b(will|would|could|might|can)\b[^.!?]*\bif\b/gi, n: 3 },
    'l-comparatives': { label: 'Compares at least 3 times (-er than, more … than, the -est, the most)', re: /\b\w+er than\b|\bmore \w+ than\b|\bless \w+ than\b|\bthe \w+est\b|\bthe most \w+|\bthe least \w+|\bbetter than\b|\bworse than\b|\bthe best\b|\bthe worst\b/gi, n: 3 },
    'l-tenses': { label: 'Uses past, present and future (was …, is …, will …)', tenses: true },
    'l-agreement': { label: 'Uses is/are/was/were/has/have at least 5 times', re: /\b(is|are|was|were|has|have|does|do)\b/gi, n: 5 },
    'l-punctuation': { label: 'Uses commas, an apostrophe and speech marks', punct: true },
    'l-voice-speech': { label: 'Has a passive sentence (… was made by …) or reported speech (… said that …)', re: /\b(was|were|is|are|been)\s+\w+(ed|en|t)\s+by\b|\b(said|told \w+|asked|explained|replied) (that|if|whether)\b/gi, n: 1 },
    'l-figurative': { label: 'Uses at least 2 figures of speech (like a…, as … as, a metaphor, a sound word)', re: /\blike an? \w+|\bas \w+ as\b|\b(buzz|bang|crash|boom|sizzle|splash|pop|hiss|thud|whoosh|crunch|drip|tick|tock|zoom|roar)\w*\b|\b(is|was|are|were) an? (\w+ )?(blanket|sea|river|ocean|star|monster|jewel|rocket|furnace|storm|giant|snail|lion|machine|dream)\b/gi, n: 2 },
    'l-vocabulary': { label: 'Uses at least 4 strong, longer words (8 letters or more)', re: /\b[a-z]{8,}\b/gi, n: 4, distinctRe: true },
    'l-spelling': { label: 'Uses at least 3 plurals or -ing/-ed words', re: /\b\w+(ies|ches|shes|xes|ing|ed)\b/gi, n: 3, distinctRe: true },
    'l-parts-of-speech': { label: 'Uses describing words: at least 2 -ly adverbs and 2 joining words', pos: true },
    'l-capitals': { label: 'Has at least 5 capitalised names (people, places, days, months)', re: /(?:[a-z,;] )([A-Z][a-z]+)/g, n: 5, distinctRe: true },
    'l-verbals': { label: 'Uses at least 3 verbals (to + verb, or an -ing word)', re: /\bto [a-z]{3,}\b|\b[a-z]{3,}ing\b/gi, n: 3, distinctRe: true },
    'w-notice': { label: 'Has NOTICE, a date and who to contact', re: /\bnotice\b|\b\d{1,2}(st|nd|rd|th)? (jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)|\bcontact\b|\bsecretary|captain|head\b/gi, n: 3, distinctRe: true },
    'w-letters': { label: 'Has a greeting (Dear …) and a sign-off (Yours …, Regards, Love)', letter: true },
    'w-persuasive': { label: 'Gives an opinion and at least 2 reasons (I believe / should … because, firstly …)', re: /\b(i believe|i think|in my opinion|should|must|ought to|everyone needs|we need)\b|\b(because|firstly|secondly|for example|therefore|this means)\b/gi, n: 3, distinctRe: true },
    'w-descriptive': { label: 'Uses at least 3 of the senses (see, hear, smell, taste, touch words)', words: SENSES, n: 3 },
    'w-informational': { label: 'Has at least 2 subheadings and a cause-and-effect word', info: true },
    'w-paragraphs': { label: 'Uses at least 2 linking words (also, for example, however, in conclusion …)', words: LINK, n: 2 },
    'w-sentence-craft': { label: 'Starts at least 2 sentences with an opener and a comma (Suddenly, … / Under the bed, …)', openers: true },
    'w-narrative': { label: 'Uses at least 2 time words (one day, then, suddenly, finally …)', words: TIME, n: 2 },
    'w-summary': { label: 'Uses at least 1 linking word to join the main points', words: LINK, n: 1 }
  };
  function evidence(t, text) {
    if (!t) return null;
    if (t.subject === 'math') {
      var nums = count(text, /\d+(?:[.,/]\d+)*%?|\b(half|halves|quarters?|thirds?|fourths?|fifths?|sixths?|eighths?|tenths?|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|twenty|thirty|fifty|hundred|thousand|lakh|crore|percent|twice|double|triple)\b/gi);
      return { label: 'Has at least 3 numbers or amounts', ok: nums >= 3, note: 'You have ' + nums + '. Put real maths in it.' };
    }
    var ev = E.EVIDENCE[t.id];
    if (!ev) return null;
    var low = norm(text), got;
    if (ev.words) { got = distinct(text, ev.words); return { label: ev.label, ok: got.length >= ev.n, note: 'You have ' + got.length + (got.length ? ': ' + got.slice(0, 6).join(', ') : '') + '.' }; }
    if (ev.re) {
      var m = low.match(ev.re) || [];
      if (ev.distinctRe) { var u = {}; m.forEach(function (x) { u[x.toLowerCase()] = 1; }); m = Object.keys(u); }
      return { label: ev.label, ok: m.length >= ev.n, note: 'You have ' + m.length + '.' };
    }
    if (ev.tenses) {
      var past = distinct(text, IRREG).length + count(text, /\b\w{3,}ed\b/gi), fut = count(text, /\b(will|shall|going to)\b/gi), pres = count(text, /\b(is|am|are|has|does)\b/gi);
      return { label: ev.label, ok: past > 0 && fut > 0 && pres > 0, note: 'Past: ' + (past ? '✓' : '✗') + ', present: ' + (pres ? '✓' : '✗') + ', future: ' + (fut ? '✓' : '✗') + '.' };
    }
    if (ev.punct) {
      var commas = count(text, /,/g), apos = count(text, /\w'\w/g), speech = count(text, /"/g) >= 2;
      return { label: ev.label, ok: commas >= 2 && apos >= 1 && speech, note: 'Commas: ' + commas + ', apostrophes: ' + apos + ', speech marks: ' + (speech ? '✓' : '✗') + '.' };
    }
    if (ev.pos) {
      var ly = distinct(text, (key(text).match(/\b\w{3,}ly\b/g) || [])).length, cj = distinct(text, CONJ).length;
      return { label: ev.label, ok: ly >= 2 && cj >= 2, note: '-ly words: ' + ly + ', joining words: ' + cj + '.' };
    }
    if (ev.letter) {
      var hi = /^\s*(dear|hello|hi)\b/im.test(low), bye = /\b(yours (sincerely|faithfully|truly)|regards|best wishes|with love|love,|your (friend|grandson|granddaughter|niece|nephew)|thank you,?\s*$)/im.test(low);
      return { label: ev.label, ok: hi && bye, note: 'Greeting: ' + (hi ? '✓' : '✗') + ', sign-off: ' + (bye ? '✓' : '✗') + '.' };
    }
    if (ev.info) {
      var heads = linesOf(text).filter(function (l) { return wordsOf(l).length <= 6 && !/[.!?,]$/.test(l); }).length;
      var cause = distinct(text, ['because', 'so', 'therefore', 'as a result', 'this causes', 'due to', 'which means']).length;
      return { label: ev.label, ok: heads >= 2 && cause >= 1, note: 'Subheadings (short lines on their own): ' + heads + ', cause-and-effect words: ' + cause + '.' };
    }
    if (ev.openers) {
      var op = sentencesOf(text).filter(function (s) { return /^[A-Z][^,]{2,40},\s/.test(s); }).length;
      return { label: ev.label, ok: op >= 2, note: 'You have ' + op + '.' };
    }
    return null;
  }

  E.quality = function (text, opts) {
    opts = opts || {};
    var t = opts.topic, form = opts.form || 'write', min = opts.min || 40;
    var lineForm = form === 'song' || form === 'poem' || form === 'comic' || form === 'mindmap';
    var ws = wordsOf(text), sents = sentencesOf(text), lines = linesOf(text), out = [];
    function add(label, ok, note, must) { out.push({ label: label, ok: !!ok, note: ok ? '' : note, must: !!must }); }

    // ---- must pass ----
    add('At least ' + min + ' words', ws.length >= min, 'You have ' + ws.length + '.', true);
    var units = lineForm ? lines : sents, seen = {}, dup = null, dupN = 0;
    units.forEach(function (u) { var k = key(u); if (k.split(' ').length < 3) return; seen[k] = (seen[k] || 0) + 1; if (seen[k] === (lineForm ? 3 : 2)) { dup = dup || u; dupN++; } });
    add(lineForm ? 'No line used more than twice' : 'No sentence written twice', !dup, 'This one is repeated: “' + String(dup || '').replace(/[.!?]+$/, '').slice(0, 60) + '”. Every sentence should say something new.', true);
    // The same 4 words in a row, again and again.
    var low = ws.map(function (w) { return w.toLowerCase(); }), grams = {}, rep = 0, totalG = Math.max(0, low.length - 3);
    for (var i = 0; i < totalG; i++) { var g = low.slice(i, i + 4).join(' '); if (grams[g]) rep++; grams[g] = 1; }
    var repShare = totalG ? rep / totalG : 0;
    add('Not the same words over and over', repShare <= (lineForm ? 0.3 : 0.15), 'Too much of it repeats the same phrases. Write new ideas instead of repeating.', true);
    var D = dict();
    if (D && ws.length) {
      var extra = topicWords(t), bad = [], start = {};
      sents.forEach(function (s) { var f = wordsOf(s)[0]; if (f) start[f] = 1; });
      lines.forEach(function (s) { var f = wordsOf(s)[0]; if (f) start[f] = 1; });
      // Names: capitalised in the middle of a sentence, or a speaker (Riya: …).
      var names = {};
      ws.forEach(function (w) { if (/^[A-Z][a-z]+$/.test(w) && !start[w]) names[w] = 1; });
      (norm(text).match(/^\s*[A-Z][a-z]+(?=\s*:)/gm) || []).forEach(function (w) { names[w.trim()] = 1; });
      ws.forEach(function (w) {
        if (!names[w.replace(/'s$/, '')] && !real(w, D, extra)) bad.push(w);
      });
      var share = 1 - bad.length / ws.length;
      opts.realShare = share;
      var uniqBad = bad.filter(function (w, i) { return bad.indexOf(w) === i; });
      add('Real words (spelt so they can be read)', share >= 0.88, uniqBad.length + ' word' + (uniqBad.length > 1 ? 's' : '') + ' we couldn’t find: ' + uniqBad.slice(0, 6).join(', ') + '. Check the spelling, or use real words.', true);
      opts.unknown = uniqBad;
      var spellOk = bad.length <= Math.max(1, Math.round(ws.length * 0.02));
      out.push({ label: 'Spelling', ok: spellOk, note: spellOk ? '' : 'Check these: ' + uniqBad.slice(0, 8).join(', ') + '.', must: false });
    }
    if (opts.source) {
      var src = ' ' + key(opts.source) + ' ', six = 0, copied = 0;
      for (var j = 0; j + 6 <= low.length; j += 3) { six++; if (src.indexOf(' ' + low.slice(j, j + 6).join(' ') + ' ') !== -1) copied++; }
      add('In your own words (not copied from the task)', !six || copied / six <= 0.2, 'Parts of it are copied from the task or the lesson. Write it in your own words.', true);
    }
    
    // ---- quality points ----
    var v = variety(ws);
    add('Varied words (not the same few again and again)', v >= (ws.length < 40 ? 0.6 : 0.55), 'Try using different words instead of repeating the same ones.');
    if (!lineForm) {
      var lens = sents.map(function (s) { return wordsOf(s).length; }), avg = lens.length ? lens.reduce(function (a, b) { return a + b; }, 0) / lens.length : 0;
      add('Sentences of a good length', sents.length >= 3 && avg >= 5 && avg <= 25 && !lens.some(function (n) { return n > 40; }), sents.length < 3 ? 'Write at least 3 sentences.' : avg < 5 ? 'Your sentences are very short: add detail.' : 'Some sentences are too long: split them.');
      var firsts = {}; sents.forEach(function (s) { var f = (wordsOf(s)[0] || '').toLowerCase(); firsts[f] = 1; });
      add('Sentences start in different ways', sents.length >= 3 && Object.keys(firsts).length / sents.length >= 0.5, 'Lots of your sentences start the same way. Try “Suddenly,…”, “After lunch,…”, “Because…”.');
      add('Capital letters and full stops', !sents.some(function (s) { return /^["'(]?[a-z]/.test(s); }) && /[.!?"')]\s*$/.test(norm(text).trim()), 'Start every sentence with a capital letter and end it with a full stop, ? or !');
    }
    var ev = evidence(t, text);
    if (ev && form !== 'mindmap' && opts.evidence !== false) add(ev.label, ev.ok, ev.note);

    // ---- what kind of piece it is ----
    if (form === 'story') {
      add('Has characters (a name, or he/she/they)', /\b(he|she|they)\b/i.test(text) || ws.some(function (w, k) { return k && /^[A-Z][a-z]+$/.test(w) && !/^(I|The|A|An|One|Then|But|And|So|When|After|Suddenly|Finally)$/.test(w); }), 'Give your story a character with a name.');
      add('Uses time words (one day, then, suddenly, finally …)', distinct(text, TIME).length >= 2, 'Add words that move the story along, like “one day” and “finally”.');
      add('Told in the past tense', distinct(text, IRREG).length + count(text, /\b\w{3,}ed\b/gi) >= 4, 'Stories are usually told in the past: went, saw, jumped …');
    }
    if (form === 'song' || form === 'poem') {
      add('At least 8 lines', lines.length >= 8, 'You have ' + lines.length + ' lines. Put each line on its own line.');
      var ends = lines.map(function (l) { var w = wordsOf(l); return (w[w.length - 1] || '').toLowerCase(); }), pairs = 0;
      for (var a = 0; a < ends.length; a++) for (var b = a + 1; b < Math.min(ends.length, a + 3); b++) {
        if (ends[a] && ends[b] && ends[a] !== ends[b] && ends[a].slice(-2) === ends[b].slice(-2)) { pairs++; break; }
      }
      add('Rhymes (at least 2 pairs of lines)', pairs >= 2, 'Make the ends of some lines rhyme, like “day” and “play”.');
    }
    if (form === 'mission') {
      add('Says what you did (I … / We …)', /\b(i|we)\b/i.test(text) && (distinct(text, IRREG).length + count(text, /\b\w{3,}ed\b/gi)) >= 1, 'Say what you did: “I measured …”, “We cooked …”.');
      add('Says what you found out', distinct(text, FOUND).length >= 1, 'Say what you found out: “I found out that …”, “I realised …”.');
    }
    if (form === 'comic') {
      add('At least 4 panels', lines.length >= 4, 'Type one line for each panel: who says what.');
      add('Every panel says something (4+ words)', lines.length && lines.every(function (l) { return wordsOf(l).length >= 4; }), 'Some panels are too short. Write what happens or what is said.');
    }
    if (form === 'mindmap') {
      var br = lines.filter(function (l) { return /[:\-–—]/.test(l) && wordsOf(l.split(/[:\-–—]/).slice(1).join(' ')).length >= 3; });
      add('At least 4 branches, each with an example', br.length >= 4, 'Type each branch like this — Branch name: an example. You have ' + br.length + '.');
    }
    var must = out.filter(function (c) { return c.must; }), pts = out.filter(function (c) { return !c.must; });
    var got = pts.filter(function (c) { return c.ok; }).length, need = Math.ceil(pts.length / 2);
    var musts = must.every(function (c) { return c.ok; });
    // Passing the rules isn't enough: thin work (short, samey sentences
    // with nothing of the topic) has to reach half the quality points too.
    out.push({ label: 'Good enough to send (at least ' + need + ' of the ' + pts.length + ' quality points)', ok: got >= need, note: got >= need ? '' : 'You have ' + got + '. Improve the points marked ✗.', must: true, gate: true });
    // Close enough that a rule may be misjudging good work: every hard rule
    // passes, the words are mostly real, and it's at most one point short.
    var hard = must.every(function (c) { return c.ok || /^Real words/.test(c.label); });
    var near = hard && (opts.realShare == null || opts.realShare >= 0.75) && got >= need - 1;
    return { checks: out, ready: musts && got >= need, near: near, score: got, total: pts.length, unknown: opts.unknown || [] };
  };
  /* After 3 tries that didn't pass: exactly what's expected, with an
     example, for every ✗. soft = a rule that could misjudge good work
     (an unusual real word, a thin-looking but right piece). */
  var HELP = [
    [/^At least \d+ words/, 'Add more: another example, a reason (“because …”), or what happened next.', 'e.g. “After that, we counted the coins again, because …”'],
    [/^No (sentence written twice|line used more)/, 'Every sentence must say something new. Delete the copy and write a new idea instead.', 'e.g. instead of saying the same thing again, add who, where, when or why.'],
    [/^Not the same words over and over/, 'The same group of words keeps coming back. Say each idea once, then move on to a new one.', ''],
    [/^Real words/, 'Some words aren’t in our word list. Fix the spelling of the words shown. If a word is a name, start it with a capital letter.', 'e.g. “frend” → “friend”, “arjun” → “Arjun”'],
    [/^In your own words/, 'Close the lesson and write it the way you would say it to a friend.', ''],
    [/^Good enough to send/, 'Fix at least the number of ✗ points shown. The easiest ones to fix are usually the topic words, sentence starts and time words.', ''],
    [/^The word “I” is a capital/, 'Always write “I” as a capital letter when it means you.', 'e.g. “Then i went” → “Then I went”'],
    [/^Varied words/, 'Swap repeated words for new ones.', 'e.g. good → brilliant, tasty, helpful; went → walked, rushed, wandered'],
    [/^Sentences of a good length/, 'Aim for sentences of about 8–15 words. Join very short ones with and, but, because; split very long ones.', ''],
    [/^Sentences start in different ways/, 'Start some sentences with a time, a place or a feeling word.', 'e.g. “After lunch, …”, “Under the table, …”, “Suddenly, …”'],
    [/^Capital letters and full stops/, 'Each sentence starts with a capital letter and ends with . ? or !', ''],
    [/^Spelling/, 'Check the words shown, letter by letter.', ''],
    [/^Has characters/, 'Give someone in it a name, or use he, she or they.', 'e.g. “Meera picked up the …”'],
    [/^Uses time words/, 'Use at least 2 words that move it along in time.', 'e.g. one day, then, suddenly, after that, finally'],
    [/^Told in the past tense/, 'Tell it as something that already happened.', 'e.g. go → went, see → saw, jump → jumped'],
    [/^At least 8 lines/, 'Press Enter after every line, so each line is on its own.', ''],
    [/^Rhymes/, 'Make the last words of two lines next to each other sound the same at the end.', 'e.g. “day / play”, “four / more”'],
    [/^Says what you did/, 'Say what you did, starting with I or We.', 'e.g. “I measured the table with a tape.”'],
    [/^Says what you found out/, 'Finish with what you learnt.', 'e.g. “I found out that …”, “I realised …”'],
    [/^At least 4 panels/, 'Type one line for each panel: at least 4 lines.', 'e.g. “Riya: Look at that kite!”'],
    [/^Every panel says something/, 'Each panel needs at least 4 words: who speaks and what they say.', ''],
    [/^At least 4 branches/, 'Put each branch on its own line, then a colon, then an example of at least 3 words.', 'e.g. “Adjectives: a tall, green tree”'],
    [/^Has at least 3 numbers/, 'Put the real maths in: the numbers you used and your answers.', 'e.g. “1/2 + 1/4 = 3/4 of a cup”']
  ];
  E.qualityHelp = function (c, t) {
    var h = null;
    for (var i = 0; i < HELP.length; i++) if (HELP[i][0].test(c.label)) { h = { what: HELP[i][1], ex: HELP[i][2] }; break; }
    var ev = t && E.EVIDENCE[t.id];
    if (!h && ev && c.label === ev.label) h = { what: 'This piece is about ' + t.name + ': show it.', ex: ev.words ? 'Words that count: ' + ev.words.slice(0, 12).join(', ') : '' };
    if (!h) h = { what: c.note || '', ex: '' };
    h.soft = /^Real words|^Good enough to send/.test(c.label);
    return h;
  };
  // What the result is called.
  E.qualityName = function (q) {
    var r = q.total ? q.score / q.total : 0;
    return r >= 0.85 ? { key: 'excellent', icon: '🌟', name: 'Solid work' } : r >= 0.6 ? { key: 'good', icon: '👍', name: 'Good, a few things to improve' } : { key: 'getting', icon: '🔧', name: 'Needs more work' };
  };
})();
