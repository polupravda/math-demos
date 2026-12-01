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
| Never depend on reading for a task | Every question has a `say` line, read aloud when it appears and again from a speaker button. Explanations are read too ("Show me", and every step of a concept's explainer animation). Everything else (praise, progress, summaries, badges) is made self-explanatory with pictures, colour and sound effects, and isn't read aloud. |
| Self-explanatory | Big targets. One blue button always means "go on" (Next, and the arrow to the exercises). Locked levels are grey with a padlock. |
| Bright, friendly and calm | White background, still pastel organic blobs behind, the rounded font Fredoka. Colour is spent on the maths, on feedback and on the one blue Next button; everything a child presses to answer is plain white (§3, "Calm by default"). |
| Kind about mistakes | Wrong answers are neutral grey, never red: "Not yet", with a retry icon. "Show me" uses a lightbulb. Levels that drop are framed as "Keep going!". |
| For grown-ups, out of the way | Everything for grown-ups lives in the parent's mode (the bird, §7): the number characters, each child's progress and "start over", and the overview of every exercise. The children's pages have no grown-up links. Tooltips and screen-reader labels carry the full wording. |

## 3. The visual language of Concepts

**As little as possible on one view (2026-11-30).** The owner found the exercise screen too crowded and asked for the least information a view can do with, and for no tips or visual instructions on it:
- **Explanations are spoken, not written.** "Show me" reads the explanation aloud and puts the answer in place; there is no text box with the explanation any more. The "Now you know!" bubble has a small speaker button to hear it again.
- **No prompt when the picture is the task.** The interactive levels (*Break a ten, make a ten*, *Make the hundred square*'s cutting tasks, *Cut it to size*, and the turning tasks of *Turn it around, take it away*) show only the speaker button above the picture. A prompt stays only where it carries the task itself ("7 = 3 + ?" says which part to make, "34 + 10 = ?" where the counter goes).
- **No buttons where the blocks can be tapped.** In *Break a ten, make a ten* the child taps a ten to break it, or the ones to make a ten; in *Turn it around* a tap on the towers turns them. Buttons stay only where there is nothing to tap (the arrows that move the counter on the hundred square).
- How to do an interactive task is said aloud once per round (see §6, "Say how to do it once per round").

**Calm by default (2026-11-30).** The owner found the design too distracting and asked for a quieter screen. Six changes, each with its reason:

1. **Next has its own colour.** Next is blue (`#4D7CFE`) in every state: before checking, after a right answer, as "Try again", and after "Show me". It used to turn green after a right answer and orange for "Try again", the same colours as the "+" and "−" buttons, so the main way forward looked like one more input. The forward arrows to the exercises (`play-go`, `dock-go`) are the same blue for the same reason. No other button is blue.
2. **Nothing moves without a trigger.** All idle and looping motion is gone: drifting blobs, the waving avatar on the home page, nudging arrows and Next, the bobbing suggested level, the pulsing current-question dot, the spinning rays and floating badge in award celebrations. Motion that answers something the child just did stays: pressing a button, a right or wrong answer, a new question card, earned badges, confetti. The one exception is the loading indicator, which moves only while a concept loads. **What should trigger attention cues is still to be decided by the owner.** The nudge and bob cues are kept in `kid.css` behind a `cue` class (`.btn-next.cue`, `.play-go.cue`, `.dock-go.cue`, `.dock-item.suggest.cue`). Each plays three times and stops. Nothing adds `cue` yet; when the trigger is decided, the code adds the class at that moment.
3. **Answer buttons are quiet and all the same; numbers are typed into a field.** "+" and "−" (in the build input) and choice buttons share one look: white, ink text, a thin grey edge, a small press-down. Choices used to be four pastel colours, which competed with the question for attention. **A typed answer is the default.** Number answers are typed into a real text field, which has the focus as soon as the question appears; there are no on-screen number buttons any more. The owner asked for this explicitly: the colourful 0–9 keypad was the most distracting thing on the screen, and a focused field lets the child just type. Multiple choice is only for quiz questions, where choosing between options *is* the task (today: "Which is more: 4 tens or 39 ones?", "Which digits will change?", "Which one makes 51?"). "In 47, what is the 4 worth?" is now typed. Choices work from the keyboard too: arrow keys pick, Enter checks.
4. **The whole screen is the canvas.** There is no card around the task and no bar under it: the exercise area is one white canvas. The owner asked for the empty space to be used rather than a small box in the middle. The task is centred, and the work area takes all the height left under the prompt.
5. **Pictures are large.** The picture to answer from (and the build input's picture) fills the height of the work area, so a ten is about as tall as the space allows. Pictures are drawn big (`unit` 60–64 in `exercises.tsx`) and CSS only ever shrinks them (`max-height:100%`), so every picture keeps the same block size within a screen: a few loose ones aren't blown up to the size of a ten. Blocks stand on the ground and grow upwards. The answer field and quiz choices scale with the screen too.
6. **Next sits on the canvas, with feedback at the button.** Next floats in the canvas's bottom-right corner instead of in its own bar, which saves a strip of screen. "Yes!", "Not yet" (with "Show me") and "Now you know!" pop up in a speech bubble just above it with its tail pointing at it, as in Khan Academy, where the child is already looking after pressing Next. It is not a blocking modal: the bubble needs no closing, and typing a new answer or pressing Next clears it. To keep the task clear of the button and bubble: on screens 900 px and wider the canvas keeps a 190 px margin on both sides (so the task stays centred) that the button lives in; on narrower screens it keeps a bottom margin for the button, which grows while the bubble is showing.

- **Always light.** Concepts are bright white whatever the system theme. `App` sets `html[data-area="learn"]` (or `"explore"`). `src/styles/kid.css` forces light tokens with `html:root[data-area="learn"]`, which beats the dark-mode rules in `app.css`. Explorations still follow the system theme.
- **Organic shapes.** `src/kid/Blob.tsx` draws smooth random blobs: a Catmull-Rom curve through jittered points on a circle. A seed makes the same blob on every render. Blobs are used for page backdrops (`Backdrop`), card art and dock thumbnails.
- **Font.** Fredoka (Google Fonts), used only in the Concepts area. Explorations keep Instrument Sans and STIX Two Text.
- **Colours.**
  - Interface accents: blue `#4D7CFE` (Next and the forward arrows only), green `#2FC266` (correct), yellow `#FFC531` (focus rings, the mastered frame), and an ink colour `#2B2A4C` instead of black. Answer buttons are white with ink text.
  - Maths content uses the **number-character palette** (§5). For example, digits in prompts and on the explainer's number cards are coloured like their place. Buttons don't use it.
- **Scissors pointer (2026-11-30).** In cutting tasks (cut the long row after every ten, split the tower, cut the taller tower to size) the mouse pointer is a pair of scissors, so the action reads without words. It's an inline SVG cursor in `kid.css` (`--cursor-cut`, ink blades and red handles with a white edge, the hot spot at the blades' tip), shown only on the blocks that can be cut and only before the cut. Touch screens have no pointer, so there it changes nothing.
- **Icons.** `src/kid/icons.tsx` holds colourful inline SVGs: ten-stick, cube, speaker, star, lock, trophy, bulb, hammer, scale and others.
  - The **ten-stick** (white with Ten's red outline) stands for "tens" and the **red cube** (One) for "ones" everywhere. They are the core vocabulary of the picture equations.
- **Players** are drawn as colour faces (`src/users/UserIcon.tsx`): a ginger cat on pink and a brown hedgehog on blue, and the parent as a yellow bird on teal. The Explorations top bar keeps the old white line icons (`variant="line"`).
- **Motion.** Only in response to something: pops, bounces, a star that spins in on a right answer, confetti made of little number blocks. Nothing loops or moves on its own (see "Calm by default" above). All of it switches off when the system asks for reduced motion.

## 4. Screens and layout of a concept

- **One view per screen.** A concept is a sequence of full-height screens, never one long page.
  1. **Play**: the concept's explainer animation fills the screen (the module's `Playground` component; see "Explainer animations" below).
  2. **One screen per block of exercises** (`ExerciseRunner`), and an end-of-round screen (`RoundSummary`).
- **The dock** is a sticky panel at the bottom of every concept screen (`ConceptView`). It shows thumbnails:
  - first the **explainer** (so a child can always go back and watch it again);
  - then a divider;
  - then each **level** (1, 2, 3…) and the **stretch** (rainbow).

  Each level is shown as its **level badge** (§8): its picture, its number, and its state (five pips for tasks solved, a tick when complete, a gold frame and crown when mastered, a padlock when locked). The current screen is raised and underlined. The suggested next level is marked but doesn't move (a `cue` can make it bob once a trigger is decided).
- **The exercise screen**, top to bottom:
  - five dots, one per task of the level: a tick for tasks solved earlier, a star for right first time in this round, grey for missed, a ring for the current task;
  - the task, on the open canvas with no card: speaker button and picture prompt (no prompt where the picture is the whole task), then the work area filling the rest of the height: the picture to answer from (as large as fits) beside the answer area;
  - the **Next** button floating in the bottom-right corner of the canvas, with feedback in a speech bubble just above it;
  - the dock.
- **Answer inputs.**
  - **Typing is the default.** Number answers go in a big **answer field** (a real `<input>`, `inputMode="numeric"`, up to 3 digits), with no on-screen number buttons. It has the focus when a question appears and again after "Try again" (with the old answer selected, so typing replaces it). A digit typed while something else has the focus also goes into the field. Enter checks. Typed answers can't be guessed.
    - *Trade-off, accepted by the owner:* on tablets and phones the child uses the device's own number keyboard. This reverses the earlier decision to avoid the system keyboard. iPads and iPhones don't open the keyboard by themselves when a page focuses a field, so there the child taps the field first.
  - **Choices only for quizzes**, where choosing is the point. They are plain white picture buttons; the picked one gets an ink outline. Arrow keys pick and Enter checks.
  - **"Which sign goes in the circle?" is laid out as the sentence it makes (2026-11-30)** (`src/practice/SignChoice.tsx`). The owner asked for the task to be centred, for the signs to look related to the circle, for the question to be written next to the speaker button, and for the two things compared to stand at opposite sides of the canvas with the choices between them. So: the question is written as text beside the speaker (the only prompt that is a sentence); the two sides stand at the left and right ends of the work area, each with its blocks above it when there's a picture, and the empty circle (dashed) is between them on the same line, so the row reads "47 ○ 52" left to right. The three signs are circle buttons of the same kind straight under the empty circle; picking one drops its sign into the circle and the row reads "47 < 52". Read down the middle, it's the circle and then what can go in it. When the sides have pictures (blocks), the circle and the signs move up as one block, centred on the number characters, at the owner's request; the two pictures are drawn in boxes of the same width, so their blocks are the same size. On phones the middle column keeps only the circle (centred on the characters) and the signs go in a row under everything, so the characters keep their room. Arrow keys pick, Enter checks. Used by Number line (*Greater or less?* and the stretch) and Part-whole (*What's under the cup?*).
  - Concepts can supply their own input, such as Place value's tens-and-ones builder.
- **Nothing hides behind the footer.** Every concept screen is a column: top bar, the screen's own area, then the dock. Nothing is placed over the footer, and each screen's area has to fit, at every size, between the top bar and the dock. On exercise screens the Next button and its bubble float over the canvas, which keeps a margin free for them (see §3, item 6).
  - The explainer draws everything inside one SVG stage that takes the space that's left; its caption and controls sit under it.
  - The "let's practise" arrow lives in the dock (at its right end) on tablets and computers. On phones, where the dock is full, it floats at the top right of the explainer instead.
  - Shorter windows get compact layouts:
    - sizes on the exercise canvas (prompt, picture, answer field, choices) scale with the window, so few size rules are needed;
    - laptops below 860 px tall: slimmer top bar and dock;
    - phones: the build input stacks its picture above the two steppers, which sit side by side.
  - Checked at 360×640, 375×667, 390×844, 768×1024, 1024×700, 1280×650, 1440×720, 1512×760 and 1920×1000.
- **The app fills the window** on every screen size in Concepts (`100dvh`). On phones, Explorations still scroll the page as before.
- **Phones** (≤ 560 px): the top bar drops the logo inside a concept (the home button replaces it), and the dock scrolls sideways if needed.

### Explainer animations (2026-11-30)

The owner asked for Place value's first screen to stop being an interactive playground (steppers for tens and ones) and become **an animation with an explanation**: show 23 as a character and take it apart, then do the same with 145, so that a child sees *why* 145 is written that way. Building a number from tens and ones is still practised in level 2.

**The story** (Place value: `src/concepts/place-value/explainerScript.ts`). Two numbers, told the same way, so the second one is a recognisable repeat:

1. **Meet the character and its name.** "Meet Twenty-Three!" The name appears under the character.
2. **Name its parts.** "Twenty-Three is made of tens and ones." A ten-stick and a cube (the app's picture words) appear above the character.
3. **Each part steps out and becomes a character of its own.** Twenty-Three's two apricot tens move apart and turn into two **Ten** characters (white with a red outline); its three yellow ones hop out and turn into three **One** characters (red). Each gets its value underneath: 10, 10, 1, 1, 1. The colour change is the point: inside 23 a ten wears Twenty's colour, on its own it is Ten.
4. **The parts gather.** "Ten and ten make twenty." "And three ones make three." The labels change to 20 and 3.
5. **The number, and the zero hiding in it.** The blocks move up and shrink, and the number 23 appears, written as two stacked **number cards** (like place-value arrow cards): a 20 card with a 3 card lying on top of its zero. "Watch twenty pop out of twenty-three!" The cards slide apart, and the zero comes into view. "Twenty was hiding its zero behind the three!" (a yellow ring goes round it). **While that's said, the 3 card slides back over the zero and away again, twice** (2026-12-01, at the owner's request), so the child sees what "hiding behind" means rather than only hearing it. The same happens in the 145 part: 45 slides back over the 100's two zeros, and later the 5 over the 40's zero. "So twenty-three is twenty plus three." A plus sign appears: 20 + 3.
6. **The same with 145.** The hundred steps out, then the four tens, then the five ones; "four tens make forty", "five ones make five"; then the number appears as three stacked cards. 100 pops out and shows **the two zeros it was hiding behind 45**; then 40 pops out of 45 and shows **the zero it was hiding behind 5**. 145 = 100 + 40 + 5.

**Why stacked cards.** The idea the owner wanted across is that "100 hides its zeros behind 45, and 40 hides its zero behind 5". Stacked cards show that literally: the digits really are lying on top of the zeros, and pulling a card out shows them. It is also the standard classroom tool for place value, so teachers will recognise it.

**How it is told:**
- **Presenter's voice.** Each step has one short line, read aloud, in the tone of someone showing a trick: "Watch the two tens step out!", "Watch twenty pop out of twenty-three!". Captions under the stage say the same thing in a few words with numerals ("Watch 20 pop out of 23!"), since children recognise numerals before they read number words. The narration is recorded like every other line (`npm run voice`).
- **Slow.** Every movement takes 1.8 s (`MOVE_MS` in `src/kid/Storyboard.tsx`, `--story-move` in `kid.css`), with a gentle ease in and out.
- **A break after every big change.** A step lasts as long as its narration or its movement, whichever is longer, and then the animation waits 2.6 s (`REFLECT_MS`) before the next step, so the child has time to take in what just happened. Steps marked `small` wait 1 s instead (none in Place value yet). A step whose own movement is longer than 1.8 s says so (`motion`; the hiding steps take 6 s, `PEEK_MS`), and the break starts after it.
- **No abrupt layout changes.** Everything is drawn in one SVG stage of fixed proportions (1200 × 570 units, scaled to fit). Pieces, labels and cards only ever move, fade, shrink or change colour, with transitions; nothing is added to or removed from the page layout. Things that will appear later are already there, invisible, in their place.
- **Only after a trigger.** Nothing moves until the child presses Play (in keeping with "Calm by default"). The child can pause, go back a step, skip a step, and watch it all again; a thin bar shows how far the story has got. Going back plays the movement in reverse.
- **Sound off still works.** With sound off, each step waits about as long as reading its line would take, so the pace stays the same, and the captions carry the story.

**How it is built.** `src/kid/Storyboard.tsx` is a small, reusable engine, and `src/kid/StoryPlayer.tsx` the frame every explainer shares (stage, Play button, caption, controls): a storyboard is a starting scene (plain data) and a list of steps, each with `say`, `caption` and a `change` to the scene; `useStoryboard` works out every scene in advance and plays them with the timing above. A concept draws its scenes (Place value: `Explainer.tsx`) and exports its lines as `narration`, so the recording script finds them. To write another concept's explainer, write a new script and drawing; the engine and the timing rules stay the same.

**Assumptions and limits:**
- 145 has no character of its own (the library goes to 100), so it's drawn as One Hundred's square, four tens in Forty's green and Five's cyan column, following the tens-and-ones rule.
- The stage is landscape. On a portrait phone it's drawn small (a ten is about 100 px tall) but still readable; a portrait layout of the scenes would be a follow-up.

## 5. Number characters

- **What they are.** Numbers are drawn as shapes of unit blocks, one block per unit. The colours and arrangements are modelled on the BBC series *Numberblocks*: the bodies only, with no faces, eyes, arms or other attributes. The library is `src/characters/`. The rules and every number from 1 to 100 are in `docs/number-characters.md`, generated from the code.
- **Sources.** Unit colours come from the official licensed 1–10 activity guides (print colours). Shapes come from the Numberblocks wiki's arrangement codes and the official 11–20 diagrams.
- **Featured and derived.** 62 numbers are "featured", drawn as in the show. 38 are "derived" with the tens-and-ones rule. Where a placement is undocumented, the guess is flagged as "assumed".
- **Two shapes per number.** `character(n)` gives the character's own shape. `tensAndOnes(n)` gives the same blocks arranged as columns of ten plus a column of ones; use it for place value.
- **Naming.** *Numberblocks* is a trademark of Alphablocks Ltd. The app calls them "number characters", and the name appears only in the docs, to credit the source.

## 6. Exercises, progress and anti-guessing

Researched from Khan Academy's help centre, blog and open-source exercise code (Perseus, khan-exercises). The research couldn't see Khan Academy's current wrong-answer screen, its end-of-set screen, or any animation. Those parts are our own design, informed by text descriptions.

- **Every concept is an explainer animation plus blocks of exercises**, easiest first. The **last block is the stretch**: intentionally harder, with questions designed to trip children up (swapped order, too many ones, empty places, "which is more: 4 tens or 39 ones?").
- **Show it before you change it (2026-11-30).** The owner found "45 is 3 tens and how many ones?" too hard to grasp from numbers alone, and made this a rule: **before a task changes a concept the child already knows, the child first makes that change in an interactive picture**, sees it move, and only then meets it as a question in numbers. In Place value that's *Break a ten, make a ten* (`Regroup.tsx`), before *Make it another way* (the same idea in numbers). When planning a Concept, list the changes it makes to known ideas and give each one an interactive level first; the curriculum's "Levels" column names them.
  - **Doing it isn't enough: the child must say what came of it (2026-11-30).** The first version only asked the child to tap a ten until the number was made with the tens asked for, with "35 = 2 tens + 15 ones" written under the picture. The owner saw that a child just does what the task says without noticing that the number hasn't changed. Now every interactive change is followed by the child working out the result and typing it (in a task of its own, see "One action per task" below). In *Break a ten, make a ten* the picture starts with its sentence, "35 = 3 tens + 5 ones"; after the ten is broken, the next task writes a second sentence under the first, lined up with it, with the number blank: "? = 2 tens + 15 ones". The child types how many blocks there are now. After checking (or "Show me") the blocks are counted out loud on screen, a ten at a time and then one by one (10, 20, 21 … 35), and both sentences show the same 35 in green. The same pattern runs through the other interactive levels: *Make the hundred square* asks which number has landed under a marked box once the row is cut; *Split the tower* and *Cut it to size* ask for the other part ("7 = 3 + ?"), whose number shows under it only after checking (in *Split the tower* the child counts up from the bottom and taps the last block of the first part, so that part always stands on the left and the sentence reads in the same order as the towers: the owner spotted "7 = 4 + ?" written under towers of 3 and 4); *Turn it around, take it away* writes the new fact under "3 + 4 = 7" with its answer blank ("4 + 3 = ?").
  - **One action per task (2026-11-30).** The owner found "Cut the long row after every ten: tap the box where a row ends. Then, which number goes in the question box?" too much to take in by ear. Every task now asks for one thing. The interactive levels therefore come in pairs of tasks on the same numbers (`src/practice/pairs.ts`): first the change ("Tap a ten to break it into ones.", "Cut the long row after every ten.", "Count up from the bottom to 3, and tap that block.", "Tap the towers to turn them around.", "Tap the 3 to take it away.", "Cut the taller tower down to the height of the other one."), then, in the next task, the blocks stand as they were left and the child says what came of it ("How many blocks are there now?", "Which number goes in the box with the question mark?", "How many are in the other part?", "How many are left?", "How many blocks were cut off?"). A round is two such pairs and one more "what came of it" task on a change that's already made. The first task of a pair keeps its spoken instruction, since the instruction is the task; this replaces the earlier rule that only the first task of a round said how to do it.
- **The curriculum sets the blocks (2026-11-30).** `docs/curriculum.md` is the plan for all Concepts. Each Concept's levels go concrete → pictorial → abstract, then a **Predict** level (say what will happen before working it out), then a **Puzzle** level in the Concept's own puzzle style, then the stretch. Place value was the first to follow it: *Count the tens and ones*, *Build the number*, *What is each digit worth?*, *Break a ten, make a ten* (interactive, see above), *Make it another way* (renaming: 64 is 5 tens and 14 ones), *What will change?* (which digits change after ±1 or ±10, and "Who am I?" riddles from two clues), *Number crossword* (a 2 × 2 crossword with picture clues; from the third puzzle one number has no clue and must be read from the numbers crossing it), and the stretch (now also digit cards: "make the biggest number with 3 and 7"). The child is assumed to count to 100 and add within 10 already.
- **Number line and hundred square (2026-11-30)** is the second Concept (`src/concepts/number-line/`): *Greater or less?*, *Where on the line?*, *Make the hundred square* (interactive, see below), *The hundred square*, *Which ten is closer?* (the Predict level), *Number paths* (the Puzzle level: a small grid where consecutive numbers run as one path, generated so that exactly one path fits), and the stretch (renamed tens to compare, a line marked in fives, odd counting steps, growing squares and staircases). Its explainer turns a number line into a number track and cuts the track into rows of ten, which become the hundred square. Ordinal numbers (first, second …), which the syllabus lists here, are left for *Problem solving: act it out* (P1.13), where they're used.
  - **Make the hundred square (2026-11-30)** was added under "Show it before you change it": the hundred square changes how a child sees numbers (one long counting row becomes rows of ten, so one step down is 10 more), and *The hundred square* asked about it in numbers straight after the explainer. Now the child first does it by hand (`SquareMaker.tsx`). The first two tasks are a number track of 20 or 30 numbers in one row: tapping a box cuts the row after it, and the rest slides down under the first row; cut after every ten and the columns line up (tap the box again to join it back). One box of the first row is yellow and the box ten further along shows "?"; once the rows are cut it sits right under the yellow one, and the child types its number. The next three are the whole hundred square with a counter and four arrow buttons (arrow keys work too). Going right past the end of a row carries on at the start of the next row, as in the track, so ten steps right land on the same box as one step down. Under the square the number sentence follows the counter ("34 + 10 = 44"). The tasks ask for a sum (`34 + 10`, then `− 10`, `+ 20`, then `+ 11`, `+ 9` …) and the check is where the counter stands. On narrow screens the long row scrolls sideways rather than shrinking, so a box stays at least 34 px wide to tap.
- **Part-whole and fact families (2026-11-30)** is the third Concept (P1.3, `src/concepts/part-whole/`). Its explainer: Seven splits into two parts, three and four, and each part steps out and takes its own colours (Seven's rainbow blocks become yellow Three and green Four, as a ten that steps out of Twenty-Three becomes Ten); the number bond appears (whole on top, parts under it); the four facts are each acted out (3 + 4 = 7; the parts swap places, 4 + 3 = 7; three lifts away and fades, 7 − 3 = 4; then four, 7 − 4 = 3) and get a ring as one family; last, a cup comes down over a part: "seven in all, I can see four: how many are under the cup?". Its levels, with the changes it makes to known ideas listed as the rule asks:
  - *a number is also two parts* → **Split the tower** (interactive: tap a block and it steps out with the blocks above it; then "7 = 3 + ?" appears and the child counts the other part), then *Missing part* (number bonds within 10, then number sentences to 20);
  - *parts can swap places, and − takes a part away* → **Turn it around, take it away** (interactive: a button swaps the two towers, tapping a tower lifts it away; the new fact appears under "3 + 4 = 7" with its answer blank, and the child types it), then *Fact families* (finish a fact from its family, use one fact to find another, and "which fact is not in this family?");
  - *"how many more?" is a missing part too* → **Cut it to size** (interactive: tap a block of the taller tower to cut it down to the other's height; the piece cut off steps aside, and the child counts it: "9 = 5 + ?"), then *How many more?* (towers, then the Singapore comparison bar model, asking for the difference, the longer or the shorter bar);
  - *What's under the cup?* is the Predict level: cups over a part (the cup is always the same size, so it gives nothing away), mixed with "which sign goes in the circle?" questions that need no working out (3 + 4 ○ 4 + 3, 9 − 2 ○ 9, 4 + 2 ○ 4 + 5);
  - *Number pyramids* is the Puzzle level: each brick is the sum of the two under it. The first has the bottom row given (adding only); later ones need one or more missing parts (subtracting down). Givens are chosen by a small solver, so every pyramid can be finished step by step;
  - the stretch: both sides of = (`5 + 3 = 2 + ?`, where children often write 8), bonds of tens (70 = 40 + ?), a number as tens and ones (47 = 40 + ?), three parts, a pyramid with only the corners and the top (the middle brick counts twice), and family facts to 20.

  Numbers stay within 10 wherever the child handles blocks, and within 20 *without crossing a ten* in numbers, because crossing ten is the next Concept (P1.4). Bond dots and balance puzzles, also listed for P1.3 in the curriculum, are left out for now: the stretch's "both sides of =" question covers balance, and bond dots would need a new puzzle input.
- **Estimates have a tolerance.** A typed number answer can carry a `tolerance`: any answer that close counts ("about what number is the arrow pointing to?", within 5). Placing a number on a line counts within 3. Both are still hard to guess, unlike a slider.
- **Puzzles use custom inputs.** A puzzle is a `custom` answer whose `Input` gets `onSubmit` (Enter checks) and `verdict` (to colour the answer after checking) as well as the value. Rounds stay at 5 for puzzles: the crosswords are small enough. Bigger puzzle styles may need a shorter round, which would need a per-block round size in `mastery.ts`.
- **Use the textbook wording for place value (2026-11-30).** "How many ones are in 60?" means *all* the ones, so 60 is a correct answer to it (as "How many tens are in 125?" is 12, not 2). A child answered 60. To ask for the ones digit, split the number the way curricula do: "60 is 6 tens and how many ones?", with the picture prompt `60 = 6 ▮ + ? ■`. The same goes for blocks pictures, where every ten is also made of ones: "3 tens and how many ones?". "How many tens are in 47?" (4) stays, because 47 really holds 4 whole tens. Use real terms (ones place, tens place); don't invent words such as "loose" or "spare" ones.
- **Study material, not a game (2026-12-01).** The owner asked for rewards to unlock only when a level is finished (not in the middle of a task), for missed tasks to be clearly marked and retakeable until the level is fully solved, and for fewer, clearer awards that match what was learned: "it's not a game, it's a study material". The Khan Academy levels (Attempted, Familiar, Proficient), stars, points, the bonus question and level drops were replaced by the rules below (`src/progress/mastery.ts`). Progress saved before this is converted on loading: a Proficient level counts as complete, a Mastered one as mastered, anything less starts again (the old data doesn't say which tasks were right).
- **A level is five tasks.** Each task (slot) is its own kind of question: `generate(i)` makes the task for slot `i`. A slot is **solved** when its task is answered right on the **first try**. Retrying is allowed and encouraged, but then the slot stays unsolved for now. "Show me" is offered only after a wrong first try, so it can't be used to get a free right answer. A solved slot is saved straight away, so leaving in the middle of a round keeps what was done.
- **Retake what was missed.** The end of a round shows the level's five tasks as numbered tiles: solved ones with a green tick, missed ones dashed with a retake arrow. The main button is **Retake** (with how many). A retake asks only the missed tasks, each with **fresh numbers** of the same kind, so the answer can't just be remembered. (The whole round is generated in order and only the missed slots are kept, so paired tasks still match; tasks already seen in the sitting aren't repeated.) Opening a level later also asks only its unsolved tasks. The dots above a task show the same five slots: a tick for solved earlier, the number for the ones still to do.
- **Complete.** When all five slots are solved the level is **complete**: its badge is earned at that moment (on the end-of-round screen), and the next level opens. This is the only moment anything is awarded.
- **Mastered: checked again later.** A complete level can be practised any time; practice never takes anything away. A round played at least **12 hours** after completing it is a check (spaced practice, as in Khan Academy's mastery challenges): when all five tasks are solved again, retakes included, the level is **mastered** and its badge turns gold. "Come back tomorrow to check it again" explains the wait.
- **Unlocking.** Levels open one after another: the next opens when the one before is complete. The stretch, which comes last, therefore opens when every other level is complete.
- **Why guessing fails.** Most answers are typed numbers. Multiple choice always has at least three options, and is kept for quiz questions. A retake is always a fresh question.

## 7. Players and storage

- **Two players**, the cat (pink) and the hedgehog (blue), switched from the top bar.
- **The parent's mode: the bird (2026-12-01).** At the owner's request there is a third profile beside the children, a yellow bird on teal, for grown-ups (`parent: true` in `src/users/users.ts`). In this mode:
  - **every level is open**, whatever has been completed, so any exercise can be tried (`isOpen(…, all)` in `ConceptView.tsx`). The parent's own rounds are saved under the bird, apart from the children's, and topic medals aren't celebrated;
  - the trophy in the top bar becomes **Overview**, which opens the **parent overview** (`#parent`, `src/parent/ParentPage.tsx`). Tapping the bird goes straight there; tapping a child leaves it. A child who opens `#parent` sees the Concepts page instead;
  - the overview holds **all the grown-up links** that used to sit on the children's pages: the number characters (`#reference`), and each child's progress (levels complete per topic, badges) with **start over** (moved from the awards page);
  - and it lists **every exercise for review**: each topic, each level with its goal, and one fresh example of each of the level's five tasks (made in order, so paired tasks match), showing the picture prompt, what is read aloud (with a speaker button), the answer (the number, the right option, or the concept's own control showing its solution, zoomed down) and the "Show me" explanation. **New examples** makes another set; **Try it** opens the level.
  The overview is for grown-ups, so unlike the rest of Concepts it uses plain sentences.
- **Storage.** Each player's progress is kept in the browser's `localStorage` (`moving-maths:progress:<player>`). The active player and the sound setting are stored too.
- **Nothing is sent anywhere.** There are no accounts and no leaderboard; the assumption is one family device.
- **Resilience.** Every storage read and write is guarded, so the app works (without remembering) when storage is blocked.

## 8. Awards

**Two kinds of award, each tied to what was learned (2026-12-01)** (`src/awards/awards.ts`). The owner asked for fewer kinds of award and a visible link between each award and the topic it stands for. Streaks, perfect rounds, accuracy, "never give up", explorer, first steps and halfway were removed, along with points: they rewarded activity, not learning.

- **A level badge** for every level, earned when the level is complete. It is drawn by one component (`LevelBadge.tsx`), and the same picture is used everywhere a level appears:
  - the level's button in the dock;
  - its badge on the awards page;
  - the badge at the top of the end-of-round screen.

  The badge is the level's own picture in a disc, with the level's number (★ for the stretch). Not complete: pale, with five pips under it, one green per task solved. Complete: framed in the topic's colour, with a tick. Mastered: a gold frame and a crown. Locked: grey with a padlock. Mastering turns the same badge gold; it isn't a separate award.
- **A topic medal** for every topic, earned when all its levels before the stretch are complete (`TopicMedal.tsx`). It is the topic's cover picture (the one on its card on the Concepts page) in a ring of the topic's colour; the ring fills as levels are completed. Once earned, the topic's card on the Concepts page shows the medal instead of the plain picture, and each card shows "levels complete / levels".

**When they appear.** Never in the middle of a round. A level badge appears on the end-of-round screen, with a short burst of confetti. A topic medal gets the one full-screen moment ("Cat completed a topic"), over the end-of-round screen that completed it. There are no toasts.

**The awards page** (the trophy in the top bar, which shows how many badges and medals are earned) has one panel per topic: its medal and "done / total", then its level badges in order, with their titles. Tapping a topic or an open level goes to it.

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
- each step of a concept's explainer animation.

Self-explanatory things are shown, not read: praise ("Yes!"), "Not yet", the end-of-round result, greetings, badges and award celebrations. Sound effects (chimes) still play for those.

**How it works:**
- **One source for every line.** Every spoken line comes from one of two places:
  - each concept's exercise generators (`say` and `explanation`);
  - each concept's explainer script (the module's `narration`, for Place value `NARRATION` in `explainerScript.ts`);
  - any interface lines in `src/kid/lines.ts` (none at the moment).

  `src/kid/collectLines.ts` gathers them. Random questions are found by running each generator until 20,000 runs in a row bring no new sentence. Place value has 2,301 lines in all, mostly because each number in a question is a different sentence. To keep that down, a question whose numbers are already on screen may say its task without them ("Which digits will change?" under `69 + 1`), and explanations state the rule rather than repeat the numbers where that reads well.
- **Recording.** `npm run voice` (`scripts/voice.ts`) records each missing line, saves it as an MP3 (48 kbps mono) in `public/voice/`, writes `public/voice/manifest.json` (sentence → file), and deletes recordings no longer used. File names are hashes of voice, speed and text, so changed wording gets a new file. Recording everything from scratch takes about an hour on an Apple-silicon Mac. Afterwards, only new or changed lines are recorded.
- **Avoid words the voice can read two ways (2026-11-30).** Kokoro guesses the pronunciation of words spelled the same but said differently, and it guessed wrong in "Seven lives here" (it said *lives* as in "nine lives"). Such lines are reworded instead ("Here is seven."). Watch out for *live/lives*, *read*, *wind*, *close*, *tear*, *lead*, *minute*, and listen to new explainer lines once after recording.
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
- **Concepts** are lazy-loaded modules (`src/concepts/NAME/index.ts`) exporting `{ Playground, narration, playThumb, blocks }`. Each block has `id`, `title`, `goal`, `thumb` and `generate(i)`, and questions carry `prompt`, `say`, `answer` and `explanation`. Block ids and titles are also listed in `src/concepts/registry.ts`, so progress and awards work without loading the concept.
- **Deploy:** GitHub Actions builds and publishes to GitHub Pages on every push to `main`.
- **Testing:** there's no unit-test framework yet. Changes have been checked by driving headless Chrome over the DevTools protocol: playing whole rounds, screenshots at desktop and phone widths, in light and dark system themes. In development only, `window.__mm` exposes the current question's answer, so automated tests can play through.

## 11. Open questions

- **Content:** the Place value questions and the stretch tricks are our own, and should be reviewed with a teacher.
- **Review delay:** a complete level can be checked again (for mastered) after 12 hours (`REVIEW_DELAY_HOURS` in `mastery.ts`). Whether that suits young children, and whether a level should open the next one only when complete, should be checked with a teacher.
- **Speech:** the speech voice depends on the device. A recorded voice would be friendlier, but needs audio assets.
- **Assumed placements:** 25 featured number characters have partly assumed block placements, listed in `docs/number-characters.md`.
