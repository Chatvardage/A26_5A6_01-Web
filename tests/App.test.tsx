import { render, screen, waitFor, within } from '@testing-library/react';
import { App } from '../src/App';

const manifest = {
  updatedAt: '2026-10-27T00:00:00Z',
  platforms: [
    {
      platform: 'android',
      status: 'available',
      version: '1.0.2',
      releaseDate: '2026-10-20',
      url: 'https://chatvardage.xyz/downloads/android/a.apk',
      installSteps: ['Étape'],
    },
    { platform: 'windows', status: 'coming_soon' },
  ],
};

function mockFetch(impl: () => Promise<Partial<Response>>) {
  vi.stubGlobal('fetch', vi.fn(impl));
}

function mockUserAgent(userAgent: string) {
  vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(userAgent);
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('App', () => {
  it('met en avant le build de la plateforme détectée et garde les autres visibles', async () => {
    mockUserAgent('Mozilla/5.0 (Linux; Android 14; Pixel 8) Mobile Safari/537.36');
    mockFetch(() => Promise.resolve({ ok: true, json: () => Promise.resolve(manifest) }));
    render(<App />);
    await waitFor(() => expect(screen.getAllByRole('article')).toHaveLength(2));
    expect(
      screen.getByRole('link', { name: 'Télécharger Chatvardage 1.0.2 pour Android' }),
    ).toBeInTheDocument();
    expect(
      within(screen.getByRole('article', { name: 'Android' })).getByRole('link', {
        name: 'Télécharger la version 1.0.2 pour Android',
      }),
    ).toBeInTheDocument();
    expect(screen.getByText('Recommandé pour votre appareil')).toBeInTheDocument();
    expect(screen.getByRole('article', { name: 'Windows' })).toBeInTheDocument();
  });

  it('n’affiche aucune recommandation quand l’appareil est inconnu', async () => {
    mockUserAgent('curl/8');
    mockFetch(() => Promise.resolve({ ok: true, json: () => Promise.resolve(manifest) }));
    render(<App />);
    await waitFor(() => expect(screen.getAllByRole('article')).toHaveLength(2));
    expect(screen.queryByText('Recommandé pour votre appareil')).not.toBeInTheDocument();
  });

  it('explique qu’iOS n’est pas encore pris en charge', async () => {
    mockUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Mobile/15E148');
    mockFetch(() => Promise.resolve({ ok: true, json: () => Promise.resolve(manifest) }));
    render(<App />);
    expect(await screen.findByText(/pas encore disponible sur iOS/)).toBeInTheDocument();
  });

  it('n’affiche pas « pas encore disponible » pendant le chargement du manifeste', () => {
    mockUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Mobile/15E148');
    mockFetch(() => new Promise(() => undefined));
    render(<App />);
    expect(screen.getByText('Chargement des versions…')).toBeInTheDocument();
    expect(screen.queryByText(/pas encore disponible/)).not.toBeInTheDocument();
  });

  it('affiche une erreur sans planter si le manifeste est injoignable', async () => {
    mockFetch(() => Promise.resolve({ ok: false, status: 500 }));
    render(<App />);
    expect(await screen.findByRole('alert')).toHaveTextContent('Impossible de charger');
    expect(screen.getByRole('link', { name: 'chatvardage@outlook.com' })).toHaveAttribute(
      'href',
      'mailto:chatvardage@outlook.com',
    );
  });

  it('ne plante pas avec un manifeste invalide', async () => {
    mockFetch(() => Promise.resolve({ ok: true, json: () => Promise.resolve({ oups: true }) }));
    render(<App />);
    expect(await screen.findByText(/Aucune version/)).toBeInTheDocument();
  });
});
