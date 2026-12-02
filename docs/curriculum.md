# Curriculum plan

Status: **draft for review** (2026-11-30). Built so far: *Place value* (P1.1), *Number line and hundred square* (P1.2), *Part-whole and fact families* (P1.3) and *Crossing ten* (P1.4).

This plan lists the Concepts Moving Maths will teach, in order, and what each one shows and asks. It follows the **Singapore Primary Mathematics Syllabus (2021, updated October 2025)** from **Primary 1** to the end of **Primary 4**, where fractions are complete as far as mixed numbers, improper fractions, fraction of a set and decimals. It covers all strands: number, measurement, geometry and statistics.

**Starting point.** The child can already count to 100 and add within 10. So there is no pre-school stage, and P1 skips counting, reading numbers and bonds to 10; it starts with place value and with adding across ten.

Three threads run through every Concept:

1. **Every number has an identity.** Numbers are characters with shapes and "superpowers", and ideas are taught as relationships between numbers (§2).
2. **Predict, then check.** Children estimate, guess from clues and say "more or less?" before they calculate (§3).
3. **Puzzles and problem solving, the Beast Academy way.** Each Concept has its own puzzle style that practises its skill, logic puzzles are scattered among its levels, and problem-solving strategies and logic are taught as topics of their own (§4).

## 1. Principles

- **Follow the syllabus order, teach it the Singapore way.** The syllabus asks for the concrete → pictorial → abstract sequence, number bonds and part-whole thinking, model drawing (bar models) and heuristics. It also names six "big ideas" (equivalence, diagrams, invariance, measures, notations, proportionality) that connect topics. These fit the identity approach well: "64 is 8 × 8 and 4 × 4 × 4" is equivalence, and "turning the array doesn't change the number" is invariance.
- **Add what Beast Academy adds.** Beast Academy (Art of Problem Solving) aims at "the concepts behind the skills" and practises with varied puzzles and problems rather than many quick drills. It also teaches topics most curricula leave out: logic, counting with organised lists, problem-solving strategies, eyeball estimates and Fermi problems. Its level 1 *Patterns* chapter already covers square, triangular and Fibonacci numbers, which supports the identity approach. Those topics come in here as extra Concepts, marked **BA** in the map.
- **Use real terms.** The syllabus's own words: number bonds, part-whole, *renaming* (Singapore's word for regrouping), like fractions, related fractions, simplest form, mixed numbers, improper fractions, factors, multiples, ≈. Child-friendly names are fine for superpowers, but the real term is always shown with them ("a square number"). We don't invent terms (see the wording rule in `design-decisions.md` §6).
- **No "digit" in tasks (2026-12-01).** Tasks and their explanations don't use the word *digit*: children this age think in amounts, not in how a number is written. Say it in tens and ones ("one more ten; the ones stay the same"), or show it. Clues are about amounts and position ("I have 6 ones", "I'm between 20 and 30"), never digit sums or digit changes. Where a later Concept needs the idea (digit sums in the 9 table, P3), it gets its own picture first.
- **Show it before you change it.** When a Concept changes something the child already knows (a ten becomes ten ones, a whole becomes equal parts, an array turns round), the change comes first as an **interactive picture** the child works with their own hands, and only then as a question in numbers. Place value's *Break a ten, make a ten* comes before "45 is 3 tens and how many ones?". Each Concept's "Levels" column names these interactive levels. Doing the change isn't the end of the task: the child then says what came of it (how many blocks there are now, what the other part is), so the point ("it's still 35") can't be missed. The instruction is spoken only the first time in a round.
- **Pattern before numbers (2026-12-01).** A child can't take in two hard things at once, such as sums past ten *and* an equation whose two sides are both sums. So a pattern is met first with a star for a number we don't know (★ + 5 ○ ★ + 4, then ★ − 5 = ★ − 4 − ?), so there's nothing to work out but the pattern; then with easy numbers the child already knows (10 − 4 = 10 − 3 − ?); and only then with the Concept's new numbers. Each Concept's "Levels" column names its star levels.
- **The shape of a Concept.** An explainer animation, then levels of exercises, easiest first: concrete → pictorial → abstract. Then a **Predict** level, a **Puzzle** level in the Concept's own puzzle style, and the stretch. Two **logic levels** (a starters level and its puzzle level) are scattered among them (§4).
- **One hard thing at a time (2026-12-02).** A logic puzzle makes the logic the new thing and uses the simplest version of the Concept's maths; a task that practises new maths keeps its logic plain. Never both new at once.
- **Same rules as today.** Picture prompts, every task read aloud, typed answers by default, at least three options for multiple choice, only the first try counts.
- **The number characters carry the identities.** A number keeps its colours whether it stands as a tower, an array, a square or a cube. That is what makes "64 is a square *and* a cube" visible.

## 2. Number identities

Each number has a **number card** that lists its superpowers. A superpower is added to the card when the Concept that teaches it is done, so the cards become a collection that grows with the child. Tapping a card shows the number in each of its shapes.

### Kinds of superpowers

