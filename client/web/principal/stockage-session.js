'use strict';

const CLE_SESSION = 'chatvardage.session';

function stockage() {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function chargerSessionPersiste() {
  try {
    const brut = stockage()?.getItem(CLE_SESSION);
    if (!brut) return null;
    const session = JSON.parse(brut);
    if (
      typeof session?.jeton !== 'string' ||
      !session.jeton ||
      (session.refreshToken !== null && typeof session.refreshToken !== 'string')
    )
      return null;
    return { jeton: session.jeton, refreshToken: session.refreshToken };
  } catch {
    return null;
  }
}

function sauvegarderSessionPersiste(session) {
  try {
    if (session) {
      stockage()?.setItem(
        CLE_SESSION,
        JSON.stringify({
          jeton: session.jeton,
          refreshToken: session.refreshToken ?? null,
        }),
      );
    } else {
      stockage()?.removeItem(CLE_SESSION);
    }
  } catch (erreur) {
    console.error('[Chatvardage] persistance de session impossible :', erreur);
  }
}

module.exports = {
  CLE_SESSION,
  chargerSessionPersiste,
  sauvegarderSessionPersiste,
};
