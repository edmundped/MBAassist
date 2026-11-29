# Explorer builder brief (read fully before starting)

You are building interactive "explorers" for the Managerial Economics warm-up in MBAassist, a phone-first offline study app for MBA students in Ghana (MBA645 started Fri 27 Nov 2026; Problem Set 1 on DWL and HHI is Sunday 29 Nov). The owner's priority: colleagues UNDERSTAND the basics by playing with the model. It must be easy and fun.

## Read first
- Spec (the source of truth for each explorer: aha, model, controls, live updates, challenge, test values): /home/claude/audit/interactive.md (section numbers given in your task).
- Toolkit you MUST use: /home/claude/build/econx/_toolkit.js and _toolkit.css (EX.plot/axes/path/poly/drag/range/read/seg/onSeg/hint/goalBox/goal/money/n). Do not edit them; if you truly need a helper, define it privately inside your own file and mention it in your reply.
- Reference implementation to copy the style of: /home/claude/build/econx/monop.js (header comment, structure, prompt, html(), init(el), drag + slider in sync, readouts, live formula line, hint, challenge judged on release via g.settle()).
- Topic content in /home/claude/MBAassist/index.html: search `const PREP_TOPICS` for your topic (its figure, worked example, units GH₵ vs US$/$) and `const PREP_FIGS` to see the static diagram it should agree with. Economics brief: /home/claude/team/economist.md.
- Existing old explorers (search `const ECONX`) show the old look; your files replace or add to them.

## Rules
- One file per explorer: /home/claude/build/econx/<key>.js, first line exactly `/* @topic <topic_id> @order <n> */`, then `ECONX.<key>={prompt, html(), init(el)};`. Optional <key>.css for styles only that explorer needs (prefix classes with your key). Reuse toolkit classes for curve roles (xx-d, xx-mrl, xx-mcl, xx-atc, xx-avc, xx-s, xx-guide, xx-z-cs/ps/profit/loss/dwl, xx-lab + xx-c-*).
- Never edit /home/claude/MBAassist/index.html, the toolkit files, monop.js, or other builders' files.
- viewBox 300 wide; height to fit (two panels ≤ 300 tall). Ticks with real numbers on both axes. Labels must not collide (check the screenshot). Use the topic's units. Numbers formatted with EX.money / EX.n; minus sign via EX.money.
- Controls: one or two per explorer, phone-friendly (drag the point itself where it's a curve; EX.range slider in sync; EX.seg for 2–4 discrete choices). Every control change updates everything live; challenges are judged on release (g.settle()) or after a tap, never mid-drag. Challenge key must be unique: "<key>-<name>".
- Copy: British spelling, plain English for second-language readers, sentences ≤ 25 words. Hints explain WHY, not just what. No exclamation marks except the toolkit's "Found it!".
- Economics must be exactly right. Implement the spec's test table and verify every row in the browser.

## How to test (private copy; do not touch the real app)
1. `python3 /home/claude/build/integrate.py --out /tmp/claude-0/<yourname> --only <key1>,<key2>` (rerun after every edit; it prints js: ok or the syntax error).
2. Serve it once in the background: `cd /tmp/claude-0/<yourname> && python3 -m http.server <yourport>`.
3. Drive it with Python playwright (chromium executable_path="/usr/bin/google-chrome", args=["--no-sandbox"], viewport 390x844, has_touch=True). Before loading, set localStorage 'mba512-session-v2' = {"id":"S","name":"Ama","at":1,"last":1,"views":1,"started":true,"oriented":true}, 'mbaassist-econprep-v1' = {"started":true}, and 'mba512-theme' = 'light' or 'dark'. Lesson view: `#econprep/topic/<topic_id>` (explorers render under the figure). Card view: `#econprep/cards/<topic_id>` then click `.pnext` until `[data-econx="<key>"]` appears. /home/claude/build/t/xtest.py <topic> <key> [dark|light] <url> is a starting script.
4. For each test row: set the control (e.g. set the range input's value and dispatch 'input', or simulate drags with page.mouse), read `.econx-read b` texts, compare. Also: drag on the SVG in card view must NOT change the card; light and dark screenshots must look right (view them with the Read tool); no console errors.

## Reply
For each explorer: key, topic, the aha in one line, test rows passed (x/y), and anything you changed from the spec and why. Keep it short.
