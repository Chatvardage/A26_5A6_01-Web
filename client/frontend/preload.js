const { contextBridge, ipcRenderer } = require('electron');

const SVG_NS = 'http://www.w3.org/2000/svg';
const ICONES_FENETRE = {
  reduire: 'M2 6h8',
  agrandir: 'M2.5 2.5h7v7h-7z',
  restaurer: 'M4 2h6v6M2 4h6v6H2z',
  fermer: 'M2.5 2.5l7 7M9.5 2.5l-7 7',
};

function creerIconeFenetre(nom) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 12 12');
  svg.setAttribute('aria-hidden', 'true');
  const trace = document.createElementNS(SVG_NS, 'path');
  trace.setAttribute('d', ICONES_FENETRE[nom]);
  svg.appendChild(trace);
  return svg;
}

const LIBELLES_FENETRE_PAR_DEFAUT = {
  reduire: 'Réduire',
  agrandir: 'Agrandir',
  restaurer: 'Restaurer',
  fermer: 'Fermer',
};
const CLES_LIBELLES_FENETRE = {
  reduire: 'minimize',
  agrandir: 'maximize',
  restaurer: 'restore',
  fermer: 'close',
};

async function traduireLibellesFenetre(langueConnue) {
  try {
    const langue = langueConnue ?? (await ipcRenderer.invoke('langue:obtenir'));
    const dictionnaires = await ipcRenderer.invoke('i18n:dictionnaires', {
      langue,
    });
    const traductions = {
      ...dictionnaires?.fr?.titlebar,
      ...dictionnaires?.[langue]?.titlebar,
    };
    return {
      langue,
      libelles: Object.fromEntries(
        Object.entries(CLES_LIBELLES_FENETRE).map(([nom, cle]) => [
          nom,
          traductions[cle] ?? LIBELLES_FENETRE_PAR_DEFAUT[nom],
        ])
      ),
    };
  } catch {
    return { langue: null, libelles: LIBELLES_FENETRE_PAR_DEFAUT };
  }
}

function definirLibelle(bouton, libelle) {
  bouton.setAttribute('aria-label', libelle);
  bouton.title = libelle;
}

function creerBoutonFenetre(nom, libelle, canal) {
  const bouton = document.createElement('button');
  bouton.type = 'button';
  bouton.className = `app-titlebar-btn app-titlebar-btn--${nom}`;
  definirLibelle(bouton, libelle);
  bouton.appendChild(creerIconeFenetre(nom));
  bouton.addEventListener('click', () => ipcRenderer.invoke(canal));
  return bouton;
}

const dansSuperposition = window.top !== window;

window.addEventListener('DOMContentLoaded', () => {
  if (dansSuperposition) {
    document.documentElement.classList.add('dans-superposition');
    return;
  }
  if (document.querySelector('.app-titlebar')) return;
  const barre = document.createElement('div');
  barre.className = 'app-titlebar';
  const titre = document.createElement('span');
  titre.className = 'app-titlebar-title';
  titre.textContent = 'Chatvardage';
  barre.appendChild(titre);

  if (process.platform === 'darwin') {
    document.documentElement.classList.add('platform-darwin');
  } else {
    const boutons = document.createElement('div');
    boutons.className = 'app-titlebar-controls';
    let libelles = LIBELLES_FENETRE_PAR_DEFAUT;
    let maximiseeCourante = false;
    const reduire = creerBoutonFenetre(
      'reduire',
      libelles.reduire,
      'fenetre:reduire'
    );
    const agrandir = creerBoutonFenetre(
      'agrandir',
      libelles.agrandir,
      'fenetre:agrandir'
    );
    const fermer = creerBoutonFenetre(
      'fermer',
      libelles.fermer,
      'fenetre:fermer'
    );
    const afficherMaximisee = (maximisee) => {
      maximiseeCourante = maximisee;
      const etatBouton = maximisee ? 'restaurer' : 'agrandir';
      agrandir.replaceChildren(creerIconeFenetre(etatBouton));
      definirLibelle(agrandir, libelles[etatBouton]);
    };
    let demandeLibelles = 0;
    let langueDemandee = null;
    const retraduire = (langue) => {
      const demande = ++demandeLibelles;
      langueDemandee = langue ?? null;
      traduireLibellesFenetre(langue).then((traduits) => {
        if (demande !== demandeLibelles) return;
        langueDemandee = traduits.langue;
        libelles = traduits.libelles;
        definirLibelle(reduire, libelles.reduire);
        definirLibelle(fermer, libelles.fermer);
        afficherMaximisee(maximiseeCourante);
      });
    };
    retraduire();
    ipcRenderer.on('preferences:change', (_event, preferences) => {
      if (preferences?.langue && preferences.langue !== langueDemandee) {
        retraduire(preferences.langue);
      }
    });
    ipcRenderer.on('fenetre:maximisee', (_event, maximisee) =>
      afficherMaximisee(maximisee)
    );
    ipcRenderer
      .invoke('fenetre:est-maximisee')
      .then(afficherMaximisee)
      .catch(() => {});
    boutons.append(reduire, agrandir, fermer);
    barre.appendChild(boutons);
    barre.addEventListener('dblclick', (event) => {
      if (!event.target.closest('.app-titlebar-controls')) {
        ipcRenderer.invoke('fenetre:agrandir');
      }
    });
  }

  document.body.prepend(barre);
});

