async function ouvrirConversationAvec(user) {
  try {
    const conversation = await window.electronAPI.demarrerConversationPrivee({
      utilisateurId: state.currentUserId,
      autreUtilisateurId: user.id,
    });
    dmDialog?.close();
    window.groupesPrivesDm?.fermerDiscussion();
    state.activeConversationId = conversation.id;
    state.currentFilter = 'all';
    filterButtons.forEach((item) => {
      const actif = item.dataset.filter === 'all';
      item.classList.toggle('active', actif);
      item.setAttribute('aria-pressed', String(actif));
    });
    await refreshConversations();
    messageInput?.focus();
  } catch (erreur) {
    notifier(messageErreur(erreur), true);
  }
}

function interlocuteur(utilisateurId) {
  return state.conversations.find((c) => c.otherUser?.id === utilisateurId)
    ?.otherUser;
}

function ouvrirProfilDm(utilisateurId, repli) {
  const autre = interlocuteur(utilisateurId) ?? repli;
  if (!autre) return;
  const active = state.conversations.find(
    (c) => c.id === state.activeConversationId
  );
  ChatUiShared.ouvrirFicheProfil({
    utilisateur: autre,
    enLigne: autre.present ?? presences[utilisateurId] === 'en-ligne',
    t,
    utilisateurActuelId: state.currentUserId,
    conversationAvecId: active?.otherUser?.id,
    surMessagePrive: ouvrirConversationAvec,
    obtenirNumeroSecurite: (id) => window.electronAPI.obtenirNumeroSecurite(id),
    blocage: {
      listerBloques: () => window.electronAPI.listerBloques(),
      bloquerUtilisateur: (donnees) =>
        window.electronAPI.bloquerUtilisateur(donnees),
      surChangement: definirBlocage,
    },
  });
}

function renderConversationCreationChoices() {
  if (!dmDialogContent) return;
  document.getElementById('dialog-title').textContent = t('dm.newDm');
  const creerOption = (cle, surChoix) => {
    const bouton = document.createElement('button');
    bouton.type = 'button';
    bouton.className = 'secondary-button full-width';
    bouton.textContent = t(cle);
    bouton.addEventListener('click', surChoix);
    return bouton;
  };
  const choix = document.createElement('div');
  choix.className = 'choice-list';
  choix.append(
    creerOption('privateGroups.directOption', renderNewDmChoices),
    creerOption('privateGroups.groupOption', () => {
      dmDialog.close();
      window.groupesPrivesDm?.creer();
    })
  );
  dmDialogContent.replaceChildren(choix);
}

function brancherCadenasMessage(bouton) {
  bouton?.addEventListener('click', () => {
    bouton.setAttribute(
      'aria-pressed',
      String(bouton.getAttribute('aria-pressed') !== 'true')
    );
  });
}

function renderNewDmChoices() {
  if (!dmDialogContent) return;
  document.getElementById('dialog-title').textContent = t(
    'privateGroups.directOption'
  );
  dmDialogContent.replaceChildren(
    ...ChatUiShared.creerSelecteurUtilisateurs({
      t,
      messageErreur,
      obtenirSuggestions: () => window.electronAPI.obtenirSuggestionsDm(),
      rechercher: (texte) => window.electronAPI.rechercherUtilisateurs(texte),
      decrireAction: (user) => ({
        libelle: state.conversations.some(
          (conversation) => conversation.otherUser?.id === user.id
        )
          ? t('dm.openExisting')
          : t('dm.newLabel'),
      }),
      surChoix: ouvrirConversationAvec,
      messageAucuneSuggestion: t('dm.noSuggestions'),
    })
  );
}

const timersArretSaisieDm = {};
const saisieSignaleeDmA = {};
const RENOUVELLEMENT_SAISIE_DM_MS = 5000;
let controleurVocalDm = null;
let piecesDm = null;

