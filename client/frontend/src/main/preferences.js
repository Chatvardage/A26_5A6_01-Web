const { app, Menu } = require('electron');
const {
  LANGUE_PAR_DEFAUT,
  LANGUES_SUPPORTEES,
  dictionnairesPour,
  descriptionsLangues,
} = require('../i18n/i18n.js');
const {
  etat,
  THEME_PAR_DEFAUT,
  MODES_NOTIFICATION,
  envoyerVersRenderer,
} = require('./contexte');
const { chatGateway } = require('./gateway');
const { exposerCanal } = require('./securite');
const { buildMenu } = require('./menu');
const { couleurFondFenetre } = require('./fenetre');
const {
  estThemeSupporte,
  sontCouleursPersoAcceptees,
  themeComplet,
  themeCompletConversation,
  catalogueThemes,
  apercuCouleurs,
  lireApparenceLocale,
  ecrireApparenceLocale,
} = require('./apparence');
const { creerRelecturePreferences } = require('./relecture-preferences');

const apparenceLocale = lireApparenceLocale(app.getPath('userData'));
etat.themeActuel = apparenceLocale.theme;
etat.couleursPersoActuelles = apparenceLocale.couleursPerso;

function preferencesCourantes() {
  return {
    theme: etat.themeActuel,
    couleursPerso: etat.couleursPersoActuelles,
    langue: etat.langueActuelle,
    modeNotification: etat.modeNotificationActuel,
    alias: etat.aliasActuel,
    avatar: etat.avatarActuel,
  };
}

function diffuserPreferences() {
  envoyerVersRenderer('preferences:change', preferencesCourantes());
}

function appliquerApparence(donnees) {
  const avant = JSON.stringify([etat.themeActuel, etat.couleursPersoActuelles]);
  if (estThemeSupporte(donnees.theme)) etat.themeActuel = donnees.theme;
  if (
    'couleursPerso' in donnees &&
    sontCouleursPersoAcceptees(donnees.couleursPerso)
  ) {
    etat.couleursPersoActuelles = donnees.couleursPerso;
  }
  if (
    avant === JSON.stringify([etat.themeActuel, etat.couleursPersoActuelles])
  ) {
    return;
  }
  if (etat.mainWindow && !etat.mainWindow.isDestroyed()) {
    etat.mainWindow.setBackgroundColor(couleurFondFenetre());
  }
  ecrireApparenceLocale(app.getPath('userData'), {
    theme: etat.themeActuel,
    couleursPerso: etat.couleursPersoActuelles,
  });
}

function appliquerPreferencesLocales(donnees) {
  const avant = JSON.stringify(preferencesCourantes());
  appliquerApparence(donnees);
  if (
    LANGUES_SUPPORTEES.includes(donnees.langue) &&
    donnees.langue !== etat.langueActuelle
  ) {
    etat.langueActuelle = donnees.langue;
    Menu.setApplicationMenu(buildMenu());
  }
  if (MODES_NOTIFICATION.includes(donnees.modeNotification)) {
    etat.modeNotificationActuel = donnees.modeNotification;
  }
  if ('alias' in donnees) etat.aliasActuel = donnees.alias || null;
  if ('avatar' in donnees) etat.avatarActuel = donnees.avatar || null;
  if (JSON.stringify(preferencesCourantes()) !== avant) diffuserPreferences();
  return preferencesCourantes();
}

const synchronisation = creerRelecturePreferences({
  lire: () => chatGateway.configObtenir(),
  appliquer: appliquerPreferencesLocales,
  peutLire: () => Boolean(chatGateway.obtenirUtilisateurConnecte()),
  signalerErreur: (erreur) => {
    console.error(
      '[preferences] chargement depuis le serveur impossible :',
      erreur
    );
  },
});

function synchroniserPreferencesDepuisServeur() {
  return synchronisation.relire();
}

chatGateway.on('synchronisation-requise', () => {
  void synchroniserPreferencesDepuisServeur();
});
chatGateway.on('preferences-modifiees', () => {
  void synchroniserPreferencesDepuisServeur();
});
app.on('browser-window-focus', () => {
  void synchroniserPreferencesDepuisServeur();
});

