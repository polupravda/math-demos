# Moving Maths

A children's maths app (Vite + React + TypeScript), deployed to GitHub Pages from `main`.

**Read `docs/design-decisions.md` before changing anything.** It records the decisions about audience, look, layout, mastery rules and awards, and why each was made. Update it whenever a decision changes.

Rules that are easy to break:

- **Two sections.**
  - **Concepts** (`#learn`) are for primary school children who can't read well yet: as little text as possible, picture prompts, everything read aloud, always bright and light.
  - **Explorations** (`#explore`) keep their original design and dark mode. Don't apply the Concepts redesign to them.
- **Scope new Concepts styles** under `html[data-area="learn"]` or Concepts-only classes, in `src/styles/kid.css`.
- **Show it before you change it.** Before a task changes something the child already knows (64 is 6 tens and 4 ones, and now it's also 5 tens and 14 ones), add an interactive level where the child makes that change with their own hands and watches it happen, before any question asks for it in numbers. Doing the change isn't enough: the child must then type what came of it (after breaking a ten of 35: "? = 2 tens + 15 ones"), so they see it's still 35.
- **One action per task.** A spoken task asks for one thing. An interactive level that needs two (change, then say what came of it) is a pair of tasks on the same numbers (`src/practice/pairs.ts`). Example: Place value's *Break a ten, make a ten* comes before *Make it another way*. See "Show it before you change it" in `docs/design-decisions.md`.
- **As little as possible on one view.** No written tips or explanations ("Show me" speaks them), no visual instructions, no prompt when the picture is the whole task, no buttons where the blocks themselves can be tapped.
- **Every question needs a `say` line.** It's read aloud and written next to the speaker button. A picture `prompt` under it is only for what the sentence leaves out (the numbers: `7 = 3 + ?`); leave it out (`null`) when it would only repeat the sentence.
- **Narration is only for tasks and explanations,** and it's pre-recorded. Don't read out praise, progress, badges or other self-explanatory things. After changing a question's `say` or `explanation`, a concept's explainer script, or a line in `src/kid/lines.ts`, run `npm run voice` and commit `public/voice/` with the change. A line without a recording shows an error to the child. There is no fallback voice.
- **Starters before puzzles.** Before a puzzle or game with rules, add a *starters* level where children work the rules out themselves from nearly finished examples or a simple picture (Place value's *Crossword starters*, Part-whole's *Pyramid starters*).
- **No "digit" in tasks.** A task's `say` and `explanation` never use the word *digit*: say it in tens and ones, or show it.
- **Only the first try counts** towards levels. Don't add anything that rewards guessing or clicking (see `src/progress/mastery.ts`).
- **Number characters** come from `src/characters/`. After changing them, run `npm run docs:characters`.

Commands: `npm run dev`, `npm run build` (type-checks first), `npm run voice` (records narration), `npm run docs:characters`.
