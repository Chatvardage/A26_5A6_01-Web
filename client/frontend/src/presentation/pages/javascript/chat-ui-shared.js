(function () {
  'use strict';

  let minuteurCompteARebours = null;

  function texteDetailReseau(etat, t) {
    if (etat.statut === 'connecte' || etat.statut === 'inconnu') return '';
    if (etat.cause === 'hors-ligne') return t('network.deviceOffline');
    if (etat.prochaineTentative) {
      const secondes = Math.max(
        0,
        Math.ceil((etat.prochaineTentative - Date.now()) / 1000)
      );
      return secondes > 0
        ? `${t('network.serverUnreachable')} · ${t('network.retryIn', { s: secondes })}`
        : t('network.retrying');
    }
    if (etat.statut === 'reconnexion') return t('network.retrying');
    return '';
  }

  function afficherEtatReseau({ etat, elements, t, composerAutorise = true }) {
    if (!etat) return;
    const {
      statutConnexion,
      libelleConnexion,
      detailConnexion,
      reessayer,
      messageInput,
      submitButton,
    } = elements;

    if (statutConnexion) {
      statutConnexion.dataset.state = etat.statut;
      statutConnexion.dataset.cause = etat.cause ?? '';
    }
    if (libelleConnexion) {
      const libelles = {
        connecte: t('network.connected'),
        deconnecte: t('network.disconnected'),
        reconnexion: t('network.reconnecting'),
      };
      libelleConnexion.textContent = libelles[etat.statut] ?? etat.statut;
    }

    const majDetail = () => {
      if (!detailConnexion) return;
      const texte = texteDetailReseau(etat, t);
      detailConnexion.textContent = texte;
      detailConnexion.hidden = !texte;
    };
    majDetail();
    if (minuteurCompteARebours) clearInterval(minuteurCompteARebours);
    minuteurCompteARebours = etat.prochaineTentative
      ? setInterval(majDetail, 1000)
      : null;

    if (reessayer) {
      reessayer.hidden = !(
        (etat.statut === 'deconnecte' || etat.statut === 'reconnexion') &&
        etat.cause !== 'hors-ligne'
      );
    }

    const composerBloque = !composerAutorise;
    if (messageInput) messageInput.disabled = composerBloque;
    if (submitButton) submitButton.disabled = composerBloque;

    const bloque = etat.statut !== 'connecte';
    document
      .querySelectorAll('[data-requires-network="true"]')
      .forEach((element) => {
        element.disabled = bloque;
      });
  }

  const DELAI_RECHERCHE_UTILISATEURS_MS = 250;

  function creerSelecteurUtilisateurs({
    t,
    messageErreur,
    obtenirSuggestions,
    rechercher,
    decrireAction,
    surChoix,
    garderSuggestion = () => true,
    messageAucuneSuggestion,
  }) {
    let minuteur = null;
    let numero = 0;

    const champ = document.createElement('input');
    champ.type = 'search';
    champ.classList.add('dm-search');
    champ.maxLength = 20;
    champ.autocomplete = 'off';
    champ.placeholder = t('dm.searchPlaceholder');
    champ.setAttribute('aria-label', t('dm.searchPlaceholder'));

    const titreEl = document.createElement('p');
    titreEl.classList.add('choice-section-title');
    const listeEl = document.createElement('div');
    listeEl.classList.add('choice-list');
    listeEl.setAttribute('aria-live', 'polite');

    function creerLigne(user) {
      const nom = nomAffiche(user);
      const { libelle, desactive = false, presse } = decrireAction(user);
      const ligne = document.createElement('div');
      ligne.classList.add('user-choice');
      ligne.dataset.userId = user.id;

      const avatar = document.createElement('span');
      avatar.classList.add('avatar', 'small');
      afficherPresenceChoix(avatar, user.present, t);
      avatar.textContent = nom.charAt(0).toUpperCase();
      remplirAvatar(avatar, user.avatar);

      const identite = document.createElement('span');
      identite.classList.add('user-choice-identity');
      const nomEl = document.createElement('strong');
      nomEl.textContent = nom;
      identite.appendChild(nomEl);
      if (user.alias) {
        const pseudoEl = document.createElement('small');
        pseudoEl.textContent = `@${user.pseudo}`;
        identite.appendChild(pseudoEl);
      }

      const action = document.createElement('button');
      action.type = 'button';
      action.classList.add('user-choice-action');
      action.textContent = libelle;
      action.disabled = desactive;
      action.setAttribute('aria-label', `${libelle} · ${nom}`);
      if (presse !== undefined)
        action.setAttribute('aria-pressed', String(presse));
      action.addEventListener('click', () => surChoix(user));
      ligne.addEventListener('click', (evenement) => {
        if (!action.contains(evenement.target)) action.click();
      });

      ligne.append(avatar, identite, action);
      return ligne;
    }

    function afficher({ titre = '', utilisateurs = [], messageVide }) {
      titreEl.textContent = titre;
      titreEl.hidden = !titre;
      if (!utilisateurs.length) {
        const vide = document.createElement('p');
        vide.classList.add('empty-state');
        vide.textContent = messageVide;
        listeEl.replaceChildren(vide);
        return;
      }
      listeEl.replaceChildren(...utilisateurs.map(creerLigne));
    }

    async function afficherSuggestions() {
      const n = ++numero;
      afficher({ messageVide: t('dm.searching') });
      let utilisateurs = [];
      try {
        utilisateurs = (await obtenirSuggestions()).filter(garderSuggestion);
      } catch {}
      if (n !== numero) return;
      afficher({
        titre: t('dm.suggestionsTitle'),
        utilisateurs,
        messageVide: messageAucuneSuggestion,
      });
    }

    async function lancerRecherche(texte) {
      const n = ++numero;
      afficher({ messageVide: t('dm.searching') });
      try {
        const utilisateurs = await rechercher(texte);
        if (n !== numero) return;
        afficher({
          titre: t('dm.resultsTitle'),
          utilisateurs,
          messageVide: t('dm.noResults'),
        });
      } catch (erreur) {
        if (n !== numero) return;
        afficher({
          messageVide: String(erreur?.message ?? '').includes('ERR_HTTP_404')
            ? t('dm.searchUnavailable')
            : messageErreur(erreur),
        });
      }
    }

    champ.addEventListener('input', () => {
      window.clearTimeout(minuteur);
      const texte = champ.value.trim();
      minuteur = window.setTimeout(
        () => (texte ? lancerRecherche(texte) : afficherSuggestions()),
        DELAI_RECHERCHE_UTILISATEURS_MS
      );
    });
    champ.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter') return;
      event.preventDefault();
      listeEl.querySelector('.user-choice:not(:disabled)')?.click();
    });

    void afficherSuggestions();
    window.setTimeout(() => champ.focus(), 0);
    return [champ, titreEl, listeEl];
  }

  function nomAffiche(utilisateur) {
    return utilisateur?.alias || utilisateur?.pseudo || '';
  }

  function remplirAvatar(element, avatar) {
    if (!element) return;
    let image = element.querySelector(':scope > img.avatar-img');
    if (!avatar) {
      image?.remove();
      element.classList.remove('has-photo');
      return;
    }
    if (!image) {
      image = document.createElement('img');
      image.className = 'avatar-img';
      image.alt = '';
      image.draggable = false;
      element.prepend(image);
    }
    if (image.getAttribute('src') !== avatar) image.src = avatar;
    element.classList.add('has-photo');
  }

  function afficherAvatarCourant({
    element,
    utilisateur,
    preferences,
    presences,
    etatReseau,
    t,
  }) {
    if (!element) return;
    const nom = preferences?.alias || utilisateur?.pseudo || '';
    const avatar = preferences?.avatar;
    if (avatar) {
      let image = element.querySelector('img');
      if (!image) {
        image = document.createElement('img');
        image.alt = '';
        image.draggable = false;
        element.replaceChildren(image);
      }
      if (image.getAttribute('src') !== avatar) image.src = avatar;
    } else {
      element.textContent = nom.charAt(0).toUpperCase();
    }

    if (!utilisateur || !etatReseau || etatReseau.statut === 'inconnu') {
      delete element.dataset.presence;
      element.removeAttribute('title');
      return;
    }
    const enLigne =
      etatReseau.statut === 'connecte' &&
      presences?.[utilisateur.id] === 'en-ligne';
    element.dataset.presence = enLigne ? 'en-ligne' : 'hors-ligne';
    element.title = enLigne ? t('network.online') : t('network.offline');
  }

  async function chargerEtatReseauEtPresences({ api, onEtat, onPresences }) {
    const [reseau, presences] = await Promise.all([
      api.obtenirEtatReseau(),
      api.obtenirPresences(),
    ]);
    onEtat(reseau);
    onPresences(presences);
    return { reseau, presences };
  }

  function brancherBoutonReessayer({
    api,
    element,
    getEtatReseau,
    notifierErreur,
  }) {
    element?.addEventListener('click', async () => {
      if (getEtatReseau()?.statut === 'connecte') return;
      try {
        await api.reessayerConnexion();
      } catch (erreur) {
        notifierErreur(erreur);
      }
    });
  }

  const PERMISSIONS = Object.freeze({
    VOIR_SALON: 1,
    ECRIRE: 2,
    GERER_MESSAGES: 4,
    GERER_SALONS: 8,
    EXPULSER: 16,
    BANNIR: 32,
    INVITER: 64,
    GERER_ROLES: 128,
    GERER_SERVEUR: 256,
    ADMINISTRATEUR: 512,
  });
  const SOMMET_ROLE = Number.MAX_SAFE_INTEGER;

  function aPermission(permissions, bit) {
    return typeof permissions === 'number' && (permissions & bit) === bit;
  }

  function peutServeur(serveur, bit) {
    return aPermission(serveur?.mesPermissions, bit);
  }

  function positionMembre(serveur, roleIds, role) {
    if (role === 'admin') return SOMMET_ROLE;
    if (role === 'proprietaire') return SOMMET_ROLE - 1;
    return Math.max(
      0,
      ...(serveur?.roles ?? [])
        .filter((r) => (roleIds ?? []).includes(r.id))
        .map((r) => r.position)
    );
  }

  function peutExpulserMembre(serveur, cible, bit = PERMISSIONS.EXPULSER) {
    return (
      peutServeur(serveur, bit) &&
      positionMembre(serveur, serveur.mesRoles, serveur.monRole) >
        positionMembre(serveur, cible.roles, cible.role)
    );
  }

  function couleurRole(couleur) {
    return typeof couleur === 'number'
      ? `#${couleur.toString(16).padStart(6, '0')}`
      : '';
  }

  function initialesServeur(nom) {
    return String(nom ?? '')
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((mot) => mot.charAt(0).toUpperCase())
      .join('');
  }

  const CLEF_RAIL_EN_CACHE = 'chatvardage:rail-serveurs';
  let railReelAffiche = false;
  const TAILLE_PAGE_RAIL = 10;
  let limiteRail = TAILLE_PAGE_RAIL;
  let dernieresOptionsRail = null;
  let serveursMemorises = null;

  async function idUtilisateurConnecte() {
    try {
      const moi = await window.electronAPI?.obtenirUtilisateurConnecte?.();
      return moi?.id ?? null;
    } catch {
      return null;
    }
  }

  async function memoriserRail(serveurs) {
    const utilisateurId = await idUtilisateurConnecte();
    if (!utilisateurId) return;
    try {
      localStorage.setItem(
        CLEF_RAIL_EN_CACHE,
        JSON.stringify({
          utilisateurId,
          serveurs: (serveurs ?? []).map(({ id, nom, icone }) => ({
            id,
            nom,
            icone,
          })),
        })
      );
    } catch {}
  }

  async function afficherRailDepuisCache(options) {
    let cache = null;
    try {
      cache = JSON.parse(localStorage.getItem(CLEF_RAIL_EN_CACHE) ?? 'null');
    } catch {
      cache = null;
    }
    if (!cache || !Array.isArray(cache.serveurs)) return;
    const utilisateurId = await idUtilisateurConnecte();
    if (railReelAffiche) return;
    if (!utilisateurId || cache.utilisateurId !== utilisateurId) {
      oublierRailEnCache();
      return;
    }
    afficherRailServeurs({
      ...options,
      serveurs: cache.serveurs,
      memoriser: false,
    });
  }

  function oublierRailEnCache() {
    serveursMemorises = null;
    try {
      localStorage.removeItem(CLEF_RAIL_EN_CACHE);
    } catch {}
  }

  function afficherRailServeurs({
    conteneur,
    avant,
    serveurs,
    serveurActifId,
    nonLus,
    surChoix,
    libelleVoirPlus,
    t,
    memoriser = true,
  }) {
    if (!conteneur) return;
    if (memoriser) {
      railReelAffiche = true;
      if (serveurs !== serveursMemorises) {
        serveursMemorises = serveurs;
        void memoriserRail(serveurs);
      }
    }
    dernieresOptionsRail = {
      conteneur,
      avant,
      serveurs,
      serveurActifId,
      nonLus,
      surChoix,
      libelleVoirPlus,
      t,
    };
    garderFocus(conteneur, () =>
      remplirRail({
        conteneur,
        avant,
        serveurs,
        serveurActifId,
        nonLus,
        surChoix,
        libelleVoirPlus,
        t,
      })
    );
  }

  function remplirRail({
    conteneur,
    avant,
    serveurs,
    serveurActifId,
    nonLus,
    surChoix,
    libelleVoirPlus,
    t,
  }) {
    conteneur
      .querySelectorAll('.server-icon[data-serveur-id], .server-icon--more')
      .forEach((icone) => icone.remove());
    const liste = serveurs ?? [];
    const indexActif = liste.findIndex((s) => s.id === serveurActifId);
    const limite = limiteRail;
    const visibles = liste.slice(0, limite);
    if (indexActif >= limite) visibles.push(liste[indexActif]);
    for (const serveur of visibles) {
      const bouton = document.createElement('button');
      bouton.type = 'button';
      bouton.className = 'server-icon';
      const actif = serveur.id === serveurActifId;
      bouton.classList.toggle('active', actif);
      if (actif) bouton.setAttribute('aria-current', 'true');
      bouton.dataset.serveurId = serveur.id;
      bouton.dataset.cleFocus = `serveur:${serveur.id}`;
      bouton.title = serveur.nom;
      const nombre = nonLus?.get(serveur.id) ?? 0;
      bouton.setAttribute(
        'aria-label',
        nombre > 0 && t
          ? `${serveur.nom}, ${annonceNonLus(nombre, t)}`
          : serveur.nom
      );
      if (serveur.icone) {
        const image = document.createElement('img');
        image.className = 'server-icon-image';
        image.alt = '';
        image.src = serveur.icone;
        bouton.appendChild(image);
      } else {
        bouton.appendChild(
          document.createTextNode(initialesServeur(serveur.nom))
        );
      }
      const compteur = document.createElement('span');
      compteur.className = 'notif-count notif-count--rail';
      compteur.hidden = nombre <= 0;
      compteur.textContent =
        nombre > 99 ? '99+' : nombre > 0 ? String(nombre) : '';
      bouton.appendChild(compteur);
      bouton.addEventListener('click', () => surChoix(serveur));
      conteneur.insertBefore(bouton, avant ?? null);
    }
    if (liste.length > visibles.length) {
      const plus = document.createElement('button');
      plus.type = 'button';
      plus.className = 'server-icon server-icon--more';
      plus.textContent = '⋯';
      plus.title = libelleVoirPlus ?? '';
      plus.setAttribute('aria-label', libelleVoirPlus ?? '');
      plus.addEventListener('click', () => {
        limiteRail = limite + TAILLE_PAGE_RAIL;
        afficherRailServeurs({ ...dernieresOptionsRail, memoriser: false });
        const suivant = conteneur.querySelectorAll(
          '.server-icon[data-serveur-id]'
        )[limite];
        suivant?.focus();
        suivant?.scrollIntoView?.({ block: 'nearest' });
      });
      conteneur.insertBefore(plus, avant ?? null);
    }
  }

  const etatsActionsMessage = new Map();

  function lireEtatAction(messageId) {
    return etatsActionsMessage.get(messageId) ?? { mode: 'normal' };
  }

  function definirEtatAction(messageId, etat) {
    if (!etat || etat.mode === 'normal') {
      etatsActionsMessage.delete(messageId);
      return;
    }
    etatsActionsMessage.set(messageId, etat);
  }

  function oublierEtatActionMessage(messageId) {
    if (messageId) etatsActionsMessage.delete(messageId);
  }

  function creerActionsMessage({
    message,
    texteEl,
    api,
    utilisateurId,
    t,
    notifier,
    messageErreur,
    champMessage,
    getEtatReseau,
    peutModifier = true,
    surRepondre,
    surJaime,
    surSelecteur,
    estVerrouille,
    boutonsSupplementaires = [],
  }) {
    const actions = document.createElement('div');
    actions.classList.add('message-actions');

    const reseauConnecte = () => getEtatReseau?.()?.statut === 'connecte';

    const modifier = document.createElement('button');
    modifier.type = 'button';
    modifier.classList.add('message-action');
    modifier.dataset.action = 'modifier';
    modifier.textContent = t('messages.edit');
    modifier.title = t('messages.edit');
    modifier.dataset.requiresNetwork = 'true';

    const supprimer = document.createElement('button');
    supprimer.type = 'button';
    supprimer.classList.add('message-action');
    supprimer.dataset.action = 'supprimer';
    supprimer.textContent = t('messages.delete');
    supprimer.title = t('messages.delete');
    supprimer.dataset.requiresNetwork = 'true';

    const actionsBloquees = !reseauConnecte();
    modifier.disabled = actionsBloquees;
    supprimer.disabled = actionsBloquees;

    const afficherEdition = (brouillon) => {
      const contenuInitial = message.contenu;
      const editeur = document.createElement('div');
      editeur.classList.add('message-edit-row');

      const champ = document.createElement('input');
      champ.type = 'text';
      champ.classList.add('message-edit-input');
      champ.value = brouillon ?? contenuInitial;
      champ.maxLength = 2000;
      champ.setAttribute('aria-label', t('messages.editField'));

      const enregistrer = document.createElement('button');
      enregistrer.type = 'button';
      enregistrer.classList.add('message-edit-save');
      enregistrer.textContent = '✓';
      enregistrer.title = t('messages.saveEdit');
      enregistrer.setAttribute('aria-label', t('messages.saveEdit'));
      enregistrer.dataset.requiresNetwork = 'true';

      const annuler = document.createElement('button');
      annuler.type = 'button';
      annuler.classList.add('message-edit-cancel');
      annuler.textContent = '✕';
      annuler.title = t('messages.cancel');
      annuler.setAttribute('aria-label', t('messages.cancel'));

      const restaurerEdition = () => {
        definirEtatAction(message.id, { mode: 'normal' });
        const avaitFocus = editeur.contains(document.activeElement);
        editeur.replaceWith(texteEl);
        actions.hidden = false;
        if (avaitFocus) modifier.focus();
      };

      const memoriserSaisie = (focus) => {
        if (lireEtatAction(message.id).mode !== 'edition') return;
        definirEtatAction(message.id, {
          mode: 'edition',
          brouillon: champ.value,
          focus,
          selection: [champ.selectionStart, champ.selectionEnd],
        });
      };
      champ.addEventListener('input', () => memoriserSaisie(true));
      champ.addEventListener('keyup', () => memoriserSaisie(true));
      champ.addEventListener('click', () => memoriserSaisie(true));
      champ.addEventListener('select', () => memoriserSaisie(true));
      champ.addEventListener('focus', () => memoriserSaisie(true));
      champ.addEventListener('blur', () => {
        queueMicrotask(() => {
          if (champ.isConnected) memoriserSaisie(false);
        });
      });

      const sauvegarder = async () => {
        if (!reseauConnecte()) return;
        const nouveauContenu = champ.value.trim();
        const avecFichiers = Boolean(message.fichiers?.length);
        if (
          (!nouveauContenu && !avecFichiers) ||
          nouveauContenu === contenuInitial
        ) {
          restaurerEdition();
          return;
        }

        enregistrer.disabled = true;
        annuler.disabled = true;
        const etatAvantEnvoi = { mode: 'edition', brouillon: champ.value };
        definirEtatAction(message.id, { mode: 'normal' });
        try {
          await api.modifierMessage({
            messageId: message.id,
            utilisateurId: utilisateurId(),
            contenu: nouveauContenu,
            ...(typeof message.chiffreDemande === 'boolean'
              ? { chiffrer: message.chiffreDemande }
              : {}),
            ...(avecFichiers ? { avecFichiers: true } : {}),
          });
          notifier(t('messages.updated'));
          requestAnimationFrame(() => {
            const actif = document.activeElement;
            if (
              champMessage &&
              !champMessage.disabled &&
              (actif === document.body || editeur.contains(actif))
            ) {
              champMessage.focus({ preventScroll: true });
            }
          });
        } catch (erreur) {
          definirEtatAction(message.id, etatAvantEnvoi);
          notifier(messageErreur(erreur), true);
          enregistrer.disabled = false;
          annuler.disabled = false;
          champ.focus();
        }
      };

      enregistrer.addEventListener('click', sauvegarder);
      annuler.addEventListener('click', restaurerEdition);
      champ.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
          event.preventDefault();
          void sauvegarder();
        } else if (event.key === 'Escape') {
          event.preventDefault();
          restaurerEdition();
        }
      });

      editeur.append(champ, enregistrer, annuler);
      texteEl.replaceWith(editeur);
      actions.hidden = true;
      return champ;
    };

    const restaurerActions = () => {
      definirEtatAction(message.id, { mode: 'normal' });
      actions.classList.remove('confirming-delete');
      actions.replaceChildren(...boutons);
    };

    const afficherConfirmationSuppression = () => {
      const question = document.createElement('span');
      question.classList.add('message-delete-question');
      question.textContent = t('messages.deleteConfirm');

      const annulerSuppression = document.createElement('button');
      annulerSuppression.type = 'button';
      annulerSuppression.classList.add('message-action');
      annulerSuppression.dataset.action = 'annuler-suppression';
      annulerSuppression.textContent = t('messages.cancel');

      const confirmerSuppression = document.createElement('button');
      confirmerSuppression.type = 'button';
      confirmerSuppression.classList.add('message-action', 'danger');
      confirmerSuppression.dataset.action = 'confirmer-suppression';
      confirmerSuppression.textContent = t('messages.delete');
      confirmerSuppression.dataset.requiresNetwork = 'true';

      annulerSuppression.addEventListener('click', () => {
        restaurerActions();
        supprimer.focus();
      });

      confirmerSuppression.addEventListener('click', async () => {
        if (!reseauConnecte()) return;
        annulerSuppression.disabled = true;
        confirmerSuppression.disabled = true;
        definirEtatAction(message.id, { mode: 'normal' });
        try {
          await api.supprimerMessage({
            messageId: message.id,
            utilisateurId: utilisateurId(),
          });
          notifier(t('messages.deleted'));
          requestAnimationFrame(() => {
            if (champMessage && !champMessage.disabled) {
              champMessage.focus({ preventScroll: true });
            }
          });
        } catch (erreur) {
          definirEtatAction(message.id, { mode: 'suppression' });
          notifier(messageErreur(erreur), true);
          annulerSuppression.disabled = false;
          confirmerSuppression.disabled = false;
        }
      });

      for (const bouton of [annulerSuppression, confirmerSuppression]) {
        bouton.addEventListener('keydown', (event) => {
          if (event.key !== 'Escape' || annulerSuppression.disabled) return;
          event.preventDefault();
          annulerSuppression.click();
        });
      }

      actions.classList.add('confirming-delete');
      actions.replaceChildren(
        question,
        annulerSuppression,
        confirmerSuppression
      );
      return confirmerSuppression;
    };

    modifier.addEventListener('click', () => {
      if (!reseauConnecte()) return;
      definirEtatAction(message.id, {
        mode: 'edition',
        brouillon: message.contenu,
      });
      const champ = afficherEdition(message.contenu);
      champ.focus();
      champ.select();
    });

    supprimer.addEventListener('click', () => {
      if (!reseauConnecte()) return;
      definirEtatAction(message.id, { mode: 'suppression' });
      afficherConfirmationSuppression().focus();
    });

    peutModifier = peutModifier && !message.vocal;
    const copier = creerBoutonCopier({ message, t, notifier });
    const boutons = [
      ...(copier ? [copier] : []),
      ...(peutModifier ? [modifier, supprimer] : [supprimer]),
      ...boutonsSupplementaires,
    ];
    if (surRepondre) {
      boutons.unshift(
        creerBoutonRepondre({ message, t, surRepondre, getEtatReseau })
      );
    }
    if (surJaime) {
      boutons.unshift(
        ...creerBoutonsReaction({
          message,
          t,
          surJaime,
          surSelecteur,
          getEtatReseau,
          estVerrouille,
        })
      );
    }
    actions.append(...boutons);

    const etat = lireEtatAction(message.id);
    if (etat.mode === 'edition' && peutModifier && reseauConnecte()) {
      const champ = afficherEdition(etat.brouillon);
      if (etat.focus) {
        queueMicrotask(() => {
          const actif = champ.ownerDocument.activeElement;
          if (
            !champ.isConnected ||
            (actif && actif !== champ.ownerDocument.body)
          )
            return;
          champ.setSelectionRange(...etat.selection);
          champ.focus({ preventScroll: true });
        });
      }
    } else if (etat.mode === 'suppression' && reseauConnecte()) {
      afficherConfirmationSuppression();
    }

    return actions;
  }

  function creerBoutonRepondre({ message, t, surRepondre, getEtatReseau }) {
    const bouton = document.createElement('button');
    bouton.type = 'button';
    bouton.classList.add('message-action', 'message-action-repondre');
    bouton.dataset.action = 'repondre';
    bouton.textContent = t('messages.reply');
    bouton.title = t('messages.reply');
    bouton.dataset.requiresNetwork = 'true';
    bouton.disabled = getEtatReseau?.()?.statut !== 'connecte';
    bouton.addEventListener('click', () => {
      if (getEtatReseau?.()?.statut !== 'connecte') return;
      surRepondre(message);
    });
    return bouton;
  }

  function texteACopier(message, t) {
    if (message.illisible || message.vocal) return '';
    const cle = window.LogiqueInterface?.cleContenuMessage(message);
    return cle ? t(cle) : (message.contenu ?? '');
  }

  function creerBoutonCopier({ message, t, notifier }) {
    if (!texteACopier(message, t).trim()) return null;
    const bouton = document.createElement('button');
    bouton.type = 'button';
    bouton.classList.add('message-action', 'message-action-copier');
    bouton.dataset.action = 'copier';
    bouton.textContent = t('messages.copy');
    bouton.title = t('messages.copy');
    bouton.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(texteACopier(message, t));
        notifier?.(t('messages.copied'));
      } catch {
        notifier?.(t('messages.copyFailed'), true);
      }
    });
    return bouton;
  }

  function creerBoutonsReaction({
    message,
    t,
    surJaime,
    surSelecteur,
    getEtatReseau,
    estVerrouille,
  }) {
    const reseauCoupe = getEtatReseau?.()?.statut !== 'connecte';
    const verrouille = Boolean(estVerrouille?.(message.id));
    const jaimeActif =
      message.maReaction === window.LogiqueInterface.REACTION_PAR_DEFAUT;

    const jaime = document.createElement('button');
    jaime.type = 'button';
    jaime.classList.add('message-action', 'message-action-jaime');
    jaime.dataset.action = 'jaime';
    jaime.textContent = window.LogiqueInterface.REACTION_PAR_DEFAUT;
    jaime.title = t(jaimeActif ? 'reactions.unlike' : 'reactions.like');
    jaime.setAttribute('aria-label', jaime.title);
    jaime.setAttribute('aria-pressed', String(jaimeActif));
    jaime.dataset.requiresNetwork = 'true';
    jaime.disabled = reseauCoupe || verrouille;
    jaime.addEventListener('click', () => surJaime(message));

    const selecteur = document.createElement('button');
    selecteur.type = 'button';
    selecteur.classList.add('message-action', 'message-action-reaction');
    selecteur.dataset.action = 'selecteur';
    selecteur.textContent = '\u{1F642}';
    selecteur.title = t('reactions.choose');
    selecteur.setAttribute('aria-label', selecteur.title);
    selecteur.setAttribute('aria-haspopup', 'dialog');
    selecteur.dataset.requiresNetwork = 'true';
    selecteur.disabled = reseauCoupe || verrouille;
    selecteur.addEventListener('click', () => surSelecteur(message, selecteur));
    return [jaime, selecteur];
  }

  const signalementsEnCours = new Set();

  function afficherPresenceChoix(avatar, present, t) {
    avatar.classList.toggle('presence-inconnue', present === null);
    avatar.classList.toggle('offline', present === false);
    if (present === null) avatar.removeAttribute('title');
    else avatar.title = present ? t('dm.online') : t('dm.offline');
  }

  function actualiserPresenceChoix(conteneur, presence, t) {
    for (const ligne of conteneur?.querySelectorAll(
      '.user-choice[data-user-id]'
    ) ?? []) {
      if (ligne.dataset.userId !== presence.utilisateurId) continue;
      const avatar = ligne.querySelector('.avatar');
      if (avatar)
        afficherPresenceChoix(avatar, presence.statut === 'en-ligne', t);
    }
  }

  function localeApp() {
    return window.I18n?.localeIntl?.() ?? 'fr-CA';
  }

  function heureMessage(valeur, maintenant = new Date()) {
    const date = new Date(valeur);
    if (Number.isNaN(date.getTime())) return '';
    const heure = { hour: 'numeric', minute: '2-digit' };
    if (date.toDateString() === maintenant.toDateString()) {
      return new Intl.DateTimeFormat(localeApp(), heure).format(date);
    }
    return new Intl.DateTimeFormat(localeApp(), {
      day: 'numeric',
      month: 'short',
      ...(date.getFullYear() === maintenant.getFullYear()
        ? {}
        : { year: 'numeric' }),
      ...heure,
    }).format(date);
  }

  function creerBoutonSignalement({
    message,
    t,
    notifier,
    messageErreur,
    getEtatReseau,
  }) {
    const dialogue = document.getElementById('report-dialog');
    const raison = document.getElementById('report-reason');
    const connecte = () => getEtatReseau?.()?.statut === 'connecte';
    const bouton = document.createElement('button');
    bouton.type = 'button';
    bouton.classList.add('message-action');
    bouton.dataset.action = 'signaler';
    bouton.dataset.requiresNetwork = 'true';
    bouton.textContent = t('messages.report');
    bouton.disabled = !connecte();
    bouton.addEventListener('click', () => {
      if (!connecte() || signalementsEnCours.has(message.id) || dialogue.open)
        return;
      dialogue.returnValue = '';
      raison.value = '';
      dialogue.showModal();
      dialogue.addEventListener(
        'close',
        async () => {
          if (
            dialogue.returnValue !== 'report' ||
            !connecte() ||
            signalementsEnCours.has(message.id)
          )
            return;
          signalementsEnCours.add(message.id);
          bouton.disabled = true;
          try {
            await window.electronAPI.signalerMessage({
              messageId: message.id,
              version: message.modification ?? message.envoi,
              raison: raison.value,
              contenu: message.contenu,
            });
            notifier(t('messages.reported'));
          } catch (erreur) {
            notifier(messageErreur(erreur), true);
          } finally {
            signalementsEnCours.delete(message.id);
            bouton.disabled = !connecte();
            if (document.activeElement === document.body) bouton.focus();
          }
        },
        { once: true }
      );
    });
    return bouton;
  }

  function creerActionsReponse(options) {
    const actions = document.createElement('div');
    actions.classList.add('message-actions');
    if (options.surJaime) actions.append(...creerBoutonsReaction(options));
    if (options.surRepondre) actions.appendChild(creerBoutonRepondre(options));
    const copier = creerBoutonCopier(options);
    if (copier) actions.appendChild(copier);
    return actions;
  }

  const DELAI_DOUBLE_CLIC_MS = 250;
  const DELAI_GRACE_VOILE_MS = 450;

  function creerBarreReactions({
    message,
    t,
    surPuce,
    surDoubleClic,
    getEtatReseau,
    estVerrouille,
  }) {
    const compteurs = message.reactions ?? [];
    if (compteurs.length === 0) return null;
    const barre = document.createElement('div');
    barre.classList.add('message-reactions');
    barre.setAttribute('role', 'group');
    barre.setAttribute('aria-label', t('reactions.group'));
    const desactive =
      getEtatReseau?.()?.statut !== 'connecte' ||
      Boolean(estVerrouille?.(message.id));
    for (const compteur of compteurs) {
      const mienne = message.maReaction === compteur.emoji;
      const puce = document.createElement('button');
      puce.type = 'button';
      puce.classList.add('reaction-puce');
      if (mienne) puce.classList.add('reaction-puce-mienne');
      puce.setAttribute('aria-haspopup', 'dialog');
      puce.setAttribute(
        'aria-label',
        t('reactions.showChip', {
          emoji: compteur.emoji,
          count: compteur.nombre,
        })
      );
      puce.dataset.requiresNetwork = 'true';
      puce.disabled = desactive;
      const emoji = document.createElement('span');
      emoji.classList.add('reaction-emoji');
      emoji.textContent = compteur.emoji;
      const nombre = document.createElement('span');
      nombre.classList.add('reaction-nombre');
      nombre.textContent = String(compteur.nombre);
      puce.append(emoji, nombre);
      let minuteur = null;
      puce.addEventListener('click', () => {
        clearTimeout(minuteur);
        minuteur = setTimeout(
          () => surPuce(message, compteur.emoji),
          DELAI_DOUBLE_CLIC_MS
        );
      });
      puce.addEventListener('dblclick', (evenement) => {
        evenement.preventDefault();
        clearTimeout(minuteur);
        fermerPanneauReactions();
        surDoubleClic?.(message);
      });
      barre.appendChild(puce);
    }
    return barre;
  }

  const CLE_RECENTS = 'chatvardage.reactionsRecentes';

  let panneauReactions = null;

  function fermerPanneauReactions() {
    if (!panneauReactions) return;
    const { voile, fermeture, precedent, messageId } = panneauReactions;
    document.removeEventListener('keydown', fermeture, true);
    voile.remove();
    panneauReactions = null;
    if (precedent?.isConnected) {
      precedent.focus();
      return;
    }
    [...document.querySelectorAll('[data-message-id]')]
      .find((ligne) => ligne.dataset.messageId === messageId)
      ?.querySelector('button:not([disabled])')
      ?.focus();
  }

  function rafraichirPanneauReactions(messageId) {
    if (panneauReactions?.messageId === messageId) {
      void panneauReactions.recharger();
    }
  }

  function ouvrirPanneauReactions({
    message,
    t,
    charger,
    surRetirer,
    notifier,
    messageErreur,
    filtre = null,
  }) {
    fermerPanneauReactions();
    fermerSelecteurEmojis();
    const LI = window.LogiqueInterface;
    const precedent = document.activeElement;

    const voile = document.createElement('div');
    voile.classList.add('reactions-voile');
    const feuille = document.createElement('div');
    feuille.classList.add('reactions-panneau');
    feuille.setAttribute('role', 'dialog');
    feuille.setAttribute('aria-modal', 'true');
    feuille.setAttribute('aria-label', t('reactions.panelTitle'));

    const entete = document.createElement('div');
    entete.classList.add('reactions-entete');
    const titre = document.createElement('h2');
    titre.classList.add('reactions-titre');
    titre.textContent = t('reactions.panelTitle');
    const fermer = document.createElement('button');
    fermer.type = 'button';
    fermer.classList.add('reactions-fermer');
    fermer.textContent = '\u2715';
    fermer.title = t('reactions.close');
    fermer.setAttribute('aria-label', t('reactions.close'));
    fermer.addEventListener('click', fermerPanneauReactions);
    entete.append(titre, fermer);

    const filtres = document.createElement('div');
    filtres.classList.add('reactions-filtres');
    filtres.setAttribute('role', 'tablist');
    const liste = document.createElement('div');
    liste.classList.add('reactions-liste');
    liste.setAttribute('role', 'list');
    const pied = document.createElement('p');
    pied.classList.add('reactions-pied');
    feuille.append(entete, filtres, liste, pied);
    voile.appendChild(feuille);
    const ouvertA = performance.now();
    document.body.appendChild(voile);

    let donnees = null;
    let filtreCourant = filtre;
    const parEmoji = new Map();
    let sequence = 0;

    const nombreDe = (emoji) =>
      (donnees.compteurs ?? LI.compterParEmoji(donnees.reactions)).find(
        (compteur) => compteur.emoji === emoji
      )?.nombre ?? 0;

    const listeAffichee = () =>
      filtreCourant
        ? (parEmoji.get(filtreCourant) ??
          LI.filtrerReactions(donnees.reactions, filtreCourant))
        : donnees.reactions;

    const preparerFiltre = async () => {
      const demande = filtreCourant;
      const generation = sequence;
      if (!demande || parEmoji.has(demande)) return;
      const local = LI.filtrerReactions(donnees.reactions, demande);
      if (local.length >= nombreDe(demande)) return;
      message_(t('reactions.loading'));
      try {
        const page = await charger(demande);
        if (generation === sequence) parEmoji.set(demande, page.reactions);
      } catch (erreur) {
        notifier(messageErreur(erreur), true);
      }
    };

    const message_ = (texte) => {
      const ligne = document.createElement('p');
      ligne.classList.add('reactions-message');
      ligne.textContent = texte;
      liste.replaceChildren(ligne);
    };

    const afficher = () => {
      const compteurs =
        donnees.compteurs ?? LI.compterParEmoji(donnees.reactions);
      if (filtreCourant && !compteurs.some((c) => c.emoji === filtreCourant)) {
        filtreCourant = null;
      }
      const onglets = [
        { emoji: null, libelle: t('reactions.all'), nombre: donnees.total },
        ...compteurs.map((c) => ({
          emoji: c.emoji,
          libelle: c.emoji,
          nombre: c.nombre,
        })),
      ];
      filtres.replaceChildren(
        ...onglets.map((onglet) => {
          const bouton = document.createElement('button');
          bouton.type = 'button';
          bouton.classList.add('reactions-filtre');
          bouton.setAttribute('role', 'tab');
          bouton.setAttribute(
            'aria-selected',
            String(onglet.emoji === filtreCourant)
          );
          bouton.textContent = `${onglet.libelle} ${onglet.nombre}`;
          bouton.addEventListener('click', async () => {
            filtreCourant = onglet.emoji;
            await preparerFiltre();
            afficher();
          });
          return bouton;
        })
      );
      const lignes = listeAffichee();
      if (lignes.length === 0) {
        message_(t('reactions.empty'));
      } else {
        liste.replaceChildren(
          ...lignes.map((reaction) => {
            const ligne = document.createElement(
              reaction.moi ? 'button' : 'div'
            );
            ligne.classList.add('reactions-ligne');
            ligne.setAttribute('role', 'listitem');
            const avatar = document.createElement('div');
            avatar.classList.add('avatar', 'reactions-avatar');
            avatar.textContent = (
              [...(reaction.nom || '?')][0] ?? '?'
            ).toUpperCase();
            remplirAvatar(avatar, reaction.avatar);
            const texte = document.createElement('div');
            texte.classList.add('reactions-texte');
            const nom = document.createElement('span');
            nom.classList.add('reactions-nom');
            nom.textContent = reaction.moi ? t('reactions.you') : reaction.nom;
            texte.appendChild(nom);
            if (reaction.moi) {
              ligne.type = 'button';
              ligne.classList.add('reactions-ligne-moi');
              const aide = document.createElement('span');
              aide.classList.add('reactions-aide');
              aide.textContent = t('reactions.tapToRemove');
              texte.appendChild(aide);
              ligne.addEventListener('click', () => void surRetirer());
            }
            const emoji = document.createElement('span');
            emoji.classList.add('reactions-emoji');
            emoji.textContent = reaction.emoji;
            ligne.append(avatar, texte, emoji);
            return ligne;
          })
        );
      }
      const restantes = LI.reactionsNonAffichees(
        filtreCourant ? nombreDe(filtreCourant) : donnees.total,
        lignes
      );
      pied.textContent = restantes
        ? t('reactions.more', { count: restantes })
        : '';
      pied.hidden = !restantes;
    };

    const recharger = async () => {
      sequence += 1;
      const mienne = sequence;
      try {
        const recues = await charger();
        if (mienne !== sequence) return;
        if (donnees?.total > 0 && !recues.total) {
          fermerPanneauReactions();
          return;
        }
        donnees = recues;
        parEmoji.clear();
        await preparerFiltre();
        if (mienne !== sequence) return;
        afficher();
      } catch (erreur) {
        if (mienne !== sequence) return;
        message_(t('reactions.error'));
        notifier(messageErreur(erreur), true);
      }
    };

    const fermeture = (evenement) => {
      if (evenement.key === 'Escape') {
        evenement.preventDefault();
        fermerPanneauReactions();
        return;
      }
      if (evenement.key !== 'Tab') return;
      const focalisables = [
        ...feuille.querySelectorAll('button:not([disabled])'),
      ];
      if (focalisables.length === 0) {
        evenement.preventDefault();
        return;
      }
      const premier = focalisables[0];
      const dernier = focalisables[focalisables.length - 1];
      const actif = document.activeElement;
      if (!feuille.contains(actif)) {
        evenement.preventDefault();
        premier.focus();
      } else if (evenement.shiftKey && actif === premier) {
        evenement.preventDefault();
        dernier.focus();
      } else if (!evenement.shiftKey && actif === dernier) {
        evenement.preventDefault();
        premier.focus();
      }
    };
    voile.addEventListener('mousedown', (evenement) => {
      if (
        evenement.target === voile &&
        performance.now() - ouvertA >= DELAI_GRACE_VOILE_MS
      ) {
        fermerPanneauReactions();
      }
    });
    document.addEventListener('keydown', fermeture, true);
    panneauReactions = {
      voile,
      fermeture,
      precedent,
      messageId: message.id,
      recharger,
    };
    message_(t('reactions.loading'));
    fermer.focus();
    return recharger();
  }

  const CLE_TEINTE = 'chatvardage.teinteEmojis';

  function lireTeinte() {
    try {
      const valeur = Number(localStorage.getItem(CLE_TEINTE) ?? '0');
      return Number.isInteger(valeur) &&
        valeur >= 0 &&
        valeur < window.CatalogueEmojis.TEINTES.length
        ? valeur
        : 0;
    } catch {
      return 0;
    }
  }

  function ecrireTeinte(teinte) {
    try {
      localStorage.setItem(CLE_TEINTE, String(teinte));
    } catch {}
  }

  function lireRecents() {
    try {
      const brut = JSON.parse(localStorage.getItem(CLE_RECENTS) ?? '[]');
      return Array.isArray(brut)
        ? brut.filter((item) => typeof item === 'string')
        : [];
    } catch {
      return [];
    }
  }

  function ecrireRecents(recents) {
    try {
      localStorage.setItem(CLE_RECENTS, JSON.stringify(recents));
    } catch {}
  }

  let selecteurOuvert = null;
  const COLONNES_EMOJIS = 8;

  function fermerSelecteurEmojis() {
    if (!selecteurOuvert) return;
    const { element, ancre, fermeture } = selecteurOuvert;
    document.removeEventListener('mousedown', fermeture, true);
    document.removeEventListener('keydown', fermeture, true);
    element.remove();
    selecteurOuvert = null;
    if (ancre?.isConnected) ancre.focus();
  }

  function ouvrirSelecteurEmojis({ ancre, t, surChoix }) {
    fermerSelecteurEmojis();
    fermerPanneauReactions();
    const catalogue = window.CatalogueEmojis.construire();
    const recents = lireRecents();
    const categories = [
      ...(recents.length ? [{ id: 'recents', emojis: recents }] : []),
      ...catalogue,
    ];

    const element = document.createElement('div');
    element.classList.add('emoji-picker');
    element.setAttribute('role', 'dialog');
    element.setAttribute('aria-label', t('reactions.pickerTitle'));

    const onglets = document.createElement('div');
    onglets.classList.add('emoji-picker-onglets');
    onglets.setAttribute('role', 'tablist');
    const teintes = document.createElement('div');
    teintes.classList.add('emoji-picker-teintes');
    teintes.setAttribute('role', 'radiogroup');
    teintes.setAttribute('aria-label', t('reactions.skinTone'));
    let teinte = lireTeinte();
    let categorieCourante = null;
    const grille = document.createElement('div');
    grille.classList.add('emoji-picker-grille');
    grille.setAttribute('role', 'group');

    const placer = () => {
      const zone = ancre.getBoundingClientRect();
      const largeur = element.offsetWidth || 320;
      const hauteur = element.offsetHeight || 320;
      const gauche = Math.min(
        Math.max(8, zone.left),
        Math.max(8, window.innerWidth - largeur - 8)
      );
      const dessous = zone.bottom + 6;
      const haut =
        dessous + hauteur > window.innerHeight
          ? Math.max(8, zone.top - hauteur - 6)
          : dessous;
      element.style.left = `${gauche}px`;
      element.style.top = `${haut}px`;
    };
    const afficher = (categorie) => {
      categorieCourante = categorie;
      grille.setAttribute(
        'aria-label',
        t(`reactions.category.${categorie.id}`)
      );
      grille.replaceChildren(
        ...categorie.emojis.map((emojiBrut, indice) => {
          const emoji = window.CatalogueEmojis.appliquerTeinte(
            emojiBrut,
            teinte
          );
          const bouton = document.createElement('button');
          bouton.type = 'button';
          bouton.classList.add('emoji-picker-emoji');
          bouton.tabIndex = indice === 0 ? 0 : -1;
          bouton.setAttribute('aria-label', emoji);
          bouton.textContent = emoji;
          bouton.addEventListener('click', () => {
            ecrireRecents(window.CatalogueEmojis.ajouterRecent(recents, emoji));
            fermerSelecteurEmojis();
            surChoix(emoji);
          });
          return bouton;
        })
      );
      grille.scrollTop = 0;
      onglets.querySelectorAll('[role="tab"]').forEach((onglet) => {
        const choisi = onglet.dataset.categorie === categorie.id;
        onglet.setAttribute('aria-selected', String(choisi));
        onglet.tabIndex = choisi ? 0 : -1;
      });
      placer();
    };

    onglets.addEventListener('keydown', (evenement) => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(evenement.key))
        return;
      evenement.preventDefault();
      const cible = indexClavier(
        evenement.key,
        categories.indexOf(categorieCourante),
        categories.length,
        { boucler: true }
      );
      afficher(categories[cible]);
      onglets.querySelectorAll('[role="tab"]')[cible].focus();
    });

    grille.addEventListener('keydown', (evenement) => {
      const emojis = [...grille.querySelectorAll('.emoji-picker-emoji')];
      const index = emojis.indexOf(evenement.target);
      const cible =
        index < 0
          ? null
          : indexClavier(evenement.key, index, emojis.length, {
              colonnes: COLONNES_EMOJIS,
            });
      if (cible === null) return;
      evenement.preventDefault();
      emojis[index].tabIndex = -1;
      emojis[cible].tabIndex = 0;
      emojis[cible].focus();
    });

    for (const categorie of categories) {
      const onglet = document.createElement('button');
      onglet.type = 'button';
      onglet.classList.add('emoji-picker-onglet');
      onglet.setAttribute('role', 'tab');
      onglet.dataset.categorie = categorie.id;
      onglet.textContent = window.CatalogueEmojis.ICONES_ONGLETS[categorie.id];
      onglet.title = t(`reactions.category.${categorie.id}`);
      onglet.setAttribute('aria-label', onglet.title);
      onglet.addEventListener('click', () => afficher(categorie));
      onglets.appendChild(onglet);
    }

    window.CatalogueEmojis.TEINTES.forEach((modificateur, indice) => {
      const bouton = document.createElement('button');
      bouton.type = 'button';
      bouton.classList.add('emoji-picker-teinte');
      bouton.setAttribute('role', 'radio');
      bouton.setAttribute('aria-checked', String(indice === teinte));
      bouton.tabIndex = indice === teinte ? 0 : -1;
      bouton.setAttribute('aria-label', t(`reactions.tone.${indice}`));
      bouton.title = t(`reactions.tone.${indice}`);
      bouton.textContent = `\u{1F44B}${modificateur}`;
      bouton.addEventListener('click', () => {
        teinte = indice;
        ecrireTeinte(indice);
        teintes.querySelectorAll('[role="radio"]').forEach((autre, i) => {
          autre.setAttribute('aria-checked', String(i === indice));
          autre.tabIndex = i === indice ? 0 : -1;
        });
        afficher(categorieCourante);
      });
      teintes.appendChild(bouton);
    });
    teintes.addEventListener('keydown', (evenement) => {
      const radios = [...teintes.querySelectorAll('[role="radio"]')];
      const cible = indexClavier(evenement.key, teinte, radios.length, {
        boucler: true,
      });
      if (cible === null) return;
      evenement.preventDefault();
      radios[cible].focus();
      radios[cible].click();
    });

    element.append(onglets, teintes, grille);
    document.body.appendChild(element);
    afficher(categories[0]);

    const fermeture = (evenement) => {
      if (evenement.type === 'keydown') {
        if (evenement.key === 'Escape') {
          evenement.preventDefault();
          fermerSelecteurEmojis();
        } else if (evenement.key === 'Tab') {
          const arrets = [
            ...element.querySelectorAll('button:not([tabindex="-1"])'),
          ];
          const actif = document.activeElement;
          const sortie = evenement.shiftKey ? arrets[0] : arrets.at(-1);
          if (!element.contains(actif) || actif === sortie) {
            evenement.preventDefault();
            (evenement.shiftKey ? arrets.at(-1) : arrets[0])?.focus();
          }
        }
        return;
      }
      if (!element.contains(evenement.target) && evenement.target !== ancre) {
        fermerSelecteurEmojis();
      }
    };
    document.addEventListener('mousedown', fermeture, true);
    document.addEventListener('keydown', fermeture, true);
    selecteurOuvert = { element, ancre, fermeture };
    element.querySelector('.emoji-picker-emoji')?.focus();
  }

  function brancherDoubleClic(ligne, message, surDoubleClic) {
    ligne.addEventListener('dblclick', (evenement) => {
      if (
        evenement.target.closest?.(
          'button, input, textarea, .message-actions, .message-reactions, .message-reponse, .avatar'
        )
      ) {
        return;
      }
      evenement.preventDefault();
      window.getSelection?.()?.removeAllRanges();
      surDoubleClic(message);
    });
  }

  function sauverFocus() {
    const actif = document.activeElement;
    const ligne = actif?.closest?.('[data-message-id]');
    if (!ligne || !actif.classList?.length) return null;
    return {
      id: ligne.dataset.messageId,
      action: actif.dataset?.action ?? null,
      classe: actif.classList[0],
      debut: actif.selectionStart ?? null,
      fin: actif.selectionEnd ?? null,
    };
  }

  function restaurerFocus(sauve) {
    if (!sauve) return;
    const ligne = [...document.querySelectorAll('[data-message-id]')].find(
      (element) => element.dataset.messageId === sauve.id
    );
    const cible = ligne?.querySelector(
      sauve.action ? `[data-action="${sauve.action}"]` : `.${sauve.classe}`
    );
    if (!cible || cible === document.activeElement) return;
    cible.focus({ preventScroll: true });
    if (sauve.debut !== null && cible.setSelectionRange) {
      try {
        cible.setSelectionRange(sauve.debut, sauve.fin);
      } catch {}
    }
  }

  function creerControleurReactions({
    api,
    t,
    notifier,
    messageErreur,
    getEtatReseau,
    utilisateurActuelId,
    transformer,
    rafraichir,
  }) {
    const LI = window.LogiqueInterface;
    const verrou = LI.creerVerrouReactions();
    const evenementsRecus = new Map();
    const evenementsPersonnels = new Map();

    const rafraichirEnConservantLeFocus = (initial) => {
      const sauve = initial ?? sauverFocus();
      const restaurer = () => {
        if (initial && document.activeElement !== document.body) return;
        restaurerFocus(sauve);
      };
      const suite = rafraichir();
      restaurer();
      void Promise.resolve(suite).then(restaurer);
    };

    async function resynchroniser(messageId, maReaction) {
      const generation = evenementsRecus.get(messageId) ?? 0;
      await api
        .obtenirReactionsMessage({ messageId })
        .then((liste) => {
          if (!liste.compteurs) return;
          if ((evenementsRecus.get(messageId) ?? 0) !== generation) return;
          transformer(messageId, (courant) =>
            LI.appliquerEtatReaction(courant, {
              reactions: liste.compteurs,
              maReaction,
            })
          );
        })
        .catch(() => {});
    }

    function messageCourant(message) {
      let courant = message;
      transformer(message.id, (existant) => {
        courant = existant;
        return existant;
      });
      return courant;
    }

    async function executer(message, decider) {
      if (getEtatReseau?.()?.statut !== 'connecte') return;
      const decision = decider(messageCourant(message));
      const focusInitial = sauverFocus();
      if (!verrou.prendre(message.id)) return;
      const avant = evenementsRecus.get(message.id) ?? 0;
      const avantPersonnels = evenementsPersonnels.get(message.id) ?? 0;
      rafraichirEnConservantLeFocus(focusInitial);
      try {
        const etat =
          decision.action === 'poser'
            ? await api.reagirMessage({
                messageId: message.id,
                emoji: decision.emoji,
              })
            : await api.retirerReaction({ messageId: message.id });
        if (etat.dejaRetiree) {
          if ((evenementsPersonnels.get(message.id) ?? 0) === avantPersonnels) {
            transformer(message.id, (courant) =>
              LI.appliquerEtatReaction(courant, { maReaction: null })
            );
          }
          await resynchroniser(message.id, undefined);
        } else if ((evenementsRecus.get(message.id) ?? 0) !== avant) {
          if ((evenementsPersonnels.get(message.id) ?? 0) === avantPersonnels) {
            transformer(message.id, (courant) =>
              LI.appliquerEtatReaction(courant, { maReaction: etat.maReaction })
            );
          }
          await resynchroniser(message.id, undefined);
        } else {
          transformer(message.id, (courant) =>
            LI.appliquerEtatReaction(courant, etat)
          );
        }
      } catch (erreur) {
        notifier(messageErreur(erreur), true);
      } finally {
        verrou.liberer(message.id);
        rafraichirEnConservantLeFocus(focusInitial);
        rafraichirPanneauReactions(message.id);
      }
    }

    return {
      estVerrouille: (messageId) => verrou.estPris(messageId),
      surJaime: (message) => executer(message, LI.actionDoubleClic),
      surDoubleClic: (message) => executer(message, LI.actionDoubleClic),
      surPuce: (message, emoji) =>
        ouvrirPanneauReactions({
          message,
          t,
          notifier,
          messageErreur,
          filtre: emoji,
          charger: (emoji) =>
            api.obtenirReactionsMessage({ messageId: message.id, emoji }),
          surRetirer: () => executer(message, () => ({ action: 'retirer' })),
        }),
      surSelecteur: (message, ancre) =>
        ouvrirSelecteurEmojis({
          ancre,
          t,
          surChoix: (emoji) =>
            executer(message, (courant) => LI.actionSurPuce(courant, emoji)),
        }),
      appliquerEvenement(evenement) {
        evenementsRecus.set(
          evenement.messageId,
          (evenementsRecus.get(evenement.messageId) ?? 0) + 1
        );
        if (evenement.acteurId === utilisateurActuelId()) {
          evenementsPersonnels.set(
            evenement.messageId,
            (evenementsPersonnels.get(evenement.messageId) ?? 0) + 1
          );
        }
        const visible = transformer(evenement.messageId, (courant) =>
          LI.appliquerEvenementReaction(
            courant,
            evenement,
            utilisateurActuelId()
          )
        );
        if (visible) rafraichirEnConservantLeFocus();
        rafraichirPanneauReactions(evenement.messageId);
      },
    };
  }

  function creerCitationReponse({ message, nomAuteur, t, surAller }) {
    const etat = window.LogiqueInterface.etatReponse(message);
    if (!etat) return null;
    const citation = document.createElement(
      etat === 'disponible' ? 'button' : 'div'
    );
    citation.classList.add('message-reponse');
    if (etat === 'indisponible') {
      citation.classList.add('message-reponse-indisponible');
      citation.textContent = t('messages.replyUnavailable');
      return citation;
    }
    citation.type = 'button';
    citation.title = t('messages.replyGoTo');
    const auteur = document.createElement('span');
    auteur.classList.add('message-reponse-auteur');
    auteur.textContent = nomAuteur(message.reponseA.auteurId);
    const extrait = document.createElement('span');
    extrait.classList.add('message-reponse-extrait');
    extrait.textContent =
      window.LogiqueInterface.texteApercu(
        message.reponseA.extrait,
        t,
        message.reponseA.vocal,
        message.reponseA.fichiers
      ) ?? t('messages.unreadable');
    citation.append(auteur, extrait);
    citation.addEventListener('click', () => surAller(message.reponseA.id));
    return citation;
  }

  function afficherApercuReponse({
    conteneur,
    reponse,
    nomAuteur,
    t,
    surAnnuler,
  }) {
    if (!conteneur) return;
    if (!reponse) {
      conteneur.hidden = true;
      conteneur.replaceChildren();
      return;
    }
    const libelle = document.createElement('span');
    libelle.classList.add('reply-preview-auteur');
    libelle.textContent = t('messages.replyingTo', {
      name: nomAuteur(reponse.auteurId),
    });
    const extrait = document.createElement('span');
    extrait.classList.add('reply-preview-extrait');
    extrait.textContent =
      window.LogiqueInterface.texteApercu(
        reponse.extrait,
        t,
        reponse.vocal,
        reponse.fichiers
      ) ?? '';
    const annuler = document.createElement('button');
    annuler.type = 'button';
    annuler.classList.add('reply-preview-annuler');
    annuler.textContent = '✕';
    annuler.title = t('messages.cancelReply');
    annuler.setAttribute('aria-label', t('messages.cancelReply'));
    annuler.addEventListener('click', surAnnuler);
    const texte = document.createElement('div');
    texte.classList.add('reply-preview-texte');
    texte.append(libelle, extrait);
    conteneur.replaceChildren(texte, annuler);
    conteneur.hidden = false;
  }

  let compteurMessageLocal = 0;

  function genererIdMessageLocal() {
    compteurMessageLocal += 1;
    return `local-${Date.now()}-${compteurMessageLocal}`;
  }

  function creerMessageEnAttente({
    conversationId,
    auteurId,
    contenu,
    reponse,
    raison,
  }) {
    const maintenant = Date.now();
    return {
      ...(reponse
        ? {
            reponseA: {
              id: reponse.id,
              auteurId: reponse.auteurId,
              extrait: reponse.extrait,
              indisponible: false,
            },
          }
        : {}),
      id: genererIdMessageLocal(),
      conversationId,
      auteurId,
      contenu,
      type: 'texte',
      envoi: maintenant,
      date: maintenant,
      nonLivre: true,
      ...(raison ? { raison } : {}),
    };
  }

  function creerActionsMessageNonLivre({
    message,
    t,
    enCours = false,
    onReessayer,
    onSupprimer,
    champSaisie,
  }) {
    const conteneur = document.createElement('div');
    conteneur.classList.add('message-non-livre');
    const agir = (bouton, action) => async () => {
      const avaitFocus = document.activeElement === bouton;
      await action?.(message);
      if (
        avaitFocus &&
        !bouton.isConnected &&
        document.activeElement === document.body &&
        champSaisie &&
        !champSaisie.disabled
      ) {
        champSaisie.focus({ preventScroll: true });
      }
    };

    const badge = document.createElement('span');
    badge.classList.add('message-non-livre-badge');
    badge.textContent = message.raison
      ? `${t('messages.notDelivered')} · ${message.raison}`
      : t('messages.notDelivered');

    const actions = document.createElement('div');
    actions.classList.add('message-actions');

    const reessayer = document.createElement('button');
    reessayer.type = 'button';
    reessayer.classList.add('message-action');
    reessayer.textContent = t('messages.retry');
    reessayer.title = t('messages.retry');
    reessayer.disabled = enCours;
    reessayer.addEventListener('click', agir(reessayer, onReessayer));

    const supprimer = document.createElement('button');
    supprimer.type = 'button';
    supprimer.classList.add('message-action', 'danger');
    supprimer.textContent = t('messages.delete');
    supprimer.title = t('messages.delete');
    supprimer.disabled = enCours;
    supprimer.addEventListener('click', agir(supprimer, onSupprimer));

    actions.append(reessayer, supprimer);
    conteneur.append(badge, actions);
    return conteneur;
  }

  const DELAI_RECHERCHE_MS = 300;

  function creerResultatRecherche({ resultat, terme, t, surChoix }) {
    const { LogiqueInterface } = window;
    const bouton = document.createElement('button');
    bouton.type = 'button';
    bouton.classList.add('search-result');

    const message = resultat.message;
    const meta = document.createElement('span');
    meta.classList.add('search-result-meta');
    const auteurParDefaut =
      resultat.type === 'salon' ? t('channels.system') : t('dm.defaultUser');
    meta.textContent = `${resultat.auteurNom ?? auteurParDefaut} · ${heureMessage(
      message.date ?? message.envoi
    )}`;

    const cleContenu = LogiqueInterface.cleContenuMessage(message);
    const contenu = cleContenu ? t(cleContenu) : message.contenu;
    const extrait = document.createElement('span');
    extrait.classList.add('search-result-excerpt');
    const langue = window.I18n?.obtenirLangue?.();
    for (const segment of LogiqueInterface.decouperSurligne(
      LogiqueInterface.extraitAutour(contenu, terme, undefined, langue),
      terme,
      langue
    )) {
      if (segment.surligne) {
        const marque = document.createElement('mark');
        marque.textContent = segment.texte;
        extrait.appendChild(marque);
      } else {
        extrait.appendChild(document.createTextNode(segment.texte));
      }
    }

    bouton.append(meta, extrait);
    bouton.addEventListener('click', () =>
      surChoix({
        type: resultat.type,
        conversationId: resultat.conversationId,
        messageId: message.id,
      })
    );
    const item = document.createElement('li');
    item.appendChild(bouton);
    return item;
  }

  function brancherRechercheMessages({
    bouton,
    dialogue,
    api,
    t,
    messageErreur,
    conversationActive,
    surChoix,
  }) {
    if (!bouton || !dialogue) return;
    const titre = dialogue.querySelector('.search-title');
    const champ = dialogue.querySelector('.search-input');
    const liste = dialogue.querySelector('.search-results');
    const statut = dialogue.querySelector('.search-status');
    const plus = dialogue.querySelector('.search-more');
    let numeroRequete = 0;
    let portee = null;
    let texte = '';
    let curseur = null;
    let minuteur = null;

    const choisir = (cible) => {
      dialogue.close();
      surChoix(cible);
    };

    function vider() {
      window.clearTimeout(minuteur);
      numeroRequete += 1;
      liste.replaceChildren();
      plus.hidden = true;
    }

    async function chercher({ suite = false } = {}) {
      const numero = ++numeroRequete;
      const terme = texte;
      if (!suite) {
        liste.replaceChildren();
        curseur = null;
      }
      plus.hidden = true;
      statut.textContent = t('search.searching');
      try {
        const page = await api.rechercherMessages({
          texte: terme,
          type: portee.type,
          conversationId: portee.conversationId,
          ...(suite && curseur ? { curseur } : {}),
        });
        if (numero !== numeroRequete) return;
        for (const resultat of page.resultats) {
          liste.appendChild(
            creerResultatRecherche({
              resultat,
              terme,
              t,
              surChoix: choisir,
            })
          );
        }
        curseur = page.curseurSuivant;
        plus.hidden = !curseur;
        statut.textContent = liste.children.length ? '' : t('search.noResults');
      } catch (erreur) {
        if (numero !== numeroRequete) return;
        statut.textContent = messageErreur(erreur);
      }
    }

    function relancer({ immediat = false } = {}) {
      vider();
      curseur = null;
      texte = champ.value.trim();
      if (!portee || !window.LogiqueInterface.peutRechercher(texte)) {
        vider();
        statut.textContent = t(
          portee ? 'search.prompt' : 'search.noConversation'
        );
        return;
      }
      if (immediat) void chercher();
      else
        minuteur = window.setTimeout(() => void chercher(), DELAI_RECHERCHE_MS);
    }

    bouton.addEventListener('click', () => {
      const active = conversationActive();
      if (
        active?.type !== portee?.type ||
        active?.conversationId !== portee?.conversationId
      ) {
        vider();
        champ.value = '';
      }
      portee = active;
      titre.textContent = active
        ? t('search.titleIn', { name: active.nom })
        : t('search.title');
      champ.disabled = !active;
      if (!dialogue.open) dialogue.showModal();
      champ.focus();
      champ.select();
      if (!champ.value.trim() || !active) {
        statut.textContent = t(
          active ? 'search.prompt' : 'search.noConversation'
        );
      }
    });
    champ.addEventListener('input', () => relancer());
    champ.addEventListener('keydown', (evenement) => {
      if (evenement.key !== 'Enter') return;
      evenement.preventDefault();
      relancer({ immediat: true });
    });
    plus.addEventListener('click', () => void chercher({ suite: true }));
    dialogue
      .querySelector('.search-close')
      ?.addEventListener('click', () => dialogue.close());
  }

  const normaliserNom = (valeur) =>
    window.LogiqueInterface.plierRecherche(
      valeur,
      window.I18n?.obtenirLangue?.()
    );

  function creerDialogueRechercheGlobale() {
    const dialogue = document.createElement('dialog');
    dialogue.classList.add('search-dialog', 'recherche-globale');
    const panneau = document.createElement('div');
    panneau.classList.add('search-panel');
    const entete = document.createElement('div');
    entete.classList.add('dialog-header');
    const retour = document.createElement('button');
    retour.type = 'button';
    retour.classList.add('ghost-button', 'recherche-retour');
    retour.hidden = true;
    const titre = document.createElement('h2');
    titre.classList.add('search-title');
    titre.id = 'recherche-globale-titre';
    dialogue.setAttribute('aria-labelledby', titre.id);
    const fermer = document.createElement('button');
    fermer.type = 'button';
    fermer.classList.add('close-button', 'search-close');
    fermer.textContent = '×';
    entete.append(titre, fermer);
    const champ = document.createElement('input');
    champ.type = 'search';
    champ.classList.add('search-input');
    champ.maxLength = 100;
    champ.autocomplete = 'off';
    const statut = document.createElement('p');
    statut.classList.add('search-status');
    statut.setAttribute('role', 'status');
    statut.setAttribute('aria-live', 'polite');
    const resume = document.createElement('div');
    resume.classList.add('recherche-resume');
    const liste = document.createElement('ul');
    liste.classList.add('search-results');
    const plus = document.createElement('button');
    plus.type = 'button';
    plus.classList.add('secondary-button', 'full-width', 'search-more');
    plus.hidden = true;
    panneau.append(entete, retour, champ, statut, resume, liste, plus);
    dialogue.appendChild(panneau);
    document.body.appendChild(dialogue);
    return {
      dialogue,
      retour,
      titre,
      fermer,
      champ,
      statut,
      resume,
      liste,
      plus,
    };
  }

  function brancherRechercheGlobale({
    bouton,
    api,
    t,
    messageErreur,
    serveursRapides = () => [],
    surOuvrirServeur,
    surChoix,
  }) {
    const ui = creerDialogueRechercheGlobale();
    const {
      dialogue,
      retour,
      titre,
      fermer,
      champ,
      statut,
      resume,
      liste,
      plus,
    } = ui;
    let porteeServeur = null;
    let conversation = null;
    let texte = '';
    let donnees = null;
    let numeroRequete = 0;
    let curseur = null;
    let minuteur = null;

    const libelleTotal = (n) =>
      n === 1 ? t('search.resultsOne') : t('search.resultsMany', { n });
    const nomSalonTrouve = (salon) => {
      const cle = window.LogiqueInterface?.cleNomSalon({ nom: salon.nom });
      const nom = cle ? t(cle) : (salon.nom ?? t('search.channel'));
      return salon.vocal ? nom : `#${nom}`;
    };

    function traduire() {
      titre.textContent = conversation
        ? t('search.titleIn', { name: conversation.nom })
        : porteeServeur
          ? t('search.titleIn', { name: porteeServeur.nom })
          : t('search.everywhere');
      retour.textContent = `← ${t('search.back')}`;
      fermer.setAttribute('aria-label', t('channels.close'));
      champ.placeholder = t('search.placeholder');
      champ.setAttribute('aria-label', t('search.placeholder'));
      plus.textContent = t('search.more');
    }

    function ligne({ nom, total, etiquette, action }) {
      const element = document.createElement('li');
      const choix = document.createElement('button');
      choix.type = 'button';
      choix.classList.add('search-result', 'recherche-ligne');
      const titreLigne = document.createElement('span');
      titreLigne.classList.add('recherche-ligne-nom');
      titreLigne.textContent = nom;
      const detail = document.createElement('span');
      detail.classList.add('search-result-meta');
      detail.textContent =
        total === undefined ? etiquette : libelleTotal(total);
      choix.append(titreLigne, detail);
      choix.addEventListener('click', action);
      element.appendChild(choix);
      return element;
    }

    function section(entete, lignes) {
      if (lignes.length === 0) return null;
      const bloc = document.createElement('section');
      bloc.classList.add('recherche-section');
      const h3 = document.createElement('h3');
      h3.textContent = entete;
      const ul = document.createElement('ul');
      ul.classList.add('search-results');
      ul.append(...lignes);
      bloc.append(h3, ul);
      return bloc;
    }

    function rendreResume({ enCours = false } = {}) {
      const sections = [];
      const cle = normaliserNom(texte);
      if (!porteeServeur && cle) {
        sections.push(
          section(
            t('search.quickServers'),
            serveursRapides()
              .filter((serveur) => normaliserNom(serveur.nom).includes(cle))
              .slice(0, 8)
              .map((serveur) =>
                ligne({
                  nom: serveur.nom,
                  etiquette: t('search.openServer'),
                  action: () => {
                    dialogue.close();
                    surOuvrirServeur(serveur.id);
                  },
                })
              )
          )
        );
      }
      if (donnees && !porteeServeur) {
        sections.push(
          section(
            t('search.privateMessages'),
            donnees.prives.map((prive) =>
              ligne({
                nom: prive.nom ?? t('dm.defaultUser'),
                total: prive.total,
                action: () =>
                  ouvrirConversation({
                    type: 'prive',
                    conversationId: prive.conversationId,
                    nom: prive.nom ?? t('dm.defaultUser'),
                  }),
              })
            )
          )
        );
      }
      for (const serveur of donnees?.serveurs ?? []) {
        if (porteeServeur && serveur.serveurId !== porteeServeur.id) continue;
        sections.push(
          section(
            serveur.nom ?? t('search.server'),
            serveur.salons.map((salon) => {
              const nom = nomSalonTrouve(salon);
              return ligne({
                nom,
                total: salon.total,
                action: () =>
                  ouvrirConversation({
                    type: 'salon',
                    conversationId: salon.salonId,
                    nom,
                  }),
              });
            })
          )
        );
      }
      const visibles = sections.filter(Boolean);
      resume.replaceChildren(...visibles);
      if (enCours) statut.textContent = t('search.searching');
      else if (!window.LogiqueInterface.peutRechercher(texte))
        statut.textContent = t(
          porteeServeur ? 'search.promptServer' : 'search.promptEverywhere'
        );
      else statut.textContent = visibles.length ? '' : t('search.noResults');
    }

    async function chargerResume() {
      const numero = ++numeroRequete;
      donnees = null;
      rendreResume({ enCours: true });
      try {
        const reponse = await api.resumerRecherche(texte);
        if (numero !== numeroRequete) return;
        donnees = reponse;
        rendreResume();
      } catch (erreur) {
        if (numero !== numeroRequete) return;
        rendreResume();
        statut.textContent = messageErreur(erreur);
      }
    }

    async function chercherConversation({ suite = false } = {}) {
      const numero = ++numeroRequete;
      const terme = texte;
      if (!suite) {
        liste.replaceChildren();
        curseur = null;
      }
      plus.hidden = true;
      statut.textContent = t('search.searching');
      try {
        const page = await api.rechercherMessages({
          texte: terme,
          type: conversation.type,
          conversationId: conversation.conversationId,
          ...(suite && curseur ? { curseur } : {}),
        });
        if (numero !== numeroRequete) return;
        for (const resultat of page.resultats) {
          liste.appendChild(
            creerResultatRecherche({
              resultat,
              terme,
              t,
              surChoix: (cible) => {
                dialogue.close();
                surChoix(cible);
              },
            })
          );
        }
        curseur = page.curseurSuivant;
        plus.hidden = !curseur;
        statut.textContent = liste.children.length ? '' : t('search.noResults');
      } catch (erreur) {
        if (numero !== numeroRequete) return;
        statut.textContent = messageErreur(erreur);
      }
    }

    function relancer({ immediat = false } = {}) {
      window.clearTimeout(minuteur);
      numeroRequete += 1;
      texte = champ.value.trim();
      if (!window.LogiqueInterface.peutRechercher(texte)) {
        donnees = null;
        liste.replaceChildren();
        plus.hidden = true;
        if (conversation) statut.textContent = t('search.prompt');
        else rendreResume();
        return;
      }
      const lancer = () =>
        void (conversation ? chercherConversation() : chargerResume());
      donnees = null;
      if (conversation) {
        liste.replaceChildren();
        plus.hidden = true;
        statut.textContent = t('search.searching');
      }
      if (immediat) lancer();
      else minuteur = window.setTimeout(lancer, DELAI_RECHERCHE_MS);
      if (!conversation) rendreResume({ enCours: true });
    }

    function ouvrirConversation(cible) {
      window.clearTimeout(minuteur);
      conversation = cible;
      resume.hidden = true;
      retour.hidden = false;
      traduire();
      void chercherConversation();
      retour.focus();
    }

    function revenir() {
      window.clearTimeout(minuteur);
      conversation = null;
      numeroRequete += 1;
      liste.replaceChildren();
      plus.hidden = true;
      resume.hidden = false;
      retour.hidden = true;
      traduire();
      if (!donnees && window.LogiqueInterface.peutRechercher(texte))
        void chargerResume();
      else rendreResume();
      (resume.querySelector('.recherche-ligne') ?? champ).focus();
    }

    function ouvrir({ serveur = null, texte: initial } = {}) {
      porteeServeur = serveur;
      conversation = null;
      liste.replaceChildren();
      plus.hidden = true;
      resume.hidden = false;
      retour.hidden = true;
      if (initial !== undefined) champ.value = initial;
      traduire();
      if (!dialogue.open) dialogue.showModal();
      champ.focus();
      champ.select();
      relancer({ immediat: true });
    }

    bouton?.addEventListener('click', () => ouvrir());
    champ.addEventListener('input', () => relancer());
    champ.addEventListener('keydown', (evenement) => {
      if (evenement.key !== 'Enter') return;
      evenement.preventDefault();
      relancer({ immediat: true });
    });
    plus.addEventListener(
      'click',
      () => void chercherConversation({ suite: true })
    );
    retour.addEventListener('click', revenir);
    fermer.addEventListener('click', () => dialogue.close());
    dialogue.addEventListener('close', () => {
      window.clearTimeout(minuteur);
      numeroRequete += 1;
    });
    return { ouvrir, dialogue };
  }

  function creerSeparateurNonLus(t) {
    const separateur = document.createElement('div');
    separateur.classList.add('unread-separator');
    separateur.setAttribute('role', 'separator');
    const libelle = document.createElement('span');
    libelle.textContent = t('readReceipts.newMessages');
    separateur.appendChild(libelle);
    return separateur;
  }

  function creerStatutLecture(statut, t) {
    const marque = document.createElement('span');
    marque.classList.add('read-status', `read-status--${statut}`);
    marque.textContent =
      statut === 'lu' ? '✓✓' : statut === 'distribue' ? '✓' : '○';
    const libelle = t(
      statut === 'lu'
        ? 'readReceipts.read'
        : statut === 'distribue'
          ? 'readReceipts.delivered'
          : 'readReceipts.sent'
    );
    marque.title = libelle;
    marque.setAttribute('aria-label', libelle);
    return marque;
  }

  function creerLigneLecture(texte) {
    const ligne = document.createElement('p');
    ligne.classList.add('read-receipt');
    ligne.textContent = texte;
    return ligne;
  }

  const DUREE_MISE_EN_EVIDENCE_MS = 2500;
  let messageCible = { id: null, jusqua: 0 };

  function estMessageCible(messageId) {
    return messageCible.id === messageId && Date.now() < messageCible.jusqua;
  }

  function marquerMessageCible(ligne, messageId) {
    if (!estMessageCible(messageId)) return;
    ligne.classList.add('message-cible');
    ligne.tabIndex = -1;
    queueMicrotask(() => {
      if (ligne.isConnected && document.activeElement === document.body)
        ligne.focus({ preventScroll: true });
    });
  }

  function allerAuMessageAffiche(conteneur, messageId) {
    const ligne = [...conteneur.querySelectorAll('[data-message-id]')].find(
      (element) => element.dataset.messageId === messageId
    );
    if (!ligne) return false;
    messageCible = {
      id: messageId,
      jusqua: Date.now() + DUREE_MISE_EN_EVIDENCE_MS,
    };
    ligne.classList.add('message-cible');
    ligne.scrollIntoView?.({ block: 'center', behavior: 'instant' });
    ligne.tabIndex = -1;
    ligne.focus({ preventScroll: true });
    window.setTimeout(() => {
      conteneur
        .querySelectorAll('.message-cible')
        .forEach((element) => element.classList.remove('message-cible'));
    }, DUREE_MISE_EN_EVIDENCE_MS);
    return true;
  }

  function texteVuPar(noms, t) {
    if (!noms.length) return null;
    const resume = window.LogiqueInterface.resumeNoms(noms);
    const liste = resume.noms.join(', ');
    if (!resume.autres) return t('readReceipts.seenBy', { names: liste });
    return t(
      resume.autres === 1
        ? 'readReceipts.seenByOneMore'
        : 'readReceipts.seenByMore',
      { names: liste, count: resume.autres }
    );
  }

  function afficherChargementRecherche(conteneur, t) {
    const statut = document.createElement('div');
    statut.className = 'recherche-message-chargement';
    statut.setAttribute('role', 'status');
    statut.setAttribute('aria-label', t('history.loading'));
    const roue = document.createElement('span');
    roue.className = 'recherche-message-roue';
    roue.setAttribute('aria-hidden', 'true');
    statut.appendChild(roue);
    conteneur.replaceChildren(statut);
  }

  function creerMarqueChiffre(t) {
    const marque = document.createElement('span');
    marque.classList.add('message-chiffre');
    marque.textContent = '🔒';
    marque.title = t('messages.encrypted');
    marque.setAttribute('aria-label', t('messages.encrypted'));
    return marque;
  }

  function creerNumeroSecurite({ t, obtenir }) {
    const section = document.createElement('section');
    section.className = 'profile-card-securite';
    const titre = document.createElement('h3');
    titre.textContent = `🔒 ${t('userCard.safetyNumber')}`;
    const valeur = document.createElement('p');
    valeur.className = 'profile-card-numero';
    valeur.textContent = t('userCard.safetyNumberLoading');
    const aide = document.createElement('p');
    aide.className = 'profile-card-aide';
    aide.hidden = true;
    aide.textContent = t('userCard.safetyNumberHelp');
    section.append(titre, valeur, aide);
    Promise.resolve()
      .then(obtenir)
      .then(
        (numero) => {
          valeur.textContent = numero || t('userCard.safetyNumberMissing');
          valeur.classList.toggle(
            'profile-card-numero-chiffres',
            Boolean(numero)
          );
          aide.hidden = !numero;
        },
        () => {
          valeur.textContent = t('userCard.safetyNumberError');
        }
      );
    return section;
  }

  function creerBoutonBlocage({ utilisateurId, t, blocage }) {
    const bloc = document.createElement('div');
    bloc.className = 'profile-card-block-zone';
    const bouton = document.createElement('button');
    bouton.type = 'button';
    bouton.className = 'secondary-button danger profile-card-block';
    bouton.disabled = true;
    const aide = document.createElement('p');
    aide.className = 'profile-card-block-hint';
    aide.setAttribute('role', 'status');
    const erreur = document.createElement('p');
    erreur.className = 'profile-card-block-error';
    erreur.setAttribute('role', 'alert');
    erreur.textContent = t('userCard.blockError');
    erreur.hidden = true;
    let bloque = false;
    let enCours = false;
    const afficher = () => {
      bouton.textContent = t(bloque ? 'userCard.unblock' : 'userCard.block');
      bouton.classList.toggle('danger', !bloque);
      aide.textContent = bloque ? t('userCard.blockedHint') : '';
      bouton.disabled = false;
      bouton.removeAttribute('aria-disabled');
      enCours = false;
    };
    bouton.textContent = t('userCard.block');
    blocage
      .listerBloques()
      .then((liste) => {
        bloque = liste.includes(utilisateurId);
        afficher();
      })
      .catch(afficher);
    bouton.addEventListener('click', async () => {
      if (enCours) return;
      enCours = true;
      bouton.setAttribute('aria-disabled', 'true');
      erreur.hidden = true;
      try {
        await blocage.bloquerUtilisateur({ utilisateurId, bloquer: !bloque });
        bloque = !bloque;
        blocage.surChangement?.(utilisateurId, bloque);
      } catch {
        erreur.hidden = false;
      } finally {
        afficher();
      }
    });
    bloc.append(bouton, aide, erreur);
    return bloc;
  }

  function creerRolesProfil({ titre, statut, roles, vide }) {
    const section = document.createElement('section');
    section.className = 'profile-card-roles';
    const entete = document.createElement('h3');
    entete.textContent = titre;
    const liste = document.createElement('ul');
    liste.className = 'profile-card-role-list';
    const ajouter = (nom, couleur, classe) => {
      const element = document.createElement('li');
      element.className = classe;
      const pastille = document.createElement('span');
      pastille.className = 'profile-card-role-dot';
      pastille.setAttribute('aria-hidden', 'true');
      const hex = couleurRole(couleur);
      if (hex) element.style.setProperty('--role-couleur', hex);
      element.append(pastille, document.createTextNode(nom));
      liste.append(element);
    };
    if (statut) ajouter(statut, null, 'profile-card-role profile-card-statut');
    for (const role of roles) {
      ajouter(role.nom, role.couleur, 'profile-card-role');
    }
    if (!liste.childElementCount) {
      const rien = document.createElement('p');
      rien.className = 'profile-card-aide';
      rien.textContent = vide;
      section.append(entete, rien);
    } else {
      section.append(entete, liste);
    }
    return section;
  }

  function ouvrirFicheProfil({
    utilisateur,
    enLigne,
    t,
    utilisateurActuelId,
    conversationAvecId,
    surMessagePrive,
    obtenirNumeroSecurite,
    blocage,
    rolesServeur,
  }) {
    if (!utilisateur?.id) return null;
    const fiche = window.LogiqueInterface.ficheProfil(utilisateur, {
      utilisateurActuelId,
      conversationAvecId,
    });
    const nom = fiche.nom || t('dm.defaultUser');

    const dialogue = document.createElement('dialog');
    dialogue.className = 'profile-card-dialog';
    dialogue.setAttribute('aria-label', t('userCard.title'));

    const entete = document.createElement('div');
    entete.className = 'dialog-header';
    const titre = document.createElement('h2');
    titre.textContent = t('userCard.title');
    const fermer = document.createElement('button');
    fermer.type = 'button';
    fermer.className = 'close-button';
    fermer.setAttribute('aria-label', t('userCard.close'));
    fermer.textContent = '×';
    fermer.addEventListener('click', () => dialogue.close());
    entete.append(titre, fermer);

    const avatar = document.createElement('div');
    avatar.className = 'avatar profile-card-avatar';
    avatar.classList.toggle('offline', !enLigne);
    avatar.textContent = fiche.initiale || nom.charAt(0).toUpperCase();
    remplirAvatar(avatar, utilisateur.avatar);

    const nomEl = document.createElement('strong');
    nomEl.className = 'profile-card-name';
    nomEl.textContent = nom;
    const identite = document.createElement('div');
    identite.className = 'profile-card-identity';
    identite.append(nomEl);
    if (fiche.identifiant) {
      const handle = document.createElement('span');
      handle.className = 'profile-card-handle';
      handle.textContent = fiche.identifiant;
      identite.append(handle);
    }
    const presence = document.createElement('span');
    presence.className = 'profile-card-presence';
    presence.dataset.presence = enLigne ? 'en-ligne' : 'hors-ligne';
    presence.textContent = enLigne ? t('dm.online') : t('dm.offline');
    identite.append(presence);

    const contenu = document.createElement('div');
    contenu.className = 'profile-card';
    contenu.append(avatar, identite);
    if (fiche.alias) {
      const terme = document.createElement('dt');
      terme.textContent = t('userCard.alias');
      const definition = document.createElement('dd');
      definition.textContent = fiche.alias;
      const details = document.createElement('dl');
      details.className = 'profile-card-details';
      details.append(terme, definition);
      contenu.append(details);
    }
    if (rolesServeur) contenu.append(creerRolesProfil(rolesServeur));
    if (
      typeof obtenirNumeroSecurite === 'function' &&
      utilisateur.id !== utilisateurActuelId
    ) {
      contenu.append(
        creerNumeroSecurite({
          t,
          obtenir: () => obtenirNumeroSecurite(utilisateur.id),
        })
      );
    }
    if (fiche.messagePrive && typeof surMessagePrive === 'function') {
      const bouton = document.createElement('button');
      bouton.type = 'button';
      bouton.className = 'primary-button profile-card-message';
      bouton.textContent = t('userCard.message');
      bouton.addEventListener('click', () => {
        dialogue.close();
        surMessagePrive(utilisateur);
      });
      contenu.append(bouton);
    }

    if (blocage && utilisateur.id !== utilisateurActuelId) {
      contenu.append(
        creerBoutonBlocage({ utilisateurId: utilisateur.id, t, blocage })
      );
    }

    const corps = document.createElement('div');
    corps.className = 'profile-card-body';
    corps.append(entete, contenu);
    dialogue.append(corps);
    dialogue.addEventListener('click', (event) => {
      if (event.target === dialogue) dialogue.close();
    });
    dialogue.addEventListener('close', () => dialogue.remove());
    document.body.append(dialogue);
    dialogue.showModal();
    return dialogue;
  }

  function rendreAvatarCliquable(element, { utilisateurId, nom, t, ouvrir }) {
    if (!element || !utilisateurId) return;
    element.classList.add('avatar-clickable');
    element.setAttribute('role', 'button');
    element.tabIndex = 0;
    element.setAttribute('aria-label', t('userCard.view', { name: nom }));
    element.title = t('userCard.view', { name: nom });
    const declencher = (event) => {
      event.stopPropagation();
      ouvrir(utilisateurId);
    };
    element.addEventListener('click', declencher);
    element.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        declencher(event);
      }
    });
  }

  function remplirTexteMessage(element, texte) {
    element.replaceChildren();
    for (const segment of window.LogiqueInterface.decouperLiens(texte)) {
      if (!segment.lien) {
        element.appendChild(document.createTextNode(segment.texte));
        continue;
      }
      const lien = document.createElement('a');
      lien.href = segment.texte;
      lien.target = '_blank';
      lien.rel = 'noopener noreferrer';
      lien.textContent = segment.texte;
      element.appendChild(lien);
    }
  }

  function annoncerMessage({ nom, message, t }) {
    const zone = document.getElementById('annonce-messages');
    if (!zone) return;
    const texte = message.illisible
      ? t('messages.unreadable')
      : (window.LogiqueInterface.texteApercu(
          message.contenu,
          t,
          message.vocal,
          message.fichiers
        ) ?? '');
    const ligne = document.createElement('p');
    ligne.textContent = t('messages.announceNew', { nom, texte });
    zone.replaceChildren(ligne);
  }

  function indexClavier(
    touche,
    index,
    total,
    { colonnes = 1, boucler = false } = {}
  ) {
    if (touche === 'Home') return 0;
    if (touche === 'End') return total - 1;
    const pas = {
      ArrowRight: 1,
      ArrowLeft: -1,
      ArrowDown: colonnes,
      ArrowUp: -colonnes,
    }[touche];
    if (pas === undefined) return null;
    const cible = index + pas;
    if (boucler) return ((cible % total) + total) % total;
    return Math.min(Math.max(cible, 0), total - 1);
  }

  function annonceNonLus(nombre, t) {
    return nombre === 1
      ? t('notifications.unreadOne')
      : t('notifications.unreadMany', { n: nombre });
  }

  function creerCompteurNonLus({ classe, nombre, visible, t }) {
    const compteur = document.createElement('span');
    compteur.className = `notif-count ${classe}`;
    compteur.setAttribute('aria-hidden', 'true');
    const affiche = visible && nombre > 0;
    compteur.hidden = !affiche;
    compteur.textContent = affiche
      ? nombre > 99
        ? '99+'
        : String(nombre)
      : '';
    const annonce = document.createElement('span');
    annonce.className = 'visually-hidden';
    annonce.textContent = affiche ? `, ${annonceNonLus(nombre, t)}` : '';
    return [compteur, annonce];
  }

  function garderFocus(conteneur, rendre) {
    const actif = document.activeElement;
    const dedans = conteneur?.contains(actif);
    const cles = dedans
      ? [actif.dataset.cleFocus, actif.dataset.cleRepli].filter(Boolean)
      : [];
    const resultat = rendre();
    const candidats = cles.length
      ? [...conteneur.querySelectorAll('[data-cle-focus]')]
      : [];
    const cible = cles
      .map((cle) => candidats.find((e) => e.dataset.cleFocus === cle))
      .find(Boolean);
    if (cible && cible !== document.activeElement) cible.focus();
    return resultat;
  }

  function mettreAuPremierPlan(element) {
    if (!element.showPopover) return;
    if (element.matches(':popover-open')) element.hidePopover();
    element.showPopover();
  }

  window.ChatUiShared = Object.freeze({
    annonceNonLus,
    indexClavier,
    annoncerMessage,
    creerCompteurNonLus,
    garderFocus,
    sauverFocus,
    restaurerFocus,
    mettreAuPremierPlan,
    remplirTexteMessage,
    afficherChargementRecherche,
    marquerMessageCible,
    allerAuMessageAffiche,
    creerSeparateurNonLus,
    creerStatutLecture,
    creerLigneLecture,
    texteVuPar,
    brancherRechercheMessages,
    brancherRechercheGlobale,
    normaliserNom,
    creerResultatRecherche,
    afficherEtatReseau,
    afficherAvatarCourant,
    remplirAvatar,
    nomAffiche,
    ouvrirFicheProfil,
    creerMarqueChiffre,
    rendreAvatarCliquable,
    creerSelecteurUtilisateurs,
    chargerEtatReseauEtPresences,
    brancherBoutonReessayer,
    creerActionsMessage,
    creerActionsReponse,
    creerBoutonSignalement,
    heureMessage,
    actualiserPresenceChoix,
    creerBarreReactions,
    creerControleurReactions,
    brancherDoubleClic,
    creerCitationReponse,
    afficherApercuReponse,
    oublierEtatActionMessage,
    creerMessageEnAttente,
    creerActionsMessageNonLivre,
    PERMISSIONS,
    aPermission,
    peutServeur,
    positionMembre,
    peutExpulserMembre,
    couleurRole,
    initialesServeur,
    afficherRailServeurs,
    afficherRailDepuisCache,
    oublierRailEnCache,
  });
})();
