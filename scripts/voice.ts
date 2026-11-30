/**
 * Records the narration of the Concepts area in advance: npm run voice
 *
 * Runs the Kokoro-82M text-to-speech model (kokoro-js, Apache-2.0) locally on this machine, with voice af_heart
 * at speed 0.8, for every line the app can say (src/kid/collectLines.ts), and saves each as a small MP3 in
 * public/voice/, with public/voice/manifest.json mapping each sentence to its file.
 *
 * Only lines without a recording are made, so re-running after a wording change is quick; recordings no longer
 * needed are deleted. Commit public/voice/ with the change: the published site plays these files and has no voice
 * model of its own. The first run downloads the model (about 330 MB) into the local Hugging Face cache.
 * Recording all lines from scratch takes about an hour on an Apple-silicon Mac; later runs only record what changed.
 *
 *   npm run voice            record what's missing
 *   npm run voice -- --list  only list the lines, don't record
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, unlinkSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { createServer } from 'vite';

const VOICE = 'af_heart';
const SPEED = 0.8;
const MODEL = 'onnx-community/Kokoro-82M-v1.0-ONNX';
const KBPS = 48;

const root = new URL('../', import.meta.url);
const outDir = new URL('public/voice/', root);
const manifestFile = new URL('manifest.json', outDir);

/** A stable short file name for a line: cyrb53 hash of voice, speed and text. */
function fileName(text: string) {
  const s = `${VOICE}|${SPEED}|${text}`;
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  for (let i = 0; i < s.length; i++) {
    const ch = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return `${(4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36)}.mp3`;
}

// 1. Collect every line, using the app's own code (loaded through Vite, so TypeScript and JSX just work).
//    This runs in a child process: Kokoro's phonemizer turns any stray error from Vite into a crash.
if (process.argv.includes('--collect-json')) {
  const vite = await createServer({ root: new URL('.', root).pathname, server: { middlewareMode: true, ws: false }, appType: 'custom', logLevel: 'error' });
  const { collectLines } = await vite.ssrLoadModule('/src/kid/collectLines.ts');
  const result = await collectLines();
  // Exit only once the output is flushed: writes to a pipe are asynchronous, so exiting straight away cuts off
  // anything over the pipe's buffer (64 KB).
  process.stdout.write(JSON.stringify(result), () => process.exit(0));
  await new Promise(() => {});
}
const child = spawnSync(process.execPath, [new URL(import.meta.url).pathname, '--collect-json'], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
if (child.status !== 0) {
  console.error(child.stderr);
  throw new Error('Collecting the lines failed.');
}
const { lines, report } = JSON.parse(child.stdout) as { lines: string[]; report: string[] };
console.log(report.join('\n'));
console.log(`${lines.length} lines in all.`);
if (process.argv.includes('--list')) {
  console.log(lines.join('\n'));
  process.exit(0);
}

// 2. Work out what's missing.
mkdirSync(outDir, { recursive: true });
const manifest: Record<string, string> = Object.fromEntries(lines.map((l) => [l, fileName(l)]));
const missing = lines.filter((l) => !existsSync(new URL(manifest[l], outDir)));
console.log(`${lines.length - missing.length} already recorded, ${missing.length} to record.`);

// 3. Record them.
if (missing.length) {
  const { KokoroTTS } = await import('kokoro-js');
  const { Mp3Encoder } = await import('@breezystack/lamejs');
  console.log(`Loading ${MODEL} (fp32)…`);
  const tts = await KokoroTTS.from_pretrained(MODEL, { dtype: 'fp32', device: 'cpu' });
  const start = Date.now();
  for (let i = 0; i < missing.length; i++) {
    const text = missing[i];
    const audio = await tts.generate(text, { voice: VOICE, speed: SPEED });
    const samples = audio.audio as Float32Array;
    const pcm = new Int16Array(samples.length);
    for (let k = 0; k < samples.length; k++) pcm[k] = Math.max(-1, Math.min(1, samples[k])) * 32767;
    const enc = new Mp3Encoder(1, audio.sampling_rate, KBPS);
    const parts: Uint8Array[] = [];
    // The encoder hands back Int8Array chunks; view them as bytes for Buffer.concat.
    const bytes = (x: Int8Array | Uint8Array) => new Uint8Array(x.buffer, x.byteOffset, x.byteLength);
    for (let k = 0; k < pcm.length; k += 1152) parts.push(bytes(enc.encodeBuffer(pcm.subarray(k, k + 1152))));
    parts.push(bytes(enc.flush()));
    // Write under a temporary name, then rename: an interrupted run never leaves a half-written recording.
    const tmp = new URL(`${manifest[text]}.part`, outDir);
    writeFileSync(tmp, Buffer.concat(parts));
    renameSync(tmp, new URL(manifest[text], outDir));
    if ((i + 1) % 25 === 0 || i + 1 === missing.length) {
      const per = (Date.now() - start) / (i + 1);
      console.log(`${i + 1}/${missing.length} recorded · about ${Math.round((per * (missing.length - i - 1)) / 60000)} min left`);
    }
  }
}

// 4. Delete recordings no longer needed, and write the manifest.
const keep = new Set(Object.values(manifest));
let removed = 0;
for (const f of readdirSync(outDir)) {
  if ((f.endsWith('.mp3') && !keep.has(f)) || f.endsWith('.part')) { unlinkSync(new URL(f, outDir)); removed++; }
}
const previous = existsSync(manifestFile) ? readFileSync(manifestFile, 'utf8') : '';
const next = JSON.stringify({ voice: VOICE, speed: SPEED, model: MODEL, lines: manifest }, null, 1) + '\n';
if (next !== previous) writeFileSync(manifestFile, next);
console.log(`Done: ${lines.length} lines recorded${removed ? `, ${removed} old recordings deleted` : ''}.`);
