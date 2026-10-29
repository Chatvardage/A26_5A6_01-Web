import { mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { applyRelease, sha256File } from '../scripts/ajouter-release.mjs';
import { parseManifest } from '../src/lib/manifest';

const base = {
  updatedAt: '2026-01-01T00:00:00Z',
  platforms: [
    {
      platform: 'android',
      status: 'coming_soon',
      installSteps: ['Installer'],
      restrictions: ['Note'],
    },
  ],
};
const update = {
  platform: 'android',
  version: '1.0.2',
  url: 'https://chatvardage.xyz/downloads/android/chatvardage-1.0.2.apk',
  fileName: 'chatvardage-1.0.2.apk',
  fileSize: 1234,
  checksum: 'c'.repeat(64),
  architecture: 'universal',
};

describe('ajouter-release', () => {
  it('passe une plateforme à available en conservant ses instructions', () => {
    const next = applyRelease(base, update, new Date('2026-10-20T12:00:00Z'));
    const { releases, issues } = parseManifest(next);
    expect(issues).toEqual([]);
    expect(releases[0]).toMatchObject({
      status: 'available',
      version: '1.0.2',
      releaseDate: '2026-10-20',
      checksum: `sha256:${'c'.repeat(64)}`,
      installSteps: ['Installer'],
    });
    expect(next.updatedAt).toBe('2026-10-20T12:00:00.000Z');
  });

  it('ajoute une plateforme absente', () => {
    const next = applyRelease(
      { platforms: [] },
      {
        ...update,
        platform: 'windows',
        url: 'https://chatvardage.xyz/downloads/windows/Chatvardage-Setup-2.1.0.exe',
        fileName: 'Chatvardage-Setup-2.1.0.exe',
      },
    );
    expect(next.platforms).toHaveLength(1);
  });

  it('efface nom, taille et empreinte de la version précédente si aucun fichier n’est fourni', () => {
    const first = applyRelease(base, update, new Date('2026-10-20T12:00:00Z'));
    const renewed = applyRelease(
      first,
      {
        platform: 'android',
        version: '1.0.3',
        url: 'https://chatvardage.xyz/downloads/android/chatvardage-1.0.3.apk',
      },
      new Date('2026-11-01T12:00:00Z'),
    );
    const entry = renewed.platforms[0] as Record<string, unknown>;
    expect(entry).toMatchObject({ version: '1.0.3', architecture: 'universal' });
    expect(entry).not.toHaveProperty('fileName');
    expect(entry).not.toHaveProperty('fileSize');
    expect(entry).not.toHaveProperty('checksum');
  });

  it('remplace nom, taille et empreinte quand un nouveau fichier est fourni', () => {
    const first = applyRelease(base, update);
    const renewed = applyRelease(first, {
      ...update,
      version: '1.0.3',
      url: 'https://chatvardage.xyz/downloads/android/chatvardage-1.0.3.apk',
      fileName: 'chatvardage-1.0.3.apk',
      fileSize: 999,
      checksum: 'd'.repeat(64),
    });
    expect(renewed.platforms[0]).toMatchObject({
      fileName: 'chatvardage-1.0.3.apk',
      fileSize: 999,
      checksum: `sha256:${'d'.repeat(64)}`,
    });
  });

  it('accepte un lien de boutique sans fichier direct', () => {
    const next = applyRelease(
      { platforms: [] },
      {
        platform: 'ios',
        version: '1.0.0',
        url: 'https://testflight.apple.com/join/abc123',
      },
    );
    expect(next.platforms).toHaveLength(1);
  });

  it.each([
    [{ platform: 'beos' }],
    [{ version: 'x' }],
    [{ version: '1.0.0truc' }],
    [{ version: '1.0.0\n' }],
    [{ url: 'http://chatvardage.xyz/a.apk' }],
    [{ url: 'https://evil.example/a.apk' }],
    [{ url: 'https://u:p@chatvardage.xyz/a.apk' }],
    [{ url: 'https://chatvardage.xyz:8443/a.apk' }],
    [{ url: 'https://chatvardage.xyz/downloads/android/chatvardage-1.0.2.zip' }],
    [{ fileName: 'chatvardage-1.0.2.zip' }],
    [{ fileName: '../chatvardage.apk' }],
    [{ fileName: 'build.bin' }],
  ])('refuse les paramètres invalides %j', (patch) => {
    expect(() => applyRelease(base, { ...update, ...patch })).toThrow();
  });

  it('calcule le SHA-256 d’un fichier', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'cv-'));
    const file = join(dir, 'a.txt');
    await writeFile(file, 'abc');
    expect(await sha256File(file)).toBe(
      'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
    );
  });
});
