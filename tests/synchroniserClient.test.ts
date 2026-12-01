import { readFileSync } from 'node:fs';
import {
  CHEMINS_COPIES,
  estFichierDeTest,
  versionsDifferentes,
} from '../scripts/synchroniser-client.mjs';

describe('synchronisation du client Frontend', () => {
  it('écarte les tests et leurs aides, garde le code de l’application', () => {
    expect(estFichierDeTest('profil.chargement.test.ts')).toBe(true);
    expect(estFichierDeTest('textes-restants.aide-test.ts')).toBe(true);
    expect(estFichierDeTest('carte.spec.tsx')).toBe(true);
    expect(estFichierDeTest('audio-messages.js')).toBe(false);
    expect(estFichierDeTest('SelecteurLangue.tsx')).toBe(false);
  });

  it('copie les accessoires et le modèle des filtres vidéo', () => {
    expect(CHEMINS_COPIES).toEqual(expect.arrayContaining(['assets/filtres', 'assets/modeles']));
  });

  it('exige la même version de MediaPipe que le Frontend', () => {
    expect(
      versionsDifferentes(
        { devDependencies: { '@mediapipe/tasks-vision': '1.2.3' } },
        { dependencies: { '@mediapipe/tasks-vision': '1.2.3' } },
      ),
    ).toEqual([]);
    expect(
      versionsDifferentes({ dependencies: { '@mediapipe/tasks-vision': '1.3.0' } }, {}),
    ).toEqual(['@mediapipe/tasks-vision : Frontend 1.3.0, Web absent']);
    expect(
      versionsDifferentes({}, { dependencies: { '@mediapipe/tasks-vision': '1.2.3' } }),
    ).toEqual(['@mediapipe/tasks-vision : Frontend absent, Web 1.2.3']);
    const web = JSON.parse(readFileSync('package.json', 'utf8'));
    expect(web.dependencies['@mediapipe/tasks-vision']).toMatch(/^\d+\.\d+\.\d+$/);
  });
});
