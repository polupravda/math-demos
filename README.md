# Moving Maths

Maths you can move. A React + TypeScript app built with Vite, with two sections.

- **Concepts** teach one idea each. A concept opens with an interactive playground, followed by a series of exercises. Address: `#learn/NAME`.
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
  styles/app.css              colours, page frame, top bar, Concepts page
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

## Adding a concept

1. Create `src/concepts/NAME/` with a component, for example `PlaceValue.tsx` with `export default function PlaceValue() { … }`.
2. In `src/concepts/registry.ts`, add the page to its entry (or add a new entry):
   ```ts
   { name: 'place-value', title: 'Place value', blurb: '…', page: lazy(() => import('./place-value/PlaceValue')) }
   ```
   (`import { lazy } from 'react'` at the top.) An entry without `page` shows as “Coming soon”.

The concept then gets a card on the Concepts page and its own address, `#learn/NAME`.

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
