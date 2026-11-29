/**
 * The Explorations: visual demos written in plain JavaScript.
 *
 * Each one lives in its own folder, ./NAME/, with two files:
 *   markup.html  a <section class="demo" id="d-NAME" hidden> holding its canvas and controls
 *   demo.js      export default function mount() { ... }, run once after the markup is in the page
 * To add one, create the folder and add a line below. The order here is the order of the menu.
 */
export interface Exploration {
  name: string;
  title: string;
}

export const explorations: Exploration[] = [
  { name: 'fourier-pen', title: 'The Fourier pen' },
  { name: 'focus-rays', title: 'Rays from a focus' },
  { name: 'cat-map', title: 'Chaos with cats' },
  { name: 'linear-maps', title: 'Matrices as motion' },
  { name: 'logistic', title: 'The road to chaos' },
  { name: 'pendulums', title: 'A swarm of pendulums' },
  { name: 'times-circle', title: 'Times tables on a circle' },
  { name: 'falling-ball', title: 'Drop it from the tower' },
];

const markup = import.meta.glob<string>('./*/markup.html', { query: '?raw', import: 'default' });
const scripts = import.meta.glob<() => void>('./*/demo.js', { import: 'default' });

/** Fetches an exploration's markup and code. Each one is a separate chunk, loaded on first visit. */
export async function loadExploration(name: string) {
  const html = markup[`./${name}/markup.html`], mount = scripts[`./${name}/demo.js`];
  if (!html || !mount) throw new Error(`Exploration "${name}" needs ./${name}/markup.html and ./${name}/demo.js`);
  const [h, m] = await Promise.all([html(), mount()]);
  return { html: h, mount: m };
}
