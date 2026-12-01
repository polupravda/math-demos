# Moving Maths

Maths you can move. A React + TypeScript app built with Vite, with two sections.

- **Concepts** teach one idea each. A concept opens with an explainer animation, followed by a series of exercises. Address: `#learn/NAME`.
- **Explorations** are visual demos of maths and physics ideas. Address: `#explore/NAME`.

## Run it

You need Node.js 24 (see `.nvmrc`; with nvm, run `nvm use`).

```bash
npm install      # once, and after pulling changes to package.json
npm run dev      # dev server at http://localhost:5173, reloads as you edit
```

Other scripts:

| Command | What it does |
| --- | --- |
| `npm run build` | Type-checks, then builds the site into `dist/` |
| `npm run preview` | Serves the `dist/` build locally, to check it before publishing |
| `npm run typecheck` | Type-checks only |
| `npm run voice` | Records the narration (Kokoro, voice af_heart, speed 0.8) for every line the app can say, into `public/voice/`. Run it after changing any spoken wording, and commit the recordings |
| `npm run docs:characters` | Regenerates `docs/number-characters.md` and its images from `src/characters/` |

To open the dev server on a phone on the same Wi-Fi, run `npm run dev -- --host` and use the Network address it prints.

## Project layout

```
index.html                    page shell: fonts, icons, the #root element
public/                       files copied as-is (favicon, touch icon)
src/
  main.tsx                    starts React
  App.tsx                     top bar + the page for the current address
  router.ts                   reads and writes the address (#learn, #explore/NAME, …)
  components/                 TopBar, ConceptsHome
  practice/                   concept page, exercise screen, round summary, question types
  progress/                   players' progress: mastery rules, local storage
  awards/                     award rules, level badges, topic medals, the awards page
  parent/                     the parent overview (the bird's mode): every exercise for review, grown-up links
  users/                      the two players
  styles/app.css              colours, page frame, top bar, Concepts page
  characters/                 the number characters 1–100: data, palette, SVG/canvas drawing, reference page
  concepts/
    registry.ts               the list of concepts
    NAME/                     one folder per concept (React)
  explorations/
    registry.ts               the list of explorations, in menu order
    ExplorationHost.tsx       loads and runs the plain-JavaScript explorations
    explorations.css          styles shared by the explorations
    NAME/markup.html          an exploration's canvas and controls
    NAME/demo.js              its code: export default function mount() { … }
```

## Concepts: explainer, exercises, progress and awards

Concepts are designed for primary school children who can't read well yet. They are bright, colourful and nearly wordless, and everything is read aloud. Why each design choice was made is recorded in [docs/design-decisions.md](docs/design-decisions.md). Read it before changing the look or the rules.

A concept is a set of full-height screens, with a dock of thumbnails at the bottom to move between them:

1. **Play**: an explainer animation of the one idea, filling the screen. It starts when the child presses Play, moves slowly, and pauses after each step (see "Explainer animations" in the design decisions).
2. **Levels**: one screen per block of exercises, easiest first. The last block is always the **stretch**: intentionally harder, with questions that try to trip you up. Each block is a round of 5 fresh questions.

**The exercise screen**
- The question sits in the middle.
- **Next** is in the bottom-right corner. It checks the answer, then moves on.
- On a right answer, a speech bubble over Next shows a star and a short burst of confetti.
- On a wrong answer, the feedback is neutral: "Not quite yet. Keep trying!", with **Try again** and **Show me how**.

**Progress** is study material, not a game (`src/progress/mastery.ts`):
- A level has 5 tasks. A task is solved when it's answered right on the first try; retrying is allowed, and help is only offered after a first try.
- The end of a round shows which tasks were solved and which weren't. **Retake** asks only the missed ones again, with fresh numbers.
- When all 5 are solved the level is complete: its badge is earned and the next level opens. Nothing is awarded in the middle of a round.
- After 12 hours a complete level can be checked again; solving all 5 again makes it mastered (the badge turns gold). Practice never takes anything away.

