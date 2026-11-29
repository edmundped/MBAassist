# MBAassist

A scalable MBA course learning workspace. The hub holds two courses:
**MBA512 Managerial Finance** and **MBA645 Resources, Incentives and Market Failures**.
(Sustainable Leadership is removed from the hub; its saved work is kept, and
"Show removed courses" on the hub brings it back.) Everything is in one
self-contained `index.html`: no build step, no dependencies, works offline, and
installs to a phone's home screen.

**MBA645 is organised by weekend.** The course home lists Weekends 1–4. Each
weekend shows its sessions day by day, its deadlines (cases, problem sets, the
final essay), its readings and cases, and its **interactive modules**. Weekend
data lives in `PREP_WEEKS`: edit it if the timetable changes, and give a new
reading `week:"w2"` to file it under a weekend.

The **Warm-up** tab is kept apart from the course. It holds everything MBA645
assumes from Managerial Economics: 14 topics with interactive graphs, practice
sets, a readiness check, the glossary and its own Resources shelf. Nothing from
the warm-up appears on the course pages, and the two keep separate progress
(`mbaassist-econprep-v1` for the warm-up, `mbaassist-mba645-v1` for the course).

## MBA645 course modules (Weekend 1)

Seven modules are built from the lecturers' Weekend 1 slides and cases:

| Module | What it covers | Explorers |
|---|---|---|
| Lecture 1 | Market structures, resources and why markets fail | commons, spectrum |
| Lecture 2 | Natural monopoly regulation, competition policy, HHI screens | natural monopoly pricing, merger screen, cartel leniency |
| Lecture 3 | Externalities, Pigouvian taxes, adverse selection, moral hazard | tax/subsidy, insurance death spiral, standard vs tax |
| Case Analysis 1: ECG | Losses, collection and tariffs | loss mark-up |
| Case Analysis 1: GoldBod | A sole legal buyer of small-scale gold | monopsony vs smuggling |
| Problem Set 1 practice | Monopoly deadweight loss, HHI, externality deadweight loss | problem drill (new numbers every time) |
| Case Analysis 2 prep | Lemons, adverse selection, moral hazard | none |

A module is a short deck of cards: ideas, Ghana and Africa examples, worked
examples, explorers, multiple choice, calculations with worked steps, true or
false, drag to sort, match and put in order. Each module also has flashcards
(spaced repetition) and a quiz, and each weekend has a combined set.

Graded work stays graded: case and problem set modules use different numbers
from the assignments, and reflect cards rephrase the questions without
answering them.

**Adding a module.** The sources are in `build/c645/`: `_engine.js` and
`_engine.css` (the player), `w<week><id>.js` (one file per module,
`C645_MODULES.push({...})`) and `x_*.js` (explorers). The warm-up explorers are
in `build/econx/`. Running `python3 build/integrate.py` splices them all into
`index.html` between the marked comments (it checks the script with `node` if
it is installed). The app still needs no build to run; `index.html` is complete. The schema is in `build/c645/_BRIEF.md`. Then link the module from its
session in `PREP_WEEKS` (`mod:["w2l1"]`).

The look is "Harmattan Ledger": warm paper tones, Ashesi maroon as the brand
colour, indigo for MBA645, and system fonts only.

---

# MBA645 warm-up (Managerial Economics recap)

MBA645 lists Managerial Economics as its prerequisite and opens Weekend 1 with a
recap of market structures, then Problem Set 1 on deadweight loss and HHI. This
workspace gets colleagues ready for that.

| Tab | What it holds |
|---|---|
| Plan | Progress ring, countdown to the first class, the next topic, a due warm-up, and what's coming up in MBA645 |
| Topics | 14 topics in 4 units following the three Managerial Economics weekends, plus a 50-term plain-English glossary |
| Practise | 6-question warm-ups, 5-question topic sets, and a 10-question readiness check (pass mark 8) |
| Shelf | Lecture notes, the ECG negotiation session, the three mini-cases, and MBA645 material and compulsory readings |
| Progress | Topic states, strength by kind of decision, and answers you were sure of but got wrong |

