import { createRequire } from 'node:module';

const exiger = createRequire(import.meta.url);

describe('processus principal web', () => {
  it('relaie les canaux et les événements comme ipcMain', async () => {
    const securite = exiger('../client/web/principal/securite.js');
    securite.exposerCanal('essai:doubler', ({ n }: { n: number }) => n * 2);
    expect(await securite.invoquer('essai:doubler', { n: 4 })).toBe(8);
    await expect(securite.invoquer('essai:inconnu')).rejects.toThrow('Canal inconnu');

    const recus: unknown[] = [];
    const retirer = securite.ecouter('essai:evenement', (donnees: unknown) => recus.push(donnees));
    securite.envoyer('essai:evenement', 1);
    retirer();
    securite.envoyer('essai:evenement', 2);
    securite.ecouter('essai:evenement', (donnees: unknown) => recus.push(donnees));
    securite.oublierEcouteurs();
    securite.envoyer('essai:evenement', 3);
    expect(recus).toEqual([1]);
  });

  it('copie les données reçues des pages', async () => {
    const securite = exiger('../client/web/principal/securite.js');
    let recu: { liste: number[] } | null = null;
    securite.exposerCanal('essai:copie', (donnees: { liste: number[] }) => {
      recu = donnees;
    });
    const envoye = { liste: [1] };
    await securite.invoquer('essai:copie', envoye);
    envoye.liste.push(2);
    expect(recu).toEqual({ liste: [1] });
  });

  it('persiste la session dans le stockage local et rejette une session invalide', () => {
    const stockage = exiger('../client/web/principal/stockage-session.js');
    stockage.sauvegarderSessionPersiste({ jeton: 'a', refreshToken: 'b' });
    expect(stockage.chargerSessionPersiste()).toEqual({ jeton: 'a', refreshToken: 'b' });
    localStorage.setItem(stockage.CLE_SESSION, JSON.stringify({ jeton: '' }));
    expect(stockage.chargerSessionPersiste()).toBeNull();
    localStorage.setItem(stockage.CLE_SESSION, '{');
    expect(stockage.chargerSessionPersiste()).toBeNull();
    stockage.sauvegarderSessionPersiste(null);
    expect(localStorage.getItem(stockage.CLE_SESSION)).toBeNull();
  });
});
