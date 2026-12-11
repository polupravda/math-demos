/*
 * The plan of sessions (learning days), computed from the chapters' duration points by the planning script and kept
 * here as data (see docs/sessions.md and "Sessions" in docs/design-decisions.md). Don't edit by hand: change a
 * chapter's points or levels and plan again. A session is about 63 points (half of Number line and hundred square,
 * 126 points). From the second session on, each starts with a review of two levels learnt in earlier
 * sessions, the longest ago not yet revised first (the spiral).
 */
export interface SessionItem { kind: 'explainer' | 'level'; concept: string; id: string; points: number }
export interface Session {
  n: number;
  /** A day of a set made for one player (`players` in the registry); left out for the shared days. */
  player?: string;
  /** The alien's name, shown on the session's card. */
  name: string;
  /** Draws the session's alien (src/sessions/Alien.tsx). */
  seed: number;
  points: number;
  /** Levels learnt in earlier sessions, revised at the start of this one. */
  review: { concept: string; id: string }[];
  items: SessionItem[];
  /** What the child learns in this session (its levels), for the next sessions' reviews and for grown-ups. */
  learnt: string[];
}

export const SESSION_BUDGET = 63;
export const REVIEW_POINTS = 8;
/** A player's own days are shorter: about two thirds of a session. */
export const PLAYER_SESSION_BUDGET = 42;

