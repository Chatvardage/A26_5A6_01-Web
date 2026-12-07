const btn = document.getElementById('message-prive-btn');

btn?.addEventListener('click', () => {
  ouvrirSuperposition('message-prive.html');
});

const serviceNotifications = window.notifications;

serviceNotifications?.onNotificationRepli?.((message) => {
  notifier(
    message.apercuMasque
      ? message.contenu
      : t('notifications.fallbackToast', { texte: message.contenu })
  );
});

if (typeof serviceNotifications?.onFocusChange === 'function') {
  serviceNotifications.onFocusChange((focused) => {
    const regagneLeFocus = focused && !fenetreEstFocusee;
    fenetreEstFocusee = focused;
    if (regagneLeFocus) {
      afficherTout();
      actualiserBadgeMessagesPrives();
    }
  });
}

function definirConversationActivePourNotifs(conversationId) {
  if (superpositionNotifie()) return;
  if (typeof serviceNotifications?.setActiveConversation === 'function') {
    serviceNotifications.setActiveConversation(
      superpositionOuverte ? null : (conversationId ?? null)
    );
  }
}

function notifierMessageSysteme(message) {
  if (superpositionNotifie()) return;
  if (typeof serviceNotifications?.messageReceived === 'function' && message) {
    serviceNotifications.messageReceived(message);
  }
}

async function ouvrirConversation(cible) {
  const conversationId = cible?.conversationId;
  if (!conversationId) return;
  if (cible.type === 'salon') {
    salonActifId = conversationId;
    if (etat.salons.some((salon) => salon.id === conversationId)) {
      afficherTout();
    } else {
      await actualiser();
    }
    if (cible.messageId) await allerAuMessageSalon(cible.messageId);
  } else if (cible.type === 'prive') {
    await window.electronAPI.definirCibleNavigation({
      type: 'prive',
      id: conversationId,
      messageId: cible.messageId,
    });
    ouvrirSuperposition('message-prive.html');
  }
}

window.ouvrirConversationTrouvee = ouvrirConversation;

if (typeof serviceNotifications?.onNavigateToConversation === 'function') {
  serviceNotifications.onNavigateToConversation(ouvrirConversation);
}

async function ouvrirMessagePriveAvec(autre) {
  try {
    const conversation = await window.electronAPI.demarrerConversationPrivee({
      utilisateurId: utilisateurActuelId,
      autreUtilisateurId: autre.id,
    });
    await window.electronAPI.definirCibleNavigation({
      type: 'prive',
      id: conversation.id,
    });
    ouvrirSuperposition('message-prive.html');
  } catch (erreur) {
    notifier(messageErreur(erreur), true);
  }
}

function ouvrirProfilUtilisateur(donnees, rolesServeur) {
  if (!donnees) return;
  ChatUiShared.ouvrirFicheProfil({
    rolesServeur,
    utilisateur: donnees,
    enLigne: presences[donnees.id] === 'en-ligne',
    t,
    utilisateurActuelId,
    surMessagePrive: ouvrirMessagePriveAvec,
    obtenirNumeroSecurite: (id) => window.electronAPI.obtenirNumeroSecurite(id),
    blocage: window.electronAPI,
  });
}

ChatUiShared.brancherRechercheMessages({
  bouton: document.querySelector('#open-search'),
  dialogue: document.querySelector('#search-dialog'),
  api: window.electronAPI,
  t,
  messageErreur,
  conversationActive: () => {
    const salon = etat.salons.find((item) => item.id === salonActifId);
    return salon
      ? { type: 'salon', conversationId: salon.id, nom: `#${nomSalon(salon)}` }
      : null;
  },
  surChoix: ouvrirConversation,
});

const rechercheGlobale = ChatUiShared.brancherRechercheGlobale({
  bouton: document.querySelector('#recherche-globale-btn'),
  api: window.electronAPI,
  t,
  messageErreur,
  serveursRapides: () =>
    (etat.serveurs ?? []).map((serveur) => ({
      id: serveur.id,
      nom: serveur.nom,
    })),
  surOuvrirServeur: (serveurId) => void changerServeur(serveurId),
  surChoix: ouvrirConversation,
});

const boutonRechercheServeur = document.querySelector(
  '#search-dialog .recherche-serveur'
);
document.querySelector('#open-search')?.addEventListener('click', () => {
  if (boutonRechercheServeur)
    boutonRechercheServeur.hidden = !etat.serveurActif;
});
boutonRechercheServeur?.addEventListener('click', () => {
  const serveur = etat.serveurActif;
  if (!serveur) return;
  const texte = document.querySelector('#search-dialog .search-input')?.value;
  document.querySelector('#search-dialog')?.close();
  rechercheGlobale.ouvrir({
    serveur: { id: serveur.id, nom: serveur.nom },
    texte,
  });
});

