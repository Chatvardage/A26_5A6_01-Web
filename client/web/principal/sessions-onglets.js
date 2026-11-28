'use strict';

const { CLE_SESSION } = require('./stockage-session');

const VERROU_SESSION = 'chatvardage-session';

function idDuJeton(jeton) {
  try {
    const charge = jeton.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(charge)).sub ?? null;
  } catch {
    return null;
  }
}

function avecVerrou(action) {
  const verrous = globalThis.navigator?.locks;
  return verrous ? verrous.request(VERROU_SESSION, action) : Promise.resolve().then(action);
}

function coordonnerSessions(
  gateway,
  { fenetre = window, quandAutreCompte, quandDeconnecte, quandConnecte } = {},
) {
  const charger = gateway.chargerSessionPersiste;
  const sauvegarder = gateway.sauvegarderSessionPersiste;
  let refreshConnu = null;
  let verrouDetenu = false;

  gateway.chargerSessionPersiste = () => {
    const session = charger();
    refreshConnu = session?.refreshToken ?? null;
    return session;
  };

  gateway.sauvegarderSessionPersiste = (session) => {
    if (!session) {
      const stockee = charger();
      if (stockee && stockee.refreshToken !== refreshConnu) {
        refreshConnu = null;
        return;
      }
    }
    refreshConnu = session?.refreshToken ?? null;
    sauvegarder(session);
  };

  const memeCompte = (session) => {
    const id = gateway.utilisateurConnecte?.id ?? idDuJeton(gateway.jeton ?? '');
    return Boolean(id) && idDuJeton(session.jeton) === id;
  };

  const adopter = (session) => {
    refreshConnu = session.refreshToken;
    gateway.jeton = session.jeton;
    gateway.refreshToken = session.refreshToken;
    if (gateway.utilisateurConnecte) gateway.connecterSocket();
  };

  const reprendreSiPlusRecente = (refreshConnuIci) => {
    const stockee = charger();
    if (stockee?.refreshToken && stockee.refreshToken !== refreshConnuIci && memeCompte(stockee)) {
      adopter(stockee);
      return true;
    }
    return false;
  };

  const renouveler = gateway.renouvelerSession.bind(gateway);
  gateway.renouvelerSession = function renouvelerSession(options) {
    if (verrouDetenu) return renouveler(options);
    if (this.renouvellementEnCours) return this.renouvellementEnCours;
    const refreshAvant = this.refreshToken;
    const promesse = avecVerrou(async () => {
      if (reprendreSiPlusRecente(refreshAvant)) return undefined;
      this.renouvellementEnCours = null;
      return renouveler(options);
    }).finally(() => {
      if (this.renouvellementEnCours === promesse) this.renouvellementEnCours = null;
    });
    this.renouvellementEnCours = promesse;
    return promesse;
  };

  const sousVerrou = (nom, condition = () => true) => {
    const original = gateway[nom].bind(gateway);
    gateway[nom] = async function rotation(...arguments_) {
      if (!condition(...arguments_)) return original(...arguments_);
      if (this.renouvellementEnCours) await this.renouvellementEnCours;
      return avecVerrou(async () => {
        verrouDetenu = true;
        try {
          reprendreSiPlusRecente(gateway.refreshToken);
          return await original(...arguments_);
        } finally {
          verrouDetenu = false;
        }
      });
    };
  };
  sousVerrou('profilModifierCompte', (donnees) => donnees?.motDePasse !== undefined);
  sousVerrou('deconnexionAutres');

  fenetre.addEventListener('storage', (evenement) => {
    if (evenement.key !== CLE_SESSION) return;
    const session = charger();
    if (!gateway.utilisateurConnecte) {
      if (session) quandConnecte?.();
      return;
    }
    if (!session) {
      quandDeconnecte?.();
      return;
    }
    if (!memeCompte(session)) {
      quandAutreCompte?.();
      return;
    }
    if (session.refreshToken !== gateway.refreshToken) adopter(session);
  });
}

module.exports = { coordonnerSessions, idDuJeton };
