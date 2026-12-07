'use strict';

const CLE_INSCRIPTION = 'chatvardage.inscription';

function langueNavigateur(langues, supportees, parDefaut) {
  const principale = (code) => code.split('-')[0];
  for (const langue of langues ?? []) {
    const etiquette = String(langue).trim().replace(/_/g, '-').toLowerCase();
    const trouvee =
      supportees.find((code) => code.toLowerCase() === etiquette) ??
      supportees.find((code) => principale(code.toLowerCase()) === principale(etiquette));
    if (trouvee) return trouvee;
  }
  return parDefaut;
}

function themeNavigateur(correspond) {
  return correspond('(prefers-color-scheme: light)') ? 'clair' : 'sombre';
}

function preferencesNavigateur({ supportees, parDefaut, fenetre = window }) {
  return {
    langue: langueNavigateur(
      fenetre.navigator?.languages?.length
        ? fenetre.navigator.languages
        : [fenetre.navigator?.language],
      supportees,
      parDefaut,
    ),
    theme: themeNavigateur((requete) => fenetre.matchMedia?.(requete).matches ?? false),
  };
}

function stockage(fenetre) {
  try {
    return fenetre.localStorage;
  } catch {
    return null;
  }
}

function memoriserInscription(fenetre, courriel, preferences) {
  if (typeof courriel !== 'string' || !courriel.trim()) return;
  try {
    stockage(fenetre)?.setItem(
      CLE_INSCRIPTION,
      JSON.stringify({
        courriel: courriel.trim().toLowerCase(),
        langue: preferences.langue,
        theme: preferences.theme,
      }),
    );
  } catch {
    return;
  }
}

function prendreInscription(fenetre, courriel) {
  const memoire = stockage(fenetre);
  try {
    const inscription = JSON.parse(memoire?.getItem(CLE_INSCRIPTION) ?? 'null');
    if (
      !inscription ||
      typeof courriel !== 'string' ||
      inscription.courriel !== courriel.trim().toLowerCase()
    )
      return null;
    memoire?.removeItem(CLE_INSCRIPTION);
    return { langue: inscription.langue, theme: inscription.theme };
  } catch {
    memoire?.removeItem(CLE_INSCRIPTION);
    return null;
  }
}

function appliquerAuxNouveauxComptes({ envelopperCanal, invoquer, etat, fenetre = window }) {
  const appliquer = async (resultat) => {
    const preferences = prendreInscription(fenetre, resultat?.utilisateur?.courriel);
    if (preferences) {
      await invoquer('preferences:modifier', preferences).catch((erreur) => {
        console.error('[preferences] premières préférences :', erreur);
      });
    }
    return resultat;
  };

  envelopperCanal('session:inscription', (action) => async (donnees) => {
    memoriserInscription(fenetre, donnees?.courriel, {
      langue: etat.langueActuelle,
      theme: etat.themeActuel,
    });
    let resultat;
    try {
      resultat = await action(donnees);
    } catch (erreur) {
      stockage(fenetre)?.removeItem(CLE_INSCRIPTION);
      throw erreur;
    }
    return appliquer(resultat);
  });
  envelopperCanal(
    'session:authentifier',
    (action) => async (donnees) => appliquer(await action(donnees)),
  );
}

module.exports = {
  CLE_INSCRIPTION,
  appliquerAuxNouveauxComptes,
  langueNavigateur,
  preferencesNavigateur,
  prendreInscription,
  memoriserInscription,
  themeNavigateur,
};
