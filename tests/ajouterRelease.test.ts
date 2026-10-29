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
    const next = applyRelease({ platforms: [] }, { ...update, platform: 'linux' });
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
