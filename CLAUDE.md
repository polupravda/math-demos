# Moving Maths

A children's maths app (Vite + React + TypeScript), deployed to GitHub Pages from `main`.

**Read `docs/design-decisions.md` before changing anything.** It records the decisions about audience, look, layout, mastery rules and awards, and why each was made. Update it whenever a decision changes.

Rules that are easy to break:

- **Two sections.**
  - **Concepts** (`#learn`) are for primary school children who can't read well yet: as little text as possible, picture prompts, everything read aloud, always bright and light.
  - **Explorations** (`#explore`) keep their original design and dark mode. Don't apply the Concepts redesign to them.
- **Scope new Concepts styles** under `html[data-area="learn"]` or Concepts-only classes, in `src/styles/kid.css`.
- **Every question needs a `say` line** (read aloud), and a picture `prompt` rather than a sentence.
- **Narration is only for tasks and explanations,** and it's pre-recorded. Don't read out praise, progress, badges or other self-explanatory things. After changing a question's `say` or `explanation`, a concept's explainer script, or a line in `src/kid/lines.ts`, run `npm run voice` and commit `public/voice/` with the change. A line without a recording shows an error to the child. There is no fallback voice.
- **Only the first try counts** towards levels. Don't add anything that rewards guessing or clicking (see `src/progress/mastery.ts`).
- **Number characters** come from `src/characters/`. After changing them, run `npm run docs:characters`.

Commands: `npm run dev`, `npm run build` (type-checks first), `npm run voice` (records narration), `npm run docs:characters`.
