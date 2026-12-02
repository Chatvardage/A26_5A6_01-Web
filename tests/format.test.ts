import { fr } from '../src/i18n';
import {
  comingSoonLabel,
  downloadLabel,
  versionDownloadLabel,
  versionDownloadName,
} from '../src/lib/format';
import type { AvailableRelease } from '../src/types/release';

const release: AvailableRelease = {
  platform: 'windows',
  status: 'available',
  version: '1.4.2',
  releaseDate: '2026-10-20',
  url: 'https://example.test/app.exe',
  architecture: 'x64',
  installSteps: ['a'],
  restrictions: [],
};

describe('format', () => {
  it('construit le libellé explicite du bouton', () => {
    expect(downloadLabel(release, fr)).toBe('Télécharger Chatvardage 1.4.2 pour Windows (x64)');
    expect(downloadLabel({ ...release, architecture: undefined }, fr)).toBe(
      'Télécharger Chatvardage 1.4.2 pour Windows',
    );
    expect(versionDownloadLabel(release, fr)).toBe('Télécharger la version 1.4.2');
    expect(versionDownloadName(release, fr)).toBe(
      'Télécharger la version 1.4.2 pour Windows (x64)',
    );
    expect(versionDownloadName({ ...release, architecture: undefined }, fr)).toBe(
      'Télécharger la version 1.4.2 pour Windows',
    );
    expect(comingSoonLabel({ ...release, status: 'coming_soon' } as never, fr)).toBe(
      'Bientôt disponible sur Windows',
    );
  });
});