**Players**: the cat (pink) and the hedgehog (blue) in the top bar are two players on the same device. Each has their own progress in the browser's local storage. Nothing is sent anywhere.

**Parent's mode**: the bird beside them is for grown-ups. In its mode every level is open, and **Overview** (`#parent`) lists every exercise of every level with an example of each task, its spoken wording, answer and explanation. It also holds the grown-up links: the number characters, and each child's progress with "start over".

**Awards** (`src/awards/awards.ts`) come in two kinds: a badge for every complete level (drawn exactly like the level's button in the dock) and a medal for every topic whose levels are all complete (the topic's cover picture). A topic medal gets the one full-screen celebration. The trophy in the top bar opens the current player's awards.

### Adding a concept

1. Create `src/concepts/NAME/` with:
   - a `Playground` component (today an explainer built on `src/kid/Storyboard.tsx`), which calls `onPlay()` the first time it's used, and its spoken lines as `narration`;
   - an `exercises.tsx` that exports the blocks. Each block has an `id`, a `title`, a `goal` and `generate(i)` returning a question, and the stretch block has `stretch: true`;
   - an `index.ts` that exports `{ Playground, narration, playThumb, blocks }` (see `place-value/`).
2. Add the concept to `src/concepts/registry.ts`, with the same block ids and titles and `load: () => import('./NAME').then((m) => m.default)`.

Prefer typed number answers. They can't be guessed. Multiple choice should have at least three options. The concept then gets its card, its address (`#learn/NAME`, and `#learn/NAME/BLOCK` per block), a badge per level and a topic medal.

## Number characters

Concepts show numbers as number characters: shapes of coloured unit blocks, one block per unit. They are modelled on the bodies of the *Numberblocks* characters, using colours and block arrangement only, with no faces or other attributes.

```tsx
import { character, tensAndOnes } from './characters/characters';
import NumberCharacterView from './characters/NumberCharacterView';

<NumberCharacterView character={character(23)} unit={16} />   // the character's own shape
<NumberCharacterView character={tensAndOnes(23)} unit={16} /> // the same blocks as tens and ones
```

- **Reference page:** `#reference` draws all 100, and is linked from the bottom of the Concepts page.
- **Document:** [docs/number-characters.md](docs/number-characters.md) describes each number's colours and shape, and the rules for deriving the rest. It is generated from the code, so after changing `src/characters/`, run `npm run docs:characters`.

## The explorations

| Exploration | What it shows |
| --- | --- |
| The Fourier pen | Two Fourier series draw a shape. Add harmonics, drag the circles, edit the outline and read the live formula. |
| Rays from a focus | Rays leaving one focus of an ellipse all meet at the other focus, at the same moment, after every bounce. |
| Chaos with cats | The Arnold cat map scrambles a picture with a simple rule, then brings it back. Write your own rule for x and y. |
| Matrices as motion | A 2 × 2 matrix moves the whole plane. See the determinant as an area and the eigenvectors as directions that don’t turn. |
| The road to chaos | The logistic map: bifurcation diagram, cobweb plot and two almost identical starts that drift apart. |
| A swarm of pendulums | Double pendulums that start a hair apart end up in completely different places. |
| Times tables on a circle | Multiplication mod N draws cardioids and other curves. |
| Drop it from the tower | A ball falls and bounces on Earth, the Moon, Mars or Jupiter, with every calculation shown step by step. |

They were written in plain JavaScript for the original single-file version and run unchanged. Each one loads the first time it is opened and then stays in the page, hidden, so it keeps its state when you come back. Addresses from the single-file version, such as `#falling-ball`, still work.

To add one, create `src/explorations/NAME/` with `markup.html` (a `<section class="demo" id="d-NAME" hidden>`) and `demo.js`, then add `{ name, title }` to `src/explorations/registry.ts`. New interactive work is easier as a React concept, though.

## Publishing

`.github/workflows/deploy.yml` builds the site and publishes it to GitHub Pages on every push to `main`. One-time setup: in the repository, open **Settings → Pages** and set **Source** to **GitHub Actions**.
