function creerEl(tag, options = {}) {
  const { classe, texte, attrs, dataset, enfants } = options;
  const element = document.createElement(tag);
  if (classe) element.className = classe;
  if (texte !== undefined) element.textContent = texte;
  if (attrs) {
    for (const [nom, valeur] of Object.entries(attrs)) {
      element.setAttribute(nom, valeur);
    }
  }
  if (dataset) {
    for (const [cle, valeur] of Object.entries(dataset)) {
      element.dataset[cle] = valeur;
    }
  }
  if (enfants) {
    for (const enfant of enfants) {
      if (enfant) element.appendChild(enfant);
    }
  }
  return element;
}

function creerIconeCadenas(libelle) {
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'icone-cadenas');
  svg.setAttribute('viewBox', '0 0 16 16');
  svg.setAttribute('width', '12');
  svg.setAttribute('height', '12');
  if (libelle) {
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', libelle);
  } else {
    svg.setAttribute('aria-hidden', 'true');
  }
  svg.setAttribute('focusable', 'false');
  const path = document.createElementNS(NS, 'path');
  path.setAttribute('fill', 'currentColor');
  path.setAttribute(
    'd',
    'M8 1a3.5 3.5 0 0 0-3.5 3.5V6H4a1 1 0 0 0-1 1v7a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V7a1 1 0 0 0-1-1h-.5V4.5A3.5 3.5 0 0 0 8 1Zm2 5H6V4.5a2 2 0 1 1 4 0V6Z'
  );
  svg.appendChild(path);
  return svg;
}

function nomSalon(salon) {
  const cle = LogiqueInterface.cleNomSalon(salon);
  return cle ? t(cle) : salon.nom;
}

function contenuMessage(message) {
  const cle = LogiqueInterface.cleContenuMessage(message);
  return cle ? t(cle) : message.contenu;
}

function remplirLabelSalon(element, salon, { annoncerPrive = false } = {}) {
  if (salon.vocal) {
    const icone = iconeVocale('hautParleur');
    icone.classList.add('icone-salon-vocal');
    element.replaceChildren(icone, document.createTextNode(nomSalon(salon)));
  } else if (salon.visibilite === 'prive') {
    element.replaceChildren(
      creerIconeCadenas(annoncerPrive ? t('channels.private') : null),
      document.createTextNode(` ${nomSalon(salon)}`)
    );
  } else {
    element.replaceChildren(document.createTextNode(`# ${nomSalon(salon)}`));
  }
}

let minuteurToast = null;

function notifier(message, erreur = false) {
  window.ChatUiShared.mettreAuPremierPlan(el.toast);
  el.toast.textContent = message;
  el.toast.classList.toggle('error', erreur);
  el.toast.classList.add('visible');
  window.clearTimeout(minuteurToast);
  minuteurToast = window.setTimeout(
    () => el.toast.classList.remove('visible'),
    2600
  );
}

function ouvrirDialogue(titre, contenu) {
  delete el.dialogue.dataset.membresServeur;
  delete el.dialogue.dataset.rolesServeur;
  delete el.dialogue.dataset.invitations;
  el.dialogue.rafraichirRoles = null;
  el.titreDialogue.textContent = titre;
  el.contenuDialogue.replaceChildren(
    ...(Array.isArray(contenu) ? contenu : [contenu])
  );
  if (!el.dialogue.open) el.dialogue.showModal();
  else if (el.dialogue.contains(document.activeElement)) return;
  (
    el.contenuDialogue.querySelector(
      'input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"]):not(:disabled), textarea:not(:disabled), select:not(:disabled)'
    ) ?? el.contenuDialogue.querySelector('button:not(:disabled):not(.danger)')
  )?.focus();
}

el.contenuDialogue.addEventListener('keydown', (event) => {
  if (event.key !== 'Enter' || event.defaultPrevented || event.isComposing)
    return;
  if (!event.target.matches('input:not([type="file"]):not([type="color"])'))
    return;
  event.preventDefault();
  el.contenuDialogue.querySelector('.primary-button:not(:disabled)')?.click();
});

