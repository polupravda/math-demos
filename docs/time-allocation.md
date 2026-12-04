# How much time each Primary 1 chapter should get

Status: **research for review** (2026-12-03). Nothing is changed in the app yet.

The app now gives every chapter about the same weight: a chapter is 7 to 15 levels of five tasks each, whatever the topic. Singapore-method courses don't: some topics get five or six times as long as others. This note collects what's published, maps it onto our Primary 1 chapters, and compares.

## What's published

- **The MOE syllabus doesn't set time per topic.** The 2021 Primary Mathematics Syllabus lists the content for each level, not lessons or hours per topic; schools plan their own schemes of work.
- **Weekly time (MOE):** in a parliamentary reply of 2 November 2020, MOE said that "at Primary 3 to 6, schools are recommended to provide about 5 to 6 hours of curriculum time per week for Mathematics". It gives no figure for Primary 1 and 2.
- **Days per topic (Singapore Math Inc.):** the scope and sequence of *Primary Mathematics, Common Core Edition* (Singapore Math Inc., the US publisher of the Singapore textbooks) gives pacing in days, one lesson a day, for every unit and lesson. Grade 1 is 138 days: 66 for book 1A and 72 for 1B. This is a US adaptation of the Singapore course, so its order and units differ a little from MOE's Primary 1 (it adds halves and fourths, for example), but it's the only published day-by-day pacing found.
- **Not found:** school schemes of work with weeks per topic (two Singapore schools' Primary 1 handbooks were linked from search results, but the files are gone), and the pacing of the *Primary Mathematics 2022* and *Dimensions Math* editions (only described, not published openly).

### Grade 1 days per unit (Singapore Math Inc., Common Core Edition)

| Book | Unit | Days |
| --- | --- | --- |
| 1A | Numbers to 10 | 4 |
| 1A | Number bonds | 5 |
| 1A | Addition (within 10) | 8 |
| 1A | Subtraction (within 10) | 11 |
| 1A | Ordinal numbers | 3 |
| 1A | Numbers to 20 (counting, tens and ones, comparing; adding by making a ten, subtracting from a ten) | 13 |
| 1A | Shapes | 7 |
| 1A | Length | 6 |
| 1A | Comparing numbers (and comparing by subtraction) | 4 |
| 1A | Graphs | 5 |
| 1B | Numbers to 40 (tens and ones, comparing; adding and subtracting, the next ten, renaming; adding three numbers) | 23 |
| 1B | Multiplication (equal groups, arrays) | 7 |
| 1B | Division (sharing, grouping) | 3 |
| 1B | Halves and fourths | 4 |
| 1B | Time (hour, half hour) | 4 |
| 1B | Numbers to 100 (tens and ones, order, comparing; adding and subtracting within 100, with renaming) | 24 |
| 1B | Money | 7 |
| | **Total** | **138** |

Every unit ends with a review day: 17 days, about 12% of the year.

## Mapped onto our chapters

The big number units mix place value with adding and subtracting, so they're split by their lessons (rounded to whole days). Our starting point is that the child counts to 100 and adds within 10, so "Numbers to 10" and "Addition within 10" (12 days) are taken as known. That leaves 126 days for what we teach.

| Our chapter | Singapore Math days (from) | Share of 126 days | Our levels now | Our share now (of 176 levels) |
| --- | --- | --- | --- | --- |
| P1.1 Place value | ≈ 19 (tens and ones in Numbers to 20, 40 and 100) | **15%** | 11 | 6% |
| P1.2 Number line and hundred square | ≈ 10 (comparing and ordering in Comparing numbers, Numbers to 40 and 100) | 8% | 9 | 5% |
| P1.3 Part-whole and fact families | ≈ 18 (Number bonds, Subtraction, comparing by subtraction) | **14%** | 12 | 7% |
| P1.4 Crossing ten | ≈ 10 (adding and subtracting in Numbers to 20, adding three numbers) | 8% | 15 | 9% |
| P1.5 Adding and subtracting within 100 | ≈ 22 (adding and subtracting in Numbers to 40 and 100) | **17%** | 13 | 7% |
| P1.6 Equal groups and arrays | 10 (Multiplication, Division) | 8% | 14 | 8% |
| P1.7 Money | 7 | 6% | 12 | 7% |
| P1.8 Length | 6 | 5% | 13 | 7% |
| P1.9 Telling the time | 4 | **3%** | 11 | 6% |
| P1.10 2D shapes | 11 (Shapes, Halves and fourths) | 9% | 12 | 7% |
| P1.11 Picture graphs | 5 | 4% | 11 | 6% |
| P1.12 Sorting and Venn diagrams (BA) | 0 (not in the Singapore course; Shapes has one day of sorting) | **0%** | 10 | 6% |
| P1.13 Problem solving: act it out (BA) | 3 (Ordinal numbers) | **2%** | 11 | 6% |
| Mixed chapters (P1.M1, M2, M3) | the units' review days (≈ 17, inside the units above) | ≈ 12% | 22 | 12.5% |

"Our levels now" counts the built chapters as they are and the planned ones as in `docs/primary-1.md`, stretch included.

### What it shows

- **Numbers and calculation get far too little.** Place value, comparing, part-whole, crossing ten and adding within 100 are about **63%** of the Singapore year, and **34%** of our levels. The three biggest gaps: adding and subtracting within 100 (17% against 7%), place value (15% against 6%) and part-whole (14% against 7%).
- **Measures, time, graphs and the Beast Academy extras get too much.** Money, length and time are 13% there, 20% here; time alone is 3% there, 6% here. Shapes, graphs, sorting and acting out are 15% there, 25% here. Sorting is a Beast Academy extra with no Singapore time at all.
- **Some things already match:** equal groups and arrays (8% against 8%), and the share of review (Singapore's review days ≈ 12%; our mixed chapters 12.5%).

The Singapore course also gives a whole unit to adding and subtracting within 40 before going to 100, so the big calculation chapter comes in two steps.

## Decided (2026-12-03): sessions, not hours

The owner decided: the app teaches problem solving heuristically within a concept, not by drill, so it won't cover the Singapore hours; but the hours guide how long each topic takes. The app now plans **sessions** (one learning day each) filled with **duration points** (see "Sessions and duration points" in `docs/design-decisions.md` and the plan in `docs/sessions.md`). Yardsticks from the owner: *Even and odd*, one session plus a review in the next; *Adding and subtracting within 100*, eight sessions; a session is half of *Number line and hundred square* in points (63).

**Built chapters in sessions now** (by points, 63 a session): Place value ≈ 2.2 · Number line 2 · Part-whole ≈ 2.1 · Crossing ten ≈ 2.9 · Mixed P1.M1 ≈ 1.2 · Within 100 ≈ 2.6 (target 8) · Equal groups ≈ 2.7 (Singapore's 8% of the year, against within 100's 17%, would be about 3.8 by the same yardstick) · Money ≈ 2.4 (about 2.8 by the same yardstick) · Length ≈ 2.3 (about 2.4). Measured against Singapore's shares, the biggest gaps are the calculation and place-value chapters; new levels go there first.

## Options considered (before the decision)

1. **Give each chapter a time budget** in proportion to the table above (a share of the year), and plan its levels to fit: more levels for place value, part-whole and adding within 100; fewer for time, graphs, sorting and acting out (time could be 6 levels instead of 11; sorting and acting out 4–5 each).
2. **Longer practice where the topic is big, rather than only more levels:** more tasks per round in the calculation chapters (the round size is fixed at five today; `mastery.ts` would need a size per level, as the design doc already notes for puzzles), or more spaced checks (mastery after 12 hours) on those levels.
3. **Split the biggest chapter as Singapore does:** adding and subtracting within 40 first, then within 100 (P1.5 in two chapters), which also suits the spiral.
4. **Weight the mixed chapters' rounds** by the same shares, so review time goes where the year's time goes (today a mixed round takes one task from each chapter).
5. **Make the Beast Academy extras smaller or optional:** sorting and acting out could become logic levels inside other chapters, or a short optional chapter each.

### Caveats

- One source for days per topic, and it's the US edition; school schemes in Singapore may differ by a few days per topic. The shares are a guide, not exact.
- Days are textbook lessons, not minutes in the app. A level of five tasks isn't a lesson: interactive and puzzle levels take longer than number levels. Counting levels is only a first measure of where a child's time goes; time actually spent per level (which the app doesn't record yet) would measure it properly.
- Our chapters start further on than Grade 1 (counting and adding within 10 are taken as known), and add Beast Academy topics, so the shares are of what we teach, not of the whole Grade 1.

## Sources

- Ministry of Education Singapore, [Parliamentary reply on primary school curriculum time (2 November 2020)](https://www.moe.gov.sg/news/parliamentary-replies/20201102-primary-school-curriculum-time): about 5 to 6 hours a week of Mathematics at Primary 3 to 6.
- Ministry of Education Singapore, [2021 Primary Mathematics Syllabus, P1 to P6](https://chuachukangpri.moe.edu.sg/files/2021_Primary_Mathematics_Syllabus_P1_to_P6.pdf): content by level, no time per topic.
- Singapore Math Inc., [Scope and Sequence: Primary Mathematics, Common Core Edition](https://cdn.shopify.com/s/files/1/0603/7487/6349/files/Scope_3.pdf): pacing in days per lesson and unit, Grades 1–5 (Grade 1 on its first pages).
- Singapore Math Inc., [Pacing guides for Dimensions Math](https://www.singaporemath.com/pages/pacing-guides): monthly pacing for a nine-month year (described; the guides themselves weren't read).