async function integrerMessageSalonRecu(payload) {
  const salon = etat.salons.find((item) => item.id === payload.salonId);
  if (!salon) {
    afficherSalons();
    mettreAJourBadgeApplication();
    return;
  }
  const { message } = payload;
  if (
    message.auteurId === utilisateurActuelId &&
    etatHistoriqueSalon.ancreId &&
    etatHistoriqueSalon.salonId === salon.id
  ) {
    etatHistoriqueSalon = {
      salonId: salon.id,
      messagesAnciens: [],
      finHistorique: Boolean(salon.finHistorique),
      enChargement: false,
      finConfirmee: false,
    };
  }
  const suivre = LogiqueInterface.doitSuivreNouveauMessage({
    dansConversationAffichee: salon.id === salonActifId,
    estAuteur: message.auteurId === utilisateurActuelId,
    presDuBas: LogiqueInterface.estPresDuBas(el.messages),
  });
  const optionsAffichage =
    suivre && !(etatHistoriqueSalon.ancreId && !etatHistoriqueSalon.finRecents)
      ? {}
      : { garderScroll: true };
  if (
    LogiqueInterface.auteurInconnuDansMessage(
      message,
      utilisateurActuelId,
      (id) => Boolean(utilisateur(id))
    )
  ) {
    await actualiser(optionsAffichage);
    annoncerMessageSalon(salon, message);
    return;
  }
  salon.messages = LogiqueInterface.ajouterMessage(
    salon.messages,
    message,
    'date'
  );
  const affiche = salon.id === salonActifId;
  if (affiche) afficherMessages(optionsAffichage);
  afficherSalons();
  mettreAJourBadgeApplication();
  if (affiche) actualiserIndicateurSaisie();
  annoncerMessageSalon(salon, message);
}

function annoncerMessageSalon(salon, message) {
  if (salon.id !== salonActifId || message.auteurId === utilisateurActuelId) {
    return;
  }
  ChatUiShared.annoncerMessage({
    nom:
      ChatUiShared.nomAffiche(utilisateur(message.auteurId)) ||
      t('channels.system'),
    message,
    t,
  });
}

function salonContenantMessage(messageId) {
  return etat.salons.find(
    (salon) =>
      LogiqueInterface.contientMessage(salon.messages, messageId) ||
      (etatHistoriqueSalon.salonId === salon.id &&
        LogiqueInterface.contientMessage(
          etatHistoriqueSalon.messagesAnciens,
          messageId
        ))
  );
}

function appliquerMessageSalonModifie(message) {
  if (!message?.id) return;
  const referencesChangees =
    enAttenteSalonCiteMessage(message.id) ||
    etat.salons.some((item) =>
      LogiqueInterface.contientReponseA(item.messages, message.id)
    ) ||
    LogiqueInterface.contientReponseA(
      etatHistoriqueSalon.messagesAnciens,
      message.id
    );
  const apercuCiteMessage = [...reponsesEnCoursSalon.values()].some(
    (reponse) => reponse.id === message.id
  );
  for (const [salonId, reponse] of reponsesEnCoursSalon) {
    reponsesEnCoursSalon.set(
      salonId,
      LogiqueInterface.actualiserReponseEnCours(reponse, message)
    );
  }
  transformerMessagesEnAttenteSalon((liste) =>
    LogiqueInterface.actualiserExtraitsReponses(liste, message)
  );
  etat.salons.forEach((item) => {
    item.messages = LogiqueInterface.actualiserExtraitsReponses(
      item.messages,
      message
    );
  });
  etatHistoriqueSalon.messagesAnciens =
    LogiqueInterface.actualiserExtraitsReponses(
      etatHistoriqueSalon.messagesAnciens,
      message
    );
  const salon = salonContenantMessage(message.id);
  if (!salon) {
    if (referencesChangees || apercuCiteMessage) {
      afficherTout({ garderScroll: true });
    }
    return;
  }
  salon.messages = LogiqueInterface.remplacerMessage(salon.messages, message);
  if (etatHistoriqueSalon.salonId === salon.id) {
    etatHistoriqueSalon.messagesAnciens = LogiqueInterface.remplacerMessage(
      etatHistoriqueSalon.messagesAnciens,
      message
    );
  }
  afficherTout({ garderScroll: true });
}

