import { useEffect, useState } from 'react';

/*
 * Working offline (docs/design-decisions.md, "Working offline"). In the published app, a service worker (dist/sw.js,
 * written by the build from scripts/sw-template.js) saves the app's files, and then, in the background, every voice
 * recording, so the app works without internet. While developing there is no service worker, so nothing goes stale.
 *
 * The parent overview shows how far the recordings have got (useOfflineStatus).
 */

export interface OfflineStatus {
  /** 'off': no service worker (developing, or a browser without them); 'saving' or 'ready' for the recordings. */
  state: 'off' | 'saving' | 'ready';
  saved: number;
  total: number;
}

let status: OfflineStatus = { state: 'off', saved: 0, total: 0 };
const listeners = new Set<(s: OfflineStatus) => void>();
const set = (s: OfflineStatus) => { status = s; listeners.forEach((l) => l(s)); };

/** Registers the service worker and starts saving the recordings, unless the device asks to save data. */
export function setUpOffline() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  navigator.serviceWorker.addEventListener('message', (e) => {
    const m = e.data as { type?: string; saved: number; total: number };
    if (m?.type === 'voice-status') set({ state: m.saved >= m.total ? 'ready' : 'saving', saved: m.saved, total: m.total });
  });
  window.addEventListener('load', async () => {
    try {
      await navigator.serviceWorker.register('./sw.js');
      const reg = await navigator.serviceWorker.ready;
      const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
      reg.active?.postMessage({ type: 'voice-status' });
      // With "save data" on, recordings are saved only as they're played.
      if (!saveData) reg.active?.postMessage({ type: 'download-voice' });
      // Ask the browser to keep the saved files (it may clear them when space runs low otherwise).
      void navigator.storage?.persist?.();
    } catch {
      /* no offline use in this browser; everything still works online */
    }
  });
}

/** The recordings' saving progress, for the parent overview. */
export function useOfflineStatus() {
  const [s, setS] = useState(status);
  useEffect(() => {
    listeners.add(setS);
    navigator.serviceWorker?.controller?.postMessage({ type: 'voice-status' });
    return () => { listeners.delete(setS); };
  }, []);
  return s;
}