function afficherUtilisateurCourant() {
  if (el.utilisateurPseudo) {
    const pseudo = utilisateurActuel?.pseudo ?? '';
    el.utilisateurPseudo.textContent = preferences?.alias || pseudo;
    el.utilisateurPseudo.title = preferences?.alias ? `@${pseudo}` : '';
  }
  afficherPresenceCourante();
  if (el.utilisateurRoleBadge) {
    const role = roleActuel();
    const cleRole =
      role === 'admin'
        ? 'channels.roleAdmin'
        : role === 'proprietaire'
          ? 'servers.roleOwner'
          : role === 'moderateur' && tientRoleModerateur()
            ? 'channels.roleModerator'
            : null;
    el.utilisateurRoleBadge.hidden = !cleRole;
    el.utilisateurRoleBadge.textContent = cleRole ? t(cleRole) : '';
    el.utilisateurRoleBadge.title = cleRole ? t(cleRole) : '';
  }
}

async function changerServeur(serveurId) {
  if (serveurId === serveurActifId) return;
  serveurActifId = serveurId;
  salonActifId = null;
  await actualiser();
}

let requeteEtat = 0;

async function actualiser({ avantAffichage, ...options } = {}) {
  const requete = ++requeteEtat;
  try {
    const [nouvelEtat] = await Promise.all([
      window.electronAPI.obtenirEtatSalons({
        serveurId: serveurActifId,
        salonId: salonActifId,
      }),
      Promise.resolve(avantAffichage).catch(() => undefined),
    ]);
    if (requete !== requeteEtat) return;
    etat = nouvelEtat;
    fusionnerMessagesConfirmesSalon(etat.salons);
    etatCharge = true;
    serveurActifId = etat.serveurActif?.id ?? null;
    ecrireStockage(localStorage, CLEF_SERVEUR_ACTIF, serveurActifId);
    if (!etat.salons.some((salon) => salon.id === salonActifId)) {
      salonActifId = etat.salons[0]?.id ?? null;
    }
    afficherTout(options);
  } catch (erreur) {
    if (requete === requeteEtat) {
      console.error('[actualiser] ERREUR:', erreur);
      notifier(messageErreur(erreur), true);
    }
  }
  actualiserBadgeMessagesPrives();
  void actualiserNonLusGroupesPrives();
}

let nonLusGroupesPrives = 0;
let requeteNonLusGroupes = 0;

async function actualiserNonLusGroupesPrives() {
  const requete = ++requeteNonLusGroupes;
  try {
    const groupes = await window.electronAPI.listerGroupesPrives();
    if (requete !== requeteNonLusGroupes) return;
    nonLusGroupesPrives = groupes.reduce(
      (total, groupe) => total + (groupe.nonLus ?? 0),
      0
    );
  } catch {
    return;
  }
  actualiserBadgeMessagesPrives();
  mettreAJourBadgeApplication();
}

function mettreAJourBadgeApplication() {
  if (typeof serviceNotifications?.setBadgeCount !== 'function') return;
  NotifPrefs.appliquerBadge(
    serviceNotifications,
    NotifPrefs.afficheRonds(utilisateurActuelId)
      ? NotifPrefs.totalNonLus() + nonLusGroupesPrives
      : 0
  );
}

function actualiserBadgeMessagesPrives() {
  const total = NotifPrefs.afficheRonds(utilisateurActuelId)
    ? NotifPrefs.totalNonLus({ type: 'prive' }) + nonLusGroupesPrives
    : 0;
  const bouton = document.getElementById('message-prive-btn');
  bouton
    ?.querySelectorAll('.notif-dot')
    .forEach((dot) => (dot.hidden = total === 0));
  bouton?.setAttribute(
    'aria-label',
    total > 0
      ? `${t('nav.privateMessages')}, ${ChatUiShared.annonceNonLus(total, t)}`
      : t('nav.privateMessages')
  );
}

function serveursAvecNonLus() {
  if (!NotifPrefs.afficheRonds(utilisateurActuelId)) return new Map();
  return new Map(
    etat.serveurs.map((serveur) => [
      serveur.id,
      NotifPrefs.totalNonLus({
        type: 'salon',
        conversationIds: serveur.salonIds ?? [],
      }),
    ])
  );
}

function afficherSalons() {
  ChatUiShared.garderFocus(el.salons, afficherListeSalons);
  if (el.nomServeur) el.nomServeur.textContent = etat.serveurActif?.nom ?? '';
  if (!etatCharge) return;
  const pastilles = serveursAvecNonLus();
  ChatUiShared.afficherRailServeurs({
    conteneur: el.rail,
    avant: el.creerRail,
    serveurs: etat.serveurs,
    serveurActifId,
    nonLus: pastilles,
    libelleVoirPlus: t('servers.showMoreRail'),
    t,
    surChoix: (serveur) => changerServeur(serveur.id),
  });
}

