import {
  comingSoonLabel,
  downloadLabel,
  formatDate,
  formatSize,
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
  it('formate la taille en unités lisibles', () => {
    expect(formatSize(512)).toBe('512 o');
    expect(formatSize(48_234_567)).toBe('48,2 Mo');
    expect(formatSize(1_500_000_000)).toBe('1,5 Go');
    expect(formatSize(150_000_000)).toBe('150 Mo');
  });

  it('formate la date en fr-CA sans décalage de fuseau', () => {
    expect(formatDate('2026-10-20')).toContain('2026');
    expect(formatDate('2026-10-20')).toContain('20');
    expect(formatDate('pas une date')).toBe('pas une date');
  });

  it('construit le libellé explicite du bouton', () => {
    expect(downloadLabel(release)).toBe('Télécharger Chatvardage 1.4.2 pour Windows (x64)');
    expect(downloadLabel({ ...release, architecture: undefined })).toBe(
      'Télécharger Chatvardage 1.4.2 pour Windows',
    );
    expect(versionDownloadLabel(release)).toBe('Télécharger la version 1.4.2');
    expect(versionDownloadName(release)).toBe('Télécharger la version 1.4.2 pour Windows (x64)');
    expect(versionDownloadName({ ...release, architecture: undefined })).toBe(
      'Télécharger la version 1.4.2 pour Windows',
    );
    expect(comingSoonLabel({ ...release, status: 'coming_soon' } as never)).toBe(
      'Bientôt disponible sur Windows',
    );
  });
});
