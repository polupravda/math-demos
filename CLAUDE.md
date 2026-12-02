# Moving Maths

A children's maths app (Vite + React + TypeScript), deployed to GitHub Pages from `main`.

**Read `docs/design-decisions.md` before changing anything.** It records the decisions about audience, look, layout, mastery rules and awards, and why each was made. Update it whenever a decision changes.

Rules that are easy to break:

- **Two sections.**
  - **Concepts** (`#learn`) are for primary school children who can't read well yet: as little text as possible, picture prompts, everything read aloud, always bright and light.
  - **Explorations** (`#explore`) keep their original design and dark mode. Don't apply the Concepts redesign to them.
- **Scope new Concepts styles** under `html[data-area="learn"]` or Concepts-only classes, in `src/styles/kid.css` Before using a new class name, grep `kid.css` for it: the helper drawers once reused `.hp` (the hundred-square pieces) and moved every piece off screen.
- **Show it before you change it.** Before a task changes something the child already knows (64 is 6 tens and 4 ones, and now it's also 5 tens and 14 ones), add an interactive level where the child makes that change with their own hands and watches it happen, before any question asks for it in numbers. Doing the change isn't enough: the child must then type what came of it (after breaking a ten of 35: "? = 2 tens + 15 ones"), so they see it's still 35.
- **One action per task.** A spoken task asks for one thing. An interactive level that needs two (change, then say what came of it) is a pair of tasks on the same numbers (`src/practice/pairs.ts`). Example: Place value's *Break a ten, make a ten* comes before *Make it another way*. See "Show it before you change it" in `docs/design-decisions.md`.
- **As little as possible on one view.** No written tips or explanations ("Show me" speaks them), no visual instructions, no prompt when the picture is the whole task, no buttons where the blocks themselves can be moved.
- **Drag, don't tap.** Blocks move only when the child drags them (`src/kid/drag.ts`): picked-up blocks follow the pointer and glide into place, or back, when dropped. Nothing moves by itself after a tap. See "Drag, don't tap" in `docs/design-decisions.md`.
- **Equations show their two sides.** Write number sentences with `Eqn` (or `Side` and `Eq`) from `src/practice/Equation.tsx`: each side of = is a group and = is orange, so `7 + 8 = 7 + 7 + 1` reads as one thing equal to another.
- **Same look, same thing.** Things equal in what the task is about look alike (blocks used as weights are all `UNIT_BLOCK`), things that differ differ by shape or mark as well as colour, never by colour alone, and a different look always means a real difference. See "Same look, same thing" in `docs/design-decisions.md`.
- **Helper drawers never judge.** The bookmark drawers (`src/kid/Helpers.tsx`) are visual aids: no feedback, score, sound or saving, no totals, and their keys must not reach the task.
- **Every question needs a `say` line.** It's read aloud and written next to the speaker button. A picture `prompt` under it is only for what the sentence leaves out (the numbers: `7 = 3 + ?`); leave it out (`null`) when it would only repeat the sentence.
- **Narration is only for tasks and explanations,** and it's pre-recorded. Don't read out praise, progress, badges or other self-explanatory things. After changing a question's `say` or `explanation`, a concept's explainer script, or a line in `src/kid/lines.ts`, run `npm run voice` and commit `public/voice/` with the change. A line without a recording shows an error to the child. There is no fallback voice. A task reads itself only when it has just been opened in the focused window (`speakOnOpen` in `src/kid/sound.ts`); don't call `speak` for automatic reading.
- **Pattern before numbers.** One new thing per task. When a task asks for a pattern (both sides of = are sums, a comparison to reason out) on numbers that are new or hard (past ten), first ask the same pattern with a star for a number we don't know (`★ + 5 ○ ★ + 4`, `★ − 5 = ★ − 4 − ?`, `src/kid/Star.tsx`), then with easy numbers the child already knows (`10 − 4 = 10 − 3 − ?`), and only then with the real numbers. Crossing ten's *Star sums* and *Star take-aways* are the model. See "Pattern before numbers" in `docs/design-decisions.md`.
- **Starters before puzzles.** Before a puzzle or game with rules, add a *starters* level where children work the rules out themselves from nearly finished examples or a simple picture (Place value's *Crossword starters*, Part-whole's *Pyramid starters*).
- **No "digit" in tasks.** A task's `say` and `explanation` never use the word *digit*: say it in tens and ones, or show it.
- **Examples don't repeat.** Two tasks in a row never use the same numbers (`src/practice/round.ts`). A question's `key` must hold its numbers and no other numbers (no level index, constants or random digits; use letters), because the numbers in the key are its example. The second task of a pair is marked `follows` by `pairs.ts`; a pair made another way must set it too.
- **Logic puzzles: one hard thing at a time.** A logic level (`logic: true` in `src/concepts/registry.ts` and the module) makes the logic the new thing and uses the Concept's simplest maths; a maths task keeps its logic plain. Each style is a starters level and a puzzle level, apart. Logic levels never hold the way forward (`src/progress/unlock.ts`). See "Logic puzzles" in `docs/design-decisions.md`.
- **Build on earlier chapters.** A Concept uses only what the chapters in its `buildsOn` taught (registry); keep `skills` and `buildsOn`, and the chapter list in `src/concepts/plan.ts` (set `concept` when a chapter is built), in step with `docs/curriculum.md` (the spiral is §6).
- **Only the first try counts** towards levels. Don't add anything that rewards guessing or clicking (see `src/progress/mastery.ts`).
- **Number characters** come from `src/characters/`. After changing them, run `npm run docs:characters`.

Commands: `npm run dev`, `npm run build` (type-checks first), `npm run voice` (records narration), `npm run docs:characters`.