function afficherListeSalons() {
  el.salons.replaceChildren(
    creerEl('li', { classe: 'category', texte: t('channels.categorySalons') })
  );
  const afficherRonds = NotifPrefs.afficheRonds(utilisateurActuelId);

  etat.salons.forEach((salon) => {
    const item = document.createElement('li');
    const bouton = document.createElement('button');
    bouton.dataset.cleFocus = `salon:${salon.id}`;
    bouton.className = salon.id === salonActifId ? 'active' : '';
    if (salon.id === salonActifId) bouton.setAttribute('aria-current', 'true');
    remplirLabelSalon(bouton, salon, { annoncerPrive: true });
    bouton.append(
      ...ChatUiShared.creerCompteurNonLus({
        classe: 'notif-count--channel',
        nombre: NotifPrefs.nombreNonLus('salon', salon.id),
        visible: afficherRonds,
        t,
      })
    );

    bouton.addEventListener('click', () => {
      salonActifId = salon.id;
      afficherTout();
      if (salon.vocal && vocal.salonId !== salon.id) rejoindreVocal(salon);
    });
    item.appendChild(bouton);
    if (salon.vocal) {
      item.appendChild(
        creerEl('ul', {
          classe: 'vocal-participants',
          dataset: { salonId: salon.id },
        })
      );
    }
    el.salons.appendChild(item);
  });

  afficherParticipantsBarreLaterale();
}

function creerActionsMessage(
  message,
  texteEl,
  peutModifier = true,
  surRepondre,
  boutonsSupplementaires = []
) {
  return ChatUiShared.creerActionsMessage({
    peutModifier,
    surRepondre,
    boutonsSupplementaires,
    message,
    texteEl,
    api: window.electronAPI,
    utilisateurId: () => utilisateurActuelId,
    t,
    notifier,
    messageErreur,
    champMessage: el.message,
    getEtatReseau: () => etatReseau,
    surJaime: reactionsSalon().surJaime,
    surSelecteur: reactionsSalon().surSelecteur,
    estVerrouille: reactionsSalon().estVerrouille,
  });
}

function transformerMessageSalon(messageId, transformer) {
  const salon = salonActif();
  const visible =
    Boolean(salon) &&
    (LogiqueInterface.contientMessage(salon.messages, messageId) ||
      (etatHistoriqueSalon.salonId === salon.id &&
        LogiqueInterface.contientMessage(
          etatHistoriqueSalon.messagesAnciens,
          messageId
        )));
  etat.salons.forEach((item) => {
    item.messages = LogiqueInterface.appliquerAuMessage(
      item.messages,
      messageId,
      transformer
    );
  });
  etatHistoriqueSalon.messagesAnciens = LogiqueInterface.appliquerAuMessage(
    etatHistoriqueSalon.messagesAnciens,
    messageId,
    transformer
  );
  return visible;
}

function reactionsSalon() {
  controleurReactionsSalon ??= ChatUiShared.creerControleurReactions({
    api: window.electronAPI,
    t,
    notifier,
    messageErreur,
    getEtatReseau: () => etatReseau,
    utilisateurActuelId: () => utilisateurActuelId,
    transformer: transformerMessageSalon,
    rafraichir: () => afficherMessages({ garderScroll: true }),
  });
  return controleurReactionsSalon;
}

function nomAuteurReponseSalon(utilisateurId) {
  if (utilisateurId === utilisateurActuelId) return t('dm.me');
  return (
    ChatUiShared.nomAffiche(utilisateur(utilisateurId)) || t('channels.system')
  );
}

function actualiserApercuReponseSalon() {
  ChatUiShared.afficherApercuReponse({
    conteneur: el.apercuReponse,
    reponse: reponsesEnCoursSalon.get(salonActifId) ?? null,
    nomAuteur: nomAuteurReponseSalon,
    t,
    surAnnuler: annulerReponseSalon,
  });
}

function demarrerReponseSalon(message) {
  if (!salonActifId) return;
  reponsesEnCoursSalon.set(
    salonActifId,
    LogiqueInterface.creerReponseEnCours(message)
  );
  actualiserApercuReponseSalon();
  el.message?.focus();
}

function annulerReponseSalon() {
  reponsesEnCoursSalon.delete(salonActifId);
  actualiserApercuReponseSalon();
  el.message?.focus();
}

