import { mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { applyRelease, formatOf, isValidDate, sha256File } from '../scripts/ajouter-release.mjs';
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
        installSteps: ['Lancer l’installateur.'],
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
        installSteps: ['Installer TestFlight.'],
      },
    );
    expect(next.platforms).toHaveLength(1);
    expect(next.platforms[0]).toMatchObject({ installFormat: 'testflight' });
  });

  describe('instructions d’installation', () => {
    const linux = {
      updatedAt: '2026-01-01T00:00:00Z',
      platforms: [
        {
          platform: 'linux',
          status: 'coming_soon',
          installFormat: 'appimage',
          installSteps: ['chmod +x Chatvardage.AppImage', './Chatvardage.AppImage'],
          restrictions: ['FUSE requis pour un AppImage.'],
        },
      ],
    };
    const deb = {
      platform: 'linux',
      version: '2.1.0',
      url: 'https://chatvardage.xyz/downloads/linux/chatvardage_2.1.0_amd64.deb',
    };

    it('conserve instructions et restrictions quand le format ne change pas', () => {
      const next = applyRelease(linux, {
        ...deb,
        url: 'https://chatvardage.xyz/downloads/linux/Chatvardage-2.1.0.AppImage',
      });
      expect(next.platforms[0]).toMatchObject({
        installFormat: 'appimage',
        installSteps: ['chmod +x Chatvardage.AppImage', './Chatvardage.AppImage'],
        restrictions: ['FUSE requis pour un AppImage.'],
      });
    });

    it('refuse un changement de format sans nouvelles instructions (AppImage vers .deb)', () => {
      expect(() => applyRelease(linux, deb)).toThrow(/appimage → deb/);
    });

    it('remplace les instructions et efface les restrictions périmées au changement de format', () => {
      const next = applyRelease(linux, {
        ...deb,
        installSteps: ['sudo apt install ./chatvardage_2.1.0_amd64.deb'],
      });
      expect(next.platforms[0]).toMatchObject({
        installFormat: 'deb',
        installSteps: ['sudo apt install ./chatvardage_2.1.0_amd64.deb'],
        restrictions: [],
      });
    });

    it('refuse le passage d’un APK à un lien Play Store sans nouvelles instructions', () => {
      const android = {
        platforms: [
          {
            platform: 'android',
            installFormat: 'apk',
            installSteps: ['Autoriser les sources inconnues.'],
            restrictions: ['Play Protect.'],
          },
        ],
      };
      const store = {
        platform: 'android',
        version: '1.1.0',
        url: 'https://play.google.com/store/apps/details?id=ca.chatvardage.mobile',
      };
      expect(() => applyRelease(android, store)).toThrow(/apk → playstore/);
      const next = applyRelease(android, {
        ...store,
        installSteps: ['Ouvrir la fiche Play Store et toucher Installer.'],
      });
      expect(next.platforms[0]).toMatchObject({ installFormat: 'playstore', restrictions: [] });
    });

    it('permet de remplacer les restrictions ou de les vider explicitement', () => {
      const same = {
        ...deb,
        url: 'https://chatvardage.xyz/downloads/linux/Chatvardage-2.1.0.AppImage',
      };
      expect(
        applyRelease(linux, { ...same, restrictions: ['Nouvelle note.'] }).platforms[0],
      ).toMatchObject({ restrictions: ['Nouvelle note.'] });
      expect(applyRelease(linux, { ...same, restrictions: [] }).platforms[0]).toMatchObject({
        restrictions: [],
      });
    });

    it('distingue TestFlight, App Store et Play Store', () => {
      expect(formatOf('https://testflight.apple.com/join/abc')).toBe('testflight');
      expect(formatOf('https://apps.apple.com/ca/app/chatvardage/id1')).toBe('appstore');
      expect(formatOf('https://play.google.com/store/apps/details?id=x')).toBe('playstore');
      expect(formatOf('https://chatvardage.xyz/downloads/android/a.APK')).toBe('apk');
      expect(formatOf('https://dev.chatvardage.xyz/downloads/linux/a.AppImage')).toBe('appimage');
    });

    it('refuse le passage de TestFlight à l’App Store sans nouvelles instructions', () => {
      const ios = {
        platforms: [
          {
            platform: 'ios',
            installFormat: 'testflight',
            installSteps: ['Installer TestFlight puis ouvrir le lien d’invitation.'],
            restrictions: ['La version de test expire après 90 jours.'],
          },
        ],
      };
      const store = {
        platform: 'ios',
        version: '1.0.0',
        url: 'https://apps.apple.com/ca/app/chatvardage/id1',
      };
      expect(() => applyRelease(ios, store)).toThrow(/testflight → appstore/);
      const next = applyRelease(ios, {
        ...store,
        installSteps: ['Ouvrir la fiche App Store et toucher Obtenir.'],
      });
      expect(next.platforms[0]).toMatchObject({ installFormat: 'appstore', restrictions: [] });
    });

    it('exige des instructions quand aucune n’existe', () => {
      expect(() => applyRelease({ platforms: [] }, { ...deb })).toThrow(/Aucune instruction/);
    });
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
    [{ url: 'https://dev.chatvardage.xyz/downloads/android/chatvardage-1.0.2.zip' }],
    [{ fileName: 'chatvardage-1.0.2.zip' }],
    [{ fileName: '../chatvardage.apk' }],
    [{ fileName: 'build.bin' }],
  ])('refuse les paramètres invalides %j', (patch) => {
    expect(() => applyRelease(base, { ...update, ...patch })).toThrow();
  });

  it.each([['20/10/2026'], ['2026-13-01'], ['2026-02-30'], ['2026-1-5'], ['demain'], ['']])(
    'refuse la date invalide %j avant toute écriture',
    (releaseDate) => {
      expect(() => applyRelease(base, { ...update, releaseDate })).toThrow(/--date invalide/);
    },
  );

  it('accepte une date réelle au format AAAA-MM-JJ', () => {
    expect(isValidDate('2026-10-20')).toBe(true);
    expect(isValidDate('2028-02-29')).toBe(true);
    expect(isValidDate('2027-02-29')).toBe(false);
    const next = applyRelease(base, { ...update, releaseDate: '2026-10-20' });
    expect(next.platforms[0]).toMatchObject({ releaseDate: '2026-10-20' });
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
