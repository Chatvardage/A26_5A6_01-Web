function creerRelecturePreferences({
  lire,
  appliquer,
  peutLire,
  signalerErreur,
}) {
  let relecture = null;
  let autreDemandee = false;
  let ecrituresReussies = 0;
  let ecrituresEnCours = 0;
  let relireApresEcriture = false;

  async function boucler() {
    do {
      autreDemandee = false;
      const avant = ecrituresReussies;
      try {
        const config = await lire();
        if (ecrituresEnCours > 0) {
          relireApresEcriture = true;
        } else if (avant !== ecrituresReussies) {
          autreDemandee = true;
        } else if (peutLire()) {
          appliquer(config);
        }
      } catch (erreur) {
        signalerErreur(erreur);
      }
    } while (autreDemandee && peutLire());
  }

  function relire() {
    if (!peutLire()) return Promise.resolve();
    if (relecture) {
      autreDemandee = true;
      return relecture;
    }
    relecture = boucler().finally(() => {
      relecture = null;
    });
    return relecture;
  }

  async function ecrire(envoyer) {
    ecrituresEnCours += 1;
    try {
      const config = await envoyer();
      ecrituresReussies += 1;
      return config;
    } finally {
      ecrituresEnCours -= 1;
      if (ecrituresEnCours === 0 && relireApresEcriture) {
        relireApresEcriture = false;
        void relire();
      }
    }
  }

  return { relire, ecrire };
}

module.exports = { creerRelecturePreferences };
