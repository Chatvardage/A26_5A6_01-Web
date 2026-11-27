import { render, screen } from '@testing-library/react';
import { BetaGuide } from '../src/components/BetaGuide';
import { Footer } from '../src/components/Footer';

afterEach(() => vi.unstubAllGlobals());

describe('Guide d’utilisation', () => {
  it('utilise les versions et instructions du manifeste et conserve iOS indisponible', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: () =>
          Promise.resolve({
            platforms: [
              {
                platform: 'android',
                status: 'available',
                version: '1.8.3',
                releaseDate: '2026-10-30',
                url: 'https://chatvardage.xyz/downloads/android/test.apk',
                installSteps: ['Installer le fichier de cette version.'],
              },
              { platform: 'ios', status: 'coming_soon' },
            ],
          }),
      }),
    );
    render(<BetaGuide />);
    expect(await screen.findByText('Version 1.8.3')).toBeInTheDocument();
    expect(screen.getByText('Installer le fichier de cette version.')).toBeInTheDocument();
    expect(screen.getByRole('article', { name: 'Installation iOS' })).toHaveTextContent(
      'Bientôt disponible',
    );
    expect(screen.getByRole('navigation', { name: 'Sommaire du guide' })).toBeInTheDocument();
    expect(screen.getByText(/Mot de passe oublié.*suivez le lien reçu/)).toBeInTheDocument();
  });

  it('garde le guide et le contact accessibles si les versions ne chargent pas', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Réseau indisponible')));
    render(<BetaGuide />);
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'versions sont momentanément inaccessibles',
    );
    expect(
      screen.getByRole('heading', { name: 'Créer un compte et se connecter' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Répondre à un message' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Réagir avec un emoji' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Connecter un assistant IA' })).toBeInTheDocument();
    expect(
      screen
        .getAllByRole('link', { name: 'chatvardage@outlook.com' })
        .every((link) => link.getAttribute('href') === 'mailto:chatvardage@outlook.com'),
    ).toBe(true);
  });

  it('affiche le contact dans le pied de page même sans date de manifeste', () => {
    render(<Footer />);
    expect(screen.getByRole('link', { name: 'chatvardage@outlook.com' })).toHaveAttribute(
      'href',
      'mailto:chatvardage@outlook.com',
    );
    expect(screen.queryByText(/Liste des versions mise à jour/)).not.toBeInTheDocument();
  });
});
