import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';

/*
 * Dragging blocks in a picture (see "Drag, don't tap" in docs/design-decisions.md).
 *
 * The child picks up a block (and whatever comes with it, such as the blocks above it) and moves it with a finger or
 * the mouse; the picked-up blocks follow the pointer exactly, with no delay. On letting go, the picture decides what
 * the drop means and moves the blocks to their new places, or back to where they were if the drop changes nothing.
 * Either way the blocks glide there from where they were dropped: the picture only has to stop adding the drag
 * offset and change the blocks' places in the same render, and the CSS transition on `transform` does the rest.
 *
 * Positions are in the SVG's own user units, so the picture's scale on screen doesn't matter.
 */

export interface DragState { ids: number[]; dx: number; dy: number }
export type Drop = (ids: number[], at: { x: number; y: number }, moved: { dx: number; dy: number }) => void;

export function useDrag(onDrop: Drop) {
  const [drag, setDrag] = useState<DragState | null>(null);
  const dropRef = useRef(onDrop);
  dropRef.current = onDrop;
  const stop = useRef<(() => void) | null>(null);
  useEffect(() => () => stop.current?.(), []);

  /** Starts dragging `ids` from a pointer press on an element inside the SVG. */
  const start = (e: ReactPointerEvent<SVGElement>, ids: number[]) => {
    if (e.button !== 0 || stop.current) return;
    const svg = e.currentTarget.ownerSVGElement ?? (e.currentTarget as unknown as SVGSVGElement);
    const inverse = svg.getScreenCTM()?.inverse();
    if (!inverse) return;
    e.preventDefault();
    const toSvg = (x: number, y: number) => { const p = new DOMPoint(x, y).matrixTransform(inverse); return { x: p.x, y: p.y }; };
    const p0 = toSvg(e.clientX, e.clientY);
    const pointer = e.pointerId;
    setDrag({ ids, dx: 0, dy: 0 });

    const move = (ev: PointerEvent) => {
      if (ev.pointerId !== pointer) return;
      const p = toSvg(ev.clientX, ev.clientY);
      setDrag({ ids, dx: p.x - p0.x, dy: p.y - p0.y });
    };
    const up = (ev: PointerEvent) => {
      if (ev.pointerId !== pointer) return;
      end();
      const p = toSvg(ev.clientX, ev.clientY);
      // The drop and the end of the drag land in the same render, so the blocks glide from where they were let go.
      if (ev.type === 'pointerup') dropRef.current(ids, p, { dx: p.x - p0.x, dy: p.y - p0.y });
      setDrag(null);
    };
    const end = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      stop.current = null;
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    stop.current = end;
  };

  /** The offset to add to an element while it's being dragged. */
  const offset = (id: number) => (drag && drag.ids.includes(id) ? { dx: drag.dx, dy: drag.dy, held: true } : { dx: 0, dy: 0, held: false });

  return { drag, start, offset };
}

/** Whole numbers from `a` up to (not including) `b`. */
export const range = (a: number, b: number) => Array.from({ length: Math.max(0, b - a) }, (_, k) => a + k);
