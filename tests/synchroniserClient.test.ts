import { estFichierDeTest } from '../scripts/synchroniser-client.mjs';

describe('synchronisation du client Frontend', () => {
  it('écarte les tests et leurs aides, garde le code de l’application', () => {
    expect(estFichierDeTest('profil.chargement.test.ts')).toBe(true);
    expect(estFichierDeTest('textes-restants.aide-test.ts')).toBe(true);
    expect(estFichierDeTest('carte.spec.tsx')).toBe(true);
    expect(estFichierDeTest('audio-messages.js')).toBe(false);
    expect(estFichierDeTest('SelecteurLangue.tsx')).toBe(false);
  });
});