function appliquerMessageSalonSupprime(messageId) {
  if (!messageId) return;
  for (const [salonId, reponse] of reponsesEnCoursSalon) {
    if (reponse.id === messageId) reponsesEnCoursSalon.delete(salonId);
  }
  transformerMessagesEnAttenteSalon((liste) =>
    LogiqueInterface.marquerReponsesIndisponibles(liste, messageId)
  );
  etat.salons.forEach((item) => {
    item.messages = LogiqueInterface.marquerReponsesIndisponibles(
      item.messages,
      messageId
    );
  });
  etatHistoriqueSalon.messagesAnciens =
    LogiqueInterface.marquerReponsesIndisponibles(
      etatHistoriqueSalon.messagesAnciens,
      messageId
    );
  const salon = salonContenantMessage(messageId);
  if (!salon) {
    afficherTout({ garderScroll: true });
    return;
  }
  salon.messages = LogiqueInterface.retirerMessage(salon.messages, messageId);
  if (etatHistoriqueSalon.salonId === salon.id) {
    etatHistoriqueSalon.messagesAnciens = LogiqueInterface.retirerMessage(
      etatHistoriqueSalon.messagesAnciens,
      messageId
    );
  }
  afficherTout({ garderScroll: true });
}

if (typeof window.electronAPI?.onNouveauMessage === 'function') {
  window.electronAPI.onNouveauMessage((payload) => {
    if (!payload?.message) return;
    const estSalon = payload.conversationType === 'salon';
    const messageNormalise = {
      type: estSalon ? 'salon' : 'prive',
      id: payload.message.id,
      vocal: payload.message.vocal,
      fichiers: payload.message.fichiers,
      auteurId: payload.message.auteurId,
      contenu: payload.message.contenu,
      conversationId: estSalon
        ? payload.salonId
        : payload.message.conversationId,
    };
    if (payload.message.auteurId !== utilisateurActuelId) {
      NotifPrefs.ajouterNonLu(
        messageNormalise.type,
        messageNormalise.conversationId
      );
    }
    NotifPrefs.traiterMessageRecu(messageNormalise, {
      utilisateurId: utilisateurActuelId,
      api: window.electronAPI,
      surNonLusActualises: () => {
        afficherSalons();
        actualiserBadgeMessagesPrives();
        mettreAJourBadgeApplication();
      },
      surSalon: () => integrerMessageSalonRecu(payload),
      surPrive: async () => {
        await actualiserBadgeMessagesPrives();
        mettreAJourBadgeApplication();
      },
      notifierMessageSysteme,
    });
  });
}

const elNotifBtn = document.querySelector('#open-notif-settings');
const elNotifMenu = document.querySelector('#notif-menu');

function fermerMenuNotif() {
  if (!elNotifMenu || elNotifMenu.hidden) return;
  elNotifMenu.hidden = true;
  elNotifBtn?.setAttribute('aria-expanded', 'false');
}

function ouvrirMenuNotif() {
  if (!elNotifMenu) return;
  const modeActuel = NotifPrefs.obtenirMode(utilisateurActuelId);
  elNotifMenu.querySelectorAll('input[name="notif-mode"]').forEach((radio) => {
    radio.checked = radio.value === modeActuel;
  });
  const caseApercu = elNotifMenu.querySelector('#notif-apercu');
  if (caseApercu)
    caseApercu.checked = NotifPrefs.afficheApercu(utilisateurActuelId);
  elNotifMenu.hidden = false;
  elNotifBtn?.setAttribute('aria-expanded', 'true');
  elNotifMenu
    .querySelector('input[name="notif-mode"]:checked, input[name="notif-mode"]')
    ?.focus();
}

let choixNotifAuPointeur = false;
elNotifMenu?.addEventListener('pointerdown', () => {
  choixNotifAuPointeur = true;
});
elNotifMenu?.addEventListener('keydown', () => {
  choixNotifAuPointeur = false;
});

elNotifMenu
  ?.querySelector('#notif-apercu')
  ?.addEventListener('change', (event) => {
    NotifPrefs.definirApercu(utilisateurActuelId, event.target.checked);
  });

elNotifBtn?.addEventListener('click', (event) => {
  event.stopPropagation();
  if (elNotifMenu?.hidden === false) {
    fermerMenuNotif();
  } else {
    ouvrirMenuNotif();
  }
});

elNotifMenu?.addEventListener('click', (event) => event.stopPropagation());

