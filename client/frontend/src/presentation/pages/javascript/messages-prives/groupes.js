'use strict';

(() => {
  const dialogue = document.getElementById('private-groups-dialog');
  if (!dialogue) return;
  const select = (id) => document.getElementById(id);
  const api = window.electronAPI;
  const LI = window.LogiqueInterface;
  const vueMembres = select('private-group-members-view');
  const titre = select('private-groups-title');
  const creation = select('private-group-create');
  const discussion = select('private-group-chat');
  const statutConnexion = select('connection-status');
  const actionsDm = statutConnexion?.parentElement;
  const actionsGroupe = select('private-group-topbar')?.querySelector(
    '.topbar-actions'
  );
  const liste = select('private-group-messages');
  const statut = select('private-group-chat-status');
  const statutDialogue = select('private-group-status');
  const selecteur = select('private-group-picker');
  const invites = select('private-group-selected');
  const envoyer = select('private-group-send');
  const champ = select('private-group-input');
  const mode = select('private-group-encrypt');
  const soumettreMessage = envoyer.querySelector('button[type="submit"]');
  const apercuReponse = select('private-group-reply-preview');
  const photoFichier = select('private-group-photo-file');
  const photoApercu = select('private-group-photo-preview');
  const photoTitre = select('private-group-photo');
  const photoRetirer = select('private-group-remove-photo');
  const boutonReglages = select('private-group-settings');
  const compteMembres = select('private-group-member-count');
  const dialogueRecherche = select('group-search-dialog');
  const champRecherche = dialogueRecherche.querySelector('.search-input');
  const statutRecherche = dialogueRecherche.querySelector('.search-status');
  const resultatsRecherche = dialogueRecherche.querySelector('.search-results');
  const membres = new Map();
  let avatarCourant = '';
  let photoVersion = 0;
  let photoEnCours = false;
  let creationEnCours = false;
  let rechercheVersion = 0;
  let minuteurRecherche = null;
  let selection = null;
  let details = null;
  let generation = 0;
  let curseur = null;
  let attente = false;
  let envoi = false;
  let groupes = [];
  let edition = null;
  let messages = [];
  let signature = '';
  let reponseEnCours = null;
  let controleur = null;
  let dernierMarque = null;
  let relireApres = false;
  let numeroListe = 0;
  let marquageEnCours = false;
  let retraitEnCours = false;

  const reseau = () => etatReseau;
  const controleurVocal = window.AudioMessages.initialiser({
    prefixe: 'groupe-',
    champId: 'private-group-input',
    cible: () => selection?.id,
  });
  const piecesGroupe = window.PiecesJointes.initialiserSaisie({
    prefixe: 'groupe-',
    cible: () => selection?.id,
  });
  const enAttenteGroupes = new Map();
  const enCoursGroupes = new Set();

  const apiMessagesGroupe = {
    async modifierMessage(donnees) {
      await api.modifierMessage(donnees);
      messages = LI.actualiserExtraitsReponses(
        messages.map((message) =>
          message.id === donnees.messageId
            ? { ...message, contenu: donnees.contenu, modifie: true }
            : message
        ),
        { id: donnees.messageId, contenu: donnees.contenu }
      );
      rendreMessages({ forcer: true });
    },
    async supprimerMessage(donnees) {
      await api.supprimerMessage(donnees);
      messages = LI.marquerReponsesIndisponibles(
        messages.filter((message) => message.id !== donnees.messageId),
        donnees.messageId
      );
      rendreMessages({ forcer: true });
    },
  };

  function versLocal(message) {
    return {
      id: message.id,
      auteurId: message.senderId,
      contenu: message.content,
      ...(message.vocal ? { vocal: message.vocal } : {}),
      ...(message.fichiers ? { fichiers: message.fichiers } : {}),
      envoi: Date.parse(message.createdAt),
      chiffre: message.chiffre === true,
      illisible: message.illisible === true,
      modifie: message.modifie === true,
      pseudo: message.pseudo,
      avatar: message.avatar ?? null,
      ...(message.reponseA ? { reponseA: message.reponseA } : {}),
      reactions: message.reactions ?? [],
      maReaction: message.maReaction ?? null,
    };
  }

  function avantDans(a, b) {
    return a.envoi < b.envoi || (a.envoi === b.envoi && a.id < b.id);
  }

  function oublierSupprimes(recus, avant) {
    const presents = new Set(recus.map((message) => message.id));
    const borne =
      avant && recus.length
        ? recus.reduce((min, message) =>
            avantDans(message, min) ? message : min
          )
        : null;
    messages = messages.filter(
      (message) =>
        presents.has(message.id) || (borne && avantDans(message, borne))
    );
  }

  function fusionner(nouveaux) {
    const index = new Map(messages.map((message) => [message.id, message]));
    for (const message of nouveaux) index.set(message.id, message);
    messages = [...index.values()]
      .map((message) => {
        const cite = message.reponseA?.id
          ? index.get(message.reponseA.id)
          : null;
        if (!cite || message.reponseA.extrait || cite.illisible) return message;
        return {
          ...message,
          reponseA: {
            ...message.reponseA,
            ...LI.creerReponseEnCours(cite),
          },
        };
      })
      .sort(
        (a, b) => a.envoi - b.envoi || Number(a.id > b.id) - Number(a.id < b.id)
      );
  }

  function initiale(nom) {
    return (nom || '?').charAt(0).toUpperCase();
  }

  function nomAuteur(utilisateurId) {
    if (utilisateurId === state.currentUserId) return t('dm.me');
    return (
      details?.personnes?.find((personne) => personne.id === utilisateurId)
        ?.pseudo ??
      messages.find((message) => message.auteurId === utilisateurId)?.pseudo ??
      t('channels.unknownUser')
    );
  }

  function reactions() {
    controleur ??= ChatUiShared.creerControleurReactions({
      api,
      t,
      notifier,
      messageErreur,
      getEtatReseau: reseau,
      utilisateurActuelId: () => state.currentUserId,
      transformer(messageId, transformer) {
        let visible = false;
        messages = messages.map((message) => {
          if (message.id !== messageId) return message;
          visible = true;
          return transformer(message);
        });
        return visible;
      },
      rafraichir: () => rendreMessages({ forcer: true }),
    });
    return controleur;
  }

  async function actualiserGroupes() {
    const numero = ++numeroListe;
    try {
      const reponse = await api.listerGroupesPrives();
      if (numero !== numeroListe) return;
      groupes = Array.isArray(reponse) ? reponse : [];
      if (selection && !groupes.some((groupe) => groupe.id === selection.id)) {
        fermerDiscussion();
        notifier(t('privateGroups.removedFromGroup'), true);
        renderConversationList();
      } else {
        rendreGroupes();
      }
      mettreAJourBadgeApplication();
      void marquerLu();
    } catch {
      return;
    }
  }

  function listeEstEnBas() {
    return liste.scrollHeight - liste.scrollTop - liste.clientHeight < 60;
  }

  async function marquerLu() {
    const id = selection?.id;
    const dernier = messages.at(-1)?.id;
    if (!id || !dernier || marquageEnCours || !fenetreEstFocusee) return;
    if (!listeEstEnBas()) return;
    const groupe = groupes.find((item) => item.id === id);
    if (!(groupe?.nonLus > 0) && dernierMarque === dernier) return;
    const dernierListe = groupe?.dernierMessage?.id;
    if (dernierListe && dernierListe !== dernier) return;
    marquageEnCours = true;
    try {
      const reponse = await api.marquerGroupePriveLu({
        id,
        messageId: dernier,
      });
      if (selection?.id === id) dernierMarque = dernier;
      const actuel = groupes.find((item) => item.id === id);
      if (actuel && Number.isInteger(reponse?.nonLus)) {
        actuel.nonLus = reponse.nonLus;
      }
      rendreGroupes();
      mettreAJourBadgeApplication();
    } catch {
      return;
    } finally {
      marquageEnCours = false;
      if (selection && selection.id !== id) void marquerLu();
    }
  }

  function rendreGroupes() {
    const conteneur = select('conversation-list');
    ChatUiShared.garderFocus(conteneur, () => rendreLignesGroupes(conteneur));
  }

  function rendreLignesGroupes(conteneur) {
    conteneur
      .querySelectorAll('[data-groupe-prive]')
      .forEach((ligne) => ligne.remove());
    if (!groupes.length || state.currentFilter !== 'all') return;
    for (const groupe of groupes) {
      if (!correspondAuFiltreNom(groupe.nom)) continue;
      const ligne = document.createElement('li');
      ligne.dataset.groupePrive = groupe.id;
      ligne.className = 'conversation';
      ligne.classList.toggle('active', selection?.id === groupe.id);
      const avatar = document.createElement('span');
      avatar.className = 'avatar group-conversation-avatar';
      avatar.setAttribute('aria-hidden', 'true');
      avatar.textContent = initiale(groupe.nom);
      ChatUiShared.remplirAvatar(avatar, groupe.avatar);
      const nom = document.createElement('button');
      nom.type = 'button';
      nom.className = 'group-conversation-name';
      nom.dataset.cleFocus = `groupe:${groupe.id}`;
      if (selection?.id === groupe.id) nom.setAttribute('aria-current', 'true');
      nom.addEventListener('click', () => ouvrirGroupe(groupe));
      const info = document.createElement('span');
      info.className = 'conversation-info';
      const nomAffiche = document.createElement('span');
      nomAffiche.className = 'username';
      nomAffiche.textContent = groupe.nom;
      const apercu = document.createElement('span');
      apercu.className = 'last-message';
      apercu.textContent = groupe.dernierMessage?.illisible
        ? t('messages.unreadable')
        : (LI.texteApercu(
            groupe.dernierMessage?.content,
            t,
            groupe.dernierMessage?.vocalDureeMs != null,
            groupe.dernierMessage?.fichiers
          ) ?? t('dm.noMessage'));
      info.append(nomAffiche, apercu);
      nom.append(
        avatar,
        info,
        ...ChatUiShared.creerCompteurNonLus({
          classe: 'notif-count--conversation',
          nombre: groupe.nonLus ?? 0,
          visible: NotifPrefs.afficheRonds(state.currentUserId),
          t,
        })
      );
      ligne.append(nom);
      conteneur.append(ligne);
    }
    const dater = (ligne) => {
      const groupe = groupes.find(
        (item) => item.id === ligne.dataset.groupePrive
      );
      if (groupe) return Date.parse(groupe.actifLe);
      return (
        state.conversations.find(
          (item) => item.id === ligne.dataset.conversationId
        )?.lastMessage?.envoi ?? 0
      );
    };
    [...conteneur.querySelectorAll('li.conversation')]
      .sort((a, b) => dater(b) - dater(a))
      .forEach((ligne) =>
        conteneur.insertBefore(
          ligne,
          conteneur.querySelector('.conversation-more')
        )
      );
  }

  function creerAvatarPersonne(classe, personne) {
    const avatar = document.createElement('span');
    avatar.className = classe;
    avatar.setAttribute('aria-hidden', 'true');
    avatar.textContent = (ChatUiShared.nomAffiche(personne) || '?')
      .charAt(0)
      .toUpperCase();
    ChatUiShared.remplirAvatar(avatar, personne.avatar);
    return avatar;
  }

  function afficherInvites() {
    invites.replaceChildren(
      ...Array.from(membres.values(), (personne) => {
        const puce = document.createElement('span');
        puce.className = 'group-chip';
        const nom = document.createElement('span');
        nom.className = 'group-chip-name';
        nom.textContent = personne.pseudo;
        const retirer = document.createElement('button');
        retirer.type = 'button';
        retirer.className = 'group-chip-remove';
        retirer.textContent = '×';
        retirer.setAttribute(
          'aria-label',
          t('privateGroups.removePerson', { name: personne.pseudo })
        );
        retirer.addEventListener('click', () => basculerPersonne(personne));
        puce.append(
          creerAvatarPersonne('avatar small', personne),
          nom,
          retirer
        );
        return puce;
      })
    );
    const aide = select('private-group-help');
    aide.hidden = Boolean(edition) || membres.size >= 2;
    if (aide.hidden)
      select('private-group-submit').removeAttribute('aria-describedby');
    else
      select('private-group-submit').setAttribute('aria-describedby', aide.id);
    afficherPhoto();
  }

  function basculerPersonne(personne) {
    if (membres.has(personne.id)) membres.delete(personne.id);
    else if (membres.size < 9) membres.set(personne.id, personne);
    for (const ligne of selecteur.querySelectorAll('.user-choice')) {
      const choisi = membres.has(ligne.dataset.userId);
      ligne.classList.toggle('group-choice-selected', choisi);
      const action = ligne.querySelector('.user-choice-action');
      if (!action) continue;
      const libelle = t(choisi ? 'privateGroups.added' : 'privateGroups.add');
      const nom = ligne.querySelector('.user-choice-identity strong');
      action.textContent = libelle;
      action.setAttribute('aria-label', `${libelle} · ${nom?.textContent}`);
      action.setAttribute('aria-pressed', String(choisi));
    }
    afficherInvites();
  }

  function preparerSelecteur() {
    selecteur.replaceChildren(
      ...ChatUiShared.creerSelecteurUtilisateurs({
        t,
        messageErreur,
        obtenirSuggestions: () => api.obtenirSuggestionsDm(),
        rechercher: async (texte) =>
          (await api.rechercherUtilisateurs(texte)).filter(
            (personne) => personne.id !== state.currentUserId
          ),
        garderSuggestion: (personne) => personne.id !== state.currentUserId,
        decrireAction: (personne) => ({
          libelle: t(
            membres.has(personne.id)
              ? 'privateGroups.added'
              : 'privateGroups.add'
          ),
          presse: membres.has(personne.id),
        }),
        surChoix: (personne) =>
          basculerPersonne({
            id: personne.id,
            pseudo: ChatUiShared.nomAffiche(personne) || personne.id,
            avatar: personne.avatar ?? null,
          }),
        messageAucuneSuggestion: t('dm.noSuggestions'),
      })
    );
  }

  new MutationObserver(() => {
    for (const ligne of selecteur.querySelectorAll('.user-choice')) {
      ligne.classList.toggle(
        'group-choice-selected',
        membres.has(ligne.dataset.userId)
      );
    }
  }).observe(selecteur, { childList: true, subtree: true });

  function afficherCreation(groupe = null) {
    edition = groupe;
    statutDialogue.textContent = '';
    vueMembres.hidden = true;
    creation.hidden = false;
    creation.reset();
    titre.textContent = t(
      groupe ? 'privateGroups.edit' : 'privateGroups.create'
    );
    select('private-group-submit').textContent = t(
      groupe ? 'privateGroups.save' : 'privateGroups.create'
    );
    select('private-group-name').value = groupe?.nom ?? '';
    ++photoVersion;
    photoEnCours = false;
    avatarCourant = groupe?.avatar ?? '';
    membres.clear();
    for (const personne of groupe?.personnes ?? []) {
      if (personne.id !== groupe.hoteId) membres.set(personne.id, personne);
    }
    preparerSelecteur();
    afficherInvites();
    if (!dialogue.open) dialogue.showModal();
    select('private-group-name').focus();
  }

  async function chargerDetails() {
    const id = selection?.id;
    if (!id) return null;
    const groupe = await api.obtenirGroupePrive({ id });
    if (id !== selection?.id) return null;
    details = groupe;
    afficherIdentite(groupe);
    return groupe;
  }

  async function retirerMembre(groupe, personne) {
    if (retraitEnCours) return;
    retraitEnCours = true;
    const boutons = vueMembres.querySelectorAll('.member-action');
    for (const bouton of boutons) bouton.disabled = true;
    try {
      await api.modifierGroupePrive({
        id: groupe.id,
        nom: groupe.nom,
        avatar: groupe.avatar ?? '',
        revision: groupe.revision,
        membres: groupe.membres.filter(
          (membre) => membre !== personne.id && membre !== groupe.hoteId
        ),
      });
      notifier(t('privateGroups.memberRemoved'));
      retraitEnCours = false;
      await afficherMembres();
      if (!dialogue.contains(document.activeElement)) {
        (
          vueMembres.querySelector('.member-action') ??
          dialogue.querySelector('.close-button')
        )?.focus();
      }
      void actualiserGroupes();
    } catch (erreur) {
      retraitEnCours = false;
      for (const bouton of boutons) bouton.disabled = false;
      statutDialogue.textContent = messageErreur(erreur);
    }
  }

  function ligneMembre(groupe, personne) {
    const ligne = document.createElement('div');
    ligne.className = 'member-row';
    const moi = personne.id === state.currentUserId;
    const affichee = moi
      ? {
          ...personne,
          alias: state.preferences?.alias || personne.alias,
          avatar: state.preferences?.avatar ?? personne.avatar,
        }
      : personne;
    const avatar = creerAvatarPersonne(
      'avatar member-avatar group-member-avatar',
      affichee
    );
    const identite = document.createElement('div');
    identite.className = 'member-identity';
    const nom = document.createElement('span');
    nom.className = 'member-name';
    const nomAffiche = ChatUiShared.nomAffiche(affichee);
    nom.textContent = moi ? `${nomAffiche} (${t('dm.me')})` : nomAffiche;
    identite.append(nom);
    if (personne.id === groupe.hoteId) {
      const detailsMembre = document.createElement('div');
      detailsMembre.className = 'member-details';
      const role = document.createElement('span');
      role.className = 'member-role member-role--proprietaire';
      role.textContent = t('privateGroups.host');
      detailsMembre.append(role);
      identite.append(detailsMembre);
    }
    ligne.append(avatar, identite);
    if (
      groupe.hoteId === state.currentUserId &&
      personne.id !== state.currentUserId
    ) {
      const actions = document.createElement('div');
      actions.className = 'member-actions';
      const retirer = document.createElement('button');
      retirer.type = 'button';
      retirer.className = 'member-action danger';
      retirer.textContent = t('privateGroups.remove');
      retirer.setAttribute(
        'aria-label',
        `${t('privateGroups.remove')} · ${personne.pseudo}`
      );
      retirer.addEventListener('click', () => retirerMembre(groupe, personne));
      actions.append(retirer);
      ligne.append(actions);
    }
    return ligne;
  }

  function boutonConfirme(libelle, confirmation, action) {
    const bouton = document.createElement('button');
    bouton.type = 'button';
    bouton.className = 'secondary-button danger';
    bouton.textContent = t(libelle);
    bouton.addEventListener('click', async () => {
      if (bouton.dataset.confirme !== 'true') {
        bouton.dataset.confirme = 'true';
        bouton.textContent = t(confirmation);
        return;
      }
      bouton.disabled = true;
      try {
        await action();
      } catch (erreur) {
        statutDialogue.textContent = messageErreur(erreur);
        bouton.disabled = false;
      }
    });
    return bouton;
  }

  function actionsConversation(groupe) {
    const actions = document.createElement('div');
    actions.className = 'group-danger-actions';
    const terminer = async (operation, message) => {
      await operation({ id: groupe.id });
      dialogue.close();
      fermerDiscussion();
      notifier(t(message));
      void actualiserGroupes();
    };
    actions.append(
      boutonConfirme('privateGroups.leave', 'privateGroups.leaveConfirm', () =>
        terminer(api.quitterGroupePrive, 'privateGroups.left')
      )
    );
    if (groupe.hoteId === state.currentUserId) {
      actions.append(
        boutonConfirme(
          'privateGroups.delete',
          'privateGroups.deleteConfirm',
          () => terminer(api.supprimerGroupePrive, 'privateGroups.deleted')
        )
      );
    }
    return actions;
  }

  async function afficherMembres() {
    if (!selection) return;
    edition = null;
    creation.hidden = true;
    vueMembres.hidden = false;
    statutDialogue.textContent = '';
    titre.textContent = t('privateGroups.members');
    if (!dialogue.open) dialogue.showModal();
    try {
      const groupe = await chargerDetails();
      if (!groupe || !dialogue.open || creation.hidden === false) return;
      titre.textContent = `${t('privateGroups.members')} — ${groupe.personnes.length}`;
      const ordre = [...groupe.personnes].sort(
        (a, b) =>
          Number(b.id === groupe.hoteId) - Number(a.id === groupe.hoteId) ||
          String(a.pseudo).localeCompare(String(b.pseudo))
      );
      vueMembres.replaceChildren(
        ...ordre.map((personne) => ligneMembre(groupe, personne)),
        actionsConversation(groupe)
      );
    } catch {
      if (dialogue.open) statutDialogue.textContent = t('privateGroups.error');
    }
  }

  async function afficherReglages() {
    try {
      const groupe = (await chargerDetails()) ?? details;
      if (groupe) afficherCreation(groupe);
    } catch {
      notifier(t('privateGroups.error'), true);
    }
  }

  function fermerDiscussion() {
    if (!selection) return;
    ++generation;
    selection = null;
    controleurVocal.actualiserDisponibilite();
    controleurVocalDm?.actualiserDisponibilite();
    piecesGroupe.actualiser();
    piecesDm?.actualiser();
    details = null;
    messages = [];
    signature = '';
    reponseEnCours = null;
    ++rechercheVersion;
    resultatsRecherche.replaceChildren();
    champRecherche.value = '';
    if (dialogueRecherche.open) dialogueRecherche.close();
    discussion.hidden = true;
    if (statutConnexion) actionsDm?.append(statutConnexion);
    select('main').classList.remove('group-conversation-open');
    void window.themeConversationPage?.actualiser();
  }

  function afficherPhoto() {
    ChatUiShared.remplirAvatar(photoApercu, avatarCourant);
    photoRetirer.hidden = !avatarCourant;
    const bloque = creationEnCours || photoEnCours;
    photoRetirer.disabled = creationEnCours;
    select('private-group-choose-photo').disabled = bloque;
    select('private-group-submit').disabled =
      bloque || (!edition && membres.size < 2);
  }

  select('private-group-choose-photo').addEventListener('click', () =>
    photoFichier.click()
  );
  photoRetirer.addEventListener('click', () => {
    ++photoVersion;
    photoEnCours = false;
    avatarCourant = '';
    afficherPhoto();
  });
  photoFichier.addEventListener('change', async () => {
    const fichier = photoFichier.files?.[0];
    photoFichier.value = '';
    if (!fichier) return;
    const courant = ++photoVersion;
    photoEnCours = true;
    afficherPhoto();
    try {
      const donnees = await window.AvatarImage.redimensionner(fichier);
      if (courant === photoVersion) avatarCourant = donnees;
    } catch (erreur) {
      if (courant === photoVersion) {
        statutDialogue.textContent = t(
          erreur.message === 'AVATAR_TROP_GRAND'
            ? 'profile.avatarTooLarge'
            : 'profile.avatarInvalid'
        );
      }
    } finally {
      if (courant === photoVersion) {
        photoEnCours = false;
        afficherPhoto();
      }
    }
  });

  creation.addEventListener('submit', async (event) => {
    event.preventDefault();
    const soumettre = select('private-group-submit');
    if (!edition && membres.size < 2) {
      statutDialogue.textContent = t('privateGroups.people');
      return;
    }
    if (!select('private-group-name').value.trim()) {
      statutDialogue.textContent = t('privateGroups.nameRequired');
      select('private-group-name').focus();
      return;
    }
    if (soumettre.disabled) return;
    creationEnCours = true;
    afficherPhoto();
    const courant = generation;
    try {
      const donnees = {
        nom: select('private-group-name').value.trim(),
        membres: [...membres.keys()],
        avatar: avatarCourant,
      };
      const groupe = edition
        ? await api.modifierGroupePrive({
            ...donnees,
            id: edition.id,
            revision: edition.revision,
          })
        : await api.creerGroupePrive(donnees);
      if (courant === generation && dialogue.open) {
        dialogue.close();
        if (edition && selection?.id === groupe.id) {
          selection = groupe;
          void chargerDetails();
        } else {
          ouvrirGroupe(groupe);
        }
      }
      void actualiserGroupes();
    } catch (erreur) {
      if (courant === generation)
        statutDialogue.textContent =
          messageErreur(erreur) || t('privateGroups.error');
    } finally {
      creationEnCours = false;
      afficherPhoto();
    }
  });

  function ouvrirGroupe(groupe) {
    selection = groupe;
    controleurVocal.actualiserDisponibilite();
    controleurVocalDm?.actualiserDisponibilite();
    piecesGroupe.actualiser();
    piecesDm?.actualiser();
    details = null;
    dernierMarque = null;
    ++generation;
    ++rechercheVersion;
    resultatsRecherche.replaceChildren();
    champRecherche.value = '';
    attente = false;
    relireApres = false;
    envoi = false;
    curseur = null;
    messages = [];
    signature = '';
    reponseEnCours = null;
    actualiserApercuReponse();
    liste.replaceChildren();
    statut.textContent = '';
    select('main').classList.add('group-conversation-open');
    discussion.hidden = false;
    void window.themeConversationPage?.actualiser();
    if (statutConnexion) actionsGroupe?.append(statutConnexion);
    definirConversationActivePourNotifs(null);
    afficherIdentite(groupe);
    renderConversationList();
    envoyer.reset();
    mode.setAttribute('aria-pressed', 'false');
    mode.disabled = false;
    soumettreMessage.disabled = false;
    void chargerDetails().catch(() => {});
    void chargerMessages();
    champ.focus();
  }

  async function chargerMessages(plusAnciens = false, forcer = false) {
    if (!selection || (plusAnciens && !curseur)) return false;
    if (attente) {
      if (forcer) relireApres = true;
      return false;
    }
    const courant = generation;
    attente = true;
    try {
      const page = await api.historiqueGroupePrive({
        id: selection.id,
        avant: plusAnciens ? curseur : undefined,
      });
      if (courant !== generation) return false;
      if (statut.textContent === t('privateGroups.error'))
        statut.textContent = '';
      if (plusAnciens || messages.length === 0) curseur = page.avant;
      afficherIdentite(page.groupe);
      const recus = page.messages.map(versLocal);
      const connus = new Set(messages.map((message) => message.id));
      const nouveau =
        !plusAnciens && connus.size > 0
          ? recus.findLast(
              (message) =>
                !connus.has(message.id) &&
                message.auteurId !== state.currentUserId
            )
          : undefined;
      if (!plusAnciens) oublierSupprimes(recus, page.avant);
      fusionner(recus);
      rendreMessages(
        plusAnciens ? { conserverPosition: true } : { suivre: true }
      );
      if (nouveau) {
        ChatUiShared.annoncerMessage({
          nom: nomAuteur(nouveau.auteurId),
          message: nouveau,
          t,
        });
      }
      if (!plusAnciens) void marquerLu();
      return true;
    } catch {
      if (courant === generation) statut.textContent = t('privateGroups.error');
      return false;
    } finally {
      if (courant === generation) {
        attente = false;
        if (relireApres) {
          relireApres = false;
          void chargerMessages();
        }
      }
    }
  }

  function creerLigne(message) {
    const ligne = document.createElement('article');
    const propre = message.auteurId === state.currentUserId;
    ligne.className = 'message-row';
    ligne.dataset.messageId = message.id;
    if (propre) ligne.classList.add('own-message');
    ChatUiShared.marquerMessageCible(ligne, message.id);
    const avatar = document.createElement('div');
    avatar.className = 'avatar';
    avatar.textContent = initiale(
      propre
        ? state.preferences?.alias || state.utilisateurActuel?.pseudo
        : nomAuteur(message.auteurId)
    );
    ChatUiShared.remplirAvatar(
      avatar,
      propre ? state.preferences?.avatar : message.avatar
    );
    if (!propre) {
      ChatUiShared.rendreAvatarCliquable(avatar, {
        utilisateurId: message.auteurId,
        nom: nomAuteur(message.auteurId),
        t,
        ouvrir: (id) =>
          ouvrirProfilDm(id, {
            id,
            pseudo: nomAuteur(id),
            avatar: message.avatar,
          }),
      });
    }
    const corps = document.createElement('div');
    corps.className = 'message-body';
    const meta = document.createElement('div');
    meta.className = 'message-meta';
    const auteur = document.createElement('span');
    auteur.className = 'author';
    auteur.textContent = nomAuteur(message.auteurId);
    const heure = document.createElement('span');
    heure.className = 'timestamp';
    heure.textContent = ChatUiShared.heureMessage(message.envoi);
    meta.append(auteur, heure);
    if (message.modifie) {
      const modifie = document.createElement('span');
      modifie.className = 'edited-label';
      modifie.textContent = `(${t('messages.edited')})`;
      meta.append(modifie);
    }
    if (message.chiffre) meta.append(ChatUiShared.creerMarqueChiffre(t));
    corps.append(meta);
    const citation = ChatUiShared.creerCitationReponse({
      message,
      nomAuteur,
      t,
      surAller: (id) => void allerAuMessage(id),
    });
    if (citation) corps.append(citation);
    const texte = document.createElement('p');
    texte.className = 'text';
    const pieces = message.vocal
      ? null
      : window.PiecesJointes.creerPieces(message, { notifier, messageErreur });
    if (message.vocal && !message.illisible) {
      texte.appendChild(
        window.AudioMessages.creerLecteur(message, t, notifier, messageErreur)
      );
    } else {
      ChatUiShared.remplirTexteMessage(
        texte,
        message.illisible ? t('messages.unreadable') : message.contenu
      );
      texte.hidden = Boolean(pieces) && !message.contenu;
    }
    corps.append(
      pieces ? window.PiecesJointes.envelopper(pieces, texte) : texte
    );
    const barre = ChatUiShared.creerBarreReactions({
      message,
      t,
      surPuce: reactions().surPuce,
      surDoubleClic: reactions().surDoubleClic,
      getEtatReseau: reseau,
      estVerrouille: reactions().estVerrouille,
    });
    if (barre) corps.append(barre);
    ChatUiShared.brancherDoubleClic(ligne, message, reactions().surDoubleClic);
    const optionsActions = {
      message,
      t,
      notifier,
      surRepondre: demarrerReponse,
      getEtatReseau: reseau,
      surJaime: reactions().surJaime,
      surSelecteur: reactions().surSelecteur,
      estVerrouille: reactions().estVerrouille,
    };
    corps.append(
      propre && !message.illisible
        ? ChatUiShared.creerActionsMessage({
            ...optionsActions,
            message: { ...message, chiffreDemande: message.chiffre },
            texteEl: texte,
            api: apiMessagesGroupe,
            utilisateurId: () => state.currentUserId,
            notifier,
            messageErreur,
            champMessage: champ,
          })
        : actionsAutreMembre(optionsActions)
    );
    ligne.append(avatar, corps);
    return ligne;
  }

  function enAttenteOuvertes() {
    return enAttenteGroupes.get(selection?.id) ?? [];
  }

  function remplacerEnAttente(message, modifier) {
    const liste = enAttenteGroupes.get(message.conversationId) ?? [];
    const restants = liste
      .map((item) => (item.id === message.id ? modifier(item) : item))
      .filter(Boolean);
    if (restants.length) enAttenteGroupes.set(message.conversationId, restants);
    else enAttenteGroupes.delete(message.conversationId);
  }

  async function envoyerEnAttente(message) {
    if (enCoursGroupes.has(message.id)) return;
    if (reseau().statut !== 'connecte') {
      notifier(t('messages.stillOffline'), true);
      return;
    }
    enCoursGroupes.add(message.id);
    rendreMessages({ forcer: true, suivre: true });
    let envoye;
    try {
      envoye = await window.PiecesJointes.envoyer({
        type: 'groupe',
        cibleId: message.conversationId,
        message,
      });
    } catch (erreur) {
      const citeInvalide = LI.estErreurCiteInvalide(erreur);
      remplacerEnAttente(message, (item) => {
        const { reponseA, ...sansReponse } = item;
        return {
          ...(citeInvalide ? sansReponse : { ...sansReponse, reponseA }),
          raison: messageErreur(erreur),
        };
      });
      enCoursGroupes.delete(message.id);
      notifier(messageErreur(erreur), true);
      rendreMessages({ forcer: true });
      return;
    }
    remplacerEnAttente(message, () => null);
    enCoursGroupes.delete(message.id);
    window.PiecesJointes.adopter(message.piecesLocales, envoye?.fichiers);
    if (selection?.id === message.conversationId) {
      await chargerMessages(false, true);
    }
    rendreMessages({ forcer: true, suivre: true });
  }

  function supprimerEnAttente(message) {
    if (enCoursGroupes.has(message.id)) return;
    window.PiecesJointes.liberer(message.piecesLocales);
    remplacerEnAttente(message, () => null);
    rendreMessages({ forcer: true });
  }

  function creerLigneEnAttente(message) {
    const ligne = document.createElement('article');
    ligne.className = 'message-row own-message non-livre';
    ligne.dataset.messageId = message.id;
    const avatar = document.createElement('div');
    avatar.className = 'avatar';
    avatar.textContent = initiale(
      state.preferences?.alias || state.utilisateurActuel?.pseudo
    );
    ChatUiShared.remplirAvatar(avatar, state.preferences?.avatar);
    const corps = document.createElement('div');
    corps.className = 'message-body';
    const meta = document.createElement('div');
    meta.className = 'message-meta';
    const auteur = document.createElement('span');
    auteur.className = 'author';
    auteur.textContent = nomAuteur(message.auteurId);
    const heure = document.createElement('span');
    heure.className = 'timestamp';
    heure.textContent = ChatUiShared.heureMessage(message.envoi);
    meta.append(auteur, heure);
    if (message.chiffrer) meta.append(ChatUiShared.creerMarqueChiffre(t));
    corps.append(meta);
    const citation = ChatUiShared.creerCitationReponse({
      message,
      nomAuteur,
      t,
      surAller: (id) => void allerAuMessage(id),
    });
    if (citation) corps.append(citation);
    const texte = document.createElement('p');
    texte.className = 'text';
    ChatUiShared.remplirTexteMessage(texte, message.contenu);
    texte.hidden = !message.contenu;
    corps.append(
      window.PiecesJointes.envelopper(
        window.PiecesJointes.creerPieces(message, { notifier }),
        texte
      ),
      enCoursGroupes.has(message.id)
        ? window.PiecesJointes.creerProgression(message)
        : ChatUiShared.creerActionsMessageNonLivre({
            message,
            t,
            onReessayer: envoyerEnAttente,
            onSupprimer: supprimerEnAttente,
            champSaisie: champ,
          })
    );
    ligne.append(avatar, corps);
    return ligne;
  }

  function envoyerPieces(contenu) {
    const message = window.PiecesJointes.creerMessageEnAttente({
      conversationId: selection.id,
      auteurId: state.currentUserId,
      contenu,
      reponse: reponseEnCours,
      chiffrer: mode.getAttribute('aria-pressed') === 'true',
      pieces: piecesGroupe.prendre(),
    });
    envoyer.reset();
    mode.setAttribute('aria-pressed', 'false');
    reponseEnCours = null;
    actualiserApercuReponse();
    enAttenteGroupes.set(message.conversationId, [
      ...enAttenteOuvertes(),
      message,
    ]);
    rendreMessages({ forcer: true, allerEnBas: true });
    if (reseau().statut !== 'connecte') return;
    void envoyerEnAttente(message);
  }

  function actionsAutreMembre(options) {
    const actions = ChatUiShared.creerActionsReponse(options);
    if (!options.message.illisible)
      actions.append(
        ChatUiShared.creerBoutonSignalement({
          message: options.message,
          t,
          notifier,
          messageErreur,
          getEtatReseau: reseau,
        })
      );
    return actions;
  }

  function rendreMessages({
    suivre = false,
    conserverPosition = false,
    forcer = false,
    allerEnBas = false,
  } = {}) {
    const enAttente = enAttenteOuvertes();
    const nouvelle = JSON.stringify([
      messages,
      state.preferences?.avatar ?? null,
      details?.personnes ?? null,
      enAttente.map((message) => [
        message.id,
        enCoursGroupes.has(message.id),
        message.raison ?? null,
      ]),
    ]);
    if (!forcer && nouvelle === signature) return;
    signature = nouvelle;
    const position = liste.scrollTop;
    const hauteur = liste.scrollHeight;
    const enBas = hauteur - position - liste.clientHeight < 60;
    const focus = ChatUiShared.sauverFocus();
    const lignes = [
      ...messages.map(creerLigne),
      ...enAttente.map(creerLigneEnAttente),
    ];
    if (lignes.length) liste.replaceChildren(...lignes);
    else
      liste.replaceChildren(
        Object.assign(document.createElement('p'), {
          className: 'empty-state',
          textContent: t('privateGroups.noMessages'),
        })
      );
    ChatUiShared.restaurerFocus(focus);
    if (conserverPosition)
      liste.scrollTop = position + liste.scrollHeight - hauteur;
    else if (allerEnBas || (suivre && (enBas || hauteur <= liste.clientHeight)))
      liste.scrollTop = liste.scrollHeight;
    else liste.scrollTop = position;
  }

  async function allerAuMessage(messageId) {
    const courant = generation;
    if (ChatUiShared.allerAuMessageAffiche(liste, messageId)) return;
    while (!messages.some((message) => message.id === messageId)) {
      const avant = curseur;
      if (!avant || !(await chargerMessages(true))) break;
      if (courant !== generation) return;
      if (curseur === avant) break;
    }
    if (courant !== generation) return;
    rendreMessages({ forcer: true });
    if (!ChatUiShared.allerAuMessageAffiche(liste, messageId))
      notifier(t('search.messageNotFound'), true);
  }

  function actualiserApercuReponse() {
    ChatUiShared.afficherApercuReponse({
      conteneur: apercuReponse,
      reponse: reponseEnCours,
      nomAuteur,
      t,
      surAnnuler: () => {
        reponseEnCours = null;
        actualiserApercuReponse();
        champ.focus();
      },
    });
  }

  function demarrerReponse(message) {
    reponseEnCours = LI.creerReponseEnCours({
      ...message,
      contenu: message.illisible ? t('messages.unreadable') : message.contenu,
    });
    actualiserApercuReponse();
    champ.focus();
  }

  function afficherIdentite(groupe) {
    select('private-group-title').textContent = groupe.nom;
    select('private-group-title').title = groupe.nom;
    photoTitre.textContent = initiale(groupe.nom);
    ChatUiShared.remplirAvatar(photoTitre, groupe.avatar);
    const nombre = groupe.membres?.length ?? groupe.personnes?.length ?? 0;
    compteMembres.textContent = t(
      nombre === 1
        ? 'privateGroups.memberCountOne'
        : 'privateGroups.memberCount',
      { n: nombre }
    );
    boutonReglages.hidden = groupe.hoteId !== state.currentUserId;
    if (selection && selection.id === groupe.id)
      selection = { ...selection, ...groupe };
  }

  const texteRecherche = (texte) =>
    LI.plierRecherche(texte, window.I18n?.obtenirLangue?.());

  async function chercher() {
    const terme = champRecherche.value.trim();
    const version = ++rechercheVersion;
    resultatsRecherche.replaceChildren();
    if (!selection || !LI.peutRechercher(terme)) {
      statutRecherche.textContent = t('search.prompt');
      return;
    }
    const id = selection.id;
    const plie = texteRecherche(terme);
    statutRecherche.textContent = t('search.searching');
    let avant;
    try {
      do {
        const page = await api.historiqueGroupePrive({ id, avant });
        if (version !== rechercheVersion) return;
        for (const message of [...page.messages].reverse()) {
          if (
            message.illisible ||
            !texteRecherche(message.content).includes(plie)
          )
            continue;
          resultatsRecherche.append(
            ChatUiShared.creerResultatRecherche({
              resultat: {
                type: 'groupe',
                conversationId: id,
                auteurNom: nomAuteur(message.senderId),
                message: {
                  id: message.id,
                  contenu: message.content,
                  date: message.createdAt,
                },
              },
              terme,
              t,
              surChoix: (cible) => {
                dialogueRecherche.close();
                void allerAuMessage(cible.messageId);
              },
            })
          );
        }
        avant = page.avant;
      } while (avant);
      statutRecherche.textContent = resultatsRecherche.childElementCount
        ? ''
        : t('search.noResults');
    } catch (erreur) {
      if (version === rechercheVersion)
        statutRecherche.textContent = messageErreur(erreur);
    }
  }

  function ouvrirRecherche() {
    if (!selection) return;
    dialogueRecherche.querySelector('.search-title').textContent = t(
      'search.titleIn',
      { name: selection.nom }
    );
    if (!dialogueRecherche.open) dialogueRecherche.showModal();
    champRecherche.focus();
    champRecherche.select();
    if (!champRecherche.value.trim())
      statutRecherche.textContent = t('search.prompt');
  }

  champRecherche.addEventListener('input', () => {
    window.clearTimeout(minuteurRecherche);
    ++rechercheVersion;
    minuteurRecherche = window.setTimeout(() => void chercher(), 300);
  });
  champRecherche.addEventListener('keydown', (evenement) => {
    if (evenement.key !== 'Enter') return;
    evenement.preventDefault();
    window.clearTimeout(minuteurRecherche);
    void chercher();
  });
  dialogueRecherche
    .querySelector('.search-close')
    .addEventListener('click', () => dialogueRecherche.close());
  select('private-group-open-search').addEventListener(
    'click',
    ouvrirRecherche
  );

  envoyer.addEventListener('submit', async (event) => {
    event.preventDefault();
    const contenu = champ.value.trim();
    const vocal = controleurVocal.obtenir();
    const pieces = piecesGroupe.obtenir();
    if (!selection || envoi || (!contenu && !vocal && !pieces.length)) return;
    if (vocal && vocal.destination !== selection.id) {
      statut.textContent = t('audio.wrongConversation');
      return;
    }
    if (!vocal && pieces.length) {
      envoyerPieces(contenu);
      return;
    }
    const courant = generation;
    const reponse = reponseEnCours;
    envoi = true;
    soumettreMessage.disabled = true;
    mode.disabled = true;
    controleurVocal.verrouiller(true);
    statut.textContent = '';
    try {
      if (vocal) {
        const cibleId = selection.id;
        const donnees = await vocal.blob.arrayBuffer();
        await api.envoyerVocal({
          type: 'groupe',
          cibleId,
          donnees,
          dureeMs: vocal.duree,
          chiffrer: mode.getAttribute('aria-pressed') === 'true',
          ...(reponse ? { reponseAId: reponse.id } : {}),
        });
        if (controleurVocal.obtenir() === vocal) controleurVocal.effacer();
      } else {
        await api.envoyerMessageGroupePrive({
          id: selection.id,
          contenu,
          chiffrer: mode.getAttribute('aria-pressed') === 'true',
          ...(reponse ? { reponseAId: reponse.id } : {}),
        });
      }
      if (courant !== generation) return;
      if (champ.value.trim() === contenu) envoyer.reset();
      mode.setAttribute('aria-pressed', 'false');
      if (reponseEnCours === reponse) {
        reponseEnCours = null;
        actualiserApercuReponse();
      }
      await chargerMessages(false, true);
      liste.scrollTop = liste.scrollHeight;
    } catch (erreur) {
      if (courant === generation) statut.textContent = messageErreur(erreur);
    } finally {
      controleurVocal.verrouiller(false);
      if (courant === generation) {
        envoi = false;
        soumettreMessage.disabled = false;
        mode.disabled = false;
      }
    }
  });

  liste.addEventListener('scroll', () => {
    if (liste.scrollTop < 40 && curseur && !attente) void chargerMessages(true);
    if (listeEstEnBas()) void marquerLu();
  });
  brancherCadenasMessage(mode);
  select('private-group-members').addEventListener('click', afficherMembres);
  compteMembres.addEventListener('click', afficherMembres);
  boutonReglages.addEventListener('click', afficherReglages);
  window.groupesPrivesDm = {
    rendreGroupes,
    fermerDiscussion,
    creer: () => afficherCreation(),
    estOuvert: () => Boolean(selection),
    piecesJointes: () => piecesGroupe,
    idOuvert: () => selection?.id ?? null,
    totalNonLus: () =>
      groupes.reduce((total, groupe) => total + (groupe.nonLus ?? 0), 0),
    marquerLu: () => void marquerLu(),
    renvoyerEnAttente() {
      if (reseau().statut !== 'connecte') return;
      for (const liste of enAttenteGroupes.values()) {
        for (const message of liste) {
          if (!message.raison) void envoyerEnAttente(message);
        }
      }
    },
    demarrer() {
      void actualiserGroupes();
      setInterval(() => {
        void actualiserGroupes();
        void chargerMessages();
      }, 5000);
    },
  };
})();
