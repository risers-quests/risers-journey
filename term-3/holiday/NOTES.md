# Holiday Learning Map — how it works, and the decisions behind it

## Pages

| Page | Who | What |
|---|---|---|
| `term-3/holiday/` | Riser | Choose topics → fill Learning Days → readiness meter → send → My Map → activities |
| `term-3/holiday/?view=staff` | Facilitator | The Riser's page with sample topics; nothing is saved |
| `staff/holiday/` | Facilitator | Open/close, topics per Riser, import from the report; each Riser's plan vs progress, levels and reports (read only) |
| `term-3/holiday/` as a parent | Parent | The child's map, Plan vs Progress, every report, the PDF; read only |
| Parent Home (`/`) | Parent | A Holiday card: on track or behind, last day worked, that day's results, a "New" badge |
| `staff/bugs/` | Facilitator (in Nishitha's side panel) | Problems Risers report, with page, device, time, screenshot |
| `api/holiday/check` | Server | AI coach comments on photos and writing (needs `ANTHROPIC_API_KEY`); never a mark |

## Records (Cloudflare data store, no Worker changes)

| Record | Written by | Holds |
|---|---|---|
| `term-3/staff/holiday-gaps` | Staff | `open`, and per Riser: topics (gap / nearly, must), strengths, note, extra topics, min topics |
| `<group>/<kid>/holiday-plan` | Riser | Chosen topics, days with activities, sent time, history |
| `<group>/<kid>/holiday-work` | Riser | Per activity: done, last score, best, feel, a one-line summary of each go; `log` (every finished activity, for history and the parent card) |
| `<group>/<kid>/holiday-rep-<item>` | Riser | The full report of that activity's last 5 goes: every question, first answer, right answer, working, fixed or not, text, coach comment |
| `<group>/<kid>/holiday-photo-<id>` | Riser | One photo (JPEG, under 185,000 characters) |
| `<group>/<kid>/bug-reports`, `bug-shot-<id>` | Riser | Their reports, screenshots |
| `term-3/staff/bug-status` | Staff | New / looking at it / fixed, with a note |

The store caps a record at 200,000 characters, so each photo is its own record
and is compressed in steps until it fits (a 12 MP phone photo comes to ~180K).

## The meter (holiday-engine.js)

A topic is ready when it has all of:

| | Gap | Nearly there |
|---|---|---|
| Time | 105 min | 70 min |
| Learn it (Read or Watch) | 1 | 1 |
| Practise it | 2 | 1 |
| Use it (Teach, Create, Mission, Mind Map, Write) | 1 | 1 |
| Prove it (Mastery Check, on or after the topic's last day) | 1 | 1 |
| Spread over | 2 days | 1 day |

The plan can be sent when every chosen topic is ready, the Riser has chosen at
least 3 topics (or fewer if staff set fewer), uses at least 3 Learning Days,
and no day is over 4 hours (over 2½ hours gets a gentle "big day" note).

Times per activity are in holiday-ways.js. They're the time a focused
10–13-year-old takes, including the checking: e.g. a 10-question maths
Practice Set is 25 min, Read & Get It 15 min, a Mastery Check 15 min.

## Every activity is marked by the app (no facilitator needed)

| Way | How it's checked |
|---|---|
| Practice Set | Marked at once, worked solution shown; each wrong one comes back as a fresh question like it until right |
| Beat the Clock | A wrong answer shows the right one; report shows the three round scores |
| Mistake Detective | Find the wrong step, then choose the fix |
| Flashcard Flip | "Didn't know it" cards come back |
| Read / Watch | True-or-false check; wrong ones come back |
| Teach / Mission / Mind Map / Create (Maths) | The real calculations typed in (2–3) and checked exactly, step by step (`E.calc`); they must be about the topic (`E.CALC_NEED`), different from each other, and fixed if wrong. Then 2–3 topic questions ("your learner asks…") with correction |
| Teach / Mission / Mind Map / Create (Language, Writing) | 4–6 topic questions or true/false with correction; what they wrote goes in the report |
| Write & Improve | Rule checks the app can be sure of (length, sentences, capitals, end marks, "I", run-ons) must all pass; then 4 topic questions; the AI coach (if set up) comments and offers one improve round |
| Mastery Check | 8 questions, 7 to pass. Not passed: every miss shown with its working, then a 5-question Fix-up Practice before a fresh check, as many goes as needed |

Photos are optional, for the report. The pass/fail always comes from typed, auto-marked work.

## Names

| Thing | Names |
|---|---|
| Topic need (from staff) | 🧱 Build it (gap) · ✨ Polish it (nearly there) |
| Topic level (from the work) | 🏆 Mastered (Mastery Check only) · ⭐ Confident (≥80% first time) · 🔧 Practising (50–79%) · 🌱 Starting (<50%) · ⚪ Not started |
| One activity's result | 🌟 Excellent (≥90%) · 💪 Strong (≥75%) · 🔧 Getting there (≥50%) · 🌱 Needs more practice |
| Plan vs Progress | 🏁 Finished · 🚀 Ahead of plan · 🟢 On track · 🟡 A little behind · 🔴 Behind |

## Dates

Each Learning Day gets a date the Riser picks from a calendar of the break
(19 Dec – 4 Jan unless staff set `start`/`end` on holiday-gaps). Days don't
have to be next to each other. A plan can't be sent with an undated day.
After sending, "Change my plan" edits a copy (nothing saved until "Save my
changes"); finished activities are locked. On My Map, any day can be moved
to a new date; a passed day with work left shows in red. A move that would
put a Mastery Check before its practice is undone, with a message.

Maths answers accept 3/4, 0.75, 1 3/4, 7/4, -2, "x = 5", 12 cm, ₹40, 25%,
commas in numbers. Right value but not simplified gets a nudge, not a cross.

## Assumptions made (no one to ask overnight)

- Name: "My Holiday Learning Map"; days are "Learning Days", each on a date the Riser chooses.
- Topics come from staff (from tomorrow's reports), not chosen freely: the
  Riser sees every gap from their report and chooses which to work on (at
  least 3, changeable per Riser). Nothing is "must do". Each subject's
  topics are shown in learning order (`E.SEQ`, `E.BUILDS` in
  holiday-engine.js): foundations first, each saying what it builds on.
- Bands: A = grades 4–6 topics, B = grades 6–8. Staff pick per Riser.
- Closed until a facilitator presses "Open it" on Staff → Holiday Plans.
- The pretend Riser (Aarav / tester) gets sample topics, so it can be tried
  end to end before real topics are in.
- The AI coach runs at low effort with server-side refusal fallbacks. Without
  the key nothing breaks: the comments just don't appear.
- No emails: parents check dashboards, so progress goes to the parent Home
  card and the read-only map; a "New" badge until they open it.
- Reports keep the last 5 full goes per activity (the store's 200,000-character
  record cap); the history log keeps every go's score.
- Textbook Practice was removed: a photo of a worksheet can't be marked
  without a person.
- The 🐞 button shows for Risers only; the Bugs page is in Nishitha's side
  panel (any facilitator can open staff/bugs/ by its address).

## Overnight log

| Pass | What changed |
|---|---|
| 02:50 IST | +7 Maths topics: Bar Models (Singapore model method: part-whole, comparison, units), Pythagoras, Speed-Distance-Time, Probability, Simultaneous Equations, Linear Graphs & Gradient, Expanding & Factorising |
| 02:50 IST | +7 Language/Writing topics: Pronouns, Articles & Determiners, Comparatives & Superlatives, Spelling Rules, Clauses & Complex Sentences, If Sentences, Information Writing. Catalogue: 54 topics |
| 02:50 IST | Every Maths topic now says what its typed working must show (`CALC_NEED`, with a tested example); angles must start from 180/360/90 |
| 02:50 IST | Checker fixes: a typed fraction is one number (1 1/2 ÷ 3/4 = 2, was 0.125); numbers with commas count as big numbers; 0 at the bottom of a fraction is refused |
| 02:50 IST | Report import: exact words beat partial ones (“Factorisation” → Expanding & Factorising); names for every new topic |
| 07:50 IST | +2 Language topics: Prepositions, Conjunctions & Connectives. Catalogue: 56 topics. Import names added (prepositions, connectives, linking/joining words) and tested with made-up report lines |
| 07:50 IST | Final run: engine checks and the full browser test (desktop and phone) pass. Overnight passes switched off |

## Open: one-page summary per child from the school's reports (Drive)

- The reports are in the school's Google Drive folder "Student reports", in class folders 3A, 4A, 5A, 5B, 7A and 8A.
- Sharing is locked to the Life Hub domain, which is right for children's reports, so the files can't be fetched with a public link.
- To read them, a session needs the Google Drive connector, signed in with a Life Hub account that can open the folder.
- What's wanted: one page per child listing their gaps and nearly-there topics, matched to the 56 Holiday Map topics. Topics that don't match are flagged.
- The reports are private: process them inside the session, and never commit or publish them.
