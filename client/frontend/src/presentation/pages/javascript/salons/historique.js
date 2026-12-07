let etatHistoriqueSalon = {
  salonId: null,
  messagesAnciens: [],
  finHistorique: false,
  enChargement: false,
  finConfirmee: false,
};

const messagesEnAttenteSalon = new Map();

const messagesEnAttenteEnCoursSalon = new Set();

const messagesConfirmesSalon = new Map();

function retenirMessageConfirmeSalon(salonId, message) {
  messagesConfirmesSalon.set(salonId, [
    ...(messagesConfirmesSalon.get(salonId) ?? []),
    message,
  ]);
}

function fusionnerMessagesConfirmesSalon(salons) {
  for (const salon of salons) {
    const confirmes = messagesConfirmesSalon.get(salon.id);
    if (!confirmes) continue;
    const absents = confirmes.filter(
      (message) => !LogiqueInterface.contientMessage(salon.messages, message.id)
    );
    for (const message of absents) {
      salon.messages = LogiqueInterface.ajouterMessage(
        salon.messages,
        message,
        'date'
      );
    }
    if (absents.length) messagesConfirmesSalon.set(salon.id, absents);
    else messagesConfirmesSalon.delete(salon.id);
  }
}

function ajouterMessageEnAttenteSalon(salonId, message) {
  const liste = messagesEnAttenteSalon.get(salonId) ?? [];
  liste.push(message);
  messagesEnAttenteSalon.set(salonId, liste);
}

function obtenirMessagesEnAttenteSalon(salonId) {
  const liste = messagesEnAttenteSalon.get(salonId) ?? [];
  return liste.filter((message) => message.auteurId === utilisateurActuelId);
}

function retirerMessageEnAttenteSalon(salonId, messageId) {
  const liste = messagesEnAttenteSalon.get(salonId);
  if (!liste) return;
  const restants = liste.filter((message) => message.id !== messageId);
  if (restants.length) {
    messagesEnAttenteSalon.set(salonId, restants);
  } else {
    messagesEnAttenteSalon.delete(salonId);
  }
}

function transformerMessagesEnAttenteSalon(transformer) {
  for (const [salonId, liste] of messagesEnAttenteSalon) {
    messagesEnAttenteSalon.set(salonId, transformer(liste));
  }
}

function enAttenteSalonCiteMessage(messageId) {
  return [...messagesEnAttenteSalon.values()].some((liste) =>
    LogiqueInterface.contientReponseA(liste, messageId)
  );
}

function renvoyerMessagesEnAttenteSalon() {
  if (etatReseau.statut !== 'connecte') return;
  for (const liste of messagesEnAttenteSalon.values()) {
    for (const message of liste) {
      if (message.auteurId === utilisateurActuelId && !message.raison)
        void reessayerMessageEnAttenteSalon(message);
    }
  }
}

async function reessayerMessageEnAttenteSalon(message) {
  if (messagesEnAttenteEnCoursSalon.has(message.id)) return;
  if (etatReseau.statut !== 'connecte') {
    notifier(t('messages.stillOffline'), true);
    return;
  }
  messagesEnAttenteEnCoursSalon.add(message.id);
  afficherMessages({ conserverPositionScroll: true });

  let envoye;
  try {
    envoye = message.piecesLocales
      ? await window.PiecesJointes.envoyer({
          type: 'salon',
          cibleId: message.conversationId,
          message,
        })
      : await window.electronAPI.envoyerMessageSalon({
          salonId: message.conversationId,
          utilisateurId: message.auteurId,
          contenu: message.contenu,
          reponseAId: message.reponseA?.id,
        });
  } catch (erreur) {
    const liste = messagesEnAttenteSalon.get(message.conversationId) ?? [];
    const sansReponse = LogiqueInterface.estErreurCiteInvalide(erreur)
      ? LogiqueInterface.retirerReponseDuMessage(liste, message.id)
      : liste;
    messagesEnAttenteSalon.set(
      message.conversationId,
      sansReponse.map((enAttente) =>
        enAttente.id === message.id
          ? { ...enAttente, raison: messageErreur(erreur) }
          : enAttente
      )
    );
    messagesEnAttenteEnCoursSalon.delete(message.id);
    notifier(messageErreur(erreur), true);
    afficherMessages({ conserverPositionScroll: true });
    return;
  }

  retirerMessageEnAttenteSalon(message.conversationId, message.id);
  messagesEnAttenteEnCoursSalon.delete(message.id);
  try {
    if (message.piecesLocales) {
      window.PiecesJointes.adopter(message.piecesLocales, envoye.fichiers);
      retenirMessageConfirmeSalon(message.conversationId, envoye);
      await integrerMessageSalonRecu({
        salonId: message.conversationId,
        message: envoye,
      });
    } else {
      await actualiser();
    }
  } catch (erreur) {
    notifier(messageErreur(erreur), true);
  }
}

function supprimerMessageEnAttenteSalon(message) {
  if (messagesEnAttenteEnCoursSalon.has(message.id)) return;
  window.PiecesJointes.liberer(message.piecesLocales);
  retirerMessageEnAttenteSalon(message.conversationId, message.id);
  afficherMessages({ conserverPositionScroll: true });
}

function creerActionsMessageNonLivre(message) {
  if (message.piecesLocales && messagesEnAttenteEnCoursSalon.has(message.id)) {
    return window.PiecesJointes.creerProgression(message);
  }
  return ChatUiShared.creerActionsMessageNonLivre({
    message,
    t,
    enCours: messagesEnAttenteEnCoursSalon.has(message.id),
    onReessayer: reessayerMessageEnAttenteSalon,
    onSupprimer: supprimerMessageEnAttenteSalon,
    champSaisie: el.message,
  });
}

const LogiqueInterface = window.LogiqueInterface;
if (!LogiqueInterface) {
  throw new Error('logique-interface.js doit être chargé avant salons/*.js');
}
const fusionnerHistorique = LogiqueInterface.fusionnerHistorique;
const fusionnerAvecMessagesEnAttente =
  LogiqueInterface.fusionnerAvecMessagesEnAttente;

function creerStatutHistorique(etatHistorique, surClicChargerPlus) {
  if (etatHistorique.enChargement) {
    return creerEl('div', {
      classe: 'historique-statut historique-statut--chargement',
      texte: t('history.loading'),
      attrs: { 'aria-live': 'polite' },
    });
  }
  if (etatHistorique.finHistorique) {
    return creerEl('div', {
      classe: 'historique-statut historique-statut--fin',
      texte: t('history.endOfHistory'),
    });
  }
  const bouton = creerEl('button', {
    classe: 'historique-statut historique-statut--bouton',
    texte: t('history.loadOlder'),
    attrs: { type: 'button' },
  });
  bouton.addEventListener('click', surClicChargerPlus);
  return bouton;
}
