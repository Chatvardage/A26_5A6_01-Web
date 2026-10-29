import { useEffect, useState } from 'react';
import { isDemoMode } from '../lib/demo';
import { parseManifest } from '../lib/manifest';
import type { Manifest } from '../types/release';

export type ReleasesState =
  { status: 'loading' } | { status: 'error' } | { status: 'ready'; manifest: Manifest };

export const MANIFEST_URL = '/releases.json';

async function loadRaw(url: string, signal: AbortSignal): Promise<unknown> {
  if (isDemoMode()) return (await import('../../demo/releases.demo.json')).default;
  const response = await fetch(url, { signal, cache: 'no-cache' });
  if (!response.ok) throw new Error(String(response.status));
  return response.json() as Promise<unknown>;
}

export function useReleases(url: string = MANIFEST_URL): ReleasesState {
  const [state, setState] = useState<ReleasesState>({ status: 'loading' });

  useEffect(() => {
    const controller = new AbortController();
    loadRaw(url, controller.signal)
      .then((raw) => {
        if (controller.signal.aborted) return;
        const manifest = parseManifest(raw);
        manifest.issues.forEach((issue) => console.warn(`releases.json : ${issue}`));
        setState({ status: 'ready', manifest });
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') return;
        setState({ status: 'error' });
      });
    return () => controller.abort();
  }, [url]);

  return state;
}
