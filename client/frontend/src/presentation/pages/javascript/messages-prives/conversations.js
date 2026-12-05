const messageErreur = I18n.messageErreur;

function correspondAuFiltreNom(...noms) {
  const filtre = ChatUiShared.normaliserNom(state.filtreNom.trim());
  return (
    !filtre ||
    noms.some((nom) => ChatUiShared.normaliserNom(nom).includes(filtre))
  );
}

function getFilteredConversations() {
  return state.conversations.filter(
    (conversation) =>
      (state.currentFilter !== 'online' ||
        conversation.otherUser?.present === true) &&
      correspondAuFiltreNom(
        ChatUiShared.nomAffiche(conversation.otherUser),
        conversation.otherUser?.pseudo
      )
  );
}

async function actualiserIndicateurSaisie() {
  if (!state.activeConversationId) {
    if (typingIndicator) {
      typingIndicator.hidden = true;
      typingIndicator.style.setProperty('display', 'none', 'important');
    }
    return;
  }

  const etats = await window.electronAPI.obtenirEtatsSaisie(
    state.activeConversationId
  );
  const autreUtilisateurEcrit = (Array.isArray(etats) ? etats : []).some(
    (item) =>
      item.utilisateurId !== state.currentUserId && item.est_saisie === true
  );

  if (typingIndicator) {
    if (autreUtilisateurEcrit) {
      typingIndicator.hidden = false;
      typingIndicator.style.setProperty('display', 'flex', 'important');
    } else {
      typingIndicator.hidden = true;
      typingIndicator.style.setProperty('display', 'none', 'important');
    }
  }
}

let numeroConversations = 0;

async function refreshConversations({ avantAffichage, ...options } = {}) {
  const numero = ++numeroConversations;
  let conversations;
  try {
    [conversations] = await Promise.all([
      window.electronAPI.obtenirConversationsPrivees(),
      Promise.resolve(avantAffichage).catch(() => undefined),
    ]);
  } catch (erreur) {
    if (numero !== numeroConversations) return;
    notifier(messageErreur(erreur), true);
    planifierNouvelEssaiConversations();
    return;
  }
  if (numero !== numeroConversations) return;
  state.conversations = conversations;
  if (state.conversations.some((c) => c.otherUser?.pseudoInconnu)) {
    planifierNouvelEssaiConversations();
  }
  await afficherConversations(options);
}

const DELAI_NOUVEL_ESSAI_CONVERSATIONS_MS = 5000;
let minuteurNouvelEssaiConversations = null;

function planifierNouvelEssaiConversations() {
  if (minuteurNouvelEssaiConversations) return;
  minuteurNouvelEssaiConversations = window.setTimeout(() => {
    minuteurNouvelEssaiConversations = null;
    void refreshConversations({ conserverPositionScroll: true });
  }, DELAI_NOUVEL_ESSAI_CONVERSATIONS_MS);
}

async function afficherConversations(options = {}) {
  state.conversations = LogiqueInterface.trierConversations(
    state.conversations
  );

  if (!state.activeConversationId && state.conversations.length > 0) {
    state.activeConversationId = state.conversations[0].id;
  }

  if (
    state.currentFilter === 'online' &&
    !state.conversations.some(
      (conversation) =>
        conversation.id === state.activeConversationId &&
        conversation.otherUser?.present
    )
  ) {
    const firstOnline = state.conversations.find(
      (conversation) => conversation.otherUser?.present
    );
    state.activeConversationId = firstOnline?.id ?? null;
  }

  afficherEtatReseau();

  await renderActiveConversation(options);
  renderConversationList();
  mettreAJourBadgeApplication();
  actualiserIndicateurSaisie();
}

function trouverConversation(conversationId) {
  return state.conversations.find(
    (conversation) => conversation.id === conversationId
  );
}

async function integrerMessagePrive(message, options = {}) {
  const conversation = trouverConversation(message?.conversationId);
  if (!conversation) {
    await refreshConversations(options);
    return;
  }
  if (
    message.auteurId === state.currentUserId &&
    etatHistoriqueDm.ancreId &&
    etatHistoriqueDm.conversationId === conversation.id
  ) {
    etatHistoriqueDm = {
      conversationId: conversation.id,
      messagesAnciens: [],
      finHistorique: Boolean(conversation.finHistorique),
      enChargement: false,
      finConfirmee: false,
    };
    options = {};
  }
  conversation.messages = LogiqueInterface.ajouterMessage(
    conversation.messages,
    message,
    'envoi'
  );
  conversation.lastMessage =
    conversation.messages[conversation.messages.length - 1];
  await afficherConversations(options);
  if (
    conversation.id === state.activeConversationId &&
    message.auteurId !== state.currentUserId &&
    !window.groupesPrivesDm?.estOuvert()
  ) {
    ChatUiShared.annoncerMessage({
      nom:
        ChatUiShared.nomAffiche(conversation.otherUser) || t('dm.defaultUser'),
      message,
      t,
    });
  }
}

const remplacerMessage = LogiqueInterface.remplacerMessage;