function envoyerPiecesDm(contenu, chiffrer) {
  const auteurId = state.currentUserId;
  const conversationId = state.activeConversationId;
  const reponse = reponsesEnCoursDm.get(conversationId) ?? null;
  const message = window.PiecesJointes.creerMessageEnAttente({
    conversationId,
    auteurId,
    contenu,
    reponse,
    chiffrer,
    pieces: piecesDm.prendre(),
  });
  messageInput.value = '';
  reponsesEnCoursDm.delete(conversationId);
  actualiserApercuReponseDm();
  ajouterMessageEnAttenteDm(conversationId, message);
  if (etatReseau.statut !== 'connecte') {
    void renderActiveConversation({ conserverPositionScroll: true });
    return;
  }
  if (timersArretSaisieDm[conversationId]) {
    clearTimeout(timersArretSaisieDm[conversationId]);
    delete timersArretSaisieDm[conversationId];
  }
  void signalerSaisie(conversationId, auteurId, false);
  void reessayerMessageEnAttenteDm(message);
}

function signalerSaisie(conversationId, utilisateurId, enCours) {
  return window.electronAPI
    .modifierEtatSaisie({ conversationId, utilisateurId, est_saisie: enCours })
    .catch(() => {});
}

function brancherFiltres() {
  const champNom = document.getElementById('filtre-conversations');
  champNom?.addEventListener('input', () => {
    state.filtreNom = champNom.value;
    limiteConversations = TAILLE_PAGE_CONVERSATIONS;
    renderConversationList();
  });

  filterButtons.forEach((button) => {
    button.addEventListener('click', async () => {
      state.currentFilter = button.dataset.filter ?? 'all';
      filterButtons.forEach((item) => {
        item.classList.toggle('active', item === button);
        item.setAttribute('aria-pressed', String(item === button));
      });

      const visible = getFilteredConversations();
      if (visible.length === 0) {
        state.activeConversationId = null;
      } else if (
        !visible.some(
          (conversation) => conversation.id === state.activeConversationId
        )
      ) {
        state.activeConversationId = visible[0].id;
      }

      await renderActiveConversation();
      renderConversationList();
      mettreAJourBadgeApplication();
    });
  });
}