| Superpower | What it means, in a picture | Examples | Learned in |
| --- | --- | --- | --- |
| Tens and ones | Stands as columns of ten plus ones | 64 = 6 tens 4 ones = 5 tens 14 ones | P1 Place value |
| Number bonds | All the ways to split it into two parts | 10 = 7 + 3; to 100: 64 + 36 | P1 |
| Neighbours | One more/less, ten more/less, the next ten | 64: 63, 65, 54, 74; next ten 70 | P1 |
| Double and half | Two equal towers | 64 = 32 + 32; half-chain 64 → 32 → 16 → 8 → 4 → 2 → 1 | P1, P2 |
| Even or odd | Stands in pairs, or one is left over | 64 even, 7 odd | P2 |
| Arrays (rectangles) | The rectangles it can make | 12: 1 × 12, 2 × 6, 3 × 4 | P1 ×, P2 tables |
| Times-table homes | The tables it appears in (up to × 10) | 36: in the 4, 6 and 9 tables | P2, P3 |
| Square number | Makes a square | 64 = 8 × 8; 36 = 6 × 6; 100 = 10 × 10 | P1 patterns, P3 area |
| Cube number | Makes a cube | 8 = 2 × 2 × 2; 27; 64 = 4 × 4 × 4 | P2 3D shapes |
| Triangular number | Makes a staircase triangle | 1, 3, 6, 10, 15, 21, 28, 36, 45, 55 | P1 patterns |
| Fibonacci number | Each is the sum of the two before it | 1, 2, 3, 5, 8, 13, 21, 34, 55, 89 | P1 patterns (stretch) |
| Only one row (prime) | No rectangle except one long row | 7, 13, 29 | P4 factors |
| Factor count | How many ways it can be shared equally | 12 has 6 factors, 13 has 2; squares have an odd number | P4 factors |
| Fraction-friendly | The fractions it can be cut into equally | 12: ½, ⅓, ¼, ⅙, 1⁄12; 60: ½, ⅓, ¼, ⅕, ⅙ … | P2–P4 fractions |
| Digit facts | Digit sum, reversal, palindrome | 36 → 3 + 6 = 9, so in the 9 table; 64 ↔ 46 | P3 (stretch) |
| Real-world jobs | Where the number lives | 60 minutes, 100 cm in a metre, 12 months, 7 days, 24 hours, 1000 g | Measurement Concepts |

### Relationships between numbers

The point is to see numbers as connected, not as separate facts. Explainers and stretch questions use these links:

- **Partners:** 64 and 36 are partners to 100, and both are squares (8 × 8 and 6 × 6).
- **Squares grow by odd numbers:** 1, 4, 9, 16, 25 … grow by 3, 5, 7, 9. So 1 + 3 + 5 + 7 = 16, shown by adding an L-shaped layer to a square.
- **Two neighbouring triangles make a square:** 28 + 36 = 64, and 10 + 15 = 25.
- **Two copies of a triangle make a rectangle:** 10 + 10 = 4 × 5.
- **Doubling a side:** 8 is 2 × 2 × 2, and doubling every side makes 64 (4 × 4 × 4), eight times as many blocks.
- **Between squares:** 50 lives between 49 (7 × 7) and 64 (8 × 8), so it can't be a square.
- **Reversals:** 64 − 46 = 18. The difference between a number and its reversal is always in the 9 table.
- **Fraction of:** 16 is a quarter of 64, and 64 is four sixteens.
- **Measure equivalents:** 60 minutes = 1 hour, ½ hour = 30 minutes, ¼ hour = 15 minutes. That's why 60 is fraction-friendly.

### Sample cards

| Number | Superpowers |
| --- | --- |
| **64** | 6 tens 4 ones · even · square (8 × 8) · cube (4 × 4 × 4) · halves all the way down to 1 · arrays 1 × 64, 2 × 32, 4 × 16, 8 × 8 · partner of 36 to 100 · 28 + 36, two triangles · 7 factors |
| **36** | square (6 × 6) *and* triangular (1 + 2 + … + 8) · 9 factors · ½ = 18, ⅓ = 12, ¼ = 9 · in the 4, 6 and 9 tables · partner of 64 to 100 |
| **12** | arrays 2 × 6 and 3 × 4 · more factors than any smaller number · ½, ⅓, ¼, ⅙ are all whole · months in a year, hours on a clock face, a dozen |
| **7** | odd · only one row (prime) · days in a week · bonds 1 + 6, 2 + 5, 3 + 4 |
| **60** | minutes in an hour · 12 factors · ½ = 30, ⅓ = 20, ¼ = 15, ⅕ = 12 · in the 6 and 10 tables |
| **100** | 10 tens · square (10 × 10) · 100 cm = 1 m, 100 cents = $1 · partner pairs 64 + 36, 75 + 25 … |

## 3. Predict and derive

Each Concept has a **Predict** level, and predictions appear in explainers too ("Will 13 make a rectangle? Let's see!"). The syllabus asks for estimating and for checking that an answer is reasonable. These task types do that:

