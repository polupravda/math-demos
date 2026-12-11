/**
 * The chapters planned in docs/curriculum.md (§5, the map), in teaching order, for the parent overview's contents: a
 * map of how far the curriculum has got. A chapter that's built names its concept in the registry (`concept`); the
 * rest are only planned. Mixed chapters (the spiral, curriculum §6) have an id ending in M1, M2, M3.
 * Keep this in step with the map when chapters are added or renamed.
 */
export interface PlannedChapter {
  id: string;
  title: string;
  /** The concept's name in the registry, once it's built. */
  concept?: string;
  mixed?: boolean;
}
export interface Stage { id: string; title: string; chapters: PlannedChapter[] }

const ch = (id: string, title: string, concept?: string): PlannedChapter => ({ id, title, concept, mixed: /M\d$/.test(id) });

export const PLAN: Stage[] = [
  {
    id: 'P1', title: 'Primary 1', chapters: [
      ch('P1.1', 'Place value', 'place-value'),
      ch('P1.2', 'Number line and hundred square', 'number-line'),
      ch('P1.3', 'Part-whole and fact families', 'part-whole'),
      ch('P1.4', 'Crossing ten', 'crossing-ten'),
      ch('P1.M1', 'Mixed: numbers to 20 and 100', 'mixed-1'),
      ch('P1.5', 'Adding and subtracting within 100', 'within-100'),
      ch('P1.6', 'Equal groups and arrays', 'groups'),
      ch('P1.7', 'Money: euros and cents', 'money'),
      ch('P1.8', 'Length in centimetres', 'length'),
      ch('P1.L1', 'Logic: and, or', 'logic-1'),
      ch('P1.L2', 'Logic: if … then', 'logic-2'),
      ch('P1.L3', 'Logic: signs', 'logic-3'),
      ch('P1.9', 'Telling the time'),
      ch('P1.M2', 'Mixed: measuring and money'),
      ch('P1.10', '2D shapes'),
      ch('P1.11', 'Picture graphs'),
      ch('P1.12', 'Sorting and Venn diagrams'),
      ch('P1.13', 'Problem solving: act it out'),
      ch('P1.M3', 'Mixed: Primary 1'),
    ],
  },
  {
    id: 'P2', title: 'Primary 2', chapters: [
      ch('P2.1', 'Numbers to 1000'),
      ch('P2.2', 'Odd and even'),
      ch('P2.3', 'Adding and subtracting to 1000'),
      ch('P2.4', 'Times tables of 2, 5 and 10'),
      ch('P2.5', 'Times tables of 3 and 4; × and ÷ together'),
      ch('P2.M1', 'Mixed: numbers to 1000 and the first tables'),
      ch('P2.6', 'Fractions of a whole'),
      ch('P2.7', 'Adding like fractions'),
      ch('P2.8', 'Money: euros and cents with a comma'),
      ch('P2.9', 'Length, mass and volume'),
      ch('P2.10', 'Time to the minute'),
      ch('P2.M2', 'Mixed: parts, money and measures'),
      ch('P2.11', 'Patterns with shapes'),
      ch('P2.12', '3D shapes'),
      ch('P2.13', 'Picture graphs with scales'),
      ch('P2.14', 'Problem solving: guess and check, work backwards'),
      ch('P2.15', 'Problem solving: organised lists and patterns'),
      ch('P2.M3', 'Mixed: Primary 2'),
    ],
  },
  {
    id: 'P3', title: 'Primary 3', chapters: [
      ch('P3.1', 'Numbers to 10 000'),
      ch('P3.2', 'Mental strategies'),
      ch('P3.3', 'Times tables of 6, 7, 8 and 9'),
      ch('P3.4', 'Division with remainder'),
      ch('P3.5', 'Multiplying and dividing on paper'),
      ch('P3.M1', 'Mixed: numbers to 10 000 and all the tables'),
      ch('P3.6', 'Equivalent fractions'),
      ch('P3.7', 'Adding related fractions'),
      ch('P3.8', 'Money sums'),
      ch('P3.9', 'Units and conversions'),
      ch('P3.10', 'Time: seconds, durations, 24-hour clock'),
      ch('P3.M2', 'Mixed: fractions, money and units'),
      ch('P3.11', 'Area and perimeter'),
      ch('P3.12', 'Angles, perpendicular and parallel lines'),
      ch('P3.13', 'Bar graphs'),
      ch('P3.14', 'Counting: how many ways?'),
      ch('P3.15', 'Estimation: eyeball and Fermi'),
      ch('P3.M3', 'Mixed: Primary 3'),
    ],
  },
  {
    id: 'P4', title: 'Primary 4', chapters: [
      ch('P4.1', 'Big numbers and rounding'),
      ch('P4.2', 'Factors and multiples'),
      ch('P4.3', 'Multiplying and dividing larger numbers'),
      ch('P4.4', 'Mixed numbers and improper fractions'),
      ch('P4.5', 'Fraction of a set'),
      ch('P4.M1', 'Mixed: big numbers, factors and fractions'),
      ch('P4.6', 'Adding fractions'),
      ch('P4.7', 'Decimals'),
      ch('P4.8', 'Decimal sums'),
      ch('P4.9', 'Area and perimeter of composite shapes'),
      ch('P4.10', 'Angles in degrees'),
      ch('P4.M2', 'Mixed: decimals, area and angles'),
      ch('P4.11', 'Rectangles, squares and symmetry'),
      ch('P4.12', 'Nets'),
      ch('P4.13', 'Tables, line graphs and pie charts'),
      ch('P4.14', 'Logic'),
      ch('P4.M3', 'Mixed: primary school'),
    ],
  },
];
