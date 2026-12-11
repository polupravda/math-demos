# Logic stories: not, and, or, if … then

Status: **draft for review** (2026-12-07). L1, L2 and L3 are built (`src/concepts/logic-1/` to `logic-3/`); L4 is not. This document describes a new kind of task, **deductive reasoning in several steps**, and lists its scenarios one by one, in the order a child would meet them, from P1 to P4. Once the owner has reviewed it, the agreed parts go into `docs/curriculum.md` (map and spiral), `docs/primary-1.md` and `docs/design-decisions.md`.

The idea, in the owner's words: take logical structures such as *P → Q; Q → (R ∨ S); ¬R; ¬P. Can S be true? Must it be true?*, tell them as children's stories ("If the weather is nice, we go out. If we go out, we go to the park or visit Oma. We didn't go to the park. The weather wasn't nice. Did we visit Oma?"), start with the simplest operators in everyday scenes, make the stories harder over time, and, once children have met each operator often, bring in its sign (¬ ∧ ∨ →), chosen with buttons as < > = are, with a character for each sign to help children remember it, as Chomp does for comparisons.

## 1. Summary

| Idea | Everyday words | Sign | Character (§6) | First met in words | Sign introduced |
| --- | --- | --- | --- | --- | --- |
| True or not true | "Is it so?" | ✓ / ✗ | — | assumed known; used from L1 | — (✓ ✗ are pictures from the start) |
| Not | "not", "no" | ¬ | **Notto** | assumed known; used from L1 | L3 (P3) |
| And | "and", "both" | ∧ | **Andy** | L1 (P1) | L3 (P3) |
| Or (one, the other or both) | "or" | ∨ | **Orla** | L1 (P1) | L3 (P3) |
| If … then | "if …, then …" | → | **Cliff** | L2 (P2) | L3 (P3) |
| Exactly when | "just when", "every time and only then" | ↔ | **Iffi** | L4 (P4) | L4 (P4) |
| Groups (brackets) | — | lavender group boxes | — | L2 (spoken only) | L3 (P3) |
| Can't tell | "We can't tell" | ? | — | L2 (P2) | answer button from L2 |

Four chapters, one per stage, called **L1 to L4** here until they get numbers in the map:

| Chapter | Stage | Placed after | New logic | Clues per task |
| --- | --- | --- | --- | --- |
| **L1 And, or** | P1 | P1.12 *Sorting and Venn diagrams* (sorting by "and" and "or" with circles) | and, or (true/false, not and ruling out are assumed known) | 1–3 |
| **L2 If … then** | P2 | P2.14 *Guess and check, work backwards* | if … then in all four directions, "can't tell", chains of two | 2–3 |
| **L3 Logic signs** | P3 | P3.14 *How many ways?* | the signs ¬ ∧ ∨ → and their characters, groups, chains of three | 3–4 |
| **L4 Detective logic** | P4 | joins and replaces P4.14 *Logic* | either way (cases), not both / neither, turning the arrow round, ↔, what must be true, finding the fib | 4–5 |

Like every Concept, each chapter has explainers, about ten levels of five tasks going from easy to hard, starters before every puzzle, a stretch at the end, and its logic styles come back in the mixed chapters that follow it.

## 2. What schools and courses teach

Formal logic is not in the Singapore syllabus, in German Grundschule maths, or in the English National Curriculum for maths, so there is no syllabus to follow. These are the courses and the research this plan draws on, and what it takes from each.

