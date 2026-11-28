import { render, screen, within } from '@testing-library/react';
import { PlatformCard } from '../src/components/PlatformCard';
import type { Release } from '../src/types/release';

const available: Release = {
  platform: 'android',
  status: 'available',
  version: '1.0.2',
  releaseDate: '2026-10-20',
  url: 'https://example.test/chatvardage-1.0.2.apk',
  fileName: 'chatvardage-1.0.2.apk',
  fileSize: 48_234_567,
  checksum: `sha256:${'b'.repeat(64)}`,
  architecture: 'universal',
  minOsVersion: 'Android 9',
  installSteps: ['Télécharger le fichier APK.'],
  restrictions: ['Play Protect peut afficher un avertissement.'],
};

const comingSoon: Release = {
  platform: 'windows',
  status: 'coming_soon',
  installSteps: ['Lancer l’installateur.'],
  restrictions: [],
};

describe('PlatformCard', () => {
  it('affiche version, date, taille et lien avant le clic quand le build est disponible', () => {
    render(<PlatformCard release={available} />);
    const card = screen.getByRole('article', { name: 'Android' });
    expect(within(card).getByText('1.0.2')).toBeInTheDocument();
    expect(within(card).getByText(/2026/)).toBeInTheDocument();
    expect(within(card).getByText('48,2 Mo')).toBeInTheDocument();
    expect(within(card).getByText('Android 9')).toBeInTheDocument();
    const link = within(card).getByRole('link', {
      name: 'Télécharger la version 1.0.2 pour Android (universal)',
    });
    expect(link).toHaveTextContent('Télécharger la version 1.0.2');
    expect(link).toHaveAttribute('href', available.status === 'available' ? available.url : '');
    expect(link).toHaveAttribute('download', 'chatvardage-1.0.2.apk');
    expect(within(card).queryByText('Bientôt disponible')).not.toBeInTheDocument();
    expect(
      within(card).getByText('Play Protect peut afficher un avertissement.'),
    ).toBeInTheDocument();
  });

  it('affiche un badge et un bouton désactivé, sans lien, quand le build arrive bientôt', () => {
    render(<PlatformCard release={comingSoon} />);
    const card = screen.getByRole('article', { name: 'Windows' });
    expect(within(card).getByText('Bientôt disponible')).toBeInTheDocument();
    expect(
      within(card).getByRole('button', { name: 'Bientôt disponible sur Windows' }),
    ).toBeDisabled();
    expect(within(card).queryByRole('link')).not.toBeInTheDocument();
  });

  it('signale la plateforme recommandée', () => {
    render(<PlatformCard release={available} recommended />);
    expect(screen.getByText('Recommandé pour votre appareil')).toBeInTheDocument();
  });

  it('omet le lien de téléchargement direct pour un lien de store (pas de fileName)', () => {
    const store: Release = {
      ...available,
      fileName: undefined,
      fileSize: undefined,
      checksum: undefined,
    };
    render(<PlatformCard release={store} />);
    expect(screen.getByRole('link')).not.toHaveAttribute('download');
    expect(screen.queryByText(/SHA-256/)).not.toBeInTheDocument();
  });
});