elNotifMenu?.querySelectorAll('input[name="notif-mode"]').forEach((radio) => {
  radio.addEventListener('change', async () => {
    const precedent = NotifPrefs.obtenirMode(utilisateurActuelId);
    NotifPrefs.definirMode(utilisateurActuelId, radio.value);
    if (choixNotifAuPointeur) {
      fermerMenuNotif();
      elNotifBtn?.focus();
    }
    afficherTout();
    actualiserBadgeMessagesPrives();
    try {
      await window.electronAPI.modifierPreferences({
        modeNotification: radio.value,
      });
      notifier(t('notifications.preferenceUpdated'));
    } catch (erreur) {
      NotifPrefs.definirMode(utilisateurActuelId, precedent);
      afficherTout();
      actualiserBadgeMessagesPrives();
      notifier(messageErreur(erreur), true);
    }
  });
});

document.addEventListener('click', fermerMenuNotif);
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || elNotifMenu?.hidden !== false) return;
  fermerMenuNotif();
  elNotifBtn?.focus();
});

const elTypingIndicator = document.getElementById('typing-indicator');
const elIsTypingNom = document.getElementById('is-typing-nom');

async function actualiserIndicateurSaisie() {
  if (!salonActifId) {
    if (elTypingIndicator) elTypingIndicator.hidden = true;
    return;
  }

  try {
    const etats = await window.electronAPI.obtenirEtatsSaisie(salonActifId);
    const autresQuiEcrivent = (Array.isArray(etats) ? etats : []).filter(
      (item) =>
        item.utilisateurId !== utilisateurActuelId && item.est_saisie === true
    );

    if (!elTypingIndicator) return;

    if (autresQuiEcrivent.length > 0) {
      const noms = autresQuiEcrivent
        .map(
          (item) =>
            ChatUiShared.nomAffiche(utilisateur(item.utilisateurId)) ||
            t('typing.someone')
        )
        .filter(Boolean);

      if (elIsTypingNom) {
        if (noms.length === 1) {
          elIsTypingNom.textContent = noms[0];
        } else if (noms.length === 2) {
          elIsTypingNom.textContent = `${noms[0]}${t('typing.and')}${noms[1]}`;
        } else {
          elIsTypingNom.textContent = `${noms[0]}${t('typing.andOthers', { count: noms.length - 1 })}`;
        }
      }

      elTypingIndicator.hidden = false;
      elTypingIndicator.style.setProperty('display', 'flex', 'important');
    } else {
      elTypingIndicator.hidden = true;
      elTypingIndicator.style.setProperty('display', 'none', 'important');
    }
  } catch (err) {
    console.error('[actualiserIndicateurSaisie] Erreur:', err);
  }
}

setInterval(async () => {
  await actualiserIndicateurSaisie();
}, 1500);

const timersArretSaisie = {};
const saisieSignaleeA = {};
const RENOUVELLEMENT_SAISIE_MS = 5000;

function signalerSaisie(conversationId, utilisateurId, enCours) {
  return window.electronAPI
    .modifierEtatSaisie({ conversationId, utilisateurId, est_saisie: enCours })
    .catch(() => {});
}

el.message.addEventListener('input', async (event) => {
  if (etatReseau.statut !== 'connecte') return;
  const aDuTexte = event.target.value.trim().length > 0;
  const auteurId = utilisateurActuelId;
  const salonId = salonActifId;

  if (!auteurId || !salonId) return;

  if (timersArretSaisie[salonId]) {
    clearTimeout(timersArretSaisie[salonId]);
    delete timersArretSaisie[salonId];
  }

  if (aDuTexte) {
    timersArretSaisie[salonId] = setTimeout(async () => {
      delete timersArretSaisie[salonId];
      delete saisieSignaleeA[salonId];
      if (etatReseau.statut !== 'connecte') return;
      await signalerSaisie(salonId, auteurId, false);
      await actualiserIndicateurSaisie();
    }, 10000);
    if (Date.now() - (saisieSignaleeA[salonId] ?? 0) < RENOUVELLEMENT_SAISIE_MS)
      return;
    saisieSignaleeA[salonId] = Date.now();
    await signalerSaisie(salonId, auteurId, true);
  } else {
    delete saisieSignaleeA[salonId];
    await signalerSaisie(salonId, auteurId, false);
    await actualiserIndicateurSaisie();
  }
});

ChatUiShared.brancherBoutonReessayer({
  api: window.electronAPI,
  element: el.reessayerConnexion,
  getEtatReseau: () => etatReseau,
  notifierErreur: (erreur) => notifier(messageErreur(erreur), true),
});