el.message?.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || !reponsesEnCoursSalon.has(salonActifId)) return;
  event.preventDefault();
  annulerReponseSalon();
});

async function allerAuMessageCiteSalon(messageId) {
  if (!ChatUiShared.allerAuMessageAffiche(el.messages, messageId)) {
    await allerAuMessageSalon(messageId);
  }
}

function afficherMessages(options = {}) {
  const focus = ChatUiShared.sauverFocus();
  rendreMessagesSalon(options);
  ChatUiShared.restaurerFocus(focus);
}

function rendreMessagesSalon(options) {
  const { conserverPositionScroll = false, garderScroll = false } = options;
  actualiserApercuReponseSalon();
  const salon = salonActif();
  if (!salon) {
    controleurVocalSalon.actualiserDisponibilite();
    piecesSalon.actualiser();
    el.lectureSeule.hidden = true;
    el.messages.replaceChildren();
    el.nomSalon.textContent = t('channels.noChannelAccessible');
    el.prive.hidden = true;
    el.message.disabled = true;
    if (el.envoyer) el.envoyer.disabled = true;
    el.message.placeholder = t('channels.noChannelAccessible');
    definirConversationActivePourNotifs(null);
    etatHistoriqueSalon = {
      salonId: null,
      messagesAnciens: [],
      finHistorique: false,
      enChargement: false,
      finConfirmee: false,
    };
    return;
  }

  if (etatHistoriqueSalon.salonId !== salon.id) {
    separateurSalon = {
      salonId: salon.id,
      nonLus: NotifPrefs.nombreNonLus('salon', salon.id),
    };
    void chargerLecturesSalon(salon.id);
    etatHistoriqueSalon = {
      salonId: salon.id,
      messagesAnciens: [],
      finHistorique: Boolean(salon.finHistorique),
      enChargement: false,
      finConfirmee: false,
    };
  } else {
    etatHistoriqueSalon.finHistorique =
      LogiqueInterface.finHistoriqueApresActualisation(
        etatHistoriqueSalon,
        salon.finHistorique
      );
  }
  definirConversationActivePourNotifs(salon.id);
  remplirLabelSalon(el.nomSalon, salon);
  el.prive.hidden = salon.visibilite !== 'prive';
  afficherEtatReseau();
  el.message.placeholder = salon.peutEcrire
    ? t('channels.sendMessagePlaceholder', { name: nomSalon(salon) })
    : '';

  const messagesEnAttenteDuSalon = obtenirMessagesEnAttenteSalon(salon.id);
  if (etatHistoriqueSalon.sautEnCours) {
    ChatUiShared.afficherChargementRecherche(el.messages, t);
    return;
  }
  const messagesHistorique = fusionnerHistorique(
    etatHistoriqueSalon.messagesAnciens,
    etatHistoriqueSalon.ancreId && !etatHistoriqueSalon.finRecents
      ? salon.messages.filter((message) =>
          etatHistoriqueSalon.messagesAnciens.some(
            (ancien) => ancien.id === message.id
          )
        )
      : salon.messages,
    'date'
  );
  const tousLesMessages = fusionnerAvecMessagesEnAttente(
    messagesHistorique,
    messagesEnAttenteDuSalon,
    'date'
  );

  const hauteurAvant = el.messages.scrollHeight;
  const scrollAvant = el.messages.scrollTop;
  const enBasAvant = LogiqueInterface.estPresDuBas(el.messages);

  el.messages.replaceChildren();

  const dernierLivre = tousLesMessages
    .filter((message) => !message.nonLivre)
    .at(-1);

  if (!tousLesMessages.length) {
    el.messages.appendChild(
      creerEl('p', {
        classe: 'empty-state',
        texte: t('channels.noMessages'),
      })
    );
  } else {
    el.messages.appendChild(
      creerStatutHistorique(
        etatHistoriqueSalon,
        chargerMessagesPlusAnciensSalon
      )
    );

    if (etatHistoriqueSalon.ancreId && !etatHistoriqueSalon.finRecents) {
      const bouton = document.createElement('button');
      bouton.className = 'historique-statut historique-statut--bouton';
      bouton.type = 'button';
      bouton.textContent = t('history.loadNewer');
      bouton.disabled = etatHistoriqueSalon.enChargement;
      bouton.addEventListener(
        'click',
        () => void chargerMessagesPlusRecentsSalon()
      );
      el.messages.appendChild(bouton);
    }
    const indexNonLu = LogiqueInterface.indexSeparateur(
      tousLesMessages,
      separateurSalon,
      utilisateurActuelId
    );
    tousLesMessages.forEach((message, index) => {
      if (index === indexNonLu) {
        el.messages.appendChild(ChatUiShared.creerSeparateurNonLus(t));
      }
      const auteur =
        ChatUiShared.nomAffiche(utilisateur(message.auteurId)) ||
        t('channels.system');
      const estMessagePersonnel = message.auteurId === utilisateurActuelId;
      const texteEl = creerEl('p', { classe: 'text' });
      const pieces = message.vocal
        ? null
        : window.PiecesJointes.creerPieces(message, {
            notifier,
            messageErreur,
          });
      if (message.vocal) {
        texteEl.appendChild(
          window.AudioMessages.creerLecteur(message, t, notifier, messageErreur)
        );
      } else {
        ChatUiShared.remplirTexteMessage(texteEl, contenuMessage(message));
        texteEl.hidden = Boolean(pieces) && !message.contenu;
      }
      const classesRow = ['message-row'];
      if (estMessagePersonnel) classesRow.push('own');
      if (message.nonLivre) classesRow.push('non-livre');
      const avatarAuteur = creerEl('div', {
        classe: 'avatar',
        texte: auteur[0].toUpperCase(),
      });
      ChatUiShared.remplirAvatar(
        avatarAuteur,
        estMessagePersonnel
          ? preferences?.avatar
          : utilisateur(message.auteurId)?.avatar
      );
      if (!estMessagePersonnel && utilisateur(message.auteurId)) {
        ChatUiShared.rendreAvatarCliquable(avatarAuteur, {
          utilisateurId: message.auteurId,
          nom: auteur,
          t,
          ouvrir: (id) => ouvrirProfilUtilisateur(utilisateur(id)),
        });
      }
      const article = creerEl('article', {
        classe: classesRow.join(' '),
        enfants: [
          avatarAuteur,
          creerEl('div', {
            classe: 'message-body',
            enfants: [
              creerEl('div', {
                classe: 'message-meta',
                enfants: [
                  creerEl('span', { classe: 'author', texte: auteur }),
                  creerEl('span', {
                    classe: 'timestamp',
                    texte: ChatUiShared.heureMessage(message.date),
                  }),
                  ...(message.modification
                    ? [
                        creerEl('span', {
                          classe: 'edited-label',
                          texte: `(${t('messages.edited')})`,
                        }),
                      ]
                    : []),
                ],
              }),
              ...[
                ChatUiShared.creerCitationReponse({
                  message,
                  nomAuteur: nomAuteurReponseSalon,
                  t,
                  surAller: (id) =>
                    allerAuMessageCiteSalon(id).catch((erreur) =>
                      notifier(messageErreur(erreur), true)
                    ),
                }),
              ].filter(Boolean),
              pieces
                ? window.PiecesJointes.envelopper(pieces, texteEl)
                : texteEl,
            ],
          }),
        ],
      });
      const surRepondre = salon.peutEcrire ? demarrerReponseSalon : undefined;
      const barreReactions = ChatUiShared.creerBarreReactions({
        message,
        t,
        surPuce: reactionsSalon().surPuce,
        surDoubleClic: reactionsSalon().surDoubleClic,
        getEtatReseau: () => etatReseau,
        estVerrouille: reactionsSalon().estVerrouille,
      });
      if (barreReactions) {
        article.querySelector('.message-body')?.appendChild(barreReactions);
      }
      if (!message.nonLivre) {
        ChatUiShared.brancherDoubleClic(
          article,
          message,
          reactionsSalon().surDoubleClic
        );
      }
      if (message.nonLivre) {
        article
          .querySelector('.message-body')
          ?.appendChild(creerActionsMessageNonLivre(message));
      } else if (
        estMessagePersonnel ||
        ChatUiShared.aPermission(
          salonActif()?.mesPermissions,
          ChatUiShared.PERMISSIONS.GERER_MESSAGES
        )
      ) {
        const actions = creerActionsMessage(
          message,
          texteEl,
          estMessagePersonnel,
          surRepondre,
          !estMessagePersonnel && message.auteurId !== 'system'
            ? [
                ChatUiShared.creerBoutonSignalement({
                  message,
                  t,
                  notifier,
                  messageErreur,
                  getEtatReseau: () => etatReseau,
                }),
              ]
            : []
        );
        article.querySelector('.message-body')?.appendChild(actions);
      } else {
        const actions = ChatUiShared.creerActionsReponse({
          message,
          t,
          notifier,
          surRepondre,
          getEtatReseau: () => etatReseau,
          surJaime: reactionsSalon().surJaime,
          surSelecteur: reactionsSalon().surSelecteur,
          estVerrouille: reactionsSalon().estVerrouille,
        });
        if (message.auteurId !== 'system')
          actions.append(
            ChatUiShared.creerBoutonSignalement({
              message,
              t,
              notifier,
              messageErreur,
              getEtatReseau: () => etatReseau,
            })
          );
        article.querySelector('.message-body')?.appendChild(actions);
      }
      article.dataset.messageId = message.id;
      ChatUiShared.marquerMessageCible(article, message.id);
      if (message === dernierLivre && lecturesSalon.salonId === salon.id) {
        const vuPar = ChatUiShared.texteVuPar(
          LogiqueInterface.lecteursJusqua(
            lecturesSalon.lecteurs,
            message.date,
            [message.auteurId, utilisateurActuelId],
            message.id
          ),
          t
        );
        if (vuPar) texteEl.after(ChatUiShared.creerLigneLecture(vuPar));
      }
      el.messages.appendChild(article);
    });
  }

  if (fenetreEstFocusee && dernierLivre?.id) {
    NotifPrefs.marquerLu(window.electronAPI, 'salon', salon.id, {
      messageId: dernierLivre.id,
      estAffichee: () => fenetreEstFocusee && salonActifId === salon.id,
      surChangement: () => {
        afficherSalons();
        mettreAJourBadgeApplication();
      },
    });
  }

  if (garderScroll) {
    el.messages.scrollTop = enBasAvant ? el.messages.scrollHeight : scrollAvant;
  } else if (conserverPositionScroll) {
    el.messages.scrollTop =
      el.messages.scrollHeight - hauteurAvant + scrollAvant;
  } else {
    el.messages.scrollTop = el.messages.scrollHeight;
  }
}