contextBridge.exposeInMainWorld('notifications', {
  setActiveConversation: (conversationId) =>
    ipcRenderer.invoke('notification:set-active-conversation', conversationId),
  messageReceived: (message) =>
    ipcRenderer.invoke('notification:message-received', message),
  setBadgeCount: (count, iconDataUrl) =>
    ipcRenderer.invoke('notifications:set-badge-count', { count, iconDataUrl }),
  isWindowFocused: () => ipcRenderer.invoke('window:is-focused'),
  onFocusChange: (callback) => {
    const ecouteur = (_event, focused) => callback(focused);
    ipcRenderer.on('window:focus-changed', ecouteur);
    return () => ipcRenderer.removeListener('window:focus-changed', ecouteur);
  },
  onNotificationRepli: (callback) => {
    const ecouteur = (_event, message) => callback(message);
    ipcRenderer.on('notifications:repli', ecouteur);
    return () => ipcRenderer.removeListener('notifications:repli', ecouteur);
  },
  onNavigateToConversation: (callback) => {
    const ecouteur = (_event, cible) => callback(cible);
    ipcRenderer.on('notifications:naviguer-vers-conversation', ecouteur);
    return () =>
      ipcRenderer.removeListener(
        'notifications:naviguer-vers-conversation',
        ecouteur
      );
  },
});