| Task | Example | Answer type |
| --- | --- | --- |
| **How many at a glance?** | A heap of blocks shows for 2 seconds: about how many? | Typed, right if within a range (new answer type) |
| **More, less or equal?** | Before working it out: is 38 + 47 more than 80, less, or exactly 80? | Choice of three |
| **Where on the line?** | Put 64 on an empty 0–100 line | Tap, right if close |
| **Hidden number from clues** | "I have 6 ones. I'm between 20 and 30." → 26 | Typed |
| **What's behind the cup?** | 7 blocks in all, 3 showing: how many are hidden? (part-whole) | Typed |
| **Predict the next** | 1, 4, 9, 16, ? · next shape in a growing pattern | Typed |
| **Will it work?** | Can 13 stand as a rectangle? Will 49 make a square? Then the animation checks. | Choice of three (yes / no / only as one row) |
| **Could that be right?** | Sam says 36 × 4 = 1000. Too big, too small, or about right? | Choice of three |
| **Which is closer?** | Is 47 closer to 40 or 50? · Round 3 482 to the nearest 100 | Typed |
| **Before you measure** | Guess the pencil's length in cm, then measure it | Range, then exact |
| **Which piece is bigger?** | ⅓ or ¼ of the same cake? Is ⅜ more or less than ½? | Choice of three |
| **What stays the same?** | Turn the 3 × 4 array: same number of blocks? Move a block: same? | Choice of three |
| **Fermi question** (BA) | About how many cubes fill this box? About how many steps across the playground? | Choice of three orders of size (10, 100, 1000) |

**Guessing rules.** A two-way "more or less" question can be guessed half the time, so these questions always have three options (more, less, equal), or come as a pair that both have to be right. Range answers accept a typed number within a band (for example within 10% at a glance, within 5 on a number line). That's still hard to guess, unlike a slider.

**Recording rule.** All narration is recorded in advance. Clue puzzles therefore use a fixed set of clue sentences ("I'm even.", "I'm between 20 and 30."), each recorded once and played in sequence, rather than one sentence per puzzle.

## 4. Puzzles and problem solving

### Puzzle styles

Beast Academy publishes a puzzle book per level, with 12 puzzle styles each, every style tied to that level's maths and ranging "from straightforward starters to diabolical stumpers". We do the same: each Concept gets **one puzzle style that practises its own skill**, starting with tiny starters and ending in a stumper in the stretch. Our puzzles are our own versions of classic puzzle genres; the table names the Beast Academy book that has a similar style, for reference only.

| Puzzle | How it works | Practises | Used in | Similar in Beast Academy |
| --- | --- | --- | --- | --- |
| **Number path** | Fill in the missing numbers so 1, 2, 3 … run as a path through neighbouring squares | Logic, counting order | P1.2 | Number Paths, Ordered Paths (Puzzles 1) |
| **Skip-counting path** | The same, counting in 2s, 5s, 10s, later 3s, 4s … | Skip-counting, tables | P1.2, P2.4 | Skip-Counting Paths (Puzzles 3) |
| **Bond dots** | Fill the boxes so the numbers around every dot add up to 10 | Number bonds | P1.3 | Deka Dots (Puzzles 1) |
| **Pyramids** | Each brick is the sum (later the difference) of the two bricks under it | Adding, subtracting, part-whole | P1.3, P1.5 | Difference Pyramids (Puzzles 1) |
| **Greater-than sudoku** | 4 × 4 sudoku with < and > signs between some squares instead of given numbers | Comparing, logic | P1.2 | Greater Than Sudoku (Puzzles 1) |
| **Cage sudoku** | Sudoku where each outlined cage shows the sum (later the product, then fractions) of its squares | Adding, ×, fractions | P2.3, P3.3, P4.6 | Sumdoku, Fraction Sumdoku (Puzzles 1, 4) |
| **Magic lines** | Place numbers on circles so every line adds up to the same total; magic squares | Adding, trial and improvement | P1.4 | Magic SUMmer, Circle Sums (Puzzles 1, 3) |
| **Cross sums** | A crossword of numbers: each row and column adds up to its clue | Adding, bonds | P1.5, P2.1, P3.2 | Cross Sums, Numbercross (Puzzles 2) |
| **Group the numbers** | Draw blobs around touching numbers so each blob adds up to the target (later multiplies to it) | Adding, factors | P2.5, P4.2 | Sum Blobs, Factor Blobs (Puzzles 2, 4) |
| **Cut into rectangles** | Cut the grid into rectangles; each holds one number, equal to its number of squares | Arrays, area, factors | P1.6, P3.11, P4.2 | Shikaku (Puzzles 3) |
| **Grow the regions** | Fill the grid so every region of *n* squares is filled with the number *n* | Area, shapes | P1.10, P3.11 | Polyominoes, Fillominoes (Puzzles 1, 3) |
| **Operation trail** | Start at 5, follow ×2, −3, +10 … Where do you land? Later: find the trail that reaches the target, or walk it backwards | Operations, working backwards | P1.4, P2.14 | Expression Search, Equation Paths (Puzzles 2) |
| **Turn maze** | Visit every square once, turning left or right where marked | Position, direction | P1.10, P1.13 | Turn Mazes (Puzzles 1) |
| **Measure maze** | Find the path whose lengths add up to the target | Measuring, adding | P1.8, P2.9 | Measure Mazes (Puzzles 2) |
| **Angle maze** | Pass only through right angles (or only angles smaller than right angles) | Angles | P3.12 | Angle Mazes (Puzzles 3) |
| **Fences** | Draw one closed fence around a given area, or with a given perimeter | Area and perimeter | P3.11, P4.9 | Fence 'Em In (Puzzles 3) |
| **Fraction pairs** | Join pieces that make exactly one whole, or that are equal | Fractions | P2.6, P3.6 | Fraction Link (Puzzles 3) |
| **Mirror regions** | Cut the grid into regions that are each symmetric around their dot | Symmetry | P4.11 | Spiral Galaxies (Puzzles 4) |
| **Number crossword** | Fill in a crossword from number clues ("3 tens and 4 ones", "0.25 as a fraction") | Place value, decimals | P1.1, P4.7 | Skip-Counting Crosswords, Decimal Numbercross (Puzzles 1, 4) |
| **Balance puzzles** | 2 ● = 1 ■; what balances 3 ■? | Equality, early algebra | P1.3, P2.9 | *Variables* chapter (level 3) |
| **Sort into circles** | Sort numbers into a Venn diagram (even / square) | Classifying | P1.12, P2.2 | *Categories* chapter (level 1) |
| **Continue the pattern, odd one out** | Find the rule, continue it, or find what doesn't fit (only one answer fits) | Patterns | P1.2, P2.11 | *Patterns* chapter (level 1) |
| **Who's where?** | 3 animals, 3 clues ("the cat is not first"): who stands where? | Deduction, ordinal numbers | P1.13, P4.14 | *Problem Solving* (1D), *Logic* (4B) |
| **Truth-tellers and liars** | Some always tell the truth, some always lie: who is who? | Deduction | P4.14 | *Logic* chapter (4B) |
| **Fold the net** | Which net folds into a cube? | Spatial reasoning | P4.12 | — |