const paginationsEnCoursSalon = new Map();

function chargerMessagesPlusAnciensSalon(options = {}) {
  const historique = etatHistoriqueSalon;
  const enCours = paginationsEnCoursSalon.get(historique);
  if (enCours) return enCours;
  const requete = executerPaginationSalon(options).finally(() => {
    if (paginationsEnCoursSalon.get(historique) === requete)
      paginationsEnCoursSalon.delete(historique);
  });
  paginationsEnCoursSalon.set(historique, requete);
  return requete;
}

function integrerUtilisateursPage(page) {
  for (const utilisateurPage of page?.utilisateurs ?? []) {
    if (!utilisateur(utilisateurPage.id))
      etat.utilisateurs.push(utilisateurPage);
  }
}

let instanceJournalRattrapageSalon = null;
const journalRattrapageSalon = () =>
  (instanceJournalRattrapageSalon ??=
    LogiqueInterface.creerJournalRattrapage());

let fileRattrapageSalon = Promise.resolve();

function relierHistoriqueSalon() {
  fileRattrapageSalon = fileRattrapageSalon.then(
    executerRelierHistoriqueSalon,
    executerRelierHistoriqueSalon
  );
  return fileRattrapageSalon;
}

async function executerRelierHistoriqueSalon() {
  const salon = salonActif();
  const historique = etatHistoriqueSalon;
  if (!salon || historique.salonId !== salon.id) return;
  if (historique.ancreId && !historique.finRecents) return;
  journalRattrapageSalon().demarrer();
  try {
    const resultat = await LogiqueInterface.relierAuxMessagesAnciens({
      plusRecentAncien: LogiqueInterface.plusRecentMessage(
        historique.messagesAnciens,
        'date'
      ),
      recents: salon.messages ?? [],
      champDate: 'date',
      lirePageAvant: async (avantId, taille) => {
        const page = await window.electronAPI.obtenirMessagesSalonAvant({
          salonId: salon.id,
          utilisateurId: utilisateurActuelId,
          avantId,
          taille,
        });
        integrerUtilisateursPage(page);
        return page.messages;
      },
    });
    if (!resultat.ecart || etatHistoriqueSalon !== historique) return;
    if (resultat.complet) {
      historique.messagesAnciens = LogiqueInterface.remplacerPlageVerifiee(
        historique.messagesAnciens,
        journalRattrapageSalon().appliquer(resultat.verifies),
        'date',
        resultat.debutConfirme
      );
      if (resultat.debutConfirme) {
        historique.finHistorique = true;
        historique.finConfirmee = true;
      }
    } else {
      historique.messagesAnciens = [];
      historique.finHistorique = false;
      historique.finConfirmee = false;
    }
  } finally {
    journalRattrapageSalon().arreter();
  }
  afficherMessages({ conserverPositionScroll: true });
}