| Source | What it does | What we take |
| --- | --- | --- |
| **Beast Academy** level 4B, *Logic* chapter (Art of Problem Solving) | Logic grids, truth-tellers and liars, deduction from clues, around age 9–10 | L4's *Who fibbed?* and *Mystery cases*; the place of the hardest logic in P4 (P4.14 in our map) |
| **Philosophy for Children** (Matthew Lipman, *Harry Stottlemeier's Discovery*, 1974, IAPC) | A novel in which children discover rules of reasoning: "if" can't be turned round, "all" can't be turned round, contradictions; for ages 10–12 | "You can't turn the arrow round" as a discovery (L2.5, L4.3); children find the rule from cases, nobody states it |
| **Russian primary informatics** (A. V. Goryachev, *Информатика в играх и задачах*, grades 1–4) | True and false statements, НЕ (not), И (and), ИЛИ (or), "если … то" (if … then), taught with pictures from grade 1–2, signs later | The order: statements and "not" first, "and"/"or" next, "if … then" last; pictures before signs |
| **Informatik-Biber** (the German Bebras challenge, from Klasse 3) | Short picture tasks with rules, many of them logic | Rule-in-a-picture tasks and arbitrary rules (robots, machines) that world knowledge can't answer |
| **English National Curriculum, Computing** | KS1–2: "use logical reasoning to predict" what a program does; KS3: Boolean logic (AND, OR, NOT) | Not, and, or are within reach long before KS3 when shown concretely |
| **Lewis Carroll**, *The Game of Logic* (1886) | Logic for young people with a board and counters | Logic as something moved by hand (our possibility cards, §4) |
| **Building Thinking Skills** (Critical Thinking Co.) | Verbal reasoning, deduction, "which fits all the clues?" for ages 5–12 | *Who is it?* (L1.3) and *Hide and seek* (L1.4) |

What research on children's reasoning says, and how the plan answers it:

- **Ruling out comes first.** Toddlers already reason "it's in the cup or the box; not in the cup, so in the box" (Mody & Carey 2016; even preverbal infants show traces of it, Cesana-Arlotti et al. 2018). This is why the plan takes ruling out as known and uses it in L1's clues from the start.
- **"If" is first understood as "and", then as "exactly when", and only late as a real "if"** (Barrouillet, Grosset & Lecas 2000). Young children accept "If it rains, Paul takes his umbrella. It rains, so he takes it" easily, find "He hasn't got it, so it didn't rain" harder, and wrongly answer "it didn't rain, so he didn't take it" until 11–12 and often beyond (Markovits & Barrouillet 2002). So L2 teaches the four directions apart, the easy one first, and makes the "can't tell" cases concrete before asking them in words.
- **Naming another cause removes the mistake.** "If it rains, Paul takes his umbrella. If it's very sunny, he takes it too. It doesn't rain …" makes children answer "can't tell" correctly (Rumain, Connell & Braine 1983). The first tasks of each "can't tell" kind show a second rule like this, and later tasks drop it.
- **Make-believe worlds help.** Children reason better from premises that go against what they know when the story is set in a pretend world (Dias & Harris 1988). Some worlds are therefore on a far planet with rules nobody knows (§7), so the answer has to come from the clues.
- **"Might" and "must" are within reach.** Children of 5–7 already tell "there must be a parrot" from "there might be a parrot" in a guessing game (Noveck 2001), so a three-way answer (yes for sure / no for sure / can't tell) is fair from P2.
- **Memory is the bottleneck.** A child who can't read can't look back at a spoken clue. Every clue therefore stays on screen as a picture card that reads itself again when pressed (§3).

## 3. How a task looks and works

The rules of the Concepts apply as everywhere: everything spoken, pictures before words, one action per task, drag rather than tap, only the first try counts, at least three options, examples don't repeat, easy to hard within a session.

- **Clue cards.** Each clue is a card on the canvas: a small picture of the clue ("It rains" is a rain cloud; "Paul takes his umbrella" is Paul with an umbrella) and a speaker button. When the task opens, the cards are read one after another and then the question (the question is the task's `say` line; the cards are its picture prompt). The cards stay in view, so a child who has forgotten a clue presses it and hears it again.
- **"Not" in pictures.** Before the sign ¬ arrives, "not" is the picture with a grey cross over it: "It does not rain" is the rain cloud crossed out. The same cross is the ✗ of "not true" and of the answer "No", which is right: "not rain" is true exactly when "rain" is false ("Same look, same thing").
- **Before the signs (L1, L2), a clue card shows its pictures side by side** and the voice says the joining word ("If it rains, Paul takes his umbrella"); nothing written joins them. **In L3 the character stands between the pictures** (as Chomp stands between two numbers), then shrinks to the sign.
- **Answer types.**

| Answer | Used for | How |
| --- | --- | --- |
| **Which picture?** | One picture fits the sentence (L1) | Three or four pictures; press one |
| **Every picture that fits** | not, and, or: the child finds all the cases that fit (L1, L3, L4) | Drag the pictures that fit into a frame, as numbers are dragged into circles in P1.12. Four pictures give 16 possible answers, so it can't be guessed |
| **Where is it?** | Hide and seek (L1) | Drag the toy into the box it must be in |
| **Yes / No / Can't tell** | Every "did it happen?" question from L2 | Three round buttons: ✓ *Yes, for sure*, ✗ *No, for sure not*, ? *We can't tell*. The owner's two questions, "Can S be true?" and "Must it be true?", become one question with three answers: **Yes** = it must be true, **No** = it can't be true, **Can't tell** = it may be true or not |
| **Possibility cards** | The four (or more) ways a day could go; the child drags away the ones a clue rules out (L2, L4) | Drag a card to the side, as towers are dragged aside in Part-whole |
| **Which sign goes in the circle?** | ¬ ∧ ∨ → (L3, L4) | `SignChoice`: the picture formula with an empty circle, sign buttons under it |
| **Which card says it?** | Story ↔ signs (L3, L4) | Three formula cards, press one |
| **Chain** | Dominoes of if-cards put in order (L2, L3) | Drag cards into a row of places (`Places.tsx`) |
| **True, not true or can't tell?** | Sort every picture of a story onto three mats (L4) | Drag, as in Seesaws |

- **Possibility cards are the "show it" model of the whole thread.** For "If it rains, Paul takes his umbrella" there are four cards: rain with umbrella, rain without, sun with umbrella, sun without. The rule rules out one card only (rain without umbrella). A fact rules out more ("It is sunny": the two rain cards go). The question is answered by looking at what is left: all cards agree → *Yes* or *No*; they disagree → *Can't tell*. This is a truth table that a child moves with their hands, and it is what "Show me" points at whenever a child is unsure (it's the mental-models account of reasoning, Johnson-Laird).
- **Groups instead of brackets.** "If we go out, we go to the park or to Oma" is drawn with the two places in one lavender group box, as each side of = is grouped in `Eqn`: 🚶 → [🌳 ∨ 👵]. Brackets are never written.
- **Pictures, never letters.** Each fact is a picture tile (from the story's world, §7). Letters (P, Q) are left out, even in P4: they add reading and nothing else.
- **Recorded, not generated.** All narration is recorded in advance, so each world has a fixed bank of clauses, each recorded once in the forms a task needs ("it rains", "it does not rain", "if it rains", "does it rain?", "it rained", "did it rain?"). A task's clue lines and question are played clause by clause. A generator picks a logical form and a world and fills the form with the world's facts; the number of recordings grows with the worlds, not with the tasks.
- **Words to avoid.** "Unless" and "only if" (adults get them wrong too); "not … or …" where it isn't clear what "not" covers ("Emil is not singing or dancing" is said as "It is not true that Emil sings or dances" or avoided); "either … or" (it suggests "not both"); mixing tenses in one task.
- **Keys.** A task's key holds the logical form and the world as letters (no numbers), so "examples don't repeat" means: two tasks in a row never use the same world, and never the same form in the same world.

## 4. Possibility cards, a worked example

> If it rains, Paul takes his umbrella.

| Card | 🌧 + ☂ | 🌧, no ☂ | ☀ + ☂ | ☀, no ☂ |
| --- | --- | --- | --- | --- |
| After the rule | stays | **goes** (the rule says rain means umbrella) | stays (the rule says nothing about sunny days) | stays |
| "It rains." | stays | — | goes | goes → one card left: **Yes**, he takes it |
| "It does not rain." | goes | — | stays | stays → two cards disagree: **Can't tell** |
| "Paul has no umbrella." | goes | — | goes | stays → **No**, it didn't rain |
| "Paul has his umbrella." | stays | — | stays | goes → two cards disagree: **Can't tell** |

The four rows are the four directions of "if" (modus ponens, denying the antecedent, modus tollens, affirming the consequent). Only the first and third have a sure answer.

## 5. The scenarios, chapter by chapter

Each level lists its five slots from easy to hard. "Show me" is the spoken explanation. Where a slot's story is one example of a kind, the generator varies the world (§7).

### L1 And, or (P1) *(built, 2026-12-07)*

Built as the chapter *Logic: and, or* (`src/concepts/logic-1/`), placed after *Length* for now (it moves when P1.9–P1.12 are built). What was built is written below; where it differs from the first draft, the reason is given.

**Assumed known, not taught:** whether a sentence is true of a picture, what "not" means ("not red" is any other colour), and ruling out (the teddy is in the red box or the blue box, not in the red one, so in the blue one). Children of this age handle these in everyday talk and games, so L1 starts with *and* and *or* and uses *not* freely in its clues.

**Every picture that fits.** Each task's picture is someone or something with or without two things, drawn four ways (both, the first only, the second only, neither), in random order on a tray; the child drags every card that fits into the frame under them (a green dashed frame with a tick). Five worlds, all with "has", so one sentence pattern serves them all: Mia (a hat, a scarf), Ben (an apple, a pear, held in his hands), Lena (a balloon, a teddy), the cake (candles, strawberries) and Emil's bag (a book, a pencil). The draft's actions (singing, reading) and properties (a yellow flower, a red car) were left out: actions are hard to draw clearly, and a property world needs other sentences. Children are drawn without faces (§5 of the design decisions).

**Explainer: and, or.** Told with the task's own pictures: Mia four ways. "Mia has a hat and a scarf. And means both, so only this picture fits": that card slides into the frame. "Only a hat? Then it is not true": a grey cross on it. "Now listen: Mia has a hat or a scarf. Or is happy with one, the other, or both": three cards slide in. "Only the picture with neither one does not fit." (The draft's tent and fruit bowl are left for L3, where Andy and Orla bring them; the crossed-out picture for "not" isn't needed, since the clues say "no hat" and the pictures show it.)

**L1.1 And.** Points 2, 2, 2, 3, 3.
1–2. "Mia has a hat and a scarf." (any world) The task says what to do first and the sentence last, so the sentence is still in mind when the child starts (the owner's request): "Drag every picture that fits into the frame. Mia has a hat and a scarf." (later tasks: "Which pictures fit? …"). *Who is it?* and *Hide and seek* already end with their clues.
3, 5. "Ben has an apple and no pear." Only one card fits.
4. "Lena has a teddy and no balloon." What is there always comes first, so "no" covers only what follows it: "Lena has no balloon and a teddy" can be heard as "no balloon and no teddy" (the owner found it confusing). The same goes for the clue "The child has a scarf and no hat."

**L1.2 Or.** Points 2, 2, 2, 3, 3.
1–3. "The cake has candles or strawberries." Three cards fit. Show me: "Or is happy with one, the other, or both. Only the picture with neither one doesn't fit."
4. An *and* among the *or*s ("Emil's bag has a book and a pencil."), so the word, not the habit, decides.
5. *Or* again.

**L1.3 Who is it?** Six children, each with or without a hat, with or without a scarf, in a red, blue or green jumper (each colour with its mark: a circle, a triangle, a square, so they never differ by colour alone). The child drags the star onto the one who fits. The draft's glasses became the scarf: glasses need a face. Clues are sentences about "the child", each recorded on its own and read one after another (§3, "Recorded, not generated"):
1. One clue: "The child has a hat." / "The child has no scarf." / "The child's jumper is green." The first task adds: "Who is it? Drag the star onto the child."
2. "The child has a hat and no scarf."
3. "The child has a scarf." "The child's jumper is not red."
4. "The child has a hat or a scarf." "The child's jumper is not blue."
5. "The child has no scarf." "The child has a hat or a green jumper."
The generator builds the six children from the clues: exactly one fits all of them, and where it can, each clue is needed (without any one, more than one child would fit). Points 2, 2, 3, 3, 4.

**L1.4 Hide and seek.** Four to six boxes in three colours (with their marks), big or small, with or without a lid (an open box shows its dark inside); the child drags the teddy into the one box the clues leave. The game itself needs no starters; the clues are the new thing.
1. Four boxes: an *or* clue and one more: "It is in a red box or a big box." "It is not in a big box." The first task adds: "Where is the teddy? Drag it into its box."
2. Four boxes: "It is in a box with a lid." "It is in a blue box."
3. Five boxes, three clues: "It is not in a big box." "It is not in a red box." "It is in a box with no lid."
4. Six boxes: "It is in a box with a lid or in a green box." "It is in a big box." "It is not in a blue box."
5. Six boxes: "It is not in a green box and not in a big box." and an *or* clue.
Built from the clues as in *Who is it?*. Points 2, 3, 3, 4, 4.

▶ **Explainer: it is not true** (before L1.5). Mia four ways again. "It is not true that Mia has a hat. So Mia has no hat: these two pictures fit." The pictures with a hat get a grey cross. "Now listen: it is not true that Mia has a hat and a scarf. Only the picture with both is wrong. The other three pictures fit."

**L1.5 It is not true.** Added at the owner's request: the stretch used to open with "It is not true that Emil's bag has no book", a double negation, before "it is not true that" had been met in front of something plain. Points 2, 2, 3, 3, 3.
1. "It is not true that Mia has a hat." (the two pictures without a hat fit)
2. "It is not true that Ben has a pear."
3. "It is not true that Lena has a balloon and a teddy." (three fit)
4. "It is not true that the cake has candles or strawberries." (one fits)
5. "It is not true that Emil's bag has no book." Two nots, last (the two with a book fit). Show me: "Two nots turn it back."

**L1.6 Stretch: tricky not.** Points 3, 3, 3, 3, 4.
1. "Ben has no apple and no pear." (one fits)
2. "Mia does not have both a hat and a scarf." (three fit)
3. "It is not true that Lena has no balloon." (two nots again)
4. Hide and seek, five boxes: "It is not in a box that is red and big." "It is in a box with a lid."
5. Hide and seek, six boxes: "It is not in a box that is blue and big." and an *or* clue.

### L2 If … then (P2) *(built, 2026-12-07)*

Built as the chapter *Logic: if … then* (`src/concepts/logic-2/`), placed right after *Logic: and, or* for now. Every answer is worked out by trying every possible day, never written by hand. What was built, and where it differs from the draft below:

- **Pictures.** Five pictured worlds of two facts, each drawn as day cards (the "if" in a bubble at the top left, the child with or without the thing): rain → Paul takes his umbrella, the bell rings → Emil eats his apple, Mia's lamp is on → Mia reads her book, it snows → Lena takes her sledge, Oma visits → we bake a cake. "Not" is the natural opposite where there is one (the sun for "it does not rain", a lamp that is off), otherwise the icon with a grey cross. Rules are one-way dominoes (the "if" picture on the left, a point on the right end) and facts are square cards; they stay under the sentence as the clues. Rules with "not" are always "if not p, then not q" ("If it does not rain, Paul does not take his umbrella"), which reads naturally; "if p, then not q" sounded odd in most worlds.
- **Answers.** Yes / No / Can't tell are three buttons (a green tick, a grey cross, a yellow question mark).
- **Spoken order.** Rules, then the hint rule if any, then the facts, then the question last.
- **L2.1 What happens?** Three day cards to pick from (the right day, the right "if" without what follows, and the other "if" with it). Slots 4–5 use "if not … then not …".
- **L2.2 Which day breaks the rule?** Four day cards; drag the one that can't happen into a grey box with a cross.
- **L2.3 What's left?** Pairs as planned; the rule's broken day is left out, the act task always has two places in the grey box (so the number of places gives nothing away), and the answer task shows the days that are left.
- **L2.4–L2.7** as planned. The hint rules are each world's other reason ("If it is very sunny, Paul takes his umbrella too", "If Emil is hungry, he eats his apple too" …).
- **L2.8 Chains.** Five chains of four facts (snow → sledging → cold hands → hot chocolate; rain → puddles → wellies → jumping in puddles; the sun shines → the lake → the boat → ducks; Lena practises → plays well → Oma claps → a sticker; Oma visits → a cake → the kitchen smells nice → Ben is happy); two rules each in this level.
- **L2.9 Domino chains.** Two dominoes, then three with one from another chain that doesn't belong; the answer tasks: forwards, backwards, and last a chain already in order asked the muddy-paws way.
- **L2.10 Stretch.** Three worlds that each take "or" and "and": sunny → the park / the pool, Saturday → Opa's pancakes / waffles, Mia's birthday → a bike / a helmet. The two things sit in one lavender group on the domino, with the joining word written small between them ("or", "and"), since the signs come only in L3.

The draft, kept for reference:

Builds on L1 (and, or, with not and ruling out) and P2.14 (working backwards). The four directions of "if" come apart, one at a time, each concrete before it is asked in words ("Show it before you change it": the new idea is that a question can have the answer *can't tell*).

**Explainer: a rule says what happens if.** Paul's four possible days appear as cards (§4). "Here is Paul's rule: if it rains, Paul takes his umbrella." The card with rain and no umbrella slides away. "That day can't happen." "What about sunny days?" The two sunny cards wiggle. "The rule doesn't say. On a sunny day Paul can take his umbrella, or leave it at home." Then "Today it rains." The sunny cards slide away; one card is left: "So Paul takes his umbrella!"

**L2.1 What happens?** (modus ponens). Which picture shows what happens, out of three.
1. "If it rains, Paul takes his umbrella. It rains." Paul with an umbrella, without, in wellies.
2. "If the light is red, the cars stop. The light is red." Cars stopped, driving, turning.
3. "If Lena rings the bell, the dog barks. Lena rings the bell."
4. "If it is Sunday, Ben does not go to school. It is Sunday." Ben at school, at home, on the bus. → at home.
5. "If it is not cold, Emma wears shorts. It is not cold."

**L2.2 Which day breaks the rule?** (interactive). Four possibility cards; drag away the day that can't happen.
1. "If it rains, Paul takes his umbrella." → rain, no umbrella.
2. "If Mia's lamp is on, she is reading." → lamp on, not reading.
3. "If the cat is hungry, it meows."
4. "If it is a school day, Hanna's bag is packed."
5. "If it is cold, Noah does not wear shorts." → cold and shorts.
Show me (when a child drags a sunny card): "The rule only talks about rainy days. On a sunny day Paul can do what he likes."

▶ **Explainer: can't tell.** Paul's three cards are left after the rule. "Today it does not rain." The rain card slides away. Two cards are left: sun with umbrella, sun without. "Does Paul take his umbrella? This card says yes, that card says no. We can't tell!" The ? button lights up.

**L2.3 What's left?** (interactive, pairs: drag, then answer). The rule's card is already gone. Task A: a fact; drag away the days that can't be today. Task B, on the same cards: answer Yes, No or Can't tell.
1. "It rains." → one card left → "Does Paul take his umbrella?" Yes.
2. "It does not rain." → two cards → Can't tell.
3. "Paul has no umbrella." → one card → "Does it rain?" No.
4. "Paul has his umbrella." → two cards → "Does it rain?" Can't tell.
5. A new world: "If the dog is wet, it shakes itself. The dog does not shake itself." → "Is the dog wet?" No.

**L2.4 It didn't rain** (denying the antecedent, in words, no cards). Yes / No / Can't tell.
1. With a second rule (Rumain et al.): "If it rains, Paul takes his umbrella. If it is very sunny, he takes it too. It does not rain. Does Paul take his umbrella?" Can't tell. Show me: "Maybe it's very sunny. Maybe not. We can't tell."
2. "If Oma visits, we bake a cake. Oma does not visit. Do we bake a cake?" Can't tell.
3. "If Emil finishes his homework, he plays football. He finishes it. Does he play football?" Yes. (A sure one among the "can't tell"s, so the answer is never the same in a row.)
4. "If the baker's is open, Dad buys rolls. The baker's is closed. Does Dad buy rolls?" Can't tell. Show me: "Maybe Dad buys rolls at the supermarket."
5. "If it is Monday, Lena goes swimming. It is not Monday. Does Lena go swimming?" Can't tell.

**L2.5 Muddy paws starters** (logic: the arrow can't be turned round). Yes / No / Can't tell.
1. Two rules: "If the dog plays in the mud, it gets muddy paws. If it runs through puddles, it gets muddy paws too. The dog has muddy paws. Did it play in the mud?" Can't tell.
2. "If Noah eats ice cream, his mouth gets sticky. His mouth is sticky. Did he eat ice cream?" Can't tell. Show me: "Maybe he ate honey."
3. "If Noah eats ice cream, his mouth gets sticky. His mouth is not sticky. Did he eat ice cream?" No.
4. "If you mix blue and yellow, you get green. Hanna's paint is green. Did she mix blue and yellow?" Can't tell.
5. "If the doorbell rings, the dog barks. The dog barks. Did the doorbell ring?" Can't tell.

**L2.6 Backwards** (modus tollens).
1. "If Emma goes swimming, her hair gets wet. Emma's hair is dry. Did she go swimming?" No.
2. "If it snowed in the night, the garden is white. The garden is not white. Did it snow?" No.
3. "If the train set is in the box, the box is heavy. The box is light. Is the train set in the box?" No.
4. "If Mia ate the last biscuit, there are crumbs on her plate. There are no crumbs. Did Mia eat it?" No.
5. "If Ben is not tired, he goes to the playground. Ben does not go to the playground. Is Ben tired?" Yes. Show me: "If he weren't tired, he'd be at the playground. He isn't there, so he must be tired."

**L2.7 All four ways** (one of each, a new world in every slot): what happens (Yes), it didn't happen (Can't tell), backwards (No), muddy paws (Can't tell), backwards with *not* (Yes).

**L2.8 Chains.** Two rules in a row.
1. "If it snows, we go sledging. If we go sledging, we drink hot chocolate. It snows. Do we drink hot chocolate?" Yes.
2. "If the bell rings, it's break time. If it's break time, Emil eats his apple. The bell rings. Does Emil eat his apple?" Yes.
3. "If Lena practises, she plays the song well. If she plays it well, Oma claps. Oma does not clap. Did Lena practise?" No.
4. "If it snows, we go sledging. If we go sledging, we drink hot chocolate. We drink hot chocolate. Did it snow?" Can't tell.
5. "If the sun shines, we go to the lake. If we go to the lake, we take the boat. The sun does not shine. Do we take the boat?" Can't tell.

**L2.9 Domino chains** (logic). Each rule is a one-way domino: its first picture on the left, what follows on the right, with a notch so it only joins one way. Task A: drag the dominoes into a row from the first picture to the last (one domino doesn't belong). Task B: the question.
1. Two dominoes in order: rain → puddles, puddles → wellies. "It rains. Does Lena wear her wellies?"
2. Three dominoes, shuffled: Nikolaus comes → boots are full → Paul is happy. (Boots put out on 5 December.)
3. Three dominoes and one that doesn't fit.
4. Three dominoes, asked backwards: "Paul is not happy. Did Nikolaus come?" No.
5. Four dominoes with a branch (two rules leave the same picture); asked the muddy-paws way: Can't tell.

**L2.10 If … then … or** (stretch, the owner's example in small steps).
1. "If it's sunny, we go to the park or to the pool. It's sunny. We don't go to the pool. Do we go to the park?" Yes.
2. "If it's sunny, we go to the park or to the pool. We don't go to the park, and we don't go to the pool. Is it sunny?" No.
3. "If it's Mia's birthday, she gets a bike and a helmet. She gets a bike. Is it her birthday?" Can't tell.
4. "If it's Saturday, Opa makes pancakes or waffles. It's Saturday. Opa makes waffles. Does he make pancakes?" Can't tell. Show me: "Or can be both. Maybe he makes pancakes too."
5. "If it's Saturday, Opa makes pancakes and waffles. Opa does not make waffles. Is it Saturday?" No.

### L3 Logic signs (P3) *(built, 2026-12-07)*

Built as the chapter *Logic: signs* (`src/concepts/logic-3/`), placed right after *Logic: if … then* for now. Formulas are drawn by `Logic3.tsx`: pictures joined by the signs, each sign in its character's colour (Notto teal, Andy purple, Orla gold, Cliff green), brackets as lavender groups, never letters. Clue cards in signs are not read aloud; only the question is, so the child reads the signs. Every answer is worked out by trying every case. What was built, and where it differs from the draft below:

- **Explainers.** *Meet Notto* (first): Notto turns the rain card over; ¬ rain; two Nottos turn it back. ▶ *Meet Andy and Orla* (before *Andy or Orla?*): Andy hangs between the hat pole and the scarf pole and falls over when the scarf pole goes; hat ∧ scarf; Orla catches an apple; apple ∨ pear; "Andy points up to the sky. Orla opens up to catch." ▶ *Meet Cliff* (before *Read the slide*): rain → umbrella; someone walks into the sand pit from the side. ▶ *Groups* (before *Groups*): out → (park ∨ Oma), (sunny ∧ Saturday) → lake. The characters stand in the explainers only; in the tasks the plain signs are used from the start (the draft's "the character stands small in the card at first" is left out).
- **L3.1 Turn it over.** As planned, with L1's worlds and pictures (the things on the cards are drawn exactly as on the picture cards); slot 5 offers ¬ hat, ¬¬ hat, ¬¬ scarf, so only one card is right.
- **L3.2 Andy or Orla?** As planned (hat ∧ scarf; apple ∨ pear, three times mixed with ∧; hat ∧ ¬ scarf; ¬ hat ∧ ¬ scarf).
- **L3.3 Which card is true?** As planned; the generator draws three cards from a pool so exactly one is true for the picture.
- **L3.4 Read the slide.** L2's worlds and four ways, in signs; the explanations are L2's sentences.
- **L3.5 Which sign?** Four sign buttons (¬ ∧ ∨ →); the circle is in a rule, an and, an or, in front of the "if" of a rule with Notto on both ends, and last inside a group.
- **L3.6 Groups.** The slide lands in a group (sunny → park ∨ pool; Saturday → pancakes ∧ waffles …) or starts from one (rain ∨ snow → wellies; Oma ∨ Mia's birthday → cake; sunny ∧ Saturday → lake; Mia's birthday ∧ sunny → park).
- **L3.7 Which card says it?** As planned; the traps are the slide turned round, ∧ for the slide, ∧ for ∨, the group in the wrong place, Notto in the wrong place.
- **L3.8 Slide chains.** Three slide cards from L2's chains, put in a row (later with one from another chain), then forwards, backwards, and muddy-paws questions.
- **L3.9 Stretch: the weather and Oma.** The owner's example exactly as planned (slot 5: "we went out", no weather card, so Yes). The door that stands for "we go out" is an open door with no arrow, since an arrow is Cliff's sign.

The draft, kept for reference:

Builds on L1 and L2. The children have met not, and, or and if many times in words; now each gets a sign, one at a time, through its character (§6). Rule for the say lines: **once a sign is introduced, the clue cards are shown in signs and pictures and no longer read as sentences**, so the child reads the sign. "Show me" still says the sentence.

**Explainer: Meet Notto** (¬). Notto walks on beside a picture card of the rain cloud. "This is Notto. Notto says *not*. Its arm is bent like this: ¬." Notto takes the card by the corner and turns it over: on the back the rain is crossed out. "Notto turns it over. Rain becomes *not* rain." Notto turns it again: "Turn it twice, and it's back."

**L3.1 Turn it over.**
1. Card ¬🌧. Which picture fits? Rain, sun, snow? (sun and snow both fit: drag every one that fits)
2. Card ¬🔴 (ball). Every ball that fits.
3. Card ¬¬🐱 (the cat on the bed). Which picture? → the cat on the bed.
4. Which card says "The dog is not in its basket"? 🧺, ¬🧺, ¬¬🧺.
5. "It is not true that the glass is not full." Drag every card that says it: 🥛, ¬🥛, ¬¬🥛 → 🥛 and ¬¬🥛.

▶ **Explainer: Meet Andy and Orla** (∧ ∨). Two poles stand up and lean together at the top: ∧. Andy hangs between them like a tent's canvas, holding on with both hands, its feet off the ground. "This is Andy. Andy is a tent. A tent needs both its poles." The poles are labelled with the hat and the scarf; the scarf pole is taken away, and Andy tips over and slides to the ground. "Andy means *and*: both." Orla opens its arms wide like a bowl: ∨. "This is Orla. Orla catches what falls in." An apple falls in: Orla smiles. A pear: smiles. Both: smiles more. Nothing: sad. "Orla means *or*: one, the other, or both." Last: Andy and Orla side by side. "Andy points up to the sky. Orla opens up to catch."

**L3.2 Andy or Orla?** The card is in signs only; say: "Which pictures fit the card?" Every picture that fits, out of four.
1. 🎩 ∧ 🧣.
2. 🍎 ∨ 🍐.
3. 🎵 ∨ 💃 (Emma sings, dances).
4. 🐕 ∧ ¬🐈.
5. ¬🍎 ∧ ¬🍐 (no apple and no pear).

**L3.3 Which card is true?** A picture shows what happened; three cards; press the one that is true. The generator checks that exactly one card is true.
1. Paul in boots, no umbrella. ☂ ∧ 👢 · ☂ ∨ 👢 · ☂ → ☂ ∨ 👢.
2. Mia with a hat, no scarf. 🎩 ∧ 🧣 · ¬🎩 · 🎩 ∧ ¬🧣 → 🎩 ∧ ¬🧣.
3. Ben with an apple only. 🍎 ∧ 🍐 · ¬🍎 ∨ 🍐 · 🍎 ∨ 🍐 → 🍎 ∨ 🍐.
4. Emma singing, not dancing. ¬🎵 ∨ 💃 · 🎵 ∧ 💃 · 🎵 ∧ ¬💃 → 🎵 ∧ ¬💃.
5. Lena with no hat and no scarf. 🎩 ∨ 🧣 · ¬🎩 ∧ 🧣 · ¬🎩 ∧ ¬🧣 → ¬🎩 ∧ ¬🧣.

▶ **Explainer: Meet Cliff** (→). A playground slide shaped like an arrow runs from a picture at the top to a sand pit at the bottom. Cliff slides down from the rain cloud into the sand pit, where Paul's umbrella is. "This is Cliff. Cliff says *if*. This is Cliff's slide. It only goes one way. If you go down the slide, you land in the sand pit: if it rains, Paul takes his umbrella." Then a child is already in the sand pit, having walked in from the side. "But someone in the sand pit didn't have to come down the slide." Last: "Cliff's slide points to where you land."

**L3.4 Read the slide.** Cards in signs only (🌧 → ☂, then a fact card). Yes / No / Can't tell.
1. 🌧 → ☂, 🌧. "Does Paul take his umbrella?" Yes.
2. 🌧 → ☂, ¬🌧. Can't tell.
3. 🌧 → ☂, ¬☂. "Does it rain?" No.
4. (wet dog) → (dog shaking itself), (dog shaking itself). "Is the dog wet?" Can't tell.
5. ¬😴 → 🛝 (Ben not tired → playground), ¬🛝. "Is Ben tired?" Yes.

**L3.5 Which sign goes in the circle?** Spoken sentence, picture formula with one empty circle; sign buttons ¬ ∧ ∨ →.
1. "If it rains, Paul takes his umbrella." 🌧 ○ ☂ → →.
2. "Mia has a hat and a scarf." 🎩 ○ 🧣 → ∧.
3. "Opa brings flowers or a cake." → ∨.
4. "If it is not cold, Emma wears shorts." ○🥶 → 🩳; the answer is ¬.
5. "If it is Saturday, Opa makes pancakes or waffles." 📅 → [🥞 ○ 🧇] → ∨.

▶ **Explainer: groups.** "If we go out, we go to the park or to Oma." The park and Oma move together into a lavender group, and Cliff's slide ends at the group: "The slide lands in the group: the park or Oma." Then the other way: "(Sun and free time) → ice cream": both pictures go into one group at the top of the slide.

**L3.6 Groups.** Yes / No / Can't tell.
1. 🌧 → [☂ ∨ 🧥], 🌧, ¬☂. "Does Paul wear his raincoat?" Yes.
2. [☀ ∧ 🆓] → 🍦, ☀, ¬🆓. "Do we get ice cream?" Can't tell.
3. [☀ ∨ 🌡] → 🚲 (if it's sunny or warm, we ride our bikes), ¬🚲. "Is it sunny?" No.
4. 🎂 → [🚲 ∧ ⛑], ¬⛑. "Is it Mia's birthday?" No.
5. [🐕 ∨ 🐈] → 🧹 (a pet in the house → Dad sweeps), 🧹. "Is there a dog?" Can't tell.

**L3.7 Which card says it?** Spoken story; three formula cards, one right, two traps (the slide turned round, ∧ for ∨, the group in the wrong place).
1. "If it snows, we go sledging." **❄ → 🛷** · 🛷 → ❄ · ❄ ∧ 🛷.
2. "Opa brings flowers or a cake." **🌷 ∨ 🎂** · 🌷 ∧ 🎂 · 🌷 → 🎂.
3. "If Lena practises, she plays well and Oma claps." **🎻 → [🎶 ∧ 👏]** · [🎻 ∧ 🎶] → 👏 · 🎻 ∧ 🎶 ∧ 👏.
4. "If it is not sunny, we stay in or take umbrellas." **¬☀ → [🏠 ∨ ☂]** · ☀ → [🏠 ∨ ☂] · ¬☀ → [🏠 ∧ ☂].
5. "It is not true that Mia has both a hat and a scarf." **¬[🎩 ∧ 🧣]** · ¬🎩 ∧ 🧣 · ¬🎩 ∧ ¬🧣.

**L3.8 Slide chains** (logic). Dominoes are now slide cards with Cliff's arrow. Task A: put the slides in a chain; task B: the question. Three to four slides, facts with ¬.
1. ❄ → 🛷, 🛷 → ☕, ❄. "Do we drink hot chocolate?" Yes.
2. 🔔 → 🍏, 🍏 → 😊, 😊 → 🎶 shuffled, ¬🎶. "Did the bell ring?" No.
3. Three slides and one that doesn't fit; asked forwards.
4. Three slides; the last picture is true. "Is the first true?" Can't tell.
5. A chain with a group: 🌞 → 🚶, 🚶 → [🌳 ∨ 👵], ¬🌳, 🌞. "Did we visit Oma?" Yes.

**L3.9 The owner's example** (stretch). Clues: ☀ → 🚶 ("if the weather is nice, we go out"), 🚶 → [🌳 ∨ 👵] ("if we go out, we go to the park or visit Oma"), ¬🌳 ("we didn't go to the park"), and then:
1. ☀. "Did we visit Oma?" **Yes**: nice weather, so we went out; out means park or Oma; not the park, so Oma.
2. ¬☀. "Did we visit Oma?" **Can't tell**: the weather wasn't nice, and the rules say nothing about bad weather; we may have gone out anyway (in wellies) and visited Oma, or stayed home. In the owner's terms: S can be true, but it doesn't have to be.
3. ¬👵 (instead of ☀). "Was the weather nice?" **No**: if it had been nice, we'd have gone out, then to the park or Oma; but neither.
4. 👵. "Was the weather nice?" **Can't tell**.
5. 🚶 (no weather card). "Did we visit Oma?" **Yes**: we went out, so the park or Oma; not the park, so Oma.

The generator must check that a task's clues can all be true together: 🚶 with ¬👵 here would clash with ¬🌳. Such clashing sets are kept for L4.6 *Find the fib*.

A note for the stories: in real life we can't visit Oma without going out, so a child may answer slot 2 "No" from world knowledge ("bad weather, we stayed home"). That's the "if = exactly when" mistake (§2), and the possibility cards in "Show me" answer it: they show a rainy day where we went out and visited Oma.

### L4 Detective logic (P4)

Builds on L3, P4.14's truth-tellers and liars, and P3.14's organised lists. Clues four to five; the signs are known, so new structures are the one new thing.

▶ **Explainer: Meet Iffi** (↔, before L4.4). Iffi is a slide with a ladder that is also a slide: you can go down either way. "This is Iffi. Iffi's slide goes both ways. Iffi is the same backwards, too: I, f, f, i. The bell rings exactly when it's break time. If the bell rings, it's break time. And if it's break time, the bell rings."

**L4.1 Either way** (cases).
1. "Oma or Opa picks Emil up. If Oma comes, there are biscuits. If Opa comes, there are biscuits." 👵 ∨ 👴, 👵 → 🍪, 👴 → 🍪. "Are there biscuits?" Yes.
2. Same, but only 👵 → 🍪. Can't tell.
3. "We go by bus or by bike. On the bus we're on time. By bike we're on time." Yes.
4. 🌧 ∨ ❄, 🌧 → 🧥, ❄ → 🧤, ¬🧥. "Does Lena wear gloves?" Yes (not rain, so snow).
5. Possibility-card version: drag away every day the clues rule out; then the question (pair).

**L4.2 Not both, neither** (De Morgan). Task A (interactive): drag every picture that fits each of two cards; the frames fill with the same pictures. Task B: "Do the two cards say the same?"
1. ¬[🍎 ∧ 🍐] and ¬🍎 ∨ ¬🍐. Same.
2. ¬[🍎 ∨ 🍐] and ¬🍎 ∧ ¬🍐. Same.
3. ¬[🍎 ∧ 🍐] and ¬🍎 ∧ ¬🍐. Not the same.
4. Which card says the same as ¬[🎩 ∨ 🧣]? Three cards.
5. Which card says the same as ¬[🎩 ∧ 🧣]? Three cards.

**L4.3 Turn the slide round** (contrapositive and converse). Task A: for two cards, drag away the day each one rules out; task B: "Do they say the same?" Then which card says the same as 🌧 → ☂: ☂ → 🌧, ¬🌧 → ¬☂, ¬☂ → ¬🌧? (only the last: it rules out the same day)

**L4.4 Iffi** (↔).
1. 🔔 ↔ ⏸ (bell, break), ⏸. "Does the bell ring?" Yes (with → it would be Can't tell).
2. 🔔 ↔ ⏸, ¬🔔. "Is it break?" No.
3. Which sign goes in the circle: "The lamp is on exactly when the switch is down." → ↔ (buttons → ↔ ∧ ∨).
4. Story with → and story with ↔ side by side; which question has a sure answer?
5. 💡 ↔ [⬇ ∧ 🔌] (the lamp lights exactly when the switch is down and it's plugged in), 💡, "Is it plugged in?" Yes.

**L4.5 What must be true?** Four or five clues; every fact of the story is a picture tile; drag each onto ✓ (must be true), ✗ (can't be true) or ? (can't tell). Counts as one answer.
1. 🌧 ∨ ☀, ¬☀, 🌧 → ☂. Tiles: 🌧 ✓, ☀ ✗, ☂ ✓, 👢 ? (nothing is said about wellies).
2. The owner's example with ¬☀ (L3.9 slot 2): 🚶 ?, 🌳 ✗, 👵 ?.
3. A school morning: the alarm rang; if the alarm rings, Ben eats muesli; if he eats muesli, he has no toast; he has toast or milk. Tiles: 🥣 ✓, 🍞 ✗, 🥛 ✓, 🍎 ?.
4. Five clues with one group.
5. Five clues with a case split (L4.1).

**L4.6 Find the fib** (consistency). Four clue cards that can't all be true; drag out the card that, taken away, makes the rest fit. The generator makes sure exactly one card works.
The fib is the card that is part of every clash; the generator builds only sets where exactly one card works.
1. "It rains." "If it rains, Paul takes his umbrella." "Paul has no umbrella." "It does not rain." → "It rains" (it clashes with the last card, and with the two in the middle).
2. "It is Saturday." "If it's Saturday, Opa makes pancakes." "Opa makes no pancakes." "If it's Saturday, we go swimming." "We don't go swimming." → "It is Saturday."
3. The owner's example: ☀, ☀ → 🚶, 🚶 → [🌳 ∨ 👵], ¬🌳, ¬👵, 🌳 → ¬🌳 (it clashes with 🌳, and the first five clash too).
4–5. Five or six cards; the fib in the middle of a chain.

**L4.7 Who fibbed?** (links to P4.14 truth-tellers and liars). Each child says one card; exactly one child fibs.
1. One child ate the last biscuit. Mia: "Ben ate it." Ben: "I didn't eat it." Lena: "I didn't eat it." → Mia and Ben can't both be right, so Lena tells the truth. If Mia fibbed, nobody ate it, so Ben fibbed: Ben ate it.
2–5. Three or four children, cards with ∧, ∨, →; the generator checks that exactly one choice of fibber works.

**L4.8 Make it true.** Drag ✓ or ✗ onto every picture tile so that all the cards are true; the generator makes the answer unique.
1. 🍎 ∨ 🍐, ¬🍎 → 🍎 ✗, 🍐 ✓.
2. 🎩 → 🧣, ¬🧣, 🎩 ∨ 🧤 → 🎩 ✗, 🧣 ✗, 🧤 ✓.
3–5. Three or four cards, one with a group.

**L4.9 Mystery cases** (logic puzzle). Five clues, suspects as pictures; "Who ate the cake?"
1. "Paul or Hanna ate the cake. If Paul ate it, there are crumbs on his jumper. There are no crumbs on his jumper." → Hanna.
2. "If Noah ate it, the dog saw him. If the dog saw him, it barked. The dog didn't bark. Emma or Noah ate it." → Emma.
3–5. Three suspects, ∨ of three, a ↔ clue, one "not both".

**L4.10 Could it be? Must it be?** (stretch). The owner's two questions as two tasks on the same clues (a pair): first "Could we have visited Oma?", then "Must we have visited Oma?", each answered Yes or No. Two options can be guessed, so the pair counts only when both are right (the curriculum's guessing rule). The owner's example with ¬☀: could → Yes, must → No. With ☀: Yes and Yes.

## 6. The characters for the signs

They are a family, like Chomp: round creatures, our own, with faces (they are not number characters). Each one's **pose is its sign**, as Chomp's mouth is its sign, and each has a little story that says what the sign means. Each has its own body shape and colour, so they never differ by colour alone, and their colours are not those of the number characters or Next's blue.

| Sign | Character | Look | Its story (the explainer line) | Why it sticks |
| --- | --- | --- | --- | --- |
| ¬ | **Notto** | A small teal round creature; one arm held straight out and bent down at the end, ¬ | "Notto turns it over. Rain becomes not rain. Turn it twice, and it's back." Notto holds a picture card by the corner; the back of every card is the crossed-out picture | The bent arm is the hand that turns the card; two Nottos undo each other (double negation is seen, not told) |
| ∧ | **Andy** | A purple tent's canvas with a face, hanging between two poles that lean together at the top, ∧, and hold it up; it holds on with both hands, its wavy hem well off the ground | "Andy is a tent. A tent needs both its poles. Take one away, and it falls down." | Shape and meaning are one picture: the poles are the sign, and nothing else holds Andy up, so without either pole it falls. For English speakers ∧ also looks like the A of And |
| ∨ | **Orla** | A wide, low yellow creature, a bowl with feet; both arms open upwards, ∨ | "Orla catches what falls in: one, the other, or both. Orla is only sad when nothing falls in." | A bowl catches from either side, and both at once: the inclusive *or* is built in |
| → | **Cliff** | A green creature that sits on top of a little cliff and rides an arrow-shaped slide down it; on cards it sits at the top end | "Cliff's slide only goes one way. If you go down the slide, you land in the sand pit. But not everyone in the sand pit came down the slide." | The slide's direction is the arrow's; the sand pit answers the most common mistake (turning "if" round) |
| ↔ | **Iffi** (P4) | Cliff's slide with a second slide back: a hump you can go down either way | "Iffi's slide goes both ways." | Built from Cliff, so ↔ reads as "→ both ways" |

**Each name holds its word**, so saying the name says the sign: **Not**to (not), **And**y (and), **Or**la (or), Cl**if**f (if; a cliff only goes one way, down), **Iff**i (*iff*, the mathematicians' short way of writing "if and only if"; and "Iffi" reads the same backwards, as its slide goes both ways). The explainers say it outright: "This is Andy. Andy means *and*."

Andy and Orla are a pair on purpose: the same two strokes, one pointing up (a tent, which needs both), one opening up (a bowl, which takes either). Mixing up ∧ and ∨ is the commonest error with these signs, and the pair gives the child one picture for the difference: **"Andy points up to the sky. Orla opens up to catch."**

First drawings are in `src/kid/LogicCharacters.tsx` (2026-12-07), shown to grown-ups in the parent overview's *Characters* card beside Chomp.

Where they appear:

- **Explainers:** each character is introduced in its own (Notto first, Andy and Orla together, Cliff, then Iffi in L4), standing between picture cards, as Chomp stands between two numbers.
- **Clue cards:** for the first levels after its explainer the character stands small in the card in place of the sign; after that the plain sign, in the character's colour.
- **Sign buttons:** the plain signs (as Chomp's are), round buttons of the same kind under the empty circle, as in `SignChoice`.
- **"Show me":** the character acts the answer out (the tent falls, the bowl stays empty, Cliff slides).

## 7. Story worlds

Each world has a few facts, a picture tile for each, and recorded clauses (§3). The generator fills a logical form with facts from one world. A real-world rule goes in a story only if it's true in the child's world (blue and yellow make green), and a story never needs world knowledge it doesn't state.

| World | Facts (picture tiles) | Good for |
| --- | --- | --- |
| **Weather and outings** | sunny, raining, snowing, going out, park, Oma's, pool, lake, umbrella, raincoat, wellies | if, or in the "then" part, the owner's example |
| **Getting dressed** | hat, scarf, gloves, boots, jumper in red, blue or green, shorts, cold | and, or, not; *Who is it?* |
| **Breakfast** | apple, pear, muesli, rolls, honey, milk, sticky mouth, crumbs | or (both), muddy-paws "can't tell" (honey or ice cream) |
| **Pets** | dog barks, muddy paws, wet, shakes itself, cat meows, hungry, in the basket | if and backwards |
| **Hide and seek** | boxes: red, blue, green, yellow; big, small; lid; star or moon; the teddy | ruling out |
| **Paints** | blue, yellow, red; green, orange, purple | if with and in the "if" part; can't tell (green paint from the tube) |
| **School day** | bell, break, sports day, PE bag, homework, apple in the bag, bus | chains, ↔ (bell exactly when break) |
| **Winter and Advent** | snow, sledging, hot chocolate, St Martin's lantern lit, Nikolaus (boots put out on 5 December, full in the morning) | chains, German realia |
| **Birthday** | cake, candles, balloons in colours, bike, helmet, presents | and in the "then" part |
| **Traffic** | traffic light red or green, cars stop, zebra crossing, bike, helmet | if (true rules from daily life) |
| **Swimming and the Baltic Sea** | swimming, wet hair, sandcastle, ice cream, shells | backwards |
| **Lamps** | switch up or down, plugged in, lamp on, Mia reading | ↔, and in the "if" part |
| **Baker's and shops** | baker's open, rolls, enough euros, Dad, supermarket | if, can't tell (another shop) |
| **Planet Zog** (make-believe) | the session aliens; purple or orange sky, blue or green hats, dancing, humming, three moons | rules nobody knows ("If the sky is purple, the aliens wear blue hats"), so only the clues decide; used in starters and wherever world knowledge would answer for the child (Dias & Harris 1988) |

Names: Mia, Ben, Emil, Lena, Paul, Hanna, Noah, Emma; Oma, Opa, Mum, Dad.

## 8. What this asks of the app

- **New inputs:** every picture that fits (drag into a frame); Yes / No / Can't tell buttons; possibility cards to drag aside; sign buttons for ¬ ∧ ∨ → ↔ (`SignChoice` with more signs); one-way dominoes and slide cards for chains (`Places.tsx`); three mats for "what must be true?".
- **New pictures:** clue cards with a speaker each; picture tiles for every fact of every world; the five characters; lavender groups (reuse `Side` from `Equation.tsx`).
- **A small logic engine** (`src/logic/`): formulas as trees, truth tables by trying every case, and checks the generators run on every task: the clues fit together, the answer is what the form says, exactly one answer fits (for *Who is it?*, *Hide and seek*, *Which card is true?*, *Find the fib*, *Who fibbed?*, *Make it true*, *Mystery cases*). With at most six facts a truth table has 64 rows, so checking is instant and the generators always finish.
- **Narration:** a clause bank per world, read clause by clause; the explainers' lines. Several hundred short recordings across the four chapters.
- **Points and sessions:** every level gets points by §6a of the design doc; reading clues takes longer than a sum, so a five-clue task scores like a puzzle.

## 9. Questions for the owner

1. **Where in the curriculum?** The plan puts L1 after P1.12, L2 after P2.14, L3 after P3.14, and L4 in place of P4.14. Alternatives: start L1 earlier (after P1.8), or spread the levels as logic levels in other chapters instead of whole chapters.
2. **When do the signs come?** The plan waits until P3 (about age 8–9), after two chapters of words and pictures. They could come at the end of L2 instead.
3. **Inclusive *or*.** The plan teaches from the start that *or* allows both (as logic does), and says so in "Show me". Should early tasks say "an apple or a pear, or both" aloud, and when does "or both" stop being said?
4. **The characters.** Names (Notto, Andy, Orla, Cliff, Iffi) and looks are proposals. Is ↔ wanted at all, or does P4 stop at →?
5. **"Can't tell" as an answer from P2.** Research says the "can't tell" cases are hard until 11–12; the plan makes them concrete with possibility cards and second rules. Keep them in P2, or only the sure directions (what happens, backwards) in P2 and "can't tell" in P3?
6. **Logic chapters and the way forward.** In maths chapters, logic levels never hold the way forward. In these chapters everything is logic, so the plan treats their levels as ordinary levels that open one after another; the puzzle styles still come as a starters level and a puzzle level, apart. Agreed?
7. **Lamp circuits** (two switches in a row for *and*, side by side for *or*) are a common classroom model for ∧ and ∨. Add an interactive level in L3, or keep to tents and bowls?
8. **"All" and "some"** (syllogisms, Venn diagrams) are a different kind of logic, left out here. A later thread, building on P1.12's circles?

## Sources

- Beast Academy, level 4B, *Logic* chapter: [beastacademy.com/books/level-4](https://beastacademy.com/books/level-4).
- M. Lipman, *Harry Stottlemeier's Discovery* (1974), Institute for the Advancement of Philosophy for Children, Montclair State University.
- А. В. Горячев, *Информатика в играх и задачах* (Informatics in games and problems), primary course for grades 1–4 (Школа 2100).
- Informatik-Biber (Bebras in Germany): [bwinf.de/biber](https://bwinf.de/biber/).
- Department for Education, *National curriculum in England: computing programmes of study* (2013), key stages 1–3.
- L. Carroll, *The Game of Logic* (1886).
- Critical Thinking Co., *Building Thinking Skills*, levels 1–3.
- R. Mody & S. Carey (2016), "The emergence of reasoning by the disjunctive syllogism in early childhood", *Cognition* 154.
- N. Cesana-Arlotti et al. (2018), "Precursors of logical reasoning in preverbal human infants", *Science* 359.
- P. Barrouillet, N. Grosset & J.-F. Lecas (2000), "Conditional reasoning by mental models: chronometric and developmental evidence", *Cognition* 75.
- H. Markovits & P. Barrouillet (2002), "The development of conditional reasoning: a mental model account", *Developmental Review* 22.
- B. Rumain, J. Connell & M. D. S. Braine (1983), "Conversational comprehension processes are responsible for reasoning fallacies in children as well as adults: *If* is not the biconditional", *Developmental Psychology* 19.
- M. G. Dias & P. L. Harris (1988), "The effect of make-believe play on deductive reasoning", *British Journal of Developmental Psychology* 6.
- I. Noveck (2001), "When children are more logical than adults: experimental investigations of scalar implicature", *Cognition* 78.
- P. N. Johnson-Laird, *Mental Models* (1983).
