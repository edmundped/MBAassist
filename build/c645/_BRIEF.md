# MBA645 Weekend 1 content builder brief (read fully)

Context: MBAassist is an offline phone-first study PWA for Ashesi MBA students (Ghana). The course is
**MBA645 Resources, Incentives and Market Failures** (Dr Theo Acheampong and Dr Prince Baah). Weekend 1
ran Fri 27 – Sun 29 Nov 2026. **Problem Set 1 and Case Analysis 2 are due TODAY (Sun 29 Nov)**, so
quality AND speed matter. The owner's instructions: build Weekend 1 out from the course's own materials
with quizzes and lots of interactivity (flashcards, drag-and-drop, explorers) so learners appreciate the
context. **Managerial Economics is only the prerequisite and lives in a separate "Warm-up" tab: do NOT
reference warm-up topics, warm-up ids (pt_*), or "the warm-up" anywhere in your content.** Teach from the
MBA645 slides and cases themselves.

Source files (text extracted; originals are PDFs in /mnt/user-data/attachments/b12a65e8-f7ac-53d4-ac0e-e7042be644ba/ —
use the Read tool with pages= to see slides whose diagrams/tables/equations are garbled in text):
- Lecture 1: /home/claude/src/w1/80c556de-MBA645_Lecture_01_Structures_Resources_and_Market_Failure.txt
- Lecture 2: /home/claude/src/w1/25d70bf3-MBA645_Lecture_02_Market_Power_and_Government_Intervention.txt
- Lecture 3: /home/claude/src/w1/37736c33-MBA645_Lecture_03_Externalities_and_Information_Problems.txt
- Case Analysis 1 (ECG): /home/claude/src/w1/b2dad426-MBA645_Case_Analysis_1_ECG.txt
- Case Analysis 1 (GoldBod): /home/claude/src/w1/08f66f03-MBA645_Case_Analysis_1_GoldBod.txt
- Syllabus: /home/claude/src/syllabus_MBA645.txt · Akerlof notes etc: /home/claude/src/mba645/*.txt

## Output: one data file per module + optional explorer files, all in /home/claude/build/c645/
Module file `<moduleid>.js` contains exactly one statement: `C645_MODULES.push({...});` (valid JS object
literal; double-quoted strings; no template literals; no functions). Schema:
```
{ id:"w1l2", week:"w1", order:2, kind:"lecture"|"case"|"practice",
  n:"Lecture 2", t:"Market power and government intervention", src:"Lecture 2 slides (Acheampong & Baah)",
  mins:25, goal:"one sentence: what you'll be able to do",
  outcomes:["…","…"],                       // from the slide "What you should be able to do"
  cards:[ ...the learning sequence, 14–26 cards... ],
  flash:[ {f:"front (term or question)", b:"back (≤ 40 words)"} ... 15–30 ],
  quiz:[ {i:"q_w1l2_01", q:"…", a:["…","…","…","…"], c:1, e:"why, 1–2 sentences", L:1|2|3} ... 12–20 ] }
```
Card kinds (`k`), pick a varied, engaging sequence — never more than 2 text cards in a row:
- `{k:"idea", h:"heading", p:"≤ 110 words; **bold** allowed; \n\n for paragraph"}`
- `{k:"plain", p:"the idea in one or two plain sentences", formula:"optional plain-text formula"}`
- `{k:"eg", h:"Worked example", problem:"…", steps:[["label","text"],…≤6]}` — use the slides' own numbers.
- `{k:"ghana", h:"…", p:"≤ 90 words: a Ghana/Africa application from the slides/cases"}`
- `{k:"mcq", q, a:[3–4], c, e}` — an inline check (also counts towards mastery).
- `{k:"calc", q:"…", ans:number, tol:number, unit:"GH₵"|"%"|"" , steps:[["label","text"],…], e:"one line"}` — learner types a number, gets the worked solution.
- `{k:"sort", prompt:"Drag each item into the right box", bins:[["rival","Rival & excludable"],…2–4], items:[{t:"Cocoa beans", bin:"rival", why:"…≤ 20 words"},…5–10]}` — drag-and-drop (tap-to-place on phones).
- `{k:"match", prompt:"Match each … to …", pairs:[["left","right"],…4–6]}` — tap-to-match.
- `{k:"order", prompt:"Put these in order …", items:["first","second",…4–6], why:"…"}` — drag to reorder (give the CORRECT order; the app shuffles).
- `{k:"truefalse", items:[{s:"statement", v:true|false, why:"…"} …4–6]}` — swipe/tap true or false.
- `{k:"explore", x:"c645_<key>"}` — an interactive explorer you build (below).
- `{k:"fig", svg:"<svg …>…</svg>", caption:"…"}` — optional static diagram as inline SVG (viewBox 300 wide; colours ONLY via CSS vars: var(--ink), var(--ink-2), var(--ink-3), var(--line-2), var(--dx-demand), var(--dx-mc), var(--dx-supply), var(--dx-loss), var(--dx-profit); font-size 10–12; <title> inside). Prefer explorers for anything with numbers.
- `{k:"reflect", q:"an open question to think about (no answer stored)", hint:"…"}`
- `{k:"bridge", p:"where this shows up in MBA645: later sessions, cases, the final essay (from the syllabus)"}`

## Explorers (interactive graphs/models): /home/claude/build/c645/x_<key>.js
First line exactly `/* @course c645 */`, then `ECONX.c645_<key>={prompt, html(), init(el)};`. You MUST use
the shared toolkit /home/claude/build/econx/_toolkit.js (+ _toolkit.css): EX.plot/axes/path/poly/drag/range/
read/seg/onSeg/hint/goalBox/goal/money/n. Study the reference /home/claude/build/econx/monop.js (style,
drag + slider in sync, readouts, live formula line, hint that explains WHY, a challenge judged on release via
g.settle()). Challenge keys "c645-<key>-<name>". Optional x_<key>.css scoped under [data-econx="c645_<key>"].
Use the lecture's own numbers so the explorer agrees with the slides. viewBox 300 wide; real tick numbers;
no label collisions; GH₵/US$ as the slides use.
Test an explorer alone: `python3 /home/claude/build/t/xharness.py <key> [dark]` writes and screenshots a
standalone page (/tmp/claude-0/xh/<key>.png) and prints console errors; view the PNG with the Read tool. Set
control values via page scripts if you extend the harness (copy it to your own file; don't edit the original).

## Rules
- Accuracy first: every number must match the slides or be computed and labelled "(illustrative)". Correct obvious slide typos and say so in `e` or the card.
- **Copyright:** these are the lecturers' slides and copyrighted cases: explain in your own words; short quotes only (≤ 15 words); no copying of tables wholesale (summarise key figures).
- **Academic integrity:** Problem Set 1 and the Case Analyses are graded. Never write answers to the actual assignment questions. Practice problems must use DIFFERENT illustrative numbers; case modules build understanding (facts, actors, concepts, questions to think about), not ready-made answers.
- Voice: British spelling, plain English for second-language readers, sentences ≤ 25 words, GH₵ 75 / US$ 2.4bn format.
- Validate: `node -e "global.C645_MODULES=[];require('/home/claude/build/c645/<id>.js');const m=C645_MODULES[0];console.log(m.id,m.cards.length,m.flash.length,m.quiz.length)"` must run; quiz `c` must point at the right answer; vary the correct position.
- Buttons inside explorers: use class "cbtn" (main action) or "plink" (secondary); EX.seg for toggles. Plain <button> renders unstyled.
- Do not edit /home/claude/MBAassist/index.html, the toolkit, or other builders' files.

## Reply
Module id(s), card count by kind, flashcards, quiz items, explorers built (key + the aha in one line), and any slide errors you corrected. Keep it short.