async function executerPaginationSalon({ taille } = {}) {
  const historique = etatHistoriqueSalon;
  const salon = salonActif();
  if (
    !salon ||
    etatHistoriqueSalon.salonId !== salon.id ||
    etatHistoriqueSalon.enChargement ||
    etatHistoriqueSalon.finHistorique
  ) {
    return false;
  }

  const plusAncienCharge =
    etatHistoriqueSalon.messagesAnciens[0] ?? salon.messages[0];

  etatHistoriqueSalon.enChargement = true;
  afficherMessages({ conserverPositionScroll: true });

  try {
    const resultat = await window.electronAPI.obtenirMessagesSalonAvant({
      salonId: salon.id,
      utilisateurId: utilisateurActuelId,
      avantId: plusAncienCharge?.id,
      ...(taille ? { taille } : {}),
    });
    if (etatHistoriqueSalon !== historique) {
      return false;
    }
    integrerUtilisateursPage(resultat);
    etatHistoriqueSalon.messagesAnciens = fusionnerHistorique(
      etatHistoriqueSalon.messagesAnciens,
      resultat.messages,
      'date'
    );
    etatHistoriqueSalon.finHistorique = Boolean(resultat.finHistorique);
    if (etatHistoriqueSalon.finHistorique)
      etatHistoriqueSalon.finConfirmee = true;
    return true;
  } catch (erreur) {
    if (etatHistoriqueSalon !== historique) return false;
    notifier(messageErreur(erreur), true);
    return false;
  } finally {
    if (etatHistoriqueSalon === historique) {
      etatHistoriqueSalon.enChargement = false;
      afficherMessages({ conserverPositionScroll: true });
    }
  }
}