**How a topic runs (about 6 minutes):** topics open as swipe cards (or "One page" if you
prefer scrolling): a gut-check prediction first, then the picture, an **interactive explorer**,
the idea, a worked example, quick checks, a "watch out", and where you'll use it in MBA645.

**Interactive explorers (18, one or more per topic).** Drag the point on the graph or use the
slider; every readout, shaded area and formula updates live, and each explorer ends in a small
challenge ("Find the output that makes the most profit", "Find the one merger that tips the
market above 1,800"). Highlights for Weekend 1: monopoly deadweight loss, surplus and pollution,
cartel cheating, an HHI calculator that takes your own market shares, and Akerlof's lemons
unravelling round by round. Explorer sources live in the `ECONX-NEW` block of `index.html`.

**Points and study days (all courses).** One points total: +10 for a first-try correct answer,
+30 when a topic turns Ready, +15 for a solved challenge or an on-time warm-up, +20 for fixing
a "sure but wrong" answer, +50 for being ready before a deadline. Nothing is ever taken away.
A study day is 5 answers or a finished topic; class days count automatically, so there is no
streak to lose.

**Check what I already know** is a short adaptive diagnostic. Each topic gets one
question plus a "how sure are you?" tap; topics answered correctly get one
follow-up. Two different correct answers mark a topic ready (the same rule as
Finance's mastery engine, but stored separately). Confident wrong answers are
marked Priority and come first.

**Accuracy:** the lecture notes contain errors (for example reversed
cross-price elasticity signs, and competitive demand called "perfectly
inelastic"). The warm-up teaches the correct textbook version. Every number in
the 14 diagrams is checked by assertions when they are generated.

## Adding material later

All content is data in the block marked `ECON PREP: content` in `index.html`.
No code changes are needed.

- **A new MBA645 slide deck, reading or case:** add an entry to
  `PREP_RESOURCES_COURSE` with a new `id`, a `kind` (for example
  "MBA645 reading"), a title, `why`, optional `url`, the `topics` it links to,
  and today's date in `added`. It shows a **New** badge for 14 days.
- **A new question:** add to `PREP_ITEMS` with a new id; `t` is the topic id
  and `c` is the 0-based index of the right answer.
- **A new topic:** add to `PREP_TOPICS` with at least 5 questions, 2 of them
  tagged `diag`.
- **Dates:** `PREP.starts` (first class) and `PREP_SCHEDULE` drive the countdown
  and the "Coming up" list.

Open the app with `?debug` to have content problems listed in the console.
Ids are permanent: never rename or reuse one; set `retired:true` instead.

The warm-up's progress lives in this browser under its own key and is included
in the existing backup and restore. Cross-Border Business has been removed from
the app; any Cross-Border notes already saved in a browser are kept and still
included in backup files.

---

# Sustainable Leadership & Ethical Business

A weekend intensive, so this course works nothing like the finance one. There
is no question bank to grind and no score. It opens on whatever is next, holds
the frameworks and case facts, and gives you somewhere to keep **your own
words** for the two written deliverables.

## It knows what day it is

The course reads the device clock and decides which of five states you are in.
Time picks the **default screen only** — it never hides anything. Any tab is
always one tap away, and **Jump to another day** cycles the states manually if
the clock is wrong or you want to read ahead.

| State | What opens |
|---|---|
| Before Friday | Reflection one, due before the Friday session |
| Friday | The lens grid and the compass |
| Saturday | The live studio block, with the run sheet and build timers |
| Sunday | The culture and governance cards Part A diagnoses with |
| After | The group case report, then the individual strategy report, counting down |

On Saturday it goes finer than the day. Between 09h20 and 09h50 you are in the
Part A build window and it opens on the storyboard sheet; at 10h20 it rolls to
Part B. Those timings come from the student pack — the facilitators keep the
real clock.

### If the dates move

One line, near the top of the Sustainable Leadership block in `index.html`:

```js
const SL_DATES={fri:"2026-08-14",sat:"2026-08-15",sun:"2026-08-16"};
```

Both report deadlines are derived from the Sunday date (two weeks and three
weeks), so changing these three dates fixes everything downstream. Ghana is on
GMT year-round with no daylight saving, so the device clock is safe to trust.

## The six course modules

**Now** — one card, one action. Built for a phone on the way to campus rather
than a dashboard. It also carries the weekend map and export reminder.

**Before** — 23 cards across the three days, two to four minutes each. Each has
the idea, why it matters and what to watch for. Twenty carry a quick check with
a real answer; the three that don't are the ones where the reading itself says
there is no single right answer. Checks give coaching feedback: correct answers
explain the reasoning, and inaccurate answers explain the misconception and let
the student revise.

**In Class** — the live class workspace. It links Friday's decision work,
Saturday's Material World group studio and Sunday's diagnosis cards, then turns
Saturday into a group sheet once the student picks a material: anchor case,
guiding question, six chain stages, seven enterprise elements, thirty-minute
build timers and a three-minute pitch timer.

**Decisions** — the HBR Vestenborg/Greenspan supplier case, worked through the
Markkula framework. You choose which option each of the six lenses favours, and
the app shows you where they split, because the framework states plainly that
the lenses may lead to different answers. Only after all six are placed does it
offer the publicity test and reveal what the two practitioners actually said —
neither of whom terminated the relationship. Below that, O'Toole's compass as a
hard budget of twenty tokens, so liberty, equality, efficiency and community
cannot all be funded; and Wells Fargo's two competing diagnoses side by side.
Lens choices are coached rather than marked right or wrong: each option tells
the student what that argument must defend.

**Reports** — where most of the marks are. The group case report structured as
symptom, root, frameworks applied or not, and a remedy with a named owner and a
first move. Then Part A: stated values against enacted behaviour, the structures
sustaining the gap, and interventions that each need a level, an owner, a
sequence and an indicator — with the level picked from Taylor's five. Then Part
B's eight governance areas.

**My Work** — a quiet device-local summary: cards read, checks answered,
value-chain stages drafted, enterprise elements drafted, report fields started,
governance areas started, and export.

## What it will not do

It holds frameworks, case facts and your own notes. It does not write your
reflections or your reports, and nothing in it is a grade or an estimate of one.
Progress is device-local; export before clearing your browser.

## Known gap

Part B benchmarks against GRI, ISSB, IFRS S1 and S2, TCFD and the Ghana Stock
Exchange ESG Disclosure Manual. No reading for these had been circulated when
this was built, and Giving Voice to Values is named as a required framework for
Part A with no source either. Both are flagged in the app.

---

# Managerial Finance

## What it does

The landing page is a course hub. Inside Managerial Finance, the home screen is
split into two clearly separated sections: **Lectures** (the masterable weekly
content, shown as progress cubes) and **Study tools** (cross-cutting utilities,
shown as a list — they are not the same as a lecture and no longer look like
one).

### Lectures

| Module | Source | Questions |
|---|---|---|
| Foundations | Lecture 1 — introduction & financial markets | 60 |
| Performance | Lecture 2 — measuring corporate performance | 87 |
| Time value | Lecture 3 — time value of money & applications | 113 |
| Bonds | Lecture 4 — bond valuation & analysis | 86 |
| Stocks | Lecture 5 — stock valuation & market efficiency | 88 |
| Cost of Capital | Lecture 6 — cost of capital estimation | 62 |
| Capital Budgeting | Lecture 7 — capital budgeting analysis | 75 |
| Project Cash Flows | Lecture 8 — cash-flow estimation | 60 |
| Risk & Return | Lecture 9 — introduction to risk and return | 60 |
| Mergers & Acquisitions | Lecture 10 — M&A as a capital-investment decision | 60 |

### Study tools

| Tool | What it is |
|---|---|
| Quiz 2 prep | 25-question simulator for bonds, stocks, cost of capital, capital budgeting techniques, and project cash flows |
| Final exam prep | 25-question full-course mixed simulator across every Managerial Finance lecture |
| Teach mode | 41 lessons — one per topic, covering Lectures 1-10 — that explain each idea from scratch |
| Formula map | A framework for selecting the right formula |
| Case room | 11 current cases — the MBA Decision minicase plus lecture breakouts through Lecture 10 |
| Calculator | 67 formulas with step-by-step workings |

**751 drill questions in total**, across 41 topics.

## First run

The first time someone enters their name they get a short **What's inside**
screen — a scannable tour of where everything lives, grouped into the weekly
loop (lectures, teach mode, drill), what to reach for when stuck (formula map,
calculator, case room), and how progress is kept (the ☰ menu, backups, adding
the app to a phone home screen). It closes with the academic-integrity rule.

It appears once, then never again. Anyone can reopen it from **☰ → What's
inside**. Deep links are never interrupted by it, and clearing progress with
"Begin a fresh session" does not replay it. All the counts on that screen are
read from the data at render time, so they stay correct as content is added.

## Teach mode

Teach mode is where the material gets *explained* rather than tested. There is
one lesson per topic — **41 lessons covering Lectures 1-10**, roughly four to
six minutes each.

A lesson is a sequence of blocks revealed one at a time, so you read a little,
then do something:

- **Idea** — a short chunk of plain-language explanation.
- **Quick check** — a multiple-choice question with instant feedback and a short
  why. You cannot continue until you answer it, so the retrieval practice can't
  be skipped past.
- **Think first** — an open question you consider before tapping to reveal the
  answer, for the "why" questions where naming your own reasoning is the point.
- **Worked example** — a full computation with a cash-flow timeline where the
  topic calls for one. Conceptual topics simply don't have these.
- **Watch out** — the mistake the exam actually punishes.
- **Worth remembering** — the closing recap.

Finishing a lesson marks it complete, and the lesson list shows per-lecture
progress. Every lesson ends with a **Drill this topic** button that drops you
straight into that topic's questions while it is fresh.

Teach mode is also a standalone study tool that lists all 41 lessons grouped by
lecture, for when you want to browse them independently of a concept.

## Inside a lecture: the concept page

A lecture is **one scrolling page of concepts**, not a set of tabs. Everything
about a single idea lives in one place, because that is the unit students
actually think in ("I'm weak on YTM").

The page opens with how far through the lecture you are and a **Continue** card
naming the one concept most worth opening next — so a lecture never opens on a
screen with nothing to do.

Then one row per concept, each showing its state at a glance through three pips
(notes · lesson · practice) and a mastery bar. Tapping a row opens everything
for that concept:

- the coaching note and the "by the end you can…" objectives
- the key points
- **Lesson** — that concept's guided lesson
- **Practise** — 10 questions on this concept alone
- **Formulas** — the step-by-step calculators this concept uses

At the foot of the page is a **whole-lecture** drill that deliberately mixes
every concept together, at 5 / 10 / 20 questions. That separation is on purpose:
practising one concept right after learning it helps consolidate it, but the
exam won't tell you which idea a question is testing, so the mixed drill is
where that skill gets built.

### What the states mean

A concept is never just a percentage. The app distinguishes:

| State | Meaning |
|---|---|
| Not started | Neither taught nor practised |
| Learned — not practised yet | Lesson done, no questions answered — the gap retrieval practice exists to close |
| In practice · n/m retired | Working through it |
| Needs another look | Answered a fair number, accuracy still low |
| Solid · all retired | Every question retired |
| Solid — last practised n days ago | Retired but going cold |

The middle two states are the point: previously a concept you had been taught
but never tested on displayed as `0%`, identical to one you had never opened.

Because formula sheets are usually provided, drill questions should emphasise
setup, computation, and interpretation rather than asking students to identify
or recite formulas.

## Prep modes

Two simulator tools sit at the top of Study tools:

- **Quiz 2 prep** draws 25 multiple-choice questions from the 371-question Quiz 2
  scope: bond valuation, stock valuation, cost of capital calculation, capital
  budgeting techniques, and capital budgeting cash flows.
- **Final exam prep** draws 25 mixed questions from the full 751-question Managerial Finance
  bank.

Both reuse the same mastered-question records as normal drills, so missed items
stay high priority. Hints stay available because prep is meant to teach as well
as test: a hinted correct answer is still marked correct, but it does not retire
the question until the student can answer it unaided. The flag-question option
remains available.

## Hints

Every drill question has a **Hint** button, in two stages.

1. **Think it through** — a method prompt for that topic: what to ask yourself,
   where the trap usually is. It never names the answer. There is one for each
   of the 41 topics.
2. **Narrow the options** — strikes out two wrong answers, leaving a choice of
   two.

There is a deliberate cost. Answering correctly after a hint is still marked
correct, but it does not advance the streak, so the question comes back to be
answered unaided before it retires. Your existing streak holds rather than
resetting — a hint costs progress, not ground. The drill summary reports how
many you used.

## Difficulty

Every question carries a level, shown as dots beside the question number:

- **Recall** — definitions and identification
- **Apply** — a single-step calculation, or applying a rule to a case
- **Analyse** — multi-step calculations, traps, and questions where two rules
  conflict

Levels are assigned by ranking each question against the others *in its own
topic* on calculation depth, scenario length and trap markers, then splitting
into thirds. They measure relative difficulty within a topic, not an absolute
standard.

Drills adapt. When a lecture is new to you the batch runs roughly 6 recall, 3
apply, 1 analyse. As questions retire that inverts to 1 / 3 / 6. The target
level never crowds the others out entirely, so the basics stay warm and you
meet the occasional hard question early.

Difficulty only ever breaks ties. Questions you missed still come first,
whatever their level.

## Academic integrity notice

This app is for learning and revision only. The MBA512 syllabus does not allow
ChatGPT, Claude, or any other AI chatbot for graded deliverables, including
quizzes, assignments, case analysis, and the final exam. Use the app to prepare
beforehand, then complete course deliverables on your own.

## How the question rotation works

Progress is tracked per question, not per topic. Every question sits in one of
four bands, and the drill queue is filled from the top down:

1. **Missed** — you answered it wrong. Comes back first.
2. **Never seen** — not yet served in this session.
3. **Part-way** — answered right once, needs one more.
4. **Retired** — right twice in a row. Only reappears once everything else is
   retired, for maintenance.

Within a band the least recently served question comes first, so nothing
repeats until the rest of the band has had its turn. Anything served in the
drill just gone sits out one round, so a correct answer means you recalled it
rather than remembered it from two minutes ago.

In practice: you will see every question in a module once before any of them
repeat, the second correct pass retires them, and questions you miss return at
the next opportunity.

Answer options are shuffled every time a question is drawn, so there is no
position to memorise.

## Progress and sessions

Progress lives in this browser under a session ID, shown in the ☰ menu. It
survives closing the tab and reloading. **Begin a fresh session** clears every
mastery record and completed lesson, and restarts the rotation. Classmates using
the app on their own devices keep separate progress.

Because that progress lives only in one browser, the ☰ menu also has **Save a
backup file** and **Restore from a file**. Export a small JSON file to keep your
mastery, completed lessons and flags safe, and restore it after clearing site
data or on another
device. A day counter (streak) on the home screen tracks consecutive days of
practice.

Question flags also stay local to the current browser session. They are meant
as a review aid for suspected faulty questions, not as automatic submissions.

## Use it locally

Open `index.html` in any browser.

## Publish with GitHub Pages

1. Push this folder to the repository root.
2. **Settings → Pages**.
3. **Deploy from a branch**, `main`, `/ (root)`.

Then open the page on your phone and use **Share → Add to Home Screen**. It
installs as a standalone app and works with no signal after the first visit.

## Notes

- Enter rates as percentages in the calculator: type `11` for 11%.
- Numeric answers were checked against the lecture slides and recomputed
  independently; the calculator engine is the previously tested one, unchanged.
- The home hero (`assets/study-hero.png`) is a study-scene image evoking the
  Ashesi hillside campus. To swap in a real campus photograph, drop it in
  `assets/` under the same name; freely-licensed options are available on the
  Wikimedia Commons Ashesi University category, which should be credited if used.
- The case room gives you the facts, the questions and the method — not filled-in
  answers. Build the timeline and run the numbers yourself.
- Your syllabus bars AI tools on graded work. Drill with this beforehand, then
  sit the quiz on your own.