**Starters first.** Before a puzzle style is played, a *starters* level lets children work its rules out themselves: nearly finished examples (one empty square of a crossword) or a simple picture (pyramid bricks that hold blocks). No rules are explained in words first. This replaces the "short animation of one solved example" idea below.

**Puzzles need their own inputs.** Most of these are grids the child fills in or draws on, so they need custom answer controls (as the place value builder is). They are hard to guess by nature. A puzzle takes longer than a question, so a Puzzle level is a round of 3 puzzles, not 5. Each puzzle style is introduced by a short animation of one solved example, read aloud, since the children can't read rules.

### Logic puzzles (2026-12-02)

Besides its Puzzle level, every Concept has a **logic puzzle style**: a task whose rules the child works out from the picture, for the "aha" moment (Beast Academy's logic chapters, *Building Thinking Skills*, Zvonkin's *Малыши и математика*). The rule is **one hard thing at a time**: the logic is new, so the maths is the Concept's simplest, already mastered. Each style comes as a *starters* level early in the Concept and a puzzle level a few levels later; logic levels never hold the way forward. Details and reasons are in `design-decisions.md` §6, "Logic puzzles".

| Concept | Logic style | The logic | The maths it rests on |
| --- | --- | --- | --- |
| P1.1 Place value | Pattern trains | Find an unspoken rule (+1, +10, +11, +9, growing steps) | Tens and ones read from blocks |
| P1.2 Number line | Seesaws | Put comparisons together (transitivity) | Ordering, no numbers |
| P1.3 Part-whole | Cup balances | Equal sides; same cup, same number; substitution | Parts and wholes within 10 |
| P1.4 Crossing ten | Ten lines (magic lines) | A shared circle counts on two lines | Three numbers that make ten |

Ideas for later Concepts, in the same spirit: odd one out and analogies with number characters (BTS), parity and invariants (Zvonkin: can a domino tiling cover a board with two corners cut?), pairing without counting (Zvonkin), symmetry pictures to complete, and "who's where?" with picture clues (P1.13).

### Problem-solving strategies

Beast Academy teaches strategies as chapters of their own (level 2: guess and check, work backwards, draw a picture, stay organised, find patterns, solve a simpler problem, eliminate choices). The Singapore syllabus asks for the same thing as heuristics and Pólya's four steps. Here each strategy gets a short Concept, placed where the maths it needs is in place:

| Strategy | Example task | Concept |
| --- | --- | --- |
| Act it out, draw a picture | 5 children in a line, Sam is 2nd from the end: how many are in front of him? | P1.13 |
| Draw a model (bar model) | Ali has 8 more marbles than Ben; together 30. How many has Ben? | P2.5, then in every word problem |
| Guess and check | Two numbers add to 15 and differ by 3 | P2.14 |
| Work backwards | I think of a number, add 5, double it, and get 30 | P2.14 |
| Make an organised list | How many ways to pay 10¢ with 1¢, 2¢ and 5¢ coins? | P2.15, P3.14 |
| Find a pattern, solve a simpler problem | How many handshakes if 6 children all shake hands? Try 2, 3, 4 first | P2.15 |
| Eliminate choices | Which number am I? Cross out candidates clue by clue | P1.2 (hidden number), P4.14 |

## 5. The map

Each stage lists its Concepts in teaching order. For each: the syllabus content, what the explainer shows, the levels, the Predict tasks (§3) and the puzzle style (§4), and the superpowers it adds to the number cards. Stretch questions mix the hardest cases with stumper puzzles, as *Place value* does today. Concepts marked **BA** aren't in the Singapore syllabus; they come from Beast Academy.

### Stage P1 (syllabus Primary 1)