contextBridge.exposeInMainWorld('electronAPI', {
  signalerErreurPage: (donnees) =>
    ipcRenderer.invoke('telemetrie:erreur-page', donnees),
  authentifierSession: (identifiant, motDePasse) =>
    ipcRenderer.invoke('session:authentifier', { identifiant, motDePasse }),
  demanderReinitialisation: (courriel) =>
    ipcRenderer.invoke('session:mot-passe-oublie', { courriel }),
  renvoyerVerification: (courriel) =>
    ipcRenderer.invoke('session:renvoyer-verification', { courriel }),
  inscriptionSession: (courriel, motDePasse, pseudo) =>
    ipcRenderer.invoke('session:inscription', { courriel, motDePasse, pseudo }),
  restaurerSession: () => ipcRenderer.invoke('session:restaurer'),
  deconnexionSession: () => ipcRenderer.invoke('session:deconnexion'),
  deconnexionPartout: () => ipcRenderer.invoke('session:deconnexion-partout'),
  deconnexionAutres: () => ipcRenderer.invoke('session:deconnexion-autres'),
  obtenirUtilisateurConnecte: () =>
    ipcRenderer.invoke('session:utilisateur-connecte'),

  profilObtenir: () => ipcRenderer.invoke('profil:obtenir'),
  profilModifierPseudo: (pseudo) =>
    ipcRenderer.invoke('profil:modifier-pseudo', { pseudo }),
  profilModifierCompte: (donnees) =>
    ipcRenderer.invoke('profil:modifier-compte', donnees),
  profilSupprimerCompte: (motDePasseActuel) =>
    ipcRenderer.invoke('profil:supprimer-compte', { motDePasseActuel }),

  configObtenir: () => ipcRenderer.invoke('config:obtenir'),

  obtenirPreferences: () => ipcRenderer.invoke('preferences:obtenir'),
  modifierPreferences: (donnees) =>
    ipcRenderer.invoke('preferences:modifier', donnees),
  onPreferencesChange: (rappel) => {
    const ecouteur = (_event, preferences) => rappel(preferences);
    ipcRenderer.on('preferences:change', ecouteur);
    return () => ipcRenderer.removeListener('preferences:change', ecouteur);
  },

  obtenirEtatReseau: () => ipcRenderer.invoke('reseau:etat'),
  reessayerConnexion: () => ipcRenderer.invoke('reseau:reessayer'),
  obtenirPresences: () => ipcRenderer.invoke('presence:obtenir'),
  modifierPresence: (statut) =>
    ipcRenderer.invoke('presence:modifier', { statut }),
  onSynchronisationRequise: (rappel) => {
    const ecouteur = () => rappel();
    ipcRenderer.on('reseau:synchronisation-requise', ecouteur);
    return () =>
      ipcRenderer.removeListener('reseau:synchronisation-requise', ecouteur);
  },
  onEtatReseauChange: (rappel) => {
    const ecouteur = (_event, etat) => rappel(etat);
    ipcRenderer.on('reseau:etat-change', ecouteur);
    return () => ipcRenderer.removeListener('reseau:etat-change', ecouteur);
  },
  onProfilsPublicsChange: (rappel) => {
    const ecouteur = (_event, ids) => rappel(ids);
    ipcRenderer.on('utilisateurs:profils-change', ecouteur);
    return () =>
      ipcRenderer.removeListener('utilisateurs:profils-change', ecouteur);
  },
  onProgressionFichiers: (rappel) => {
    const ecouteur = (_event, evenement) => rappel(evenement);
    ipcRenderer.on('messages:progression-fichiers', ecouteur);
    return () =>
      ipcRenderer.removeListener('messages:progression-fichiers', ecouteur);
  },
  onPresenceVocaleChange: (rappel) => {
    const ecouteur = (_event, evenement) => rappel(evenement);
    ipcRenderer.on('vocal:presence-change', ecouteur);
    return () => ipcRenderer.removeListener('vocal:presence-change', ecouteur);
  },
  onServeurChange: (rappel) => {
    const ecouteur = (_event, evenement) => rappel(evenement);
    ipcRenderer.on('serveurs:change', ecouteur);
    return () => ipcRenderer.removeListener('serveurs:change', ecouteur);
  },
  onThemeConversationChange: (rappel) => {
    const ecouteur = (_event, evenement) => rappel(evenement);
    ipcRenderer.on('conversation:theme-change', ecouteur);
    return () =>
      ipcRenderer.removeListener('conversation:theme-change', ecouteur);
  },
  onPresenceChange: (rappel) => {
    const ecouteur = (_event, presence) => rappel(presence);
    ipcRenderer.on('presence:change', ecouteur);
    return () => ipcRenderer.removeListener('presence:change', ecouteur);
  },
  onLectureChange: (rappel) => {
    const ecouteur = (_event, lecture) => rappel(lecture);
    ipcRenderer.on('messages:lecture-change', ecouteur);
    return () =>
      ipcRenderer.removeListener('messages:lecture-change', ecouteur);
  },
  onMessageModifieChange: (rappel) => {
    const ecouteur = (_event, message) => rappel(message);
    ipcRenderer.on('messages:modifie-change', ecouteur);
    return () =>
      ipcRenderer.removeListener('messages:modifie-change', ecouteur);
  },
  onReactionChange: (rappel) => {
    const ecouteur = (_event, reaction) => rappel(reaction);
    ipcRenderer.on('messages:reaction-change', ecouteur);
    return () =>
      ipcRenderer.removeListener('messages:reaction-change', ecouteur);
  },
  onMessageSupprimeChange: (rappel) => {
    const ecouteur = (_event, message) => rappel(message);
    ipcRenderer.on('messages:supprime-change', ecouteur);
    return () =>
      ipcRenderer.removeListener('messages:supprime-change', ecouteur);
  },
  onNouveauMessage: (rappel) => {
    const ecouteur = (_event, payload) => rappel(payload);
    ipcRenderer.on('messages:nouveau', ecouteur);
    return () => ipcRenderer.removeListener('messages:nouveau', ecouteur);
  },
  allerAuTableauDeBord: () => ipcRenderer.invoke('navigation:tableau-de-bord'),
  onNavigationSuperposition: (rappel) => {
    const ecouteur = (_event, page) => rappel(page);
    ipcRenderer.on('navigation:superposition', ecouteur);
    return () =>
      ipcRenderer.removeListener('navigation:superposition', ecouteur);
  },
  allerALaConnexion: () => ipcRenderer.invoke('navigation:connexion'),
  obtenirMotifRetourConnexion: () =>
    ipcRenderer.invoke('navigation:motif-retour-connexion'),

  obtenirLangue: () => ipcRenderer.invoke('langue:obtenir'),
  definirLangue: (langue) => ipcRenderer.invoke('langue:definir', { langue }),
  obtenirDictionnairesI18n: (langue) =>
    ipcRenderer.invoke('i18n:dictionnaires', { langue }),
  obtenirLangueParDefaut: () => ipcRenderer.invoke('i18n:langue-par-defaut'),
  obtenirLanguesI18n: () => ipcRenderer.invoke('i18n:langues'),

  obtenirThemeComplet: () => ipcRenderer.invoke('theme:obtenir-complet'),
  obtenirCatalogueThemes: () => ipcRenderer.invoke('theme:catalogue'),
  resoudreTheme: (theme, couleursPerso) =>
    ipcRenderer.invoke('theme:resoudre', { theme, couleursPerso }),
  apercuTheme: (couleursPerso) =>
    ipcRenderer.invoke('theme:apercu', { couleursPerso }),

  obtenirEtatSalons: ({ serveurId, salonId } = {}) =>
    ipcRenderer.invoke('salons:etat', { serveurId, salonId }),
  obtenirMessagesSalonAvant: (donnees) =>
    ipcRenderer.invoke('salons:messages-avant', donnees),

  obtenirServeurs: () => ipcRenderer.invoke('serveurs:lister'),
  creerServeur: (donnees) => ipcRenderer.invoke('serveurs:creer', donnees),
  modifierServeur: (donnees) =>
    ipcRenderer.invoke('serveurs:modifier', donnees),
  supprimerServeur: (serveurId) =>
    ipcRenderer.invoke('serveurs:supprimer', { serveurId }),
  rejoindreServeur: (serveurId) =>
    ipcRenderer.invoke('serveurs:rejoindre', { serveurId }),
  quitterServeur: (serveurId) =>
    ipcRenderer.invoke('serveurs:quitter', { serveurId }),
  decouvrirServeurs: ({ texte, decalage }) =>
    ipcRenderer.invoke('serveurs:decouvrir', { texte, decalage }),
  expulserMembre: (donnees) => ipcRenderer.invoke('serveurs:expulser', donnees),
  listerBannis: (donnees) => ipcRenderer.invoke('serveurs:bannis', donnees),
  leverBannissement: (donnees) =>
    ipcRenderer.invoke('serveurs:lever-bannissement', donnees),
  creerRole: (donnees) => ipcRenderer.invoke('serveurs:roles-creer', donnees),
  modifierRole: (donnees) =>
    ipcRenderer.invoke('serveurs:roles-modifier', donnees),
  supprimerRole: (donnees) =>
    ipcRenderer.invoke('serveurs:roles-supprimer', donnees),
  ordonnerRoles: (donnees) =>
    ipcRenderer.invoke('serveurs:roles-ordonner', donnees),
  definirSurchargeSalon: (donnees) =>
    ipcRenderer.invoke('salons:surcharge', donnees),
  attribuerRole: (donnees) =>
    ipcRenderer.invoke('serveurs:roles-attribuer', donnees),
  inviterAuServeur: (donnees) =>
    ipcRenderer.invoke('serveurs:inviter', donnees),
  obtenirMembresServeur: (donnees) =>
    ipcRenderer.invoke('serveurs:membres', donnees),
  membresParmi: (donnees) =>
    ipcRenderer.invoke('serveurs:membres-parmi', donnees),
  compterInvitations: () => ipcRenderer.invoke('serveurs:compter-invitations'),
  accepterInvitation: (donnees) =>
    ipcRenderer.invoke('serveurs:accepter-invitation', donnees),
  refuserInvitation: (donnees) =>
    ipcRenderer.invoke('serveurs:refuser-invitation', donnees),

  creerSalon: (donnees) => ipcRenderer.invoke('salons:creer', donnees),
  obtenirJetonVocal: (salonId) =>
    ipcRenderer.invoke('vocal:jeton', { salonId }),
  obtenirPresenceVocale: (serveurId) =>
    ipcRenderer.invoke('vocal:presence', { serveurId }),
  cleAppareilVocal: () => ipcRenderer.invoke('vocal:cle-appareil'),
  scellerCleSalon: (donnees) =>
    ipcRenderer.invoke('vocal:sceller-cle-salon', donnees),
  ouvrirCleSalon: (donnees) =>
    ipcRenderer.invoke('vocal:ouvrir-cle-salon', donnees),
  listerSourcesEcran: () => ipcRenderer.invoke('vocal:sources-ecran'),
  choisirSourceEcran: (sourceId) =>
    ipcRenderer.invoke('vocal:choisir-source', { sourceId }),
  modifierSalon: (donnees) => ipcRenderer.invoke('salons:modifier', donnees),
  supprimerSalon: (salonId) =>
    ipcRenderer.invoke('salons:supprimer', { salonId }),
  envoyerMessageSalon: (donnees) =>
    ipcRenderer.invoke('salons:envoyer-message', donnees),
  modifierMessage: (donnees) =>
    ipcRenderer.invoke('messages:modifier', donnees),
  supprimerMessage: (donnees) =>
    ipcRenderer.invoke('messages:supprimer', donnees),
  signalerMessage: (donnees) =>
    ipcRenderer.invoke('messages:signaler', donnees),
  listerBloques: () => ipcRenderer.invoke('blocages:lister'),
  bloquerUtilisateur: (donnees) =>
    ipcRenderer.invoke('blocages:modifier', donnees),
  reagirMessage: (donnees) => ipcRenderer.invoke('messages:reagir', donnees),
  obtenirReactionsMessage: (donnees) =>
    ipcRenderer.invoke('messages:reactions', donnees),
  retirerReaction: (donnees) =>
    ipcRenderer.invoke('messages:retirer-reaction', donnees),
  navigate: (page) => ipcRenderer.invoke('navigate', page),
  definirCibleNavigation: (cible) =>
    ipcRenderer.invoke('navigation:definir-cible', cible),
  prendreCibleNavigation: (types) =>
    ipcRenderer.invoke('navigation:prendre-cible', { types }),
  obtenirSuggestionsDm: () => ipcRenderer.invoke('utilisateurs:suggestions-dm'),
  rechercherUtilisateurs: (texte) =>
    ipcRenderer.invoke('utilisateurs:rechercher', { texte }),
  obtenirConversationsPrivees: () =>
    ipcRenderer.invoke('obtenir-conversations-privees'),
  obtenirMessagesPriveesAvant: (donnees) =>
    ipcRenderer.invoke('obtenir-messages-prive-avant', donnees),
  envoyerMessagePrive: (donnees) =>
    ipcRenderer.invoke('envoyer-message-prive', donnees),
  envoyerVocal: (donnees) =>
    ipcRenderer.invoke('messages:envoyer-vocal', donnees),
  lireVocal: (donnees) => ipcRenderer.invoke('messages:lire-vocal', donnees),
  transcrireVocal: (donnees) =>
    ipcRenderer.invoke('messages:transcrire-vocal', donnees),
  envoyerFichiers: (donnees) =>
    ipcRenderer.invoke('messages:envoyer-fichiers', donnees),
  lireFichier: (donnees) =>
    ipcRenderer.invoke('messages:lire-fichier', donnees),
  enregistrerFichier: (donnees) =>
    ipcRenderer.invoke('fichiers:enregistrer', donnees),
  obtenirNonLus: () => ipcRenderer.invoke('messages:non-lus'),
  marquerConversationLue: (donnees) =>
    ipcRenderer.invoke('messages:marquer-lu', donnees),
  obtenirLectures: (donnees) =>
    ipcRenderer.invoke('messages:lectures', donnees),
  obtenirGroupePrive: (donnees) =>
    ipcRenderer.invoke('groupes:obtenir', donnees),
  modifierGroupePrive: (donnees) =>
    ipcRenderer.invoke('groupes:modifier', donnees),
  listerGroupesPrives: () => ipcRenderer.invoke('groupes:lister'),
  marquerGroupePriveLu: (donnees) =>
    ipcRenderer.invoke('groupes:lecture', donnees),
  creerGroupePrive: (donnees) => ipcRenderer.invoke('groupes:creer', donnees),
  historiqueGroupePrive: (donnees) =>
    ipcRenderer.invoke('groupes:historique', donnees),
  envoyerMessageGroupePrive: (donnees) =>
    ipcRenderer.invoke('groupes:envoyer', donnees),
  quitterGroupePrive: (donnees) =>
    ipcRenderer.invoke('groupes:quitter', donnees),
  supprimerGroupePrive: (donnees) =>
    ipcRenderer.invoke('groupes:supprimer', donnees),
  obtenirThemeConversation: (donnees) =>
    ipcRenderer.invoke('conversation:theme-obtenir', donnees),
  modifierThemeConversation: (donnees) =>
    ipcRenderer.invoke('conversation:theme-modifier', donnees),
  sauvegarderHistoriqueDm: () => ipcRenderer.invoke('chiffrement:sauvegarder'),
  restaurerHistoriqueDm: (code) =>
    ipcRenderer.invoke('chiffrement:restaurer', { code }),
  obtenirNumeroSecurite: (autreUtilisateurId) =>
    ipcRenderer.invoke('chiffrement:numero-securite', { autreUtilisateurId }),
  appareilsChanges: (autreUtilisateurId) =>
    ipcRenderer.invoke('chiffrement:appareils-changes', { autreUtilisateurId }),
  accepterAppareils: (autreUtilisateurId) =>
    ipcRenderer.invoke('chiffrement:accepter-appareils', {
      autreUtilisateurId,
    }),
  mesAppareils: () => ipcRenderer.invoke('chiffrement:mes-appareils'),
  rechercherMessages: (donnees) =>
    ipcRenderer.invoke('messages:rechercher', donnees),
  resumerRecherche: (texte) =>
    ipcRenderer.invoke('messages:resumer-recherche', { texte }),
  etatAssistantMcp: () => ipcRenderer.invoke('mcp:etat'),
  connecterAssistantMcp: (motDePasse) =>
    ipcRenderer.invoke('mcp:connecter', { motDePasse }),
  deconnecterAssistantMcp: () => ipcRenderer.invoke('mcp:deconnecter'),
  configurerClaudeDesktop: () =>
    ipcRenderer.invoke('mcp:configurer-claude-desktop'),
  demarrerConversationPrivee: (donnees) =>
    ipcRenderer.invoke('demarrer-conversation-privee', donnees),
  modifierEtatSaisie: (donnees) =>
    ipcRenderer.invoke('modifier-etat-saisie', donnees),
  obtenirEtatsSaisie: (donnees) =>
    ipcRenderer.invoke('obtenir-etats-saisie', donnees),
});
