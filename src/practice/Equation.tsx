import { Children, Fragment, isValidElement, type ReactElement, type ReactNode } from 'react';

/*
 * Number sentences in Concepts (see "Equations show their two sides" in docs/design-decisions.md).
 *
 * An equation says that one thing is the same as another, so it's drawn that way: each side of = is a soft rounded
 * group, and = stands between the groups in its own colour. "7 + 8 = 7 + 7 + 1 = ?" reads as
 * [7 + 8] = [7 + 7 + 1] = [?].
 *
 *   Op     a sign (+, −) in a sentence; <Op>=</Op> is understood as the equals sign by Eqn.
 *   Eq     the equals sign itself.
 *   Side   one side of an equation, as a group. For sentences built up in parts (interactive pictures).
 *   Eqn    a whole sentence: splits its children at every = and groups each side. Children may be fragments.
 */

export const Op = ({ children }: { children: ReactNode }) => <span className="q-op">{children}</span>;

/** The equals sign, in its own colour, between the two sides it says are the same. */
export const Eq = () => <span className="q-op q-eq">=</span>;

/** One side of an equation, drawn as a group. */
export const Side = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <span className={`q-side${className ? ` ${className}` : ''}`}>{children}</span>
);

const isEq = (n: ReactNode) =>
  isValidElement(n) && (n.type === Eq || (n.type === Op && (n as ReactElement<{ children: ReactNode }>).props.children === '='));

function flat(children: ReactNode): ReactNode[] {
  return Children.toArray(children).flatMap((c) =>
    isValidElement(c) && c.type === Fragment ? flat((c as ReactElement<{ children: ReactNode }>).props.children) : [c]);
}

const blank = (n: ReactNode) => typeof n === 'string' && n.trim() === '';

/** A number sentence with each side of = grouped. Without an =, it's left as it is. */
export function Eqn({ children }: { children: ReactNode }) {
  const sides: ReactNode[][] = [[]];
  for (const c of flat(children)) {
    if (isEq(c)) sides.push([]);
    else sides[sides.length - 1].push(c);
  }
  if (sides.length === 1) return <>{children}</>;
  return (
    <span className="q-eqn">
      {sides.map((s, k) => {
        const items = s.filter((n, i) => !(blank(n) && (i === 0 || i === s.length - 1)));
        return <Fragment key={k}>{k > 0 && <Eq />}<Side>{items}</Side></Fragment>;
      })}
    </span>
  );
}