| # | Concept | Syllabus | Explainer | Levels | Predict · puzzle | Superpowers |
| --- | --- | --- | --- | --- | --- | --- |
| P1.1 | **Place value** *(built)* | Whole numbers 1.2 | 23 and 145 come apart into hundreds, tens and ones (the existing explainer) | Count tens and ones · build · digit worth · *train starters* (logic) · **break a ten, make a ten** (interactive: tap a ten to break it into ones, tap ten ones to make a ten) · make it another way (renaming in numbers: 64 = 5 tens 14 ones) · *pattern trains* (logic) | ±1 and ±10 across a ten, who am I? (two clues) · crossword starters (number clues, one empty square first), then number crosswords | Tens and ones |
| P1.2 | **Number line and hundred square** *(built)* | Whole numbers 1.4–1.6 | A number line from 0 to 20: the further along, the greater (7 < 15, 15 > 7); it zooms out to 100 (64 is between 60 and 70); every number goes in a box, and the long row is cut after every ten and stacked into the hundred square; right/left is 1 more/less, down/up is 10 more/less; counting in 10s, 5s and 2s lights up columns | Greater or less? (< = >, greatest and least of three) · *seesaw starters* (logic) · where on the line? (read an arrow, tap where a number goes) · **make the hundred square** (interactive: cut a number track after every ten; walk a counter on the square, one step down is 10 more) · the hundred square (pieces, counting on and back, find the wrong number) · *seesaws* (logic) | Which ten is closer? (or right in the middle), estimate on an unmarked line, who am I? (same column, between two tens) · number paths | Neighbours, square and triangular (stretch) |
| P1.3 | **Part-whole and fact families** *(built)* | Add/sub 2.1–2.3 | Seven splits into two parts, three and four; the number bond; each fact acted out: 3 + 4 = 7, 4 + 3 = 7, 7 − 3 = 4, 7 − 4 = 3; a cup hides a part | **Split the tower** (interactive) · missing part · *balance starters* (logic) · **turn it around, take it away** (interactive) · fact families · *cup balances* (logic) · **cut it to size** (interactive: the taller tower cut down to the shorter one's height) · how many more? (towers, then bar models) | What's under the cup?, which sign without working it out · pyramid starters (bricks that hold blocks), then number pyramids (bond dots later) | Bonds |
| P1.4 | **Crossing ten: adding and subtracting within 20** *(built)* | Add/sub 2.4, 2.7 | Make ten: 8 + 5 → 8 + 2 + 3 = 10 + 3, and back: 13 − 5 → 13 − 3 − 2 = 10 − 2. Then 13 stands as 6 + 7, a near double: 6 + 6 + 1 | **Fill the ten** (interactive: drag blocks into a ten frame) · *star sums* (★ + 5 = ★ + 2 + ?, then easy numbers) · make ten · *ten line starters* (logic) · **take it back to ten** (interactive: the ones go first, then blocks of the ten) · *star take-aways* (★ − 5 = ★ − 4 − ?, then 10 − 4 = 10 − 3 − ?) · back to ten · **one more than a double** (interactive: drag off the block that sticks out) · doubles and near doubles (the split with small numbers first; halves) · add three numbers · *ten lines* (logic: magic lines that make ten) | More, less or equal? · trail starters, then operation trails | Double and half |
| P1.5 | **Adding and subtracting within 100** | Add/sub 2.5–2.7 | Adding tens moves down the hundred square; renaming 10 ones into a ten | 2-digit + ones · + tens · column method with renaming | Could that be right? · pyramids with 2-digit numbers, cross sums | Partners to 100 (stretch) |
| P1.6 | **Equal groups and arrays** | Mult/div 3.1–3.4 | 12 arranges itself into every rectangle it can make; 13 tries and can only make one row | Count equal groups · arrays · share equally · group | Will it work? · cut into rectangles | Arrays |
| P1.7 | **Money: cents and dollars** | Money 1.1 | Coins line up and are counted on, largest first | Count coins · count notes · enough to buy? | Could that be right? · coin puzzles | — |
| P1.8 | **Length in centimetres** | Length 1.1–1.4 | A ruler is a number line made of 1-cm cubes | Measure · compare · draw a line | Before you measure · measure maze | — |
| P1.9 | **Telling the time** | Time 2.1–2.4 | The long hand counts in 5s around the clock; 60 minutes go once around | Read the clock · am or pm? · an hour later, half an hour later | Where will the long hand be in 20 minutes? | 60 (minutes), 12 (hours) |
| P1.10 | **2D shapes** | Geometry 1.1–1.4 | Shapes join into pictures and come apart; two half circles make a circle | Classify · which shapes make the picture? · copy on a dot grid | Odd one out · grow the regions, turn maze | Half and quarter (picture) |
| P1.11 | **Picture graphs** | Statistics 1.1 | Votes become a picture graph | Read · most and least · how many more? | Before you count, which is most? | — |
| P1.12 | **Sorting and Venn diagrams** (BA) | — | Numbers walk into circles: the even ones here, the ones bigger than 10 there, both in the middle | Sort by one rule · by two rules · find the rule | Which circle will 64 go in? · sort into circles | Even or odd (preview) |
| P1.13 | **Problem solving: act it out** (BA) | Heuristics | Children line up and move; the picture answers "who is 3rd?" | Position and order · directions (left, right, up, down) | Who's where?, turn maze | — |

### Stage P2 (syllabus Primary 2)

| # | Concept | Syllabus | Explainer | Levels | Predict · puzzle | Superpowers |
| --- | --- | --- | --- | --- | --- | --- |
| P2.1 | **Numbers to 1000** | Whole numbers 1.1–1.5 | Ten tens become a hundred square; ten hundreds stack into 1000 | Count in tens and hundreds · place value · compare and order | Where on the line? (0–1000), hidden number from clues · cross sums | Hundreds, tens and ones |
| P2.2 | **Odd and even** | Whole numbers 1.6 | Numbers try to stand in pairs; odd ones have one left over | Odd or even? · odd + odd · even + odd | Will it work? · sort into circles, pairing puzzles | Even or odd |
| P2.3 | **Adding and subtracting to 1000** | Add/sub 2.1–2.2 | Column method with renaming, shown with hundreds, tens and ones | Mental + ones/tens/hundreds · column method | More, less or equal?, could that be right? · cage sudoku (sums) | — |
| P2.4 | **Times tables of 2, 5 and 10** | Mult/div 3.1, 3.4–3.5 | Skip-counting builds towers; the 5 table ends in 5, 0, 5, 0; the 10 table is all tens | Count in steps · facts · missing factor | Predict the next · skip-counting path | Times-table homes |
| P2.5 | **Times tables of 3 and 4; × and ÷ together** | Mult/div 3.1–3.5 | The 4 table is the 2 table doubled; 3 × 4 turns into 4 × 3; division undoes multiplication; word problems drawn as bar models | Facts · fact families (× ÷) · word problems with models | What stays the same? · group the numbers, balance puzzles | Square numbers seen in the tables (4, 9, 16, 25, 100) |
| P2.6 | **Fractions of a whole** | Fractions 1.1–1.3 | A number character splits into equal parts; ½, ⅓, ¼ of a shape and of a bar; unequal parts don't count | Name the fraction · equal or not? · compare unit fractions · compare like fractions | Which piece is bigger? · fraction pairs | Fraction-friendly (12, 24) |
| P2.7 | **Adding like fractions** | Fractions 2.1 | ¼ + 2⁄4: the quarters join; the bottom number stays the same | Add and subtract like fractions within one whole | More, less or equal to one whole? · fraction pairs | — |
| P2.8 | **Money: dollars and cents** | Money 1.1–1.4 | $3.45 is 3 dollars and 45 cents, written with a point | Read and write · compare · convert to cents | Enough to buy? · coin puzzles | 100 (cents in a dollar) |
| P2.9 | **Length, mass and volume** | Measurement 1.1–1.3 | A metre is 100 cm; a balance tips towards the heavier side; jugs pour into litres | Measure · choose the unit · compare and order | Before you measure · balance puzzles, measure maze | 100, 1000 (real-world jobs) |
| P2.10 | **Time to the minute** | Time 2.1–2.3 | Between the 5s the minutes tick one by one; 1 h 20 min = 80 min | Read to the minute · convert hours and minutes | Where will the hands be? | 60 |
| P2.11 | **Patterns with shapes** | Geometry 1.1 | Patterns change by size, shape, colour, turn | Continue · find the rule · complete | Predict the next · continue the pattern, odd one out | — |
| P2.12 | **3D shapes** | Geometry 2.1 | 8 blocks build a 2 × 2 × 2 cube; 27 a 3 × 3 × 3; shapes roll or slide | Name · classify · which shape is it? | Will it work? (can 12 make a cube?) | Cube numbers |
| P2.13 | **Picture graphs with scales** | Statistics 1.1 | One picture stands for 2 (then 5, 10) | Read with scales · compare | Before you count, which is most? | — |
| P2.14 | **Problem solving: guess and check, work backwards** (BA) | Heuristics | A mystery machine takes a number, adds 5 and doubles it; out comes 30. Run it backwards | Guess and check · work backwards · bar models | Could that be right? · operation trail backwards | — |
| P2.15 | **Problem solving: organised lists and patterns** (BA) | Heuristics | All the ways to pay 10¢, listed in order so none is missed; handshakes for 2, 3, 4 children, then the pattern | Organised lists · solve a simpler problem · find the pattern | Predict the next (how many for 6?) · coin puzzles | Triangular numbers (handshakes) |

### Stage P3 (syllabus Primary 3)

| # | Concept | Syllabus | Explainer | Levels | Predict · puzzle | Superpowers |
| --- | --- | --- | --- | --- | --- | --- |
| P3.1 | **Numbers to 10 000** | Whole numbers 1.1–1.5 | Ten 1000s; place value on a long line | Place value · compare · sequences | Where on the line?, hidden number from clues · number crossword | — |
| P3.2 | **Mental strategies** | Add/sub 2.1–2.2 | 47 + 29 = 47 + 30 − 1; numbers move to friendlier neighbours | Compensation · bridging tens · column method to 4 digits | More, less or equal? · cross sums | Partners to 100, neighbours |
| P3.3 | **Times tables of 6, 7, 8 and 9** | Mult/div 3.1–3.2, 3.5 | The 9 table's digits add to 9; the 6 table is the 3 table doubled; squares on the diagonal of the table | Facts · patterns in the table · missing factor | Predict the next · cage sudoku (products) | Times-table homes, digit facts, squares |
| P3.4 | **Division with remainder** | Mult/div 3.3 | 13 shared by 4: 3 each and 1 left over; odd numbers have 1 left when shared by 2 | Share with remainder · what's left over? | Will it work? (shares equally or not) · group the numbers | Factor preview |
| P3.5 | **Multiplying and dividing on paper** | Mult/div 3.4 | 3 × 214 as 3 hundreds, 3 tens, 3 × 4 ones in an array | Up to 3 digits by 1 digit | Could that be right? (estimate first) · cross sums with products | — |
| P3.6 | **Equivalent fractions** | Fractions 1.1–1.4 | A fraction wall: ½ = 2⁄4 = 3⁄6; cutting pieces smaller doesn't change the amount | Find equivalents · simplest form · compare unlike fractions | Which piece is bigger?, what stays the same? · fraction pairs | Fraction families |
| P3.7 | **Adding related fractions** | Fractions 2.1 | ½ + ¼: change ½ into quarters first | Add and subtract related fractions within one whole | More, less or equal to one whole? · fraction pairs | — |
| P3.8 | **Money sums** | Money 1.1 | Change from $10 by counting on | Add and subtract money | Enough to buy? · coin puzzles | — |
| P3.9 | **Units and conversions** | Measurement 1.1–1.3 | 1 km = 1000 m; 2 m 35 cm = 235 cm | Compound units · convert | Before you measure · measure maze | 1000 (real-world jobs) |
| P3.10 | **Time: seconds, durations, 24-hour clock** | Time 2.1–2.3 | A timeline shows start, end and how long; 15:00 is 3 pm | Duration · start or end time · 24-hour clock | How long is a minute? (feel it) | 24, 60 |
| P3.11 | **Area and perimeter** | Area 1.1–1.4 | 12 squares make different rectangles: same area, different perimeters; 64 squares make an 8 × 8 square | Count squares · perimeter · area of rectangles | Which perimeter is longest? · cut into rectangles, grow the regions, fences | Square numbers as areas, arrays |
| P3.12 | **Angles, perpendicular and parallel lines** | Geometry 1–2 | A turning door makes angles; the right angle is a square corner | Right angle, more or less? · perpendicular or parallel? | Odd one out · angle maze | — |
| P3.13 | **Bar graphs** | Statistics 1.1–1.2 | A picture graph becomes a bar graph; the scale changes | Read · different scales | Before you read, which is most? | — |
| P3.14 | **Counting: how many ways?** (BA) | Heuristics | 3 shirts and 2 trousers: the outfits line up as a 3 × 2 array, so counting ways is multiplying | Organised lists · counting pairs · tree pictures | How many ways will there be? · coin puzzles | Arrays (again) |
| P3.15 | **Estimation: eyeball and Fermi** (BA) | Processes: reasonableness | A jar of blocks: count one handful, then estimate the jar; "about how many steps to school?" | Eyeball estimates · Fermi questions (10, 100 or 1000?) | How many at a glance?, Fermi question | — |

### Stage P4 (syllabus Primary 4)

| # | Concept | Syllabus | Explainer | Levels | Predict · puzzle | Superpowers |
| --- | --- | --- | --- | --- | --- | --- |
| P4.1 | **Big numbers and rounding** | Whole numbers 1.1–1.6 | Numbers to 100 000 on a zooming line; rounding goes to the nearest ten, hundred, thousand; ≈ | Place value · round to 10, 100, 1000 | Which is closer?, where on the line? · number crossword | — |
| P4.2 | **Factors and multiples** | Factors 2.1–2.5 | Each number shows all its rectangles; factor pairs; 13 can only make one row (prime) | Is it a factor? · list factors · common factors · common multiples | Will it work?, hidden number from clues · cut into rectangles, group the numbers (products), sort into circles | Prime, factor count, squares have an odd factor count |
| P4.3 | **Multiplying and dividing larger numbers** | Four operations 3.1–3.2 | 23 × 14 as an area split into parts | 4 × 1 and 3 × 2 digits · divide 4 by 1 digits | Could that be right? (estimate with rounding) · cross sums | — |
| P4.4 | **Mixed numbers and improper fractions** | Fractions 1.1 | 7⁄4 pieces fill one whole and ¾ more: 1¾ | Convert both ways · place on a number line | Where on the line?, more, less or equal? · fraction pairs | — |
| P4.5 | **Fraction of a set** | Fractions 2.1 | ⅓ of 12: 12 blocks share into 3 equal groups | ⅓ of 12 · ¾ of 20 · which fraction of the set? | Which is bigger: ⅓ of 12 or ¼ of 20? · group the numbers | Fraction-friendly (fully) |
| P4.6 | **Adding fractions** | Fractions 3.1 | Two different denominators: make them the same first | Add and subtract with up to two denominators | More, less or equal to one whole? · cage sudoku (fractions) | — |
| P4.7 | **Decimals** | Decimals 1.1–1.5 | One whole cut into 10, then 100 pieces: 0.1 = 1⁄10, 0.25 = ¼ | Place value · compare · fraction ↔ decimal · round | Where on the line?, which is closer? · number crossword (decimals) | ½ = 0.5, ¼ = 0.25 on the cards |
| P4.8 | **Decimal sums** | Decimals 2–3 | Money as decimals: $2.40 + $1.85 | Add and subtract · × and ÷ by 1 digit | Could that be right? · cross sums (decimals) | — |
| P4.9 | **Area and perimeter of composite shapes** | Area 1.1–1.3 | An L-shape splits into two rectangles | Missing side · composite area and perimeter | Will it work? · fences | Square side from area: 64 → 8 |
| P4.10 | **Angles in degrees** | Geometry 1 | A full turn is 360°, a right angle 90° | Measure · draw | Before you measure · angle maze | 360, 90 |
| P4.11 | **Rectangles, squares and symmetry** | Geometry 2–3 | Fold a shape: do the halves match? | Properties · lines of symmetry · complete the figure | Will it match when folded? · mirror regions | — |
| P4.12 | **Nets** | Geometry 4 | A cube unfolds into a net, and folds back | Which solid? · which net? | Will it fold? · fold the net | Cube numbers |
| P4.13 | **Tables, line graphs and pie charts** | Statistics 1.1–1.2 | A bar graph turns into a pie: half the votes is half the pie | Complete a table · read line graphs · read pie charts | Predict the next point on a line graph | Fractions as pie slices |
| P4.14 | **Logic** (BA) | Heuristics | Three friends, three pets, three clues: a grid fills in, a cross at a time | Deduction · logic grids · truth-tellers and liars | Eliminate choices · who's where?, truth-tellers and liars | — |

## 6. A worked example: P1.6 Equal groups and arrays

This shows how the three threads fit into one Concept.

- **Explainer.** Twelve walks on. "Let's see what shapes Twelve can make." It lines up as one row of 12, then 2 rows of 6, then 3 rows of 4, and each rectangle stays on screen with its sum (3 groups of 4 = 12). "Now let's ask Thirteen." Thirteen tries 2 rows: one block is left over. It tries 3 rows: one left over. "Thirteen can only stand in one long row." The superpower appears on Twelve's card: *arrays 1 × 12, 2 × 6, 3 × 4*.
- **Level 1, see it (concrete).** A picture of equal groups: how many groups, how many in each, how many in all?
- **Level 2, draw it (pictorial).** An array: "3 rows of 5. How many?" Then build an array with steppers for rows and columns.
- **Level 3, share it.** 12 blocks shared equally by 3: how many each? Grouping: 12 in groups of 4: how many groups?
- **Predict.** "Will 15 make a rectangle with 3 rows?" (yes / no / only one row), then the animation checks. "About how many blocks?" (flash a 6 × 7 array).
- **Puzzle: cut into rectangles.** A 4 × 4 grid with the numbers 4, 6, 2 and 4: cut it into rectangles so each holds one number equal to its size. The first puzzles have only one way to place each rectangle; later ones need thinking ahead (the 6 can be 2 × 3 or 3 × 2, but only one fits).
- **Stretch.** "3 rows of 4 and 4 rows of 3: same or different?" (invariance) · "Which number can't make a rectangle: 12, 15 or 17?" · hidden number: "I make 2 rows of 7. Who am I?" · a stumper rectangle puzzle.

## 7. Open questions

1. **Range.** The plan stops at the end of P4. P5 continues fractions (fraction as division, adding mixed numbers, multiplying fractions), and P6 divides them. Should those be included, or does "up to fractions" end at P4?
2. **Beast Academy extras.** By level 4, Beast Academy also teaches exponents, integers (negative numbers) and probability, which aren't in Singapore P1–P4. The plan only takes logic, counting, strategies and estimation from it. Add any of the others?
3. **Money.** The syllabus uses Singapore dollars and cents. Use those, or the family's own currency (for example euros)?
4. **Number cards.** Build the collection of number cards (§2) as its own screen, or only show superpowers inside Concepts?
5. **Puzzles shelf.** Beast Academy sells its puzzles as separate books too. Besides the Puzzle level in each Concept, should there be a Puzzles shelf where a child can play any unlocked puzzle style freely?
6. **Order and unlocking.** Unlock stage by stage in syllabus order, or let a child (or grown-up) open any stage? Inside a stage, measurement Concepts could open early, since they rely less on the number Concepts before them.
7. **Characters past 100.** Number characters stop at 100. Numbers to 1000 and beyond need a design: hundred squares and thousand cubes in the same colour rules.
8. **Readers.** The app is built for children who can't read yet, but P3–P4 children usually can. Keep everything picture-first and read aloud throughout, or allow more text from P3?

## Sources

- Ministry of Education Singapore, [2021 Primary Mathematics Syllabus, Primary One to Six (updated October 2025)](https://www.moe.gov.sg/api/media/92bff26d-b2b4-4535-b868-b8415c744b91/2021-Primary-Mathematics-Syllabus-P1-to-P6-Updated-October-2025.pdf): content by level (pp. 31–40), big ideas (pp. 10–12), problem solving and metacognition (pp. 13–14).
- Beast Academy level pages, for chapter topics: [level 1](https://beastacademy.com/books/level-1), [level 2](https://beastacademy.com/books/level-2), [level 3](https://beastacademy.com/books/level-3), [level 4](https://beastacademy.com/books/level-4); [grade 4 scope and sequence](https://beastacademy.com/pdf/scope/grade-4.pdf) (logic and counting chapters).
- Beast Academy puzzle books, for puzzle styles and their purpose: [Puzzles 1](https://beastacademy.com/books/puzzles1), [Puzzles 2](https://beastacademy.com/books/puzzles2), [Puzzles 3](https://beastacademy.com/books/puzzles3), [Puzzles 4](https://beastacademy.com/books/puzzles4). Rules were read from the books' sample pages where available (Turn Mazes, Deka Dots, Sum Blobs, Fillominoes); the other rules in §4 are those of the classic genres our puzzles are based on.
