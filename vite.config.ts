import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Working offline (docs/design-decisions.md, "Working offline"): after a build, writes dist/sw.js from
 * scripts/sw-template.js with the list of the app's files (saved when the service worker installs), the list of the
 * recordings (saved in the background), and a version made from the files' contents, so every release that changes
 * anything gets a new service worker. Only for builds: while developing there is no service worker.
 */
function offline(): Plugin {
  let outDir = 'dist';
  return {
    name: 'moving-maths-offline',
    apply: 'build',
    configResolved(config) { outDir = config.build.outDir; },
    closeBundle() {
      const files: string[] = [];
      const walk = (dir: string) => {
        for (const name of readdirSync(dir)) {
          const path = join(dir, name);
          if (statSync(path).isDirectory()) walk(path);
          else files.push(relative(outDir, path).split(sep).join('/'));
        }
      };
      walk(outDir);
      const isVoice = (f: string) => f.startsWith('voice/') && f.endsWith('.mp3');
      const shell = files.filter((f) => !isVoice(f) && f !== 'sw.js' && !f.endsWith('.map')).sort();
      const voice = files.filter(isVoice).sort();
      const hash = createHash('sha256');
      for (const f of shell) hash.update(f).update(readFileSync(join(outDir, f)));
      hash.update(voice.join('\n')); // recordings are named by a hash of their text, so the names are enough
      const template = readFileSync('scripts/sw-template.js', 'utf8');
      hash.update(template); // a change to the worker itself is a new release too
      const version = hash.digest('hex').slice(0, 12);
      // the Google Fonts stylesheet the page links to, so the worker can save the fonts too
      const fonts = /href="(https:\/\/fonts\.googleapis\.com\/css2[^"]+)"/.exec(readFileSync(join(outDir, 'index.html'), 'utf8'))?.[1]?.replace(/&amp;/g, '&') ?? '';
      const sw = template
        .replace('__FONTS__', JSON.stringify(fonts))
        .replace('__VERSION__', version)
        .replace('__SHELL__', JSON.stringify(['./', ...shell]))
        .replace('__VOICE__', JSON.stringify(voice));
      writeFileSync(join(outDir, 'sw.js'), sw);
      this.info?.(`offline: ${shell.length} app files, ${voice.length} recordings, version ${version}`);
    },
  };
}

export default defineConfig({
  // Relative paths, so the build works at any address, such as a GitHub Pages project site.
  base: './',
  plugins: [react(), offline()],
});
