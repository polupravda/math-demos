# Design decisions

This file records the decisions behind Moving Maths and the reasons for them, so that anyone continuing the work (people or AI assistants) has the context. Newest decisions come first within each section. When you change one of these decisions, update this file in the same change.

## 1. The product

**Moving Maths has two sections.**

- **Concepts** (`#learn`) teach one idea each to young children. They are the main product and where new work goes.
- **Explorations** (`#explore/NAME`) are the original eight visual maths and physics demos, made for older learners and adults.

The name "Moving Maths" comes from "maths you can move": you move blocks in Concepts, and the visuals move in Explorations. The text uses British spelling ("maths", "colour", "practise" as a verb).

**The two sections look different on purpose.** The child-friendly redesign applies to Concepts only. Explorations keep their original design, top bar and dark mode. The owner asked for this explicitly ("keep Explorations as it is"). Don't restyle them as part of Concepts work.

## 2. Who Concepts are for

The target user is **a primary school child who isn't good at reading yet**, playing on a shared family device (tablet or laptop). Every Concepts screen follows from that:

| Principle | How it shows up |
| --- | --- |
| As little text as possible | Prompts are picture equations: `4 ▮ + 7 ■ = ?` rather than "4 tens and 7 ones make what number?". Buttons are icons plus at most one word ("Next", "Again"). Feedback is one or two words ("Yes!", "Not yet"). |
| Never depend on reading for a task | Every question has a `say` line, read aloud when it appears and again from a speaker button. Explanations are read too ("Show me", and the playground's "Ten ones make one ten!"). Everything else (praise, progress, summaries, badges) is made self-explanatory with pictures, colour and sound effects, and isn't read aloud. |
| Self-explanatory | Big colourful targets. Green "+" and orange "−". A green arrow that nudges towards the next step. The next suggested level bobs in the dock. Locked levels are grey with a padlock. |
| Bright and friendly | White background, pastel organic blobs drifting behind, saturated accent colours, the rounded font Fredoka, chunky buttons with a solid "press-down" shadow. |
| Kind about mistakes | Wrong answers are neutral grey, never red: "Not yet", with a retry icon. "Show me" uses a lightbulb. Levels that drop are framed as "Keep going!". |
| For grown-ups, out of the way | Small links only: "For grown-ups: the number characters", and the progress reset on the awards page. Tooltips and screen-reader labels carry the full wording. |

## 3. The visual language of Concepts

- **Always light.** Concepts are bright white whatever the system theme. `App` sets `html[data-area="learn"]` (or `"explore"`). `src/styles/kid.css` forces light tokens with `html:root[data-area="learn"]`, which beats the dark-mode rules in `app.css`. Explorations still follow the system theme.
- **Organic shapes.** `src/kid/Blob.tsx` draws smooth random blobs: a Catmull-Rom curve through jittered points on a circle. A seed makes the same blob on every render. Blobs are used for page backdrops (`Backdrop`), card art, dock thumbnails and the playground's hill.
- **Font.** Fredoka (Google Fonts), used only in the Concepts area. Explorations keep Instrument Sans and STIX Two Text.
- **Colours.**
  - Interface accents: blue `#4D7CFE` (Next), green `#2FC266` (go, correct, +), orange `#FF8A5B` (−, try again), yellow `#FFC531` (stars, focus rings), and an ink colour `#2B2A4C` instead of black.
  - Maths content uses the **number-character palette** (§5). For example, keypad keys are coloured like their digit's character, and digits in the playground are coloured like their place.
- **Icons.** `src/kid/icons.tsx` holds colourful inline SVGs: ten-stick, cube, speaker, star, lock, trophy, bulb, hammer, scale and others.
  - The **ten-stick** (white with Ten's red outline) stands for "tens" and the **red cube** (One) for "ones" everywhere. They are the core vocabulary of the picture equations.
- **Players** are drawn as colour faces (`src/users/UserIcon.tsx`): a ginger cat on pink and a brown hedgehog on blue. The Explorations top bar keeps the old white line icons (`variant="line"`).
- **Motion.** Pops, bounces, a star that spins in on a right answer, confetti made of little number blocks, and rays behind big awards. All of it switches off when the system asks for reduced motion.

## 4. Screens and layout of a concept

- **One view per screen.** A concept is a sequence of full-height screens, never one long page.
  1. **Play**: the interactive demo fills the screen (`Playground`).
  2. **One screen per block of exercises** (`ExerciseRunner`), and an end-of-round screen (`RoundSummary`).
- **The dock** is a sticky panel at the bottom of every concept screen (`ConceptView`). It shows thumbnails:
  - first the **playground** (so a child can always go back to the demo);
  - then a divider;
  - then each **level** (1, 2, 3…) and the **stretch** (rainbow).

  Each level thumbnail shows its picture, a number badge, and three stars or a padlock. The current screen is raised and underlined. The suggested next level bobs.
- **The exercise screen**, top to bottom:
  - five progress dots: a star for right first time, grey for missed, a pulsing ring for the current question;
  - the question card: speaker button, picture prompt, optional picture to answer from, answer area;
  - the action bar, with feedback on the left and the **Next** button in the bottom-right corner;
  - the dock.
- **Answer inputs.**
  - Typed numbers use a big **on-screen keypad**, each key in its number character's colour. A keyboard works too (digits, Backspace, Enter). Children on tablets shouldn't need the system keyboard, and typed answers can't be guessed.
  - Choices are large picture buttons in four pastel colours.
  - Concepts can supply their own input, such as Place value's tens-and-ones builder.
- **Nothing hides behind the footer.** Every concept screen is a column: top bar, the screen's own area, then the action bar and dock. Nothing is placed over the footer, and each screen's area has to fit, at every size, between the top bar and the action bar and dock.
  - The playground's blocks take only the space that's left and stand on a hill that's part of the layout, not laid over it.
  - The "let's practise" arrow lives in the dock (at its right end) on tablets and computers. On phones, where the dock is full, it floats at the top right of the playground instead.
  - Shorter windows get compact layouts:
    - laptops below 860 px tall: slimmer bars, and the keypad becomes 4 keys per row beside its answer box;
    - small phones: the picture and the keypad sit side by side.
  - Checked at 360×640, 375×667, 390×844, 768×1024, 1024×700, 1280×650, 1440×720, 1512×760 and 1920×1000.
- **The app fills the window** on every screen size in Concepts (`100dvh`). On phones, Explorations still scroll the page as before.
- **Phones** (≤ 560 px): the top bar drops the logo inside a concept (the home button replaces it), the playground stacks the picture above the controls, and the dock scrolls sideways if needed.

## 5. Number characters

- **What they are.** Numbers are drawn as shapes of unit blocks, one block per unit. The colours and arrangements are modelled on the BBC series *Numberblocks*: the bodies only, with no faces, eyes, arms or other attributes. The library is `src/characters/`. The rules and every number from 1 to 100 are in `docs/number-characters.md`, generated from the code.
- **Sources.** Unit colours come from the official licensed 1–10 activity guides (print colours). Shapes come from the Numberblocks wiki's arrangement codes and the official 11–20 diagrams.
- **Featured and derived.** 62 numbers are "featured", drawn as in the show. 38 are "derived" with the tens-and-ones rule. Where a placement is undocumented, the guess is flagged as "assumed".
- **Two shapes per number.** `character(n)` gives the character's own shape. `tensAndOnes(n)` gives the same blocks arranged as columns of ten plus a column of ones; use it for place value.
- **Naming.** *Numberblocks* is a trademark of Alphablocks Ltd. The app calls them "number characters", and the name appears only in the docs, to credit the source.

## 6. Exercises, progress and anti-guessing

Researched from Khan Academy's help centre, blog and open-source exercise code (Perseus, khan-exercises). The research couldn't see Khan Academy's current wrong-answer screen, its end-of-set screen, or any animation. Those parts are our own design, informed by text descriptions.

- **Every concept is a playground plus blocks of exercises**, easiest first. The **last block is the stretch**: intentionally harder, with questions designed to trip children up (swapped order, too many ones, empty places, "which is more: 4 tens or 39 ones?").
- **Rounds** are 5 fresh questions, never repeating within a round.
- **Only the first try counts.** Retrying is allowed and encouraged, but the question stays missed. "Show me" is offered only after a wrong first try, so it can't be used to get a free right answer.
- **Levels** (`src/progress/mastery.ts`):
  - 5 of 5 gives *Proficient*. With exactly one miss, a fresh **bonus question** can redeem it.
  - 4 of 5 gives *Familiar*; less gives *Attempted*.
  - Levels **can drop**: Proficient falls to Familiar after a non-perfect round.
  - *Mastered* needs a perfect round **at least 12 hours** after becoming proficient. This is spaced re-checking, as in Khan Academy's mastery challenges.
- **Stars.** The three stars per block shown to children map to the levels: Familiar ★, Proficient ★★, Mastered ★★★. "Come back tomorrow for the third star!" explains the mastery wait without words like "proficient".
- **Points** are given only the first time a block reaches a level, and double for the stretch. Doing the same thing again earns nothing, so points measure progress, not activity.
- **Unlocking.** Blocks open one after another (the previous one must be Familiar). The stretch opens when every other block is Proficient.
- **Why guessing fails.** Most answers are typed numbers. Multiple choice always has at least three options, so a perfect round of five by guessing has odds of roughly 1 in 250 to 1 in 1000, and it must be repeated later to count as mastered.

## 7. Players and storage

- **Two players**, the cat (pink) and the hedgehog (blue), switched from the top bar.
- **Storage.** Each player's progress is kept in the browser's `localStorage` (`moving-maths:progress:<player>`). The active player and the sound setting are stored too.
- **Nothing is sent anywhere.** There are no accounts and no leaderboard; the assumption is one family device.
- **Resilience.** Every storage read and write is guarded, so the app works (without remembering) when storage is blocked.

## 8. Awards

Awards follow standard gamification (`src/awards/awards.ts`), mostly for correctness:

- **Per block:** a badge for becoming Proficient and one for Mastered.
- **Per chapter (concept):** Explorer, First steps, Halfway there, Complete, Stretch champion, Master. Halfway and later get the **big full-screen celebration**.
- **General:** streaks of 5, 10 and 20 first-try answers, perfect rounds, *Never give up* (proficient after struggling), *Sharpshooter* (accuracy).
- **How they appear:** small awards pop up as stacked toasts with confetti and a chime. Big ones take over the screen with rays, cannons of confetti and a spoken "Wow!". The trophy in the top bar opens the awards shelf, where earned badges are in colour and locked ones grey. Tapping a badge reads its name, and how to earn it, aloud.

## 9. Sound and the reading voice

**Narration is recorded in advance** with **kokoro-js** (`^1.2.1`), which runs the **Kokoro-82M** text-to-speech model (Apache-2.0) locally on the developer's machine. No speech service is involved.

- **Voice:** `af_heart`, a female US-English voice.
- **Speed:** `0.8`, slowed down so young children can follow the voice and the animation together.
- **Model:** fp32, the full-precision model (best quality; on an Apple-silicon CPU it also proved faster than the 8-bit one).

**Why recorded, not generated in the browser.** We first ran Kokoro in the browser. Every child's device then had to download a 90–330 MB model before it could speak, and older devices made speech slower than it plays. Recording in advance means:
- speech starts instantly on every device;
- there's no model download;
- the audio is the same every time;
- the site keeps working without the model.

The cost is that every sentence must be known when recording, and the recordings must be redone when wording changes.

**What is read aloud: only tasks and explanations.** At the owner's request, narration is for what a child needs read to them:
- each question (`say`), when it appears and from its speaker button;
- each explanation (`explanation`), from "Show me";
- the playground's two regrouping explanations.

Self-explanatory things are shown, not read: praise ("Yes!"), "Not yet", the bonus announcement, the end-of-round result, greetings, badges and award celebrations, and the playground's numbers. Sound effects (chimes) still play for those.

**How it works:**
- **One source for every line.** Every spoken line comes from one of two places:
  - each concept's exercise generators (`say` and `explanation`);
  - the playground's explanation lines in `src/kid/lines.ts`.

  `src/kid/collectLines.ts` gathers them. Random questions are found by running each generator until 20,000 runs in a row bring no new sentence. Place value has 1,276 lines in all, mostly because each number in a question is a different sentence.
- **Recording.** `npm run voice` (`scripts/voice.ts`) records each missing line, saves it as an MP3 (48 kbps mono) in `public/voice/`, writes `public/voice/manifest.json` (sentence → file), and deletes recordings no longer used. File names are hashes of voice, speed and text, so changed wording gets a new file. Recording everything from scratch takes about an hour on an Apple-silicon Mac. Afterwards, only new or changed lines are recorded.
- **Commit the recordings.** Commit `public/voice/` together with any change to spoken wording. The deploy doesn't record anything; it publishes the files.
- **Playback.** The app (`src/kid/voice.ts`) loads the manifest, fetches each MP3 the first time it's needed, and plays it with Web Audio.
  - A message can be played as a sequence of lines, with a short breath between them.
  - Screens fetch the recordings they'll need next (`prepare`): a round's questions as soon as it starts, and each question's explanation while it's on screen.

**No fallback voice.** At the owner's request there is no fallback to the browser's built-in speech. If the recordings can't load, or a line has no recording (wording changed without running `npm run voice`), an error message appears ("Reading aloud isn't working right now.", plus the reason) with a **Try again** button.

**Sound effects** are synthesised with Web Audio (tap, right, wrong, level up, badge), so there are no audio files.

**One switch** in the top bar turns narration and effects on or off, and it's remembered. Speaker buttons always read aloud, even with sound off, because the child asked. New questions are read automatically when sound is on, since the target user may not be able to read the prompt.

## 10. Technical

- **Stack:** Vite + React + TypeScript (single-page app). Addresses live in the URL hash (`#learn/NAME/BLOCK`, `#explore/NAME`, `#awards`, `#reference`), so the site works from any folder and on GitHub Pages without server rules.
- **Explorations** are the original plain-JavaScript demos, moved unchanged into `src/explorations/NAME/` (`markup.html` + `demo.js`). Each is loaded on first visit and kept mounted, hidden, so it keeps its state.
- **Concepts** are lazy-loaded modules (`src/concepts/NAME/index.ts`) exporting `{ Playground, playThumb, blocks }`. Each block has `id`, `title`, `goal`, `thumb` and `generate(i)`, and questions carry `prompt`, `say`, `answer` and `explanation`. Block ids and titles are also listed in `src/concepts/registry.ts`, so progress and awards work without loading the concept.
- **Deploy:** GitHub Actions builds and publishes to GitHub Pages on every push to `main`.
- **Testing:** there's no unit-test framework yet. Changes have been checked by driving headless Chrome over the DevTools protocol: playing whole rounds, screenshots at desktop and phone widths, in light and dark system themes. In development only, `window.__mm` exposes the current question's answer, so automated tests can play through.

## 11. Open questions

- **Content:** the Place value questions and the stretch tricks are our own, and should be reviewed with a teacher.
- **Strictness:** the 12-hour mastery delay and level drops are faithful to Khan Academy, but strict for young children. They are easy to tune in `mastery.ts`.
- **Speech:** the speech voice depends on the device. A recorded voice would be friendlier, but needs audio assets.
- **Assumed placements:** 25 featured number characters have partly assumed block placements, listed in `docs/number-characters.md`.