el.messages.addEventListener('scroll', () => {
  if (el.messages.scrollTop < 80) {
    chargerMessagesPlusAnciensSalon();
  }
});

function afficherActions() {
  const salon = salonActif();
  const serveur = etat.serveurActif;
  const { PERMISSIONS, peutServeur } = ChatUiShared;
  el.inviter.hidden =
    !serveur || serveur.parDefaut || !peutServeur(serveur, PERMISSIONS.INVITER);
  el.membres.disabled = !serveur;
  el.compteur.textContent = String(etat.invitations.length);
  el.compteur.hidden = etat.invitations.length === 0;

  const gereSalons = peutServeur(serveur, PERMISSIONS.GERER_SALONS);
  if (el.creer) el.creer.hidden = !gereSalons;
  if (el.roomSettings) {
    el.roomSettings.hidden = !salon || !gereSalons;
  }
  if (el.creerRail) el.creerRail.hidden = false;
  if (el.menuServeur) el.menuServeur.disabled = !serveur;
}

function afficherTout(options = {}) {
  appliquerTraductionsStatiques();
  afficherUtilisateurCourant();
  afficherMessages(options);
  afficherSalons();
  afficherActions();
  afficherVocal();
  mettreAJourBadgeApplication();
  actualiserBadgeMessagesPrives();
  actualiserIndicateurSaisie();
}

async function chargerLecturesSalon(salonId) {
  const generation = ++generationLecturesSalon;
  if (lecturesSalon.salonId !== salonId)
    lecturesSalon = { salonId, lecteurs: [] };
  try {
    const { lecteurs } = await window.electronAPI.obtenirLectures({
      type: 'salon',
      conversationId: salonId,
    });
    if (
      generation !== generationLecturesSalon ||
      salonActifId !== salonId ||
      lecturesSalon.salonId !== salonId
    )
      return;
    const fusion = new Map(
      lecturesSalon.lecteurs.map((l) => [l.utilisateurId, l])
    );
    for (const lecteur of lecteurs) {
      const precedent = fusion.get(lecteur.utilisateurId);
      fusion.set(
        lecteur.utilisateurId,
        precedent
          ? LogiqueInterface.fusionnerLecture(precedent, lecteur)
          : lecteur
      );
    }
    lecturesSalon = { salonId, lecteurs: [...fusion.values()] };
    afficherMessages({ garderScroll: true });
  } catch (erreur) {
    console.warn('[lectures] lecteurs du salon indisponibles :', erreur);
  }
}

