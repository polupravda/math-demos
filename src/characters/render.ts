import type { NumberCharacter } from './types.ts';
import { SEAM } from './palette.ts';

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
  fill: string;
}

/**
 * Turns a character into plain rectangles, in drawing order, for any renderer (SVG, canvas).
 * Each block is a filled square. Ones blocks get an outline on all four sides. The blocks of a ten (or of the
 * hundred) share one outline round the group, with thin seams between the blocks inside it.
 * Outlines are drawn inside the block they belong to, so neighbours of different kinds both show their edge.
 */
export function layout(c: NumberCharacter, unit: number): Rect[] {
  const line = Math.max(1, unit * 0.09), seam = Math.max(0.75, unit * 0.04);
  const at = new Map(c.blocks.map((b) => [`${b.x},${b.y}`, b]));
  const fills: Rect[] = [], seams: Rect[] = [], outlines: Rect[] = [];

  for (const b of c.blocks) {
    const px = b.x * unit, py = (c.height - 1 - b.y) * unit;
    const same = (dx: number, dy: number) => b.group !== undefined && at.get(`${b.x + dx},${b.y + dy}`)?.group === b.group;
    const up = same(0, 1), down = same(0, -1), left = same(-1, 0), right = same(1, 0);
    const edge = (x: number, y: number, w: number, h: number) => outlines.push({ x, y, w, h, fill: b.border });

    fills.push({ x: px, y: py, w: unit, h: unit, fill: b.fill });
    if (right) seams.push({ x: px + unit - seam / 2, y: py, w: seam, h: unit, fill: SEAM });
    if (up) seams.push({ x: px, y: py - seam / 2, w: unit, h: seam, fill: SEAM });

    if (!up) edge(px, py, unit, line);
    if (!down) edge(px, py + unit - line, unit, line);
    if (!left) edge(px, py, line, unit);
    if (!right) edge(px + unit - line, py, line, unit);
    // Inside corners of a group's outline, where the outline turns inwards.
    if (up && left && !same(-1, 1)) edge(px, py, line, line);
    if (up && right && !same(1, 1)) edge(px + unit - line, py, line, line);
    if (down && left && !same(-1, -1)) edge(px, py + unit - line, line, line);
    if (down && right && !same(1, -1)) edge(px + unit - line, py + unit - line, line, line);
  }
  return [...fills, ...seams, ...outlines];
}

const r2 = (v: number) => Math.round(v * 100) / 100;

/** A standalone SVG file of the character. */
export function toSvg(c: NumberCharacter, unit = 20) {
  const w = c.width * unit, h = c.height * unit;
  const rects = layout(c, unit)
    .map((r) => `<rect x="${r2(r.x)}" y="${r2(r.y)}" width="${r2(r.w)}" height="${r2(r.h)}" fill="${r.fill}"/>`)
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img"><title>${c.n}: ${c.name}</title>${rects}</svg>\n`;
}