window.electronAPI.onEtatReseauChange((nouvelEtat) =>
  afficherEtatReseau(nouvelEtat)
);
window.electronAPI.onProfilsPublicsChange?.(async () => {
  await actualiser({ conserverPositionScroll: true });
});
const DELAI_RECHARGEMENT_SERVEURS_MS = 150;
let minuteurRechargementServeurs = null;
const serveursModifies = new Set();
window.electronAPI.onPresenceVocaleChange?.((evenement) => {
  if (evenement?.serveurId === etat.serveurActif?.id) {
    rafraichirPresenceVocale();
  }
});
window.electronAPI.onServeurChange?.((evenement) => {
  const nom =
    etat.serveurs.find((serveur) => serveur.id === evenement.serveurId)?.nom ??
    '';
  const pourMoi = evenement.cibleId === utilisateurActuelId;
  if (pourMoi && evenement.raison === 'expulse') {
    notifier(t('servers.kickedFrom', { name: nom }), true);
  } else if (pourMoi && evenement.raison === 'invitation') {
    notifier(t('servers.newInvitation'));
  } else if (evenement.raison === 'supprime' && nom) {
    notifier(t('servers.deletedNotice', { name: nom }));
  }
  const membresOuverts =
    el.dialogue.open &&
    el.dialogue.dataset.membresServeur === evenement.serveurId;
  if (membresOuverts && pourMoi && evenement.raison === 'expulse') {
    el.dialogue.close();
  }
  serveursModifies.add(evenement.serveurId);
  window.clearTimeout(minuteurRechargementServeurs);
  minuteurRechargementServeurs = window.setTimeout(async () => {
    const modifies = new Set(serveursModifies);
    serveursModifies.clear();
    await actualiser({ conserverPositionScroll: true });
    const membresServeur = el.dialogue.dataset.membresServeur;
    if (
      el.dialogue.open &&
      modifies.has(membresServeur) &&
      etat.serveurActif?.id === membresServeur
    ) {
      if (el.contenuDialogue.querySelector('.member-confirm')) {
        membresARafraichir = true;
      } else {
        el.membres.click();
      }
    }
    if (el.dialogue.open && el.dialogue.dataset.invitations) {
      el.invitations.click();
    }
    const rolesServeur = el.dialogue.dataset.rolesServeur;
    if (
      el.dialogue.open &&
      modifies.has(rolesServeur) &&
      etat.serveurActif?.id === rolesServeur
    ) {
      el.dialogue.rafraichirRoles?.(etat.serveurActif);
    }
  }, DELAI_RECHARGEMENT_SERVEURS_MS);
});
window.electronAPI.onPreferencesChange(async (nouvelles) => {
  await appliquerPreferences(nouvelles);
  appliquerTraductionsStatiques();
  afficherEtatReseau();
  afficherTout();
  afficherPresenceCourante();
  actualiserBadgeMessagesPrives();
});
window.electronAPI.onPresenceChange((presence) => {
  presences[presence.utilisateurId] = presence.statut;
  afficherPresenceCourante();
  ChatUiShared.actualiserPresenceChoix(el.dialogue, presence, t);

  const presenceMembre = Array.from(
    el.dialogue?.querySelectorAll('.member-presence[data-user-id]') ?? []
  ).find((element) => element.dataset.userId === presence.utilisateurId);
  if (presenceMembre) {
    presenceMembre.dataset.presence = presence.statut;
    presenceMembre.textContent =
      presence.statut === 'en-ligne'
        ? t('network.online')
        : t('network.offline');
  }
});

window.electronAPI.onMessageModifieChange((message) => {
  journalRattrapageSalon().noterModification(message);
  appliquerMessageSalonModifie(message);
});

window.electronAPI.onReactionChange?.((evenement) => {
  reactionsSalon().appliquerEvenement(evenement);
});

window.electronAPI.onMessageSupprimeChange(async (message) => {
  ChatUiShared.oublierEtatActionMessage(message?.messageId);
  journalRattrapageSalon().noterSuppression(message?.messageId);
  appliquerMessageSalonSupprime(message?.messageId);
  await NotifPrefs.chargerNonLus(window.electronAPI);
  afficherSalons();
  actualiserBadgeMessagesPrives();
  mettreAJourBadgeApplication();
});

window.electronAPI.onLectureChange?.((lecture) => {
  void appliquerLecture(lecture);
});

window.electronAPI.onSynchronisationRequise?.(async () => {
  try {
    await NotifPrefs.chargerNonLus(window.electronAPI);
    await actualiser({ conserverPositionScroll: true });
    await relierHistoriqueSalon();
    if (salonActifId) await chargerLecturesSalon(salonActifId);
    await actualiserBadgeMessagesPrives();
  } catch (erreur) {
    notifier(messageErreur(erreur), true);
  }
});