export const SESSIONS: Session[] = [
  {
    "n": 1,
    "name": "Glob",
    "seed": 11,
    "points": 62,
    "review": [],
    "items": [
      {
        "kind": "explainer",
        "concept": "place-value",
        "id": "intro",
        "points": 8
      },
      {
        "kind": "level",
        "concept": "place-value",
        "id": "read",
        "points": 10
      },
      {
        "kind": "level",
        "concept": "place-value",
        "id": "build",
        "points": 10
      },
      {
        "kind": "level",
        "concept": "place-value",
        "id": "digits",
        "points": 5
      },
      {
        "kind": "level",
        "concept": "place-value",
        "id": "train-start",
        "points": 10
      },
      {
        "kind": "explainer",
        "concept": "place-value",
        "id": "ten-ones",
        "points": 2
      },
      {
        "kind": "level",
        "concept": "place-value",
        "id": "regroup",
        "points": 7
      },
      {
        "kind": "level",
        "concept": "place-value",
        "id": "rename",
        "points": 10
      }
    ],
    "learnt": [
      "Count the tens and ones",
      "Build the number",
      "What is each digit worth?",
      "Train starters",
      "Break a ten, make a ten",
      "Make it another way"
    ]
  },
  {
    "n": 2,
    "name": "Blip",
    "seed": 48,
    "points": 51,
    "review": [
      {
        "concept": "place-value",
        "id": "read"
      },
      {
        "concept": "place-value",
        "id": "build"
      }
    ],
    "items": [
      {
        "kind": "level",
        "concept": "place-value",
        "id": "train",
        "points": 15
      },
      {
        "kind": "explainer",
        "concept": "place-value",
        "id": "one-more",
        "points": 2
      },
      {
        "kind": "level",
        "concept": "place-value",
        "id": "predict",
        "points": 10
      },
      {
        "kind": "level",
        "concept": "place-value",
        "id": "xw-start",
        "points": 16
      }
    ],
    "learnt": [
      "Pattern trains",
      "What will change?",
      "Crossword starters"
    ]
  },
  {
    "n": 3,
    "name": "Tomboo",
    "seed": 85,
    "points": 43,
    "review": [
      {
        "concept": "place-value",
        "id": "digits"
      },
      {
        "concept": "place-value",
        "id": "train"
      }
    ],
    "items": [
      {
        "kind": "level",
        "concept": "place-value",
        "id": "crossword",
        "points": 25
      },
      {
        "kind": "level",
        "concept": "place-value",
        "id": "stretch",
        "points": 10
      }
    ],
    "learnt": [
      "Number crossword",
      "Stretch: tricky questions"
    ]
  },
  {
    "n": 4,
    "name": "Zork",
    "seed": 122,
    "points": 61,
    "review": [
      {
        "concept": "place-value",
        "id": "rename"
      },
      {
        "concept": "place-value",
        "id": "predict"
      }
    ],
    "items": [
      {
        "kind": "explainer",
        "concept": "number-line",
        "id": "intro",
        "points": 6
      },
      {
        "kind": "level",
        "concept": "number-line",
        "id": "compare",
        "points": 5
      },
      {
        "kind": "level",
        "concept": "number-line",
        "id": "see-start",
        "points": 18
      },
      {
        "kind": "level",
        "concept": "number-line",
        "id": "line",
        "points": 6
      },
      {
        "kind": "level",
        "concept": "number-line",
        "id": "make",
        "points": 8
      },
      {
        "kind": "level",
        "concept": "number-line",
        "id": "square",
        "points": 10
      }
    ],
    "learnt": [
      "Greater or less?",
      "Seesaw starters",
      "Where on the line?",
      "Make the hundred square",
      "The hundred square"
    ]
  },
  {
    "n": 5,
    "name": "Fizzle",
    "seed": 159,
    "points": 41,
    "review": [
      {
        "concept": "place-value",
        "id": "read"
      },
      {
        "concept": "place-value",
        "id": "train"
      }
    ],
    "items": [
      {
        "kind": "level",
        "concept": "number-line",
        "id": "seesaw",
        "points": 24
      },
      {
        "kind": "explainer",
        "concept": "number-line",
        "id": "closer",
        "points": 2
      },
      {
        "kind": "level",
        "concept": "number-line",
        "id": "predict",
        "points": 7
      }
    ],
    "learnt": [
      "Seesaws",
      "Which ten is closer?"
    ]
  },
  {
    "n": 6,
    "name": "Wobbo",
    "seed": 196,
    "points": 48,
    "review": [
      {
        "concept": "place-value",
        "id": "build"
      },
      {
        "concept": "place-value",
        "id": "crossword"
      }
    ],
    "items": [
      {
        "kind": "level",
        "concept": "number-line",
        "id": "path",
        "points": 30
      },
      {
        "kind": "level",
        "concept": "number-line",
        "id": "stretch",
        "points": 10
      }
    ],
    "learnt": [
      "Number paths",
      "Stretch: tricky questions"
    ]
  },
  {
    "n": 7,
    "name": "Plink",
    "seed": 233,
    "points": 50,
    "review": [
      {
        "concept": "place-value",
        "id": "digits"
      },
      {
        "concept": "place-value",
        "id": "predict"
      }
    ],
    "items": [
      {
        "kind": "explainer",
        "concept": "part-whole",
        "id": "intro",
        "points": 4
      },
      {
        "kind": "level",
        "concept": "part-whole",
        "id": "split",
        "points": 7
      },
      {
        "kind": "level",
        "concept": "part-whole",
        "id": "missing",
        "points": 5
      },
      {
        "kind": "level",
        "concept": "part-whole",
        "id": "bal-start",
        "points": 12
      },
      {
        "kind": "level",
        "concept": "part-whole",
        "id": "turn",
        "points": 7
      },
      {
        "kind": "level",
        "concept": "part-whole",
        "id": "family",
        "points": 7
      }
    ],
    "learnt": [
      "Split the tower",
      "Missing part",
      "Balance starters",
      "Turn it around, take it away",
      "Fact families"
    ]
  },
  {
    "n": 8,
    "name": "Gloop",
    "seed": 270,
    "points": 60,
    "review": [
      {
        "concept": "place-value",
        "id": "rename"
      },
      {
        "concept": "number-line",
        "id": "compare"
      }
    ],
    "items": [
      {
        "kind": "level",
        "concept": "part-whole",
        "id": "balance",
        "points": 21
      },
      {
        "kind": "explainer",
        "concept": "part-whole",
        "id": "how-many-more",
        "points": 2
      },
      {
        "kind": "level",
        "concept": "part-whole",
        "id": "cut",
        "points": 7
      },
      {
        "kind": "level",
        "concept": "part-whole",
        "id": "more",
        "points": 5
      },
      {
        "kind": "level",
        "concept": "part-whole",
        "id": "cup",
        "points": 6
      },
      {
        "kind": "level",
        "concept": "part-whole",
        "id": "pyr-start",
        "points": 11
      }
    ],
    "learnt": [
      "Cup balances",
      "Cut it to size",
      "How many more?",
      "What’s under the cup?",
      "Pyramid starters"
    ]
  },
  {
    "n": 9,
    "name": "Snorp",
    "seed": 307,
    "points": 44,
    "review": [
      {
        "concept": "number-line",
        "id": "line"
      },
      {
        "concept": "place-value",
        "id": "read"
      }
    ],
    "items": [
      {
        "kind": "level",
        "concept": "part-whole",
        "id": "pyramid",
        "points": 26
      },
      {
        "kind": "level",
        "concept": "part-whole",
        "id": "stretch",
        "points": 10
      }
    ],
    "learnt": [
      "Number pyramids",
      "Stretch: tricky questions"
    ]
  },
  {
    "n": 10,
    "name": "Quibble",
    "seed": 344,
    "points": 64,
    "review": [
      {
        "concept": "number-line",
        "id": "square"
      },
      {
        "concept": "place-value",
        "id": "train"
      }
    ],
    "items": [
      {
        "kind": "explainer",
        "concept": "crossing-ten",
        "id": "intro",
        "points": 4
      },
      {
        "kind": "level",
        "concept": "crossing-ten",
        "id": "fill",
        "points": 7
      },
      {
        "kind": "level",
        "concept": "crossing-ten",
        "id": "star-add",
        "points": 10
      },
      {
        "kind": "level",
        "concept": "crossing-ten",
        "id": "make-ten",
        "points": 10
      },
      {
        "kind": "level",
        "concept": "crossing-ten",
        "id": "lines-start",
        "points": 18
      },
      {
        "kind": "level",
        "concept": "crossing-ten",
        "id": "back",
        "points": 7
      }
    ],
    "learnt": [
      "Fill the ten",
      "Star sums",
      "Make ten",
      "Ten line starters",
      "Take it back to ten"
    ]
  },
  {
    "n": 11,
    "name": "Bloop",
    "seed": 381,
    "points": 56,
    "review": [
      {
        "concept": "number-line",
        "id": "seesaw"
      },
      {
        "concept": "place-value",
        "id": "build"
      }
    ],
    "items": [
      {
        "kind": "level",
        "concept": "crossing-ten",
        "id": "star-take",
        "points": 10
      },
      {
        "kind": "level",
        "concept": "crossing-ten",
        "id": "take",
        "points": 10
      },
      {
        "kind": "level",
        "concept": "crossing-ten",
        "id": "near",
        "points": 7
      },
      {
        "kind": "level",
        "concept": "crossing-ten",
        "id": "doubles",
        "points": 9
      },
      {
        "kind": "explainer",
        "concept": "crossing-ten",
        "id": "three",
        "points": 2
      },
      {
        "kind": "level",
        "concept": "crossing-ten",
        "id": "three",
        "points": 10
      }
    ],
    "learnt": [
      "Star take-aways",
      "Back to ten",
      "One more than a double",
      "Doubles and near doubles",
      "Add three numbers"
    ]
  },
  {
    "n": 12,
    "name": "Zizi",
    "seed": 418,
    "points": 55,
    "review": [
      {
        "concept": "number-line",
        "id": "predict"
      },
      {
        "concept": "place-value",
        "id": "crossword"
      }
    ],
    "items": [
      {
        "kind": "level",
        "concept": "crossing-ten",
        "id": "lines",
        "points": 28
      },
      {
        "kind": "level",
        "concept": "crossing-ten",
        "id": "predict",
        "points": 5
      },
      {
        "kind": "level",
        "concept": "crossing-ten",
        "id": "trail-start",
        "points": 14
      }
    ],
    "learnt": [
      "Ten lines",
      "More, less or equal?",
      "Trail starters"
    ]
  },
  {
    "n": 13,
    "name": "Muffo",
    "seed": 455,
    "points": 42,
    "review": [
      {
        "concept": "number-line",
        "id": "path"
      },
      {
        "concept": "place-value",
        "id": "digits"
      }
    ],
    "items": [
      {
        "kind": "level",
        "concept": "crossing-ten",
        "id": "trail",
        "points": 24
      },
      {
        "kind": "level",
        "concept": "crossing-ten",
        "id": "stretch",
        "points": 10
      }
    ],
    "learnt": [
      "Operation trails",
      "Stretch: tricky questions"
    ]
  },
  {
    "n": 14,
    "name": "Trundle",
    "seed": 492,
    "points": 61,
    "review": [
      {
        "concept": "place-value",
        "id": "predict"
      },
      {
        "concept": "part-whole",
        "id": "missing"
      }
    ],
    "items": [
      {
        "kind": "explainer",
        "concept": "mixed-1",
        "id": "intro",
        "points": 2
      },
      {
        "kind": "level",
        "concept": "mixed-1",
        "id": "teen",
        "points": 5
      },
      {
        "kind": "level",
        "concept": "mixed-1",
        "id": "line-sums",
        "points": 9
      },
      {
        "kind": "level",
        "concept": "mixed-1",
        "id": "parts-ten",
        "points": 10
      },
      {
        "kind": "level",
        "concept": "mixed-1",
        "id": "tens",
        "points": 5
      },
      {
        "kind": "level",
        "concept": "mixed-1",
        "id": "balance-20",
        "points": 22
      }
    ],
    "learnt": [
      "Teen numbers are ten and some more",
      "Sums on the number line",
      "Missing parts across ten",
      "Tens make tens",
      "Cup balances to 20"
    ]
  },
  {
    "n": 15,
    "name": "Pib",
    "seed": 529,
    "points": 69,
    "review": [
      {
        "concept": "part-whole",
        "id": "family"
      },
      {
        "concept": "place-value",
        "id": "rename"
      }
    ],
    "items": [
      {
        "kind": "level",
        "concept": "mixed-1",
        "id": "mixed",
        "points": 10
      },
      {
        "kind": "level",
        "concept": "mixed-1",
        "id": "stretch",
        "points": 10
      },
      {
        "kind": "explainer",
        "concept": "within-100",
        "id": "intro",
        "points": 3
      },
      {
        "kind": "level",
        "concept": "within-100",
        "id": "ones",
        "points": 5
      },
      {
        "kind": "level",
        "concept": "within-100",
        "id": "tens",
        "points": 5
      },
      {
        "kind": "level",
        "concept": "within-100",
        "id": "mach-start",
        "points": 11
      },
      {
        "kind": "level",
        "concept": "within-100",
        "id": "fill",
        "points": 7
      },
      {
        "kind": "level",
        "concept": "within-100",
        "id": "next-ten",
        "points": 10
      }
    ],
    "learnt": [
      "Mixed round",
      "Stretch: tricky questions",
      "Add and take away ones",
      "Add and take away tens",
      "Machine starters",
      "Fill the next ten",
      "To the next ten"
    ]
  },
  {
    "n": 16,
    "name": "Yumbo",
    "seed": 566,
    "points": 57,
    "review": [
      {
        "concept": "number-line",
        "id": "compare"
      },
      {
        "concept": "part-whole",
        "id": "balance"
      }
    ],
    "items": [
      {
        "kind": "level",
        "concept": "within-100",
        "id": "back",
        "points": 7
      },
      {
        "kind": "level",
        "concept": "within-100",
        "id": "back-ten",
        "points": 10
      },
      {
        "kind": "level",
        "concept": "within-100",
        "id": "machines",
        "points": 17
      },
      {
        "kind": "explainer",
        "concept": "within-100",
        "id": "shapes",
        "points": 2
      },
      {
        "kind": "level",
        "concept": "within-100",
        "id": "shape-start",
        "points": 13
      }
    ],
    "learnt": [
      "Take it back to the ten",
      "Back to the ten",
      "Number machines",
      "Shape starters"
    ]
  },
  {
    "n": 17,
    "name": "Kribbit",
    "seed": 603,
    "points": 60,
    "review": [
      {
        "concept": "part-whole",
        "id": "more"
      },
      {
        "concept": "place-value",
        "id": "read"
      }
    ],
    "items": [
      {
        "kind": "explainer",
        "concept": "within-100",
        "id": "columns",
        "points": 2
      },
      {
        "kind": "level",
        "concept": "within-100",
        "id": "col-start",
        "points": 16
      },
      {
        "kind": "level",
        "concept": "within-100",
        "id": "columns",
        "points": 18
      },
      {
        "kind": "level",
        "concept": "within-100",
        "id": "shapes",
        "points": 16
      }
    ],
    "learnt": [
      "Column starters",
      "Column sums",
      "Shape sums"
    ]
  },
  {
    "n": 18,
    "name": "Noodle",
    "seed": 640,
    "points": 56,
    "review": [
      {
        "concept": "part-whole",
        "id": "cup"
      },
      {
        "concept": "number-line",
        "id": "line"
      }
    ],
    "items": [
      {
        "kind": "level",
        "concept": "within-100",
        "id": "predict",
        "points": 10
      },
      {
        "kind": "level",
        "concept": "within-100",
        "id": "cross-start",
        "points": 14
      },
      {
        "kind": "level",
        "concept": "within-100",
        "id": "cross-sums",
        "points": 24
      }
    ],
    "learnt": [
      "Could that be right?",
      "Cross sum starters",
      "Cross sums"
    ]
  },
  {
    "n": 19,
    "name": "Flonk",
    "seed": 677,
    "points": 56,
    "review": [
      {
        "concept": "part-whole",
        "id": "pyramid"
      },
      {
        "concept": "place-value",
        "id": "train"
      }
    ],
    "items": [
      {
        "kind": "level",
        "concept": "within-100",
        "id": "pyramids",
        "points": 31
      },
      {
        "kind": "level",
        "concept": "within-100",
        "id": "eq-start",
        "points": 17
      }
    ],
    "learnt": [
      "Pyramids to 100",
      "Equation crossword starters"
    ]
  },
  {
    "n": 20,
    "name": "Sprock",
    "seed": 714,
    "points": 47,
    "review": [
      {
        "concept": "number-line",
        "id": "square"
      },
      {
        "concept": "crossing-ten",
        "id": "star-add"
      }
    ],
    "items": [
      {
        "kind": "level",
        "concept": "within-100",
        "id": "eq-cross",
        "points": 29
      },
      {
        "kind": "level",
        "concept": "within-100",
        "id": "stretch",
        "points": 10
      }
    ],
    "learnt": [
      "Equation crosswords",
      "Stretch: tricky questions"
    ]
  },
  {
    "n": 21,
    "name": "Wuzzle",
    "seed": 751,
    "points": 63,
    "review": [
      {
        "concept": "crossing-ten",
        "id": "make-ten"
      },
      {
        "concept": "place-value",
        "id": "build"
      }
    ],
    "items": [
      {
        "kind": "explainer",
        "concept": "groups",
        "id": "intro",
        "points": 2
      },
      {
        "kind": "level",
        "concept": "groups",
        "id": "count",
        "points": 8
      },
      {
        "kind": "level",
        "concept": "groups",
        "id": "make",
        "points": 9
      },
      {
        "kind": "level",
        "concept": "groups",
        "id": "adding",
        "points": 8
      },
      {
        "kind": "level",
        "concept": "groups",
        "id": "odd-start",
        "points": 13
      },
      {
        "kind": "level",
        "concept": "groups",
        "id": "rows",
        "points": 8
      },
      {
        "kind": "level",
        "concept": "groups",
        "id": "turn",
        "points": 7
      }
    ],
    "learnt": [
      "Count equal groups",
      "Make equal groups",
      "Groups are adding again",
      "Odd one out starters",
      "Rows and columns",
      "Turn the array"
    ]
  },
  {
    "n": 22,
    "name": "Borp",
    "seed": 788,
    "points": 66,
    "review": [
      {
        "concept": "number-line",
        "id": "seesaw"
      },
      {
        "concept": "crossing-ten",
        "id": "star-take"
      }
    ],
    "items": [
      {
        "kind": "level",
        "concept": "groups",
        "id": "times",
        "points": 9
      },
      {
        "kind": "explainer",
        "concept": "groups",
        "id": "sharing",
        "points": 2
      },
      {
        "kind": "level",
        "concept": "groups",
        "id": "share",
        "points": 9
      },
      {
        "kind": "level",
        "concept": "groups",
        "id": "share-group",
        "points": 10
      },
      {
        "kind": "level",
        "concept": "groups",
        "id": "odd",
        "points": 18
      },
      {
        "kind": "level",
        "concept": "groups",
        "id": "predict",
        "points": 10
      }
    ],
    "learnt": [
      "Arrays in numbers",
      "Share it out",
      "Share and group",
      "Odd one out",
      "Will it work?"
    ]
  },
  {
    "n": 23,
    "name": "Tiki",
    "seed": 825,
    "points": 68,
    "review": [
      {
        "concept": "crossing-ten",
        "id": "take"
      },
      {
        "concept": "place-value",
        "id": "crossword"
      }
    ],
    "items": [
      {
        "kind": "level",
        "concept": "groups",
        "id": "rect-start",
        "points": 16
      },
      {
        "kind": "level",
        "concept": "groups",
        "id": "rect",
        "points": 29
      },
      {
        "kind": "level",
        "concept": "groups",
        "id": "stretch",
        "points": 15
      }
    ],
    "learnt": [
      "Rectangle starters",
      "Cut into rectangles",
      "Stretch: tricky questions"
    ]
  },
  {
    "n": 24,
    "name": "Mumble",
    "seed": 862,
    "points": 61,
    "review": [
      {
        "concept": "crossing-ten",
        "id": "doubles"
      },
      {
        "concept": "number-line",
        "id": "predict"
      }
    ],
    "items": [
      {
        "kind": "explainer",
        "concept": "money",
        "id": "intro",
        "points": 2
      },
      {
        "kind": "level",
        "concept": "money",
        "id": "count",
        "points": 8
      },
      {
        "kind": "level",
        "concept": "money",
        "id": "swap",
        "points": 9
      },
      {
        "kind": "level",
        "concept": "money",
        "id": "mixed",
        "points": 10
      },
      {
        "kind": "level",
        "concept": "money",
        "id": "fewest-start",
        "points": 15
      },
      {
        "kind": "level",
        "concept": "money",
        "id": "euros",
        "points": 9
      }
    ],
    "learnt": [
      "Count same coins",
      "Swap the coins",
      "Count mixed coins",
      "Fewest coins starters",
      "Euro coins and notes"
    ]
  },
  {
    "n": 25,
    "name": "Zazoo",
    "seed": 899,
    "points": 58,
    "review": [
      {
        "concept": "crossing-ten",
        "id": "three"
      },
      {
        "concept": "crossing-ten",
        "id": "lines"
      }
    ],
    "items": [
      {
        "kind": "level",
        "concept": "money",
        "id": "enough",
        "points": 10
      },
      {
        "kind": "explainer",
        "concept": "money",
        "id": "how-much-more",
        "points": 2
      },
      {
        "kind": "level",
        "concept": "money",
        "id": "more",
        "points": 10
      },
      {
        "kind": "level",
        "concept": "money",
        "id": "fewest",
        "points": 18
      },
      {
        "kind": "level",
        "concept": "money",
        "id": "predict",
        "points": 10
      }
    ],
    "learnt": [
      "Enough to buy?",
      "How much more do you need?",
      "Fewest coins",
      "Could that be right?"
    ]
  },
  {
    "n": 26,
    "name": "Pom",
    "seed": 936,
    "points": 58,
    "review": [
      {
        "concept": "crossing-ten",
        "id": "predict"
      },
      {
        "concept": "place-value",
        "id": "digits"
      }
    ],
    "items": [
      {
        "kind": "level",
        "concept": "money",
        "id": "shop-start",
        "points": 13
      },
      {
        "kind": "level",
        "concept": "money",
        "id": "shop",
        "points": 22
      },
      {
        "kind": "level",
        "concept": "money",
        "id": "stretch",
        "points": 15
      }
    ],
    "learnt": [
      "Shopping list starters",
      "Shopping lists",
      "Stretch: tricky questions"
    ]
  },
  {
    "n": 27,
    "name": "Grubbo",
    "seed": 973,
    "points": 69,
    "review": [
      {
        "concept": "number-line",
        "id": "path"
      },
      {
        "concept": "crossing-ten",
        "id": "trail"
      }
    ],
    "items": [
      {
        "kind": "explainer",
        "concept": "length",
        "id": "intro",
        "points": 2
      },
      {
        "kind": "level",
        "concept": "length",
        "id": "count",
        "points": 7
      },
      {
        "kind": "level",
        "concept": "length",
        "id": "line-up",
        "points": 7
      },
      {
        "kind": "level",
        "concept": "length",
        "id": "read",
        "points": 7
      },
      {
        "kind": "level",
        "concept": "length",
        "id": "wiggly-start",
        "points": 12
      },
      {
        "kind": "level",
        "concept": "length",
        "id": "not-zero",
        "points": 8
      },
      {
        "kind": "level",
        "concept": "length",
        "id": "compare",
        "points": 8
      },
      {
        "kind": "level",
        "concept": "length",
        "id": "draw",
        "points": 10
      }
    ],
    "learnt": [
      "Count the centimetres",
      "Line it up",
      "Read the ruler",
      "Wiggly lines starters",
      "Not at zero",
      "Longer or shorter?",
      "Draw a line"
    ]
  },
  {
    "n": 28,
    "name": "Ozzle",
    "seed": 1010,
    "points": 55,
    "review": [
      {
        "concept": "place-value",
        "id": "predict"
      },
      {
        "concept": "part-whole",
        "id": "missing"
      }
    ],
    "items": [
      {
        "kind": "level",
        "concept": "length",
        "id": "add-take",
        "points": 8
      },
      {
        "kind": "level",
        "concept": "length",
        "id": "wiggly",
        "points": 15
      },
      {
        "kind": "level",
        "concept": "length",
        "id": "predict",
        "points": 10
      },
      {
        "kind": "level",
        "concept": "length",
        "id": "maze-start",
        "points": 14
      }
    ],
    "learnt": [
      "Add and take away lengths",
      "Wiggly lines",
      "Before you measure",
      "Measure maze starters"
    ]
  },
  {
    "n": 29,
    "name": "Fibble",
    "seed": 1047,
    "points": 48,
    "review": [
      {
        "concept": "mixed-1",
        "id": "teen"
      },
      {
        "concept": "place-value",
        "id": "rename"
      }
    ],
    "items": [
      {
        "kind": "level",
        "concept": "length",
        "id": "maze",
        "points": 24
      },
      {
        "kind": "level",
        "concept": "length",
        "id": "stretch",
        "points": 16
      }
    ],
    "learnt": [
      "Measure maze",
      "Stretch: tricky questions"
    ]
  },
  {
    "n": 30,
    "name": "Splodge",
    "seed": 1084,
    "points": 64,
    "review": [
      {
        "concept": "mixed-1",
        "id": "line-sums"
      },
      {
        "concept": "part-whole",
        "id": "family"
      }
    ],
    "items": [
      {
        "kind": "explainer",
        "concept": "logic-1",
        "id": "intro",
        "points": 2
      },
      {
        "kind": "level",
        "concept": "logic-1",
        "id": "and",
        "points": 12
      },
      {
        "kind": "level",
        "concept": "logic-1",
        "id": "or",
        "points": 12
      },
      {
        "kind": "level",
        "concept": "logic-1",
        "id": "who",
        "points": 14
      },
      {
        "kind": "level",
        "concept": "logic-1",
        "id": "hide",
        "points": 16
      }
    ],
    "learnt": [
      "And",
      "Or",
      "Who is it?",
      "Hide and seek"
    ]
  },
  {
    "n": 31,
    "name": "Glob",
    "seed": 1121,
    "points": 39,
    "review": [
      {
        "concept": "mixed-1",
        "id": "parts-ten"
      },
      {
        "concept": "within-100",
        "id": "ones"
      }
    ],
    "items": [
      {
        "kind": "explainer",
        "concept": "logic-1",
        "id": "not-true",
        "points": 2
      },
      {
        "kind": "level",
        "concept": "logic-1",
        "id": "not-true",
        "points": 13
      },
      {
        "kind": "level",
        "concept": "logic-1",
        "id": "stretch",
        "points": 16
      }
    ],
    "learnt": [
      "It is not true",
      "Stretch: tricky not"
    ]
  },
  {
    "n": 32,
    "name": "Blip",
    "seed": 1158,
    "points": 61,
    "review": [
      {
        "concept": "mixed-1",
        "id": "tens"
      },
      {
        "concept": "within-100",
        "id": "tens"
      }
    ],
    "items": [
      {
        "kind": "explainer",
        "concept": "logic-2",
        "id": "intro",
        "points": 2
      },
      {
        "kind": "level",
        "concept": "logic-2",
        "id": "what",
        "points": 12
      },
      {
        "kind": "level",
        "concept": "logic-2",
        "id": "breaks",
        "points": 12
      },
      {
        "kind": "explainer",
        "concept": "logic-2",
        "id": "cant-tell",
        "points": 2
      },
      {
        "kind": "level",
        "concept": "logic-2",
        "id": "left",
        "points": 11
      },
      {
        "kind": "level",
        "concept": "logic-2",
        "id": "didnt",
        "points": 14
      }
    ],
    "learnt": [
      "What happens?",
      "Which day breaks the rule?",
      "What’s left?",
      "It didn’t happen"
    ]
  },
  {
    "n": 33,
    "name": "Tomboo",
    "seed": 1195,
    "points": 55,
    "review": [
      {
        "concept": "mixed-1",
        "id": "balance-20"
      },
      {
        "concept": "within-100",
        "id": "next-ten"
      }
    ],
    "items": [
      {
        "kind": "level",
        "concept": "logic-2",
        "id": "muddy",
        "points": 15
      },
      {
        "kind": "level",
        "concept": "logic-2",
        "id": "backwards",
        "points": 16
      },
      {
        "kind": "level",
        "concept": "logic-2",
        "id": "all-four",
        "points": 16
      }
    ],
    "learnt": [
      "Muddy paws starters",
      "Backwards",
      "All four ways"
    ]
  },
  {
    "n": 34,
    "name": "Zork",
    "seed": 1232,
    "points": 64,
    "review": [
      {
        "concept": "number-line",
        "id": "compare"
      },
      {
        "concept": "part-whole",
        "id": "balance"
      }
    ],
    "items": [
      {
        "kind": "level",
        "concept": "logic-2",
        "id": "chains",
        "points": 18
      },
      {
        "kind": "level",
        "concept": "logic-2",
        "id": "dominoes",
        "points": 18
      },
      {
        "kind": "level",
        "concept": "logic-2",
        "id": "stretch",
        "points": 20
      }
    ],
    "learnt": [
      "Chains",
      "Domino chains",
      "Stretch: if … then … or"
    ]
  },
  {
    "n": 35,
    "name": "Fizzle",
    "seed": 1269,
    "points": 67,
    "review": [
      {
        "concept": "within-100",
        "id": "back-ten"
      },
      {
        "concept": "place-value",
        "id": "read"
      }
    ],
    "items": [
      {
        "kind": "explainer",
        "concept": "logic-3",
        "id": "intro",
        "points": 2
      },
      {
        "kind": "level",
        "concept": "logic-3",
        "id": "not",
        "points": 12
      },
      {
        "kind": "explainer",
        "concept": "logic-3",
        "id": "andy-orla",
        "points": 2
      },
      {
        "kind": "level",
        "concept": "logic-3",
        "id": "andy-orla",
        "points": 12
      },
      {
        "kind": "level",
        "concept": "logic-3",
        "id": "true",
        "points": 13
      },
      {
        "kind": "explainer",
        "concept": "logic-3",
        "id": "cliff",
        "points": 2
      },
      {
        "kind": "level",
        "concept": "logic-3",
        "id": "slide",
        "points": 16
      }
    ],
    "learnt": [
      "Turn it over",
      "Andy or Orla?",
      "Which card is true?",
      "Read the slide"
    ]
  },
  {
    "n": 36,
    "name": "Wobbo",
    "seed": 1306,
    "points": 59,
    "review": [
      {
        "concept": "within-100",
        "id": "machines"
      },
      {
        "concept": "part-whole",
        "id": "more"
      }
    ],
    "items": [
      {
        "kind": "level",
        "concept": "logic-3",
        "id": "which-sign",
        "points": 12
      },
      {
        "kind": "explainer",
        "concept": "logic-3",
        "id": "groups",
        "points": 2
      },
      {
        "kind": "level",
        "concept": "logic-3",
        "id": "groups",
        "points": 19
      },
      {
        "kind": "level",
        "concept": "logic-3",
        "id": "says",
        "points": 18
      }
    ],
    "learnt": [
      "Which sign?",
      "Groups",
      "Which card says it?"
    ]
  },
  {
    "n": 37,
    "name": "Plink",
    "seed": 1343,
    "points": 46,
    "review": [
      {
        "concept": "within-100",
        "id": "columns"
      },
      {
        "concept": "number-line",
        "id": "line"
      }
    ],
    "items": [
      {
        "kind": "level",
        "concept": "logic-3",
        "id": "slide-chains",
        "points": 18
      },
      {
        "kind": "level",
        "concept": "logic-3",
        "id": "stretch",
        "points": 20
      }
    ],
    "learnt": [
      "Slide chains",
      "Stretch: the weather and Oma"
    ]
  }
];

