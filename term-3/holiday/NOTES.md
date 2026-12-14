# Holiday Learning Map — how it works, and the decisions behind it

## Pages

| Page | Who | What |
|---|---|---|
| `term-3/holiday/` | Riser | Choose topics → fill Learning Days → readiness meter → send → My Map → activities |
| `term-3/holiday/?view=staff` | Facilitator | The Riser's page with sample topics; nothing is saved |
| `staff/holiday/` | Facilitator | Open/close, topics per Riser, import from the report, plans and work, review queue |
| `staff/bugs/` | Facilitator (in Nishitha's side panel) | Problems Risers report, with page, device, time, screenshot |
| `api/holiday/check` | Server | AI feedback on photos and writing (needs `ANTHROPIC_API_KEY`) |

## Records (Cloudflare data store, no Worker changes)

| Record | Written by | Holds |
|---|---|---|
| `term-3/staff/holiday-gaps` | Staff | `open`, and per Riser: topics (gap / nearly, must), strengths, note, extra topics, min topics |
| `<group>/<kid>/holiday-plan` | Riser | Chosen topics, days with activities, sent time, history |
| `<group>/<kid>/holiday-work` | Riser | Per activity: done, score, best, feel, photo id, text, AI feedback, tries |
| `<group>/<kid>/holiday-photo-<id>` | Riser | One photo (JPEG, under 185,000 characters) |
| `<group>/<kid>/holiday-staff` | Staff | Reviews per activity (OK / redo + note), "reopened" |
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

## Correction built in

| Way | How it corrects |
|---|---|
| Practice Set | Marked at once, worked solution shown; each wrong one comes back as a fresh question like it until right |
| Beat the Clock | A wrong answer shows the right one before the next |
| Mistake Detective | Find the wrong step, then choose the fix; explanation after |
| Flashcard Flip | "Not yet" cards come back |
| Read / Watch | True-or-false check; wrong ones come back once |
| Mastery Check | 8 questions, 7 to pass; every missed one shown with its working; fresh questions each try; after 3 tries it goes to a facilitator |
| Photos and writing | AI feedback (if set up) with "try again" when there's a real mistake; otherwise to the facilitators' review queue. Facilitators can always ask for a redo |
| Write & Improve | Self-check list → feedback → must redraft (and change it) before it counts |

Maths answers accept 3/4, 0.75, 1 3/4, 7/4, -2, "x = 5", 12 cm, ₹40, 25%,
commas in numbers. Right value but not simplified gets a nudge, not a cross.

## Assumptions made (no one to ask overnight)

- Name: "My Holiday Learning Map"; days are "Learning Days" with no dates.
- Topics come from staff (from tomorrow's reports), not chosen freely: the
  Riser chooses *among* their gaps, and staff can make some "must do".
- Bands: A = grades 4–6 topics, B = grades 6–8. Staff pick per Riser.
- Closed until a facilitator presses "Open it" on Staff → Holiday Plans.
- The pretend Riser (Aarav / tester) gets sample topics, so it can be tried
  end to end before real topics are in.
- AI checking uses the model the API skill recommends, at low effort, with
  server-side refusal fallbacks on. Without the key, nothing breaks: the
  work goes to the review queue.
- The 🐞 button shows for Risers only; the Bugs page is in Nishitha's side
  panel (any facilitator can open staff/bugs/ by its address).