async function appliquerMessageModifie(message) {
  const conversation = trouverConversation(message?.conversationId);
  if (!conversation) return;
  transformerMessagesEnAttenteDm((liste) =>
    LogiqueInterface.actualiserExtraitsReponses(liste, message)
  );
  for (const [conversationId, reponse] of reponsesEnCoursDm) {
    reponsesEnCoursDm.set(
      conversationId,
      LogiqueInterface.actualiserReponseEnCours(reponse, message)
    );
  }
  conversation.messages = LogiqueInterface.actualiserExtraitsReponses(
    remplacerMessage(conversation.messages, message),
    message
  );
  if (conversation.lastMessage?.id === message.id) {
    conversation.lastMessage = { ...conversation.lastMessage, ...message };
  }
  if (etatHistoriqueDm.conversationId === conversation.id) {
    etatHistoriqueDm.messagesAnciens =
      LogiqueInterface.actualiserExtraitsReponses(
        remplacerMessage(etatHistoriqueDm.messagesAnciens, message),
        message
      );
  }
  await afficherConversations({ garderScroll: true });
}

async function appliquerMessageSupprime(messageId) {
  if (!messageId) return;
  let apercuSupprime = false;
  for (const [conversationId, reponse] of reponsesEnCoursDm) {
    if (reponse.id === messageId) {
      reponsesEnCoursDm.delete(conversationId);
      apercuSupprime = true;
    }
  }
  const referencesChangees =
    apercuSupprime ||
    enAttenteDmCiteMessage(messageId) ||
    state.conversations.some((item) =>
      LogiqueInterface.contientReponseA(item.messages, messageId)
    ) ||
    LogiqueInterface.contientReponseA(
      etatHistoriqueDm.messagesAnciens,
      messageId
    );
  transformerMessagesEnAttenteDm((liste) =>
    LogiqueInterface.marquerReponsesIndisponibles(liste, messageId)
  );
  state.conversations.forEach((item) => {
    item.messages = LogiqueInterface.marquerReponsesIndisponibles(
      item.messages,
      messageId
    );
  });
  etatHistoriqueDm.messagesAnciens =
    LogiqueInterface.marquerReponsesIndisponibles(
      etatHistoriqueDm.messagesAnciens,
      messageId
    );
  const conversation = state.conversations.find(
    (item) =>
      item.lastMessage?.id === messageId ||
      LogiqueInterface.contientMessage(item.messages, messageId) ||
      (etatHistoriqueDm.conversationId === item.id &&
        LogiqueInterface.contientMessage(
          etatHistoriqueDm.messagesAnciens,
          messageId
        ))
  );
  if (!conversation) {
    if (referencesChangees) await afficherConversations({ garderScroll: true });
    return;
  }
  conversation.messages = LogiqueInterface.retirerMessage(
    conversation.messages,
    messageId
  );
  if (etatHistoriqueDm.conversationId === conversation.id) {
    etatHistoriqueDm.messagesAnciens = LogiqueInterface.retirerMessage(
      etatHistoriqueDm.messagesAnciens,
      messageId
    );
  }
  if (conversation.lastMessage?.id === messageId) {
    if (conversation.messages.length === 0) {
      await refreshConversations({ garderScroll: true });
      return;
    }
    conversation.lastMessage =
      conversation.messages[conversation.messages.length - 1];
  }
  await afficherConversations({ garderScroll: true });
}

async function initialiserUtilisateurCourant() {
  const [utilisateurActuel, preferences] = await Promise.all([
    window.electronAPI.obtenirUtilisateurConnecte(),
    window.electronAPI.obtenirPreferences(),
  ]);
  state.utilisateurActuel = utilisateurActuel;
  state.currentUserId = utilisateurActuel?.id ?? '';
  await appliquerPreferences(preferences);
  appliquerTraductionsStatiques();
  afficherUtilisateurCourant();
}

function appliquerPreferences(nouvelles) {
  if (!nouvelles) return Promise.resolve();
  state.preferences = nouvelles;
  ThemeManager.appliquerTheme(nouvelles.theme, nouvelles.couleursPerso);
  const langue = nouvelles.langue
    ? I18n.definirLangueActuelle(nouvelles.langue)
    : undefined;
  NotifPrefs.definirMode(state.currentUserId, nouvelles.modeNotification);
  return Promise.resolve(langue);
}

let minuteurRail = null;

function brancherMessagesRecus() {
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
      if (payload.message.auteurId !== state.currentUserId) {
        NotifPrefs.ajouterNonLu(
          messageNormalise.type,
          messageNormalise.conversationId
        );
      }
      NotifPrefs.traiterMessageRecu(messageNormalise, {
        utilisateurId: state.currentUserId,
        api: window.electronAPI,
        surNonLusActualises: async () => {
          renderConversationList();
          await actualiserBadgeSalons({ recharger: false });
          mettreAJourBadgeApplication();
        },
        surSalon: async () => {
          await actualiserBadgeSalons({ recharger: false });
          mettreAJourBadgeApplication();
        },
        surPrive: () => {
          const suivre = LogiqueInterface.doitSuivreNouveauMessage({
            dansConversationAffichee:
              payload.message.conversationId === state.activeConversationId,
            estAuteur: payload.message.auteurId === state.currentUserId,
            presDuBas: LogiqueInterface.estPresDuBas(messageList),
          });
          return integrerMessagePrive(
            payload.message,
            suivre ? {} : { garderScroll: true }
          );
        },
        notifierMessageSysteme,
      });
    });
  }
}
