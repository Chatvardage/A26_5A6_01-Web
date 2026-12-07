import { render, renderHook, screen, waitFor } from '@testing-library/react';
import { Hero } from '../src/components/Hero';
import { useDetectedPlatform } from '../src/hooks/useDetectedPlatform';
import { useReleases } from '../src/hooks/useReleases';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('useReleases', () => {
  it('signale les entrées ignorées du manifeste', async () => {
    const avertir = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ platforms: [{ platform: 'inconnue' }] }),
      }),
    );
    const { result } = renderHook(() => useReleases('/test.json'));
    await waitFor(() => expect(result.current.status).toBe('ready'));
    expect(avertir).toHaveBeenCalledWith(expect.stringMatching(/^releases\.json : /));
  });

  it('ignore une réponse arrivée après le démontage', async () => {
    let repondre: (valeur: unknown) => void = () => undefined;
    vi.stubGlobal(
      'fetch',
      vi.fn(() => new Promise((resolve) => (repondre = resolve))),
    );
    const json = vi.fn(() => Promise.resolve({ platforms: [] }));
    const { result, unmount } = renderHook(() => useReleases('/test.json'));
    unmount();
    repondre({ ok: true, json });
    await waitFor(() => expect(json).toHaveBeenCalled());
    expect(result.current.status).toBe('loading');
  });

  it('ne passe pas en erreur quand la requête est annulée', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(
        (_url: string, { signal }: { signal: AbortSignal }) =>
          new Promise((_resolve, reject) =>
            signal.addEventListener('abort', () =>
              reject(new DOMException('annulée', 'AbortError')),
            ),
          ),
      ),
    );
    const erreur = vi.spyOn(console, 'error');
    const { result, unmount } = renderHook(() => useReleases('/test.json'));
    unmount();
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(result.current.status).toBe('loading');
    expect(erreur).not.toHaveBeenCalled();
  });
});

describe('Hero', () => {
  it('annonce une version à venir pour l’appareil détecté', () => {
    render(
      <Hero
        detected="windows"
        recommended={{
          platform: 'windows',
          status: 'coming_soon',
          installSteps: [],
          restrictions: [],
        }}
        ready
      />,
    );
    expect(screen.getByText('Cette version arrive bientôt.')).toBeInTheDocument();
  });
});

describe('useDetectedPlatform', () => {
  it('ne détecte rien sans navigator', () => {
    vi.stubGlobal('navigator', undefined);
    const { result } = renderHook(() => useDetectedPlatform());
    expect(result.current).toBeNull();
  });
});
