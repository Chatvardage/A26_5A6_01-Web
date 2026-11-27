import { parseManifest } from '../src/lib/manifest';

const validAndroid = {
  platform: 'android',
  status: 'available',
  version: '1.0.2',
  releaseDate: '2026-10-20',
  url: 'https://chatvardage.xyz/downloads/android/chatvardage-1.0.2.apk',
  fileName: 'chatvardage-1.0.2.apk',
  fileSize: 48234567,
  checksum: `sha256:${'a'.repeat(64)}`,
  architecture: 'universal',
  installSteps: ['Télécharger'],
  restrictions: ['Play Protect'],
};

describe('parseManifest', () => {
  it('accepte une entrée disponible complète', () => {
    const { releases, issues } = parseManifest({ platforms: [validAndroid] });
    expect(issues).toEqual([]);
    expect(releases[0]).toMatchObject({
      platform: 'android',
      status: 'available',
      version: '1.0.2',
    });
  });

  it('accepte un build hébergé sur la page de dev', () => {
    const { releases, issues } = parseManifest({
      platforms: [
        {
          ...validAndroid,
          url: 'https://dev.chatvardage.xyz/downloads/android/Chatvardage-Dev-android-1.3.0.apk',
        },
      ],
    });
    expect(issues).toEqual([]);
    expect(releases[0]).toMatchObject({ platform: 'android', status: 'available' });
  });

  it('accepte un lien de boutique sans extension de fichier', () => {
    const { releases, issues } = parseManifest({
      platforms: [
        {
          platform: 'ios',
          status: 'available',
          version: '1.0.0',
          releaseDate: '2026-10-20',
          url: 'https://testflight.apple.com/join/abc123',
          installSteps: ['Installer TestFlight'],
        },
      ],
    });
    expect(issues).toEqual([]);
    expect(releases[0]?.status).toBe('available');
  });

  it('accepte une entrée coming_soon minimale', () => {
    const { releases } = parseManifest({ platforms: [{ platform: 'ios', status: 'coming_soon' }] });
    expect(releases).toEqual([
      {
        platform: 'ios',
        status: 'coming_soon',
        architecture: undefined,
        minOsVersion: undefined,
        installSteps: [],
        restrictions: [],
      },
    ]);
  });

  it.each([
    ['url non HTTPS', { url: 'http://exemple.test/a.apk' }],
    ['url absente', { url: undefined }],
    ['hôte non autorisé', { url: 'https://evil.example/a.apk' }],
    ['hôte déguisé', { url: 'https://chatvardage.xyz.evil.example/a.apk' }],
    ['identifiants dans l’url', { url: 'https://chatvardage.xyz@evil.example/a.apk' }],
    ['url en .zip sur notre hôte', { url: 'https://chatvardage.xyz/downloads/android/a.zip' }],
    [
      'url en .zip sur l’hôte de dev',
      { url: 'https://dev.chatvardage.xyz/downloads/android/a.zip' },
    ],
    ['sous-domaine non autorisé', { url: 'https://autre.chatvardage.xyz/a.apk' }],
    ['fileName en .zip', { fileName: 'chatvardage-1.0.2.zip' }],
    ['fileName sans extension', { fileName: 'build.bin' }],
    ['port non standard', { url: 'https://chatvardage.xyz:8443/a.apk' }],
    ['url javascript', { url: 'javascript:alert(1)' }],
    ['url illisible', { url: 'pas une url' }],
    ['version invalide', { version: 'abc' }],
    ['date invalide', { releaseDate: 'demain' }],
    ['checksum invalide', { checksum: 'sha256:123' }],
    ['taille invalide', { fileSize: -4 }],
    ['étapes manquantes', { installSteps: [] }],
  ])('dégrade en coming_soon (%s), sans lien', (_name, patch) => {
    const { releases, issues } = parseManifest({ platforms: [{ ...validAndroid, ...patch }] });
    expect(releases[0]?.status).toBe('coming_soon');
    expect(releases[0]).not.toHaveProperty('url');
    expect(issues).toHaveLength(1);
  });

  it('ignore les plateformes inconnues et les doublons, sans planter', () => {
    const { releases, issues } = parseManifest({
      platforms: [null, 42, { platform: 'beos' }, validAndroid, validAndroid],
    });
    expect(releases).toHaveLength(1);
    expect(issues).toHaveLength(4);
  });

  it('trie les plateformes dans un ordre stable', () => {
    const { releases } = parseManifest({
      platforms: [
        { platform: 'linux', status: 'coming_soon' },
        { platform: 'android', status: 'coming_soon' },
      ],
    });
    expect(releases.map((r) => r.platform)).toEqual(['android', 'linux']);
  });

  it('traite un statut inconnu comme coming_soon', () => {
    const { releases, issues } = parseManifest({ platforms: [{ platform: 'linux', status: 'x' }] });
    expect(releases[0]?.status).toBe('coming_soon');
    expect(issues).toHaveLength(1);
  });

  it.each([[null], ['texte'], [{}], [{ platforms: 'non' }]])(
    'renvoie un manifeste vide si la racine est illisible (%j)',
    (raw) => {
      expect(parseManifest(raw)).toEqual({ releases: [], issues: ['manifeste illisible'] });
    },
  );
});