function brancherFormulaireMessage() {
  if (messageForm && messageInput) {
    const choix = document.getElementById('dm-encrypt');
    brancherCadenasMessage(choix);
    const controleurVocal = window.AudioMessages.initialiser({
      cible: () =>
        !conversationBloquee() &&
        !window.groupesPrivesDm?.estOuvert() &&
        state.activeConversationId,
    });
    controleurVocalDm = controleurVocal;
    piecesDm = window.PiecesJointes.initialiserSaisie({
      cible: () =>
        !conversationBloquee() &&
        !window.groupesPrivesDm?.estOuvert() &&
        state.activeConversationId,
    });
    window.PiecesJointes.brancherDepot({
      zone: document.getElementById('main'),
      controleur: () => {
        if (window.groupesPrivesDm?.estOuvert()) {
          return window.groupesPrivesDm.piecesJointes();
        }
        return !conversationBloquee() && state.activeConversationId
          ? piecesDm
          : null;
      },
    });
    let envoiVocal = false;
    messageForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      const content = messageInput.value.trim();
      const vocal = controleurVocal.obtenir();
      const pieces = piecesDm.obtenir();
      if (
        (!content && !vocal && !pieces.length) ||
        !state.activeConversationId ||
        envoiVocal
      ) {
        return;
      }

      const chiffrer = choix?.getAttribute('aria-pressed') === 'true';
      if (vocal) {
        const conversationId = state.activeConversationId;
        if (vocal.destination !== conversationId) {
          notifier(t('audio.wrongConversation'), true);
          return;
        }
        const reponse = reponsesEnCoursDm.get(conversationId) ?? null;
        envoiVocal = true;
        controleurVocal.verrouiller(true);
        if (choix) choix.disabled = true;
        try {
          const envoye = await window.electronAPI.envoyerVocal({
            type: 'dm',
            cibleId: conversationId,
            donnees: await vocal.blob.arrayBuffer(),
            dureeMs: vocal.duree,
            reponseAId: reponse?.id,
            chiffrer,
          });
          if (controleurVocal.obtenir() === vocal) controleurVocal.effacer();
          choix?.setAttribute('aria-pressed', 'false');
          if (reponsesEnCoursDm.get(conversationId) === reponse)
            reponsesEnCoursDm.delete(conversationId);
          actualiserApercuReponseDm();
          await integrerMessagePrive(envoye);
        } catch (erreur) {
          notifier(messageErreur(erreur), true);
        } finally {
          envoiVocal = false;
          controleurVocal.verrouiller(false);
          if (choix) choix.disabled = false;
        }
        return;
      }
      choix?.setAttribute('aria-pressed', 'false');
      if (pieces.length) {
        envoyerPiecesDm(content, chiffrer);
        return;
      }
      const auteurId = state.currentUserId;
      const conversationId = state.activeConversationId;
      const reponse = reponsesEnCoursDm.get(conversationId) ?? null;
      messageInput.value = '';
      reponsesEnCoursDm.delete(conversationId);
      actualiserApercuReponseDm();

      if (etatReseau.statut !== 'connecte') {
        ajouterMessageEnAttenteDm(conversationId, {
          ...ChatUiShared.creerMessageEnAttente({
            conversationId,
            auteurId,
            contenu: content,
            reponse,
          }),
          chiffrer,
        });
        await renderActiveConversation({ conserverPositionScroll: true });
        return;
      }

      if (timersArretSaisieDm[conversationId]) {
        clearTimeout(timersArretSaisieDm[conversationId]);
        delete timersArretSaisieDm[conversationId];
      }

      void signalerSaisie(conversationId, auteurId, false);

      let envoye;
      try {
        envoye = await window.electronAPI.envoyerMessagePrive({
          conversationId,
          contenu: content,
          utilisateurId: auteurId,
          reponseAId: reponse?.id,
          chiffrer,
        });
      } catch (erreur) {
        const citeInvalide = LogiqueInterface.estErreurCiteInvalide(erreur);
        ajouterMessageEnAttenteDm(conversationId, {
          ...ChatUiShared.creerMessageEnAttente({
            conversationId,
            auteurId,
            contenu: content,
            reponse: citeInvalide ? null : reponse,
            raison: messageErreur(erreur),
          }),
          chiffrer,
        });
        await renderActiveConversation({ conserverPositionScroll: true });
        notifier(messageErreur(erreur), true);
        return;
      }
      try {
        await integrerMessagePrive(envoye);
      } catch (erreur) {
        notifier(messageErreur(erreur), true);
        await renderActiveConversation({ conserverPositionScroll: true });
      }
    });

    messageInput.addEventListener('input', async (event) => {
      if (etatReseau.statut !== 'connecte') return;
      const aDuTexte = event.target.value.trim().length > 0;
      const auteurId = state.currentUserId;
      const conversationId = state.activeConversationId;

      if (!auteurId || !conversationId) return;

      if (timersArretSaisieDm[conversationId]) {
        clearTimeout(timersArretSaisieDm[conversationId]);
        delete timersArretSaisieDm[conversationId];
      }

      if (aDuTexte) {
        timersArretSaisieDm[conversationId] = setTimeout(async () => {
          delete timersArretSaisieDm[conversationId];
          delete saisieSignaleeDmA[conversationId];
          if (etatReseau.statut !== 'connecte') return;
          await signalerSaisie(conversationId, auteurId, false);
          await actualiserIndicateurSaisie();
        }, 10000);
        if (
          Date.now() - (saisieSignaleeDmA[conversationId] ?? 0) <
          RENOUVELLEMENT_SAISIE_DM_MS
        )
          return;
        saisieSignaleeDmA[conversationId] = Date.now();
        await signalerSaisie(conversationId, auteurId, true);
      } else {
        delete saisieSignaleeDmA[conversationId];
        await signalerSaisie(conversationId, auteurId, false);
        await actualiserIndicateurSaisie();
      }
    });
  }
}