async function appliquerLecture(lecture) {
  if (lecture?.deMoi) {
    await NotifPrefs.chargerNonLus(window.electronAPI);
    afficherSalons();
    actualiserBadgeMessagesPrives();
    mettreAJourBadgeApplication();
    return;
  }
  if (
    lecture?.type !== 'salon' ||
    lecture.conversationId !== salonActifId ||
    lecturesSalon.salonId !== lecture.conversationId
  ) {
    return;
  }
  const autres = lecturesSalon.lecteurs.filter(
    (lecteur) => lecteur.utilisateurId !== lecture.utilisateurId
  );
  const precedent = lecturesSalon.lecteurs.find(
    (lecteur) => lecteur.utilisateurId === lecture.utilisateurId
  );
  lecturesSalon = {
    salonId: lecture.conversationId,
    lecteurs: [
      {
        utilisateurId: lecture.utilisateurId,
        nom: lecture.nom,
        ...LogiqueInterface.fusionnerLecture(
          precedent ?? { luJusqua: null },
          lecture
        ),
      },
      ...autres,
    ],
  };
  afficherMessages({ garderScroll: true });
}

async function allerAuMessageSalon(messageId) {
  const id = salonActifId;
  if (!id) return;
  const historique = {
    ...etatHistoriqueSalon,
    messagesAnciens: [],
    sautEnCours: true,
  };
  etatHistoriqueSalon = historique;
  ChatUiShared.afficherChargementRecherche(el.messages, t);
  try {
    const resultat = await window.electronAPI.obtenirMessagesSalonAvant({
      salonId: id,
      autourId: messageId,
      taille: 50,
    });
    if (salonActifId !== id || etatHistoriqueSalon !== historique) return;
    if (!resultat?.messages?.some((message) => message.id === messageId)) {
      notifier(t('search.messageNotFound'), true);
      return;
    }
    integrerUtilisateursPage(resultat);
    historique.messagesAnciens = resultat.messages;
    historique.finHistorique = resultat.finHistorique;
    historique.ancreId = messageId;
    try {
      const suite = await window.electronAPI.obtenirMessagesSalonAvant({
        salonId: id,
        apresId: resultat.messages.at(-1).id,
        taille: 50,
      });
      integrerUtilisateursPage(suite);
      historique.messagesAnciens = fusionnerHistorique(
        historique.messagesAnciens,
        suite.messages,
        'date'
      );
      historique.finRecents = suite.finHistorique;
    } catch {
      historique.finRecents = false;
    }
  } catch (erreur) {
    if (salonActifId !== id || etatHistoriqueSalon !== historique) return;
    notifier(messageErreur(erreur), true);
  } finally {
    if (salonActifId === id && etatHistoriqueSalon === historique) {
      historique.sautEnCours = false;
      await afficherMessages({ conserverPositionScroll: true });
      if (historique.ancreId)
        ChatUiShared.allerAuMessageAffiche(el.messages, messageId);
    }
  }
}
async function chargerMessagesPlusRecentsSalon() {
  const historique = etatHistoriqueSalon;
  const id = salonActifId;
  if (!historique.ancreId || historique.finRecents || historique.enChargement)
    return;
  historique.enChargement = true;
  try {
    const dernier = historique.messagesAnciens.at(-1);
    if (!dernier) return;
    const resultat = await window.electronAPI.obtenirMessagesSalonAvant({
      salonId: id,
      apresId: dernier.id,
      taille: 50,
    });
    if (etatHistoriqueSalon !== historique || salonActifId !== id) return;
    integrerUtilisateursPage(resultat);
    historique.messagesAnciens = fusionnerHistorique(
      historique.messagesAnciens,
      resultat.messages,
      'date'
    );
    historique.finRecents = resultat.finHistorique;
  } catch (erreur) {
    if (etatHistoriqueSalon === historique)
      notifier(messageErreur(erreur), true);
  } finally {
    if (etatHistoriqueSalon === historique) {
      historique.enChargement = false;
      await afficherMessages({ garderScroll: true });
    }
  }
}
