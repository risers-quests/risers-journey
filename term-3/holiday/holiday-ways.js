/* Holiday Learning Map — the ways to learn a topic.

   Every activity a Riser puts on a Learning Day is one topic done one way.
   Each way belongs to a stage of learning, and a plan has to cover them
   (holiday-engine.js, the readiness meter):
     learn    meet the idea and understand why it works
     practise get it right, then get it fast (retrieval practice)
     make     use it: explain it, create with it, apply it for real
     check    show it's mastered (the Mastery Check)

   mins: how long it really takes, per subject, tried against the content
   in holiday-math.js / holiday-lang.js (e.g. a Maths Practice Set is 10
   questions with working: about 25 minutes for most Risers; a Language
   one, 10 quick choices: about 15). Not padded, not squeezed.
   evidence: 'auto' — every way has a part the app marks itself, at once,
   with no facilitator needed (photos are optional extras; the AI coach,
   when set up, comments on photos and writing but never decides).
   'text' — Write & Improve: rule checks + the AI coach.
   subjects: which subjects the way suits (all three if left out). */
window.HL_WAYS = [
  { id: 'read', stage: 'learn', icon: '📖', name: 'Read & Get It',
    line: 'Step through a short lesson with worked examples, then check you got it.',
    why: 'Worked examples are one of the fastest ways to understand a new idea.',
    mins: { math: 15, lang: 15, write: 15 }, evidence: 'auto' },
  { id: 'watch', stage: 'learn', icon: '🎬', name: 'Watch & Catch',
    line: 'Watch a short video lesson right here, then catch the true key ideas.',
    why: 'Seeing it explained, then picking out what matters, makes it stick.',
    mins: { math: 20, lang: 20, write: 20 }, evidence: 'auto' },
  { id: 'practice', stage: 'practise', icon: '✏️', name: 'Practice Set',
    line: 'A set of questions, marked as you go. Wrong ones come back until you fix them.',
    why: 'Practice with instant correction turns “I think I get it” into “I can do it”.',
    mins: { math: 25, lang: 15, write: 15 }, evidence: 'auto' },
  { id: 'game', stage: 'practise', icon: '⏱️', name: 'Beat the Clock',
    line: 'A 3-round speed game. Beat your own best score.',
    why: 'Quick recall under a little pressure makes skills automatic.',
    mins: { math: 15, lang: 15, write: 15 }, evidence: 'auto' },
  { id: 'detective', stage: 'practise', icon: '🔍', name: 'Mistake Detective',
    line: 'Spot the mistake in someone else’s work, and fix it.',
    why: 'Finding mistakes trains you to avoid the same ones yourself.',
    mins: { math: 15, lang: 15, write: 15 }, evidence: 'auto' },
  { id: 'flash', stage: 'practise', icon: '🃏', name: 'Flashcard Flip',
    line: 'Flip, recall, rate yourself. The hard cards come back.',
    why: 'Pulling facts from memory (not re-reading) is how they last.',
    mins: { math: 10, lang: 10, write: 10 }, evidence: 'auto' },
  { id: 'teach', stage: 'make', icon: '🧑‍🏫', name: 'Teach It Back',
    line: 'Teach someone at home, enter the examples you used (the app checks them), then answer your learner’s questions.',
    why: 'If you can teach it, you understand it (the Feynman technique).',
    mins: { math: 25, lang: 20, write: 20 }, evidence: 'auto' },
  { id: 'create', stage: 'make', icon: '🎵', name: 'Story, Song or Comic',
    line: 'Turn the idea into a story, song, rap or comic, with worked examples inside that the app checks.',
    why: 'Making something with an idea connects it to things you already love.',
    mins: { math: 30, lang: 25, write: 25 }, evidence: 'auto' },
  { id: 'mission', stage: 'make', icon: '🌍', name: 'Real-World Mission',
    line: 'Use it for real at home, at a shop or in the kitchen, then enter your real working: the app checks every step.',
    why: 'Using a skill in real life shows you why it matters.',
    mins: { math: 30, lang: 25, write: 25 }, evidence: 'auto' },
  { id: 'mindmap', stage: 'make', icon: '🗺️', name: 'Mind Map',
    line: 'Build a mind map from memory, with an example on every branch: the app checks your examples.',
    why: 'Pulling it all out of your head and organising it shows how the ideas connect.',
    mins: { math: 25, lang: 20, write: 20 }, evidence: 'auto' },
  { id: 'write', stage: 'make', icon: '📝', name: 'Write & Improve',
    line: 'Write a short piece, check it, get feedback, then make it better.',
    why: 'Writing gets better by redrafting with clear feedback.',
    mins: { lang: 35, write: 40 }, evidence: 'text', subjects: ['lang', 'write'] },
  { id: 'check', stage: 'check', icon: '🏆', name: 'Mastery Check',
    line: '8 mixed questions. Score 7 or more to master the topic.',
    why: 'Proves to you (and us) that you’ve really got it.',
    mins: { math: 15, lang: 12, write: 12 }, evidence: 'auto' }
];

window.HL_STAGES = {
  learn: { name: 'Learn it', color: '#6450b5', soft: '#f0edfb', line: 'Understand the idea and why it works.' },
  practise: { name: 'Practise it', color: '#2f7d9a', soft: '#e6f3f8', line: 'Get it right, then get it fast.' },
  make: { name: 'Use it', color: '#b2475e', soft: '#fcebee', line: 'Explain it, make with it, use it for real.' },
  check: { name: 'Prove it', color: '#3f7718', soft: '#eef6e2', line: 'Show you’ve mastered it.' }
};

window.HL_way = function (id) { return window.HL_WAYS.filter(function (w) { return w.id === id; })[0] || null; };
window.HL_waysFor = function (subject) {
  return window.HL_WAYS.filter(function (w) { return !w.subjects || w.subjects.indexOf(subject) !== -1; });
};
window.HL_minsOf = function (wayId, subject) {
  var w = window.HL_way(wayId);
  return w ? (w.mins[subject] || w.mins.math || 15) : 0;
};