async function apresOuvertureSession(resultat) {
  if (resultat) {
    chatGateway.chargerServeurs().catch((erreur) => {
      console.error('[serveurs] inscription au serveur par défaut :', erreur);
    });
    await synchroniserPreferencesDepuisServeur();
  }
  return resultat;
}

function apresOuvertureSessionAvecLangueChoisie(langue) {
  return async (resultat) => {
    await apresOuvertureSession(resultat);
    if (resultat) etat.langueChoisieAvantConnexion = null;
    if (resultat && LANGUES_SUPPORTEES.includes(langue)) {
      try {
        await enregistrerPreferences({ langue });
      } catch (erreur) {
        appliquerPreferencesLocales({ langue });
        console.error('[preferences] enregistrement de la langue :', erreur);
      }
    }
    return resultat;
  };
}

async function enregistrerPreferences(donnees) {
  if (!chatGateway.obtenirUtilisateurConnecte()) {
    return appliquerPreferencesLocales(donnees);
  }
  return appliquerPreferencesLocales(
    await synchronisation.ecrire(() => chatGateway.configModifier(donnees))
  );
}

function persisterPreferenceEnArrierePlan(donnees) {
  if (!chatGateway.obtenirUtilisateurConnecte()) return;
  synchronisation
    .ecrire(() => chatGateway.configModifier(donnees))
    .catch((erreur) => {
      console.error('[preferences] enregistrement impossible :', erreur);
    });
}

chatGateway.on('profil-soi', (config) => {
  appliquerPreferencesLocales({ alias: config.alias, avatar: config.avatar });
});
exposerCanal('config:obtenir', () => chatGateway.configObtenir());
exposerCanal('config:modifier', async (donnees) => {
  const config = await synchronisation.ecrire(() =>
    chatGateway.configModifier(donnees)
  );
  appliquerPreferencesLocales(config);
  return config;
});
exposerCanal('preferences:obtenir', () => preferencesCourantes());
exposerCanal('preferences:modifier', (donnees) =>
  enregistrerPreferences(donnees)
);

exposerCanal('langue:obtenir', () => etat.langueActuelle);
exposerCanal('langue:definir', ({ langue }) => {
  if (LANGUES_SUPPORTEES.includes(langue)) {
    if (!chatGateway.obtenirUtilisateurConnecte()) {
      etat.langueChoisieAvantConnexion = langue;
    }
    appliquerPreferencesLocales({ langue });
    persisterPreferenceEnArrierePlan({ langue });
  }
  return etat.langueActuelle;
});
exposerCanal('i18n:dictionnaires', ({ langue }) =>
  dictionnairesPour(langue ?? etat.langueActuelle)
);
exposerCanal('i18n:langue-par-defaut', () => LANGUE_PAR_DEFAUT);
exposerCanal('i18n:langues', () => descriptionsLangues());

exposerCanal('theme:obtenir', () => etat.themeActuel);
exposerCanal('theme:catalogue', () => catalogueThemes());
exposerCanal('theme:apercu', ({ couleursPerso }) =>
  apercuCouleurs(couleursPerso)
);
exposerCanal('theme:resoudre', ({ theme, couleursPerso }) =>
  themeCompletConversation(theme, couleursPerso)
);
exposerCanal('theme:obtenir-complet', () =>
  themeComplet(etat.themeActuel, etat.couleursPersoActuelles)
);
exposerCanal('theme:definir', ({ theme, couleursPerso }) => {
  const donnees = {};
  if (theme !== undefined) donnees.theme = theme;
  if (couleursPerso !== undefined) donnees.couleursPerso = couleursPerso;
  const valide =
    Object.keys(donnees).length > 0 &&
    (theme === undefined || estThemeSupporte(theme)) &&
    (couleursPerso === undefined || sontCouleursPersoAcceptees(couleursPerso));
  if (valide) {
    appliquerPreferencesLocales(donnees);
    persisterPreferenceEnArrierePlan(donnees);
  }
  return etat.themeActuel;
});
exposerCanal('theme:par-defaut', () => THEME_PAR_DEFAUT);

module.exports = {
  apresOuvertureSession,
  apresOuvertureSessionAvecLangueChoisie,
};