/** The days of sets made for one player, numbered per player; they come before the shared days for that player. */
export const PLAYER_SESSIONS: Session[] = [
  {
    "n": 1,
    "player": "hedgehog",
    "name": "Pricklo",
    "seed": 500,
    "points": 37,
    "review": [],
    "items": [
      {
        "kind": "explainer",
        "concept": "hedgehog-20",
        "id": "intro",
        "points": 4
      },
      {
        "kind": "level",
        "concept": "hedgehog-20",
        "id": "warm",
        "points": 5
      },
      {
        "kind": "level",
        "concept": "hedgehog-20",
        "id": "teen",
        "points": 7
      },
      {
        "kind": "level",
        "concept": "hedgehog-20",
        "id": "machines",
        "points": 11
      },
      {
        "kind": "level",
        "concept": "hedgehog-20",
        "id": "add",
        "points": 10
      }
    ],
    "learnt": [
      "Sums to 10",
      "Ten and some more",
      "Number machines to 20",
      "Add past ten"
    ]
  },
  {
    "n": 2,
    "player": "hedgehog",
    "name": "Bumble",
    "seed": 541,
    "points": 43,
    "review": [
      {
        "concept": "hedgehog-20",
        "id": "warm"
      },
      {
        "concept": "hedgehog-20",
        "id": "teen"
      }
    ],
    "items": [
      {
        "kind": "level",
        "concept": "hedgehog-20",
        "id": "paths",
        "points": 12
      },
      {
        "kind": "level",
        "concept": "hedgehog-20",
        "id": "take",
        "points": 10
      },
      {
        "kind": "level",
        "concept": "hedgehog-20",
        "id": "odd",
        "points": 13
      }
    ],
    "learnt": [
      "Which path is longer?",
      "Take away past ten",
      "Odd one out"
    ]
  },
  {
    "n": 3,
    "player": "hedgehog",
    "name": "Snuffle",
    "seed": 582,
    "points": 35,
    "review": [
      {
        "concept": "hedgehog-20",
        "id": "machines"
      },
      {
        "concept": "hedgehog-20",
        "id": "paths"
      }
    ],
    "items": [
      {
        "kind": "explainer",
        "concept": "hedgehog-20",
        "id": "and-or",
        "points": 2
      },
      {
        "kind": "level",
        "concept": "hedgehog-20",
        "id": "and-or",
        "points": 11
      },
      {
        "kind": "explainer",
        "concept": "hedgehog-20",
        "id": "shapes",
        "points": 2
      },
      {
        "kind": "level",
        "concept": "hedgehog-20",
        "id": "shapes",
        "points": 12
      }
    ],
    "learnt": [
      "And, or",
      "Shape sums"
    ]
  },
  {
    "n": 4,
    "player": "hedgehog",
    "name": "Twiggo",
    "seed": 623,
    "points": 44,
    "review": [
      {
        "concept": "hedgehog-20",
        "id": "add"
      },
      {
        "concept": "hedgehog-20",
        "id": "take"
      }
    ],
    "items": [
      {
        "kind": "level",
        "concept": "hedgehog-20",
        "id": "who",
        "points": 12
      },
      {
        "kind": "level",
        "concept": "hedgehog-20",
        "id": "cross",
        "points": 14
      },
      {
        "kind": "level",
        "concept": "hedgehog-20",
        "id": "mixed",
        "points": 10
      }
    ],
    "learnt": [
      "Who is it?",
      "Cross sums",
      "Mixed round"
    ]
  }
];
