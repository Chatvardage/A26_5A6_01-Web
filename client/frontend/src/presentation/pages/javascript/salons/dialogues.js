let membresARafraichir = false;
let cleFocusEnAttente = null;

function suivreFocusApresPlus(plus, nouvelles) {
  if (document.activeElement !== document.body) return;
  if (!plus.hidden) {
    plus.focus();
    return;
  }
  const FOCALISABLE = 'button:not([disabled]), [tabindex]:not([tabindex="-1"])';
  const dansNouvelles = nouvelles.flatMap((e) => [
    ...(e.matches(FOCALISABLE) ? [e] : []),
    ...e.querySelectorAll(FOCALISABLE),
  ]);
  const dialogue = plus.closest('dialog');
  (
    dansNouvelles[0] ??
    [...(dialogue?.querySelectorAll(FOCALISABLE) ?? [])]
      .filter((e) => !e.hidden && e !== plus)
      .at(-1)
  )?.focus();
}

function restaurerFocusEnAttente() {
  if (!cleFocusEnAttente) return;
  const candidats = [
    ...el.contenuDialogue.querySelectorAll('[data-cle-focus]'),
  ];
  const cible =
    candidats.find((e) => e.dataset.cleFocus === cleFocusEnAttente) ??
    candidats.find((e) => e.dataset.cleRepli === cleFocusEnAttente);
  if (!cible) return;
  cleFocusEnAttente = null;
  cible.focus();
}

el.dialogue.addEventListener('close', () => {
  cleFocusEnAttente = null;
});

function avecCleFocus(bouton, cle, repli) {
  bouton.dataset.cleFocus = cle;
  if (repli) bouton.dataset.cleRepli = repli;
  return bouton;
}

async function agir(action, message, rouvrir) {
  const titre = el.titreDialogue.textContent;
  const cle =
    document.activeElement?.closest?.('[data-cle-focus]')?.dataset.cleFocus ??
    null;
  try {
    await action();
    if (!rouvrir) el.dialogue.close();
    await actualiser();
    if (rouvrir && el.dialogue.open && el.titreDialogue.textContent === titre) {
      rouvrir();
      cleFocusEnAttente = cle;
      restaurerFocusEnAttente();
      if (!el.dialogue.contains(document.activeElement)) {
        const focusable = 'input:not([disabled]), button:not([disabled])';
        (
          el.contenuDialogue.querySelector(focusable) ??
          el.dialogue.querySelector(focusable)
        )?.focus();
      }
    }
    if (message) notifier(message);
  } catch (erreur) {
    notifier(messageErreur(erreur), true);
  }
}

function creerBouton(texte, classe, surClic) {
  const bouton = creerEl('button', {
    classe,
    texte,
    attrs: { type: 'button' },
  });
  let enCours = null;
  bouton.addEventListener('click', (evenement) => {
    if (enCours) return;
    const resultat = surClic(evenement);
    if (typeof resultat?.then !== 'function') return;
    enCours = resultat;
    void resultat.finally(() => {
      enCours = null;
    });
  });
  return bouton;
}

function creerCaseACocher(libelle, coche = false) {
  const champ = creerEl('input', { attrs: { type: 'checkbox' } });
  champ.checked = coche;
  const ligne = creerEl('label', {
    classe: 'checkbox-row',
    enfants: [champ, document.createTextNode(` ${libelle}`)],
  });
  return { champ, ligne };
}

function creerBoutonConfirme(
  texte,
  question,
  surConfirmation,
  classe = 'secondary-button full-width danger'
) {
  const bouton = creerEl('button', {
    classe,
    texte,
    attrs: { type: 'button' },
  });
  bouton.addEventListener('click', () => {
    const annuler = creerBouton(
      t('messages.cancel'),
      'secondary-button',
      () => {
        ligne.replaceWith(bouton);
        bouton.focus();
      }
    );
    const ligne = creerEl('div', {
      classe: 'confirm-delete-row',
      enfants: [
        creerEl('span', { texte: question }),
        annuler,
        creerBouton(texte, 'secondary-button danger', surConfirmation),
      ],
    });
    bouton.replaceWith(ligne);
    annuler.focus();
  });
  return bouton;
}

el.creer.addEventListener('click', () => {
  const serveur = etat.serveurActif;
  if (!serveur) return;
  const champNom = creerEl('input', { attrs: { maxlength: '80' } });
  const reserve = creerCaseACocher(t('channels.moderatorsOnlyLabel'));
  const lectureSeule = creerCaseACocher(t('channels.writeModeratorsLabel'));
  const vocalCase = creerCaseACocher(t('voice.channelTypeLabel'));

  ouvrirDialogue(t('channels.createChannelTitle'), [
    creerEl('label', {
      enfants: [
        document.createTextNode(t('channels.channelNameLabel')),
        champNom,
      ],
    }),
    reserve.ligne,
    lectureSeule.ligne,
    vocalCase.ligne,
    creerBouton(t('channels.create'), 'primary-button full-width', () => {
      if (!champNom.value.trim()) {
        notifier(t('channels.nameRequired'), true);
        champNom.focus();
        return;
      }
      return agir(async () => {
        const salon = await window.electronAPI.creerSalon({
          serveurId: serveur.id,
          nom: champNom.value,
          acces: reserve.champ.checked ? 'moderateurs' : 'tous',
          ecriture: lectureSeule.champ.checked ? 'moderateurs' : 'tous',
          vocal: vocalCase.champ.checked,
        });
        salonActifId = salon.id;
      }, t('channels.channelCreated'));
    }),
  ]);
});

el.creerRail.addEventListener('click', () => {
  const champNom = creerEl('input', { attrs: { maxlength: '80' } });
  const public_ = creerCaseACocher(t('servers.publicLabel'));
  const creer = creerBouton(
    t('servers.create'),
    'primary-button full-width',
    () => {
      if (!champNom.value.trim()) {
        notifier(t('servers.nameRequired'), true);
        champNom.focus();
        return;
      }
      return agir(async () => {
        const serveur = await window.electronAPI.creerServeur({
          nom: champNom.value,
          public: public_.champ.checked,
        });
        serveurActifId = serveur.id;
        salonActifId = null;
      }, t('servers.created'));
    }
  );

  const recherche = creerEl('input', {
    classe: 'dm-search',
    attrs: {
      type: 'search',
      maxlength: '80',
      placeholder: t('servers.searchPlaceholder'),
      'aria-label': t('servers.searchPlaceholder'),
    },
  });
  const liste = creerEl('div', {
    classe: 'choice-list',
    attrs: { 'aria-live': 'polite' },
  });
  const plus = creerBouton(
    t('servers.showMorePublic'),
    'secondary-button full-width',
    () => void chercher(Number(plus.dataset.decalage))
  );
  plus.hidden = true;
  let numero = 0;
  let minuteur = null;
  const ligneServeur = (serveur) => {
    const ligne = creerBouton('', 'user-choice', () =>
      agir(async () => {
        await window.electronAPI.rejoindreServeur(serveur.id);
        serveurActifId = serveur.id;
        salonActifId = null;
      }, t('servers.joined'))
    );
    ligne.replaceChildren(
      creerEl('span', {
        classe: 'avatar small server-avatar',
        texte: ChatUiShared.initialesServeur(serveur.nom),
      }),
      creerEl('span', {
        classe: 'user-choice-identity',
        enfants: [
          creerEl('strong', { texte: serveur.nom }),
          creerEl('small', {
            texte: t(
              serveur.nombreMembres === 1
                ? 'servers.memberCountOne'
                : 'servers.memberCount',
              { n: serveur.nombreMembres }
            ),
          }),
        ],
      }),
      creerEl('span', {
        classe: 'user-choice-action',
        texte: t('servers.join'),
      })
    );
    ChatUiShared.remplirAvatar(ligne.firstChild, serveur.icone);
    return ligne;
  };
  const chercher = async (decalage = 0) => {
    const n = ++numero;
    const texte = recherche.value;
    const suivreFocus = decalage > 0 && document.activeElement === plus;
    plus.disabled = true;
    if (decalage === 0) {
      plus.hidden = true;
      liste.replaceChildren(
        creerEl('p', { classe: 'empty-state', texte: t('dm.searching') })
      );
    }
    let page;
    try {
      page = await window.electronAPI.decouvrirServeurs({
        texte,
        decalage,
      });
    } catch (erreur) {
      if (n !== numero) return;
      plus.disabled = false;
      if (decalage === 0) {
        liste.replaceChildren(
          creerEl('p', { classe: 'empty-state', texte: messageErreur(erreur) })
        );
      } else {
        notifier(messageErreur(erreur), true);
      }
      return;
    }
    if (n !== numero) return;
    plus.disabled = false;
    plus.hidden = page.suivant === null;
    plus.dataset.decalage = String(page.suivant ?? 0);
    const lignes = page.serveurs.map(ligneServeur);
    if (decalage > 0) {
      liste.append(...lignes);
      if (suivreFocus) suivreFocusApresPlus(plus, lignes);
    } else if (lignes.length) {
      liste.replaceChildren(...lignes);
    } else {
      liste.replaceChildren(
        creerEl('p', {
          classe: 'empty-state',
          texte: t(texte.trim() ? 'servers.noMatch' : 'servers.noPublic'),
        })
      );
    }
  };
  recherche.addEventListener('input', () => {
    window.clearTimeout(minuteur);
    minuteur = window.setTimeout(() => void chercher(), 250);
  });
  recherche.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') event.preventDefault();
  });

  ouvrirDialogue(t('servers.addTitle'), [
    creerEl('p', {
      classe: 'choice-section-title',
      texte: t('servers.createTitle'),
    }),
    creerEl('label', {
      enfants: [document.createTextNode(t('servers.nameLabel')), champNom],
    }),
    public_.ligne,
    creer,
    creerEl('p', {
      classe: 'choice-section-title dialog-section-gap',
      texte: t('servers.discoverTitle'),
    }),
    recherche,
    liste,
    plus,
  ]);
  void chercher();
});

el.inviter.addEventListener('click', () => {
  const serveur = etat.serveurActif;
  if (!serveur) return;
  const membreIds = new Set();
  const invites = new Set(serveur.invitations);
  const enCours = new Set();
  const avecAppartenance = async (utilisateurs) => {
    try {
      const membres = await window.electronAPI.membresParmi({
        serveurId: serveur.id,
        ids: utilisateurs.map((user) => user.id),
      });
      for (const id of membres) membreIds.add(id);
    } catch {}
    return utilisateurs;
  };
  const statutDans = (user) =>
    membreIds.has(user.id)
      ? 'membre'
      : invites.has(user.id) || enCours.has(user.id)
        ? 'invite'
        : null;

  const selecteur = ChatUiShared.creerSelecteurUtilisateurs({
    t,
    messageErreur,
    obtenirSuggestions: async () =>
      avecAppartenance(await window.electronAPI.obtenirSuggestionsDm()),
    rechercher: async (texte) =>
      avecAppartenance(await window.electronAPI.rechercherUtilisateurs(texte)),
    garderSuggestion: (user) => !statutDans(user),
    decrireAction: (user) => {
      const statut = statutDans(user);
      if (statut === 'membre') {
        return { libelle: t('channels.alreadyMember'), desactive: true };
      }
      if (statut === 'invite') {
        return { libelle: t('channels.alreadyInvited'), desactive: true };
      }
      return { libelle: t('channels.invite') };
    },
    surChoix: (user) => {
      const actionDe = () =>
        el.contenuDialogue.querySelector(
          `.user-choice[data-user-id="${CSS.escape(user.id)}"] .user-choice-action`
        );
      const marquer = (cle, desactive) => {
        const action = actionDe();
        if (!action) return;
        const libelle = t(cle);
        action.textContent = libelle;
        action.disabled = desactive;
        action.setAttribute(
          'aria-label',
          `${libelle} · ${ChatUiShared.nomAffiche(user)}`
        );
      };
      const bouton = actionDe();
      if (bouton) bouton.disabled = true;
      enCours.add(user.id);
      return agir(
        async () => {
          try {
            await window.electronAPI.inviterAuServeur({
              serveurId: serveur.id,
              utilisateurId: user.id,
            });
          } catch (erreur) {
            enCours.delete(user.id);
            marquer('channels.invite', false);
            throw erreur;
          }
        },
        t('channels.invitationSent'),
        () => {
          invites.add(user.id);
          enCours.delete(user.id);
          marquer('channels.alreadyInvited', true);
        }
      );
    },
    messageAucuneSuggestion: t('channels.noInviteSuggestions'),
  });

  ouvrirDialogue(t('servers.inviteInto', { name: serveur.nom }), selecteur);
});

el.invitations.addEventListener('click', () => {
  if (!etat.invitations.length) {
    ouvrirDialogue(
      t('channels.myInvitations'),
      creerEl('p', {
        classe: 'empty-state',
        texte: t('channels.noInvitationsPending'),
      })
    );
    el.dialogue.dataset.invitations = 'oui';
    return;
  }

  const liste = creerEl('div', { classe: 'invitation-list' });
  etat.invitations.forEach((invitation) => {
    const bouton = (cle, classe, accepte) => {
      const cree = creerBouton(t(cle), classe, () =>
        repondreInvitation(invitation.id, accepte)
      );
      cree.setAttribute('aria-label', `${t(cle)} · ${invitation.nom}`);
      return cree;
    };
    const carte = creerEl('div', {
      classe: 'invitation-card',
      enfants: [
        creerEl('div', {
          enfants: [
            creerEl('strong', { texte: invitation.nom }),
            creerEl('small', {
              texte: t('channels.invitedBy', {
                host:
                  ChatUiShared.nomAffiche(utilisateur(invitation.invitePar)) ||
                  t('channels.unknownUser'),
              }),
            }),
          ],
        }),
        creerEl('div', {
          enfants: [
            bouton('channels.accept', 'accept-invite', true),
            bouton('channels.decline', 'reject-invite', false),
          ],
        }),
      ],
    });
    liste.appendChild(carte);
  });

  ouvrirDialogue(t('channels.myInvitations'), liste);
  el.dialogue.dataset.invitations = 'oui';
});

function repondreInvitation(serveurId, accepter) {
  return agir(
    async () => {
      if (accepter) {
        await window.electronAPI.accepterInvitation({ serveurId });
        serveurActifId = serveurId;
        salonActifId = null;
      } else {
        await window.electronAPI.refuserInvitation({ serveurId });
      }
    },
    accepter
      ? t('channels.invitationAccepted')
      : t('channels.invitationDeclined'),
    accepter ? undefined : () => el.invitations.click()
  );
}

const { PERMISSIONS } = ChatUiShared;

function nomRole(role) {
  const cle = window.LogiqueInterface.cleNomRole(role);
  return cle ? t(cle) : role.nom;
}

function profilRoles(serveur, roleIds, role) {
  if (!serveur) return undefined;
  const { statut, roles } = window.LogiqueInterface.rolesDuProfil(
    serveur.roles,
    roleIds,
    role
  );
  return {
    titre: t('servers.rolesIn', { name: serveur.nom }),
    vide: t('servers.noRoles'),
    statut: statut
      ? t(statut === 'admin' ? 'channels.roleAdmin' : 'servers.roleOwner')
      : null,
    roles: roles.map((r) => ({ ...r, nom: r.cle ? t(r.cle) : r.nom })),
  };
}

function ouvrirMonProfil() {
  if (!utilisateurActuel) return;
  const serveur = etat.serveurActif;
  ChatUiShared.ouvrirFicheProfil({
    utilisateur: {
      ...utilisateurActuel,
      alias: preferences?.alias ?? null,
      avatar: preferences?.avatar ?? null,
    },
    enLigne: presences[utilisateurActuel.id] === 'en-ligne',
    t,
    utilisateurActuelId,
    rolesServeur: profilRoles(serveur, serveur?.mesRoles, serveur?.monRole),
  });
}

el.avatarCourant?.addEventListener('click', ouvrirMonProfil);
el.avatarCourant?.addEventListener('keydown', (event) => {
  if (event.key !== 'Enter' && event.key !== ' ') return;
  event.preventDefault();
  ouvrirMonProfil();
});

const CLES_ROLE = {
  proprietaire: 'servers.roleOwner',
};

el.membres.addEventListener('click', () => {
  const serveur = etat.serveurActif;
  if (!serveur) return;
  membresARafraichir = false;
  const cleCourante =
    el.dialogue.open && el.contenuDialogue.contains(document.activeElement)
      ? (document.activeElement.closest('[data-cle-focus]')?.dataset.cleFocus ??
        null)
      : null;
  const monRole = roleActuel();
  const rouvrirMembres = () => el.membres.click();

  const liste = creerEl('div', { classe: 'member-list' });
  const plus = creerBouton(
    t('servers.showMoreMembers'),
    'secondary-button full-width',
    () => chargerPage(Number(plus.dataset.decalage))
  );
  plus.hidden = true;
  const connus = new Map();
  const charges = [];

  async function chargerPage(decalage) {
    const suivreFocus = decalage > 0 && document.activeElement === plus;
    const nouvelles = [];
    plus.disabled = true;
    try {
      const page = await window.electronAPI.obtenirMembresServeur({
        serveurId: serveur.id,
        decalage,
      });
      for (const u of page.utilisateurs) connus.set(u.id, u);
      for (const { utilisateurId, role, roles } of page.membres) {
        charges.push(utilisateurId);
        const ligne = ligneMembre(utilisateurId, role, roles ?? []);
        nouvelles.push(ligne);
        liste.appendChild(ligne);
      }
      if (decalage === 0 && !page.membres.length) {
        liste.appendChild(
          creerEl('p', {
            classe: 'empty-state',
            texte: t(
              serveur.parDefaut
                ? 'servers.membersDefaultEmpty'
                : 'servers.membersEmpty'
            ),
          })
        );
      }
      plus.hidden = page.suivant === null;
      plus.dataset.decalage = String(page.suivant ?? 0);
      restaurerFocusEnAttente();
    } catch (erreur) {
      notifier(messageErreur(erreur), true);
    } finally {
      plus.disabled = false;
      if (suivreFocus) suivreFocusApresPlus(plus, nouvelles);
    }
  }

  function ligneMembre(utilisateurId, role, roles) {
    const membre = connus.get(utilisateurId) ?? {
      id: utilisateurId,
      pseudo: t('channels.unknownUser'),
    };
    const nom = ChatUiShared.nomAffiche(membre);
    const avatarMembre = creerEl('span', {
      classe: 'avatar small member-avatar',
      texte: nom.charAt(0).toUpperCase(),
    });
    ChatUiShared.remplirAvatar(avatarMembre, membre.avatar);
    if (connus.has(utilisateurId) && utilisateurId !== utilisateurActuelId) {
      ChatUiShared.rendreAvatarCliquable(avatarMembre, {
        utilisateurId,
        nom,
        t,
        ouvrir: (id) =>
          ouvrirProfilUtilisateur(
            connus.get(id),
            profilRoles(serveur, roles, role)
          ),
      });
    }

    const details = [
      creerEl('span', {
        classe: 'member-presence',
        texte:
          (presences[utilisateurId] ?? 'hors-ligne') === 'en-ligne'
            ? t('network.online')
            : t('network.offline'),
        attrs: {
          'data-presence': presences[utilisateurId] ?? 'hors-ligne',
          'data-user-id': utilisateurId,
        },
      }),
    ];
    if (CLES_ROLE[role] && role !== 'moderateur') {
      details.push(
        creerEl('span', {
          classe: `member-role member-role--${role}`,
          texte: t(CLES_ROLE[role]),
        })
      );
    }
    for (const r of serveur.roles ?? []) {
      if (r.parDefaut || !roles.includes(r.id)) continue;
      const pastille = creerEl('span', {
        classe: 'profile-card-role-dot',
        attrs: { 'aria-hidden': 'true' },
      });
      const hex = ChatUiShared.couleurRole(r.couleur);
      if (hex) pastille.style.setProperty('--role-couleur', hex);
      details.push(
        creerEl('span', {
          classe: 'member-role member-role--custom',
          enfants: [pastille, document.createTextNode(nomRole(r))],
        })
      );
    }
    const identite = creerEl('div', {
      classe: 'member-identity',
      enfants: [
        creerEl('span', {
          classe: 'member-name',
          texte:
            utilisateurId === utilisateurActuelId
              ? `${nom} (${t('dm.me')})`
              : nom,
          attrs: membre.alias ? { title: `@${membre.pseudo}` } : {},
        }),
        creerEl('div', { classe: 'member-details', enfants: details }),
      ],
    });

    const actions = [];
    if (ChatUiShared.peutServeur(serveur, PERMISSIONS.GERER_ROLES)) {
      for (const r of serveur.roles ?? []) {
        if (r.parDefaut || !r.gerable) continue;
        const possede = roles.includes(r.id);
        if (r.moderateur && possede && utilisateurId === serveur.proprietaireId)
          continue;
        const bouton = creerBouton(
          `${possede ? '✓ ' : '+ '}${nomRole(r)}`,
          'member-action',
          () =>
            agir(
              () =>
                window.electronAPI.attribuerRole({
                  serveurId: serveur.id,
                  utilisateurId,
                  roleId: r.id,
                  attribuer: !possede,
                }),
              t('servers.roleUpdated'),
              rouvrirMembres
            )
        );
        bouton.setAttribute('aria-pressed', String(possede));
        bouton.setAttribute('aria-label', `${nomRole(r)} · ${nom}`);
        actions.push(avecCleFocus(bouton, `role:${r.id}:${utilisateurId}`));
      }
    }
    if (utilisateurId !== utilisateurActuelId && role !== 'proprietaire') {
      const cible = { roles, role };
      const peutExpulser =
        !serveur.parDefaut && ChatUiShared.peutExpulserMembre(serveur, cible);
      const peutBannir =
        !serveur.parDefaut &&
        ChatUiShared.peutExpulserMembre(serveur, cible, PERMISSIONS.BANNIR);
      if (peutExpulser || peutBannir) {
        const expulser = (bannir) =>
          agir(
            () =>
              window.electronAPI.expulserMembre({
                serveurId: serveur.id,
                utilisateurId,
                bannir,
              }),
            t(bannir ? 'servers.banned' : 'servers.kicked'),
            rouvrirMembres
          );
        const bouton = creerBouton(
          t(peutExpulser ? 'servers.kick' : 'servers.kickAndBan'),
          'member-action danger',
          () => {
            const ligneActions = bouton.parentElement;
            const annuler = creerBouton(
              t('messages.cancel'),
              'member-action',
              () => {
                confirmation.replaceWith(ligneActions);
                bouton.focus();
                if (membresARafraichir) {
                  membresARafraichir = false;
                  el.membres.click();
                }
              }
            );
            const confirmation = creerEl('div', {
              classe: 'member-actions member-confirm',
              enfants: [
                creerEl('span', {
                  classe: 'member-confirm-question',
                  texte: t('servers.kickConfirm', { name: nom }),
                }),
                annuler,
                ...(peutExpulser
                  ? [
                      creerBouton(
                        t('servers.kick'),
                        'member-action danger',
                        () => expulser(false)
                      ),
                    ]
                  : []),
                ...(peutBannir
                  ? [
                      creerBouton(
                        t('servers.kickAndBan'),
                        'member-action danger',
                        () => expulser(true)
                      ),
                    ]
                  : []),
              ],
            });
            ligneActions.replaceWith(confirmation);
            annuler.focus();
          }
        );
        bouton.setAttribute(
          'aria-label',
          `${t(peutExpulser ? 'servers.kick' : 'servers.kickAndBan')} · ${nom}`
        );
        actions.push(avecCleFocus(bouton, `expulser:${utilisateurId}`));
      }
    }
    if (
      role === 'proprietaire' &&
      monRole === 'admin' &&
      !serveur.parDefaut &&
      utilisateurId !== utilisateurActuelId
    ) {
      const bouton = creerBouton(
        t('servers.kick'),
        'member-action danger',
        () => choisirNouveauProprietaire(utilisateurId, nom)
      );
      bouton.setAttribute('aria-label', `${t('servers.kick')} · ${nom}`);
      actions.push(bouton);
    }
    const enfants = [avatarMembre, identite];
    if (actions.length > 0) {
      enfants.push(
        creerEl('div', { classe: 'member-actions', enfants: actions })
      );
    }
    return creerEl('div', { classe: 'member-row', enfants });
  }

  function choisirNouveauProprietaire(proprietaireId, nomProprietaire) {
    const candidats = charges.filter((id) => id !== proprietaireId);
    const choix = creerEl('div', { classe: 'choice-list' });
    choix.replaceChildren(
      ...(candidats.length
        ? candidats.map((id) => {
            const membre = connus.get(id) ?? {
              id,
              pseudo: t('channels.unknownUser'),
            };
            return creerBouton(
              `${t('servers.makeOwner')} · ${ChatUiShared.nomAffiche(membre)}`,
              'secondary-button full-width',
              () =>
                agir(
                  () =>
                    window.electronAPI.expulserMembre({
                      serveurId: serveur.id,
                      utilisateurId: proprietaireId,
                      nouveauProprietaire: id,
                    }),
                  t('servers.kicked')
                )
            );
          })
        : [
            creerEl('p', {
              classe: 'empty-state',
              texte: t('servers.noOtherMember'),
            }),
          ])
    );
    ouvrirDialogue(t('servers.transferTitle', { name: nomProprietaire }), [
      creerEl('p', { texte: t('servers.transferHint') }),
      choix,
    ]);
  }

  const bannis = creerEl('div', { classe: 'member-list' });
  ouvrirDialogue(t('servers.membersOf', { name: serveur.nom }), [
    liste,
    plus,
    bannis,
  ]);
  el.dialogue.dataset.membresServeur = serveur.id;
  cleFocusEnAttente = cleCourante ?? cleFocusEnAttente;
  void chargerPage(0);
  if (
    !serveur.parDefaut &&
    ChatUiShared.peutServeur(serveur, PERMISSIONS.BANNIR)
  ) {
    window.electronAPI
      .listerBannis({ serveurId: serveur.id })
      .then((liste) => {
        if (!liste.length) return;
        bannis.replaceChildren(
          creerEl('h3', { texte: t('servers.bannedTitle') }),
          ...liste.map((ban) => {
            const nom = ban.pseudo ?? t('channels.unknownUser');
            const lever = creerBouton(t('servers.unban'), 'member-action', () =>
              agir(
                () =>
                  window.electronAPI.leverBannissement({
                    serveurId: serveur.id,
                    utilisateurId: ban.utilisateurId,
                  }),
                t('servers.unbanned'),
                rouvrirMembres
              )
            );
            lever.setAttribute('aria-label', `${t('servers.unban')} · ${nom}`);
            avecCleFocus(lever, `lever:${ban.utilisateurId}`);
            return creerEl('div', {
              classe: 'member-row',
              enfants: [
                creerEl('span', { classe: 'member-name', texte: nom }),
                lever,
              ],
            });
          })
        );
      })
      .then(restaurerFocusEnAttente)
      .catch(() => undefined);
  }
});

el.roomSettings?.addEventListener('click', () => {
  const salon = salonActif();
  if (!salon) return;

  const champNom = creerEl('input', {
    attrs: { maxlength: '80', value: salon.nom },
  });
  const reserve = creerCaseACocher(
    t('channels.moderatorsOnlyLabel'),
    salon.acces === 'moderateurs'
  );
  const lectureSeule = creerCaseACocher(
    t('channels.writeModeratorsLabel'),
    salon.ecriture === 'moderateurs'
  );

  ouvrirDialogue(t('roomSettings.title'), [
    creerEl('label', {
      enfants: [
        document.createTextNode(t('channels.channelNameLabel')),
        champNom,
      ],
    }),
    reserve.ligne,
    lectureSeule.ligne,
    creerBouton(t('roomSettings.save'), 'primary-button full-width', () => {
      const nom = champNom.value.trim();
      if (!nom) {
        notifier(t('channels.nameRequired'), true);
        champNom.focus();
        return undefined;
      }
      return agir(
        () =>
          window.electronAPI.modifierSalon({
            salonId: salon.id,
            nom,
            acces: reserve.champ.checked ? 'moderateurs' : 'tous',
            ecriture: lectureSeule.champ.checked ? 'moderateurs' : 'tous',
          }),
        t('roomSettings.updated')
      );
    }),
    creerBouton(
      t('roomSettings.permissions'),
      'secondary-button full-width',
      () => ouvrirPermissionsSalon(etat.serveurActif, salon)
    ),
    creerBoutonConfirme(
      t('roomSettings.delete'),
      t('roomSettings.deleteConfirm'),
      () => {
        if (etat.salons.length <= 1) {
          notifier(t('roomSettings.lastRoom'), true);
          return;
        }
        return agir(async () => {
          await window.electronAPI.supprimerSalon(salon.id);
          if (salonActifId === salon.id) salonActifId = null;
        }, t('roomSettings.deleted'));
      }
    ),
  ]);
});

function creerChoixIcone(serveur) {
  const apercu = creerEl('span', {
    classe: 'avatar small server-avatar',
    texte: ChatUiShared.initialesServeur(serveur.nom),
  });
  ChatUiShared.remplirAvatar(apercu, serveur.icone);
  const fichier = creerEl('input', {
    attrs: {
      type: 'file',
      accept: 'image/png,image/jpeg,image/webp',
      hidden: '',
    },
  });
  const enregistrer = (icone, message) =>
    agir(
      () =>
        window.electronAPI.modifierServeur({ serveurId: serveur.id, icone }),
      message,
      () => {
        const actuel = etat.serveurActif;
        if (actuel?.id === serveur.id)
          champ.replaceWith(creerChoixIcone(actuel));
      }
    );
  fichier.addEventListener('change', async () => {
    const choisi = fichier.files?.[0];
    fichier.value = '';
    if (!choisi) return;
    let icone;
    try {
      icone = await window.AvatarImage.redimensionner(choisi);
    } catch {
      notifier(t('servers.iconInvalid'), true);
      return;
    }
    await enregistrer(icone, t('servers.iconUpdated'));
  });
  const actions = [
    creerBouton(t('servers.chooseIcon'), 'secondary-button', () =>
      fichier.click()
    ),
  ];
  if (serveur.icone) {
    actions.push(
      creerBouton(t('servers.removeIcon'), 'secondary-button', () =>
        enregistrer(null, t('servers.iconRemoved'))
      )
    );
  }
  const champ = creerEl('div', {
    classe: 'server-icon-field',
    enfants: [
      creerEl('span', { texte: t('servers.icon') }),
      apercu,
      ...actions,
      fichier,
    ],
  });
  return champ;
}

el.menuServeur?.addEventListener('click', () => {
  const serveur = etat.serveurActif;
  if (!serveur) return;
  const role = roleActuel();
  const contenu = [];

  if (ChatUiShared.peutServeur(serveur, PERMISSIONS.GERER_SERVEUR)) {
    const champNom = creerEl('input', {
      attrs: { maxlength: '80', value: serveur.nom },
    });
    const public_ = creerCaseACocher(t('servers.publicLabel'), serveur.public);
    public_.champ.disabled = serveur.parDefaut;
    contenu.push(
      creerEl('label', {
        enfants: [document.createTextNode(t('servers.nameLabel')), champNom],
      }),
      public_.ligne,
      creerBouton(t('roomSettings.save'), 'primary-button full-width', () => {
        const nom = champNom.value.trim();
        if (!nom) {
          notifier(t('servers.nameRequired'), true);
          champNom.focus();
          return undefined;
        }
        return agir(
          () =>
            window.electronAPI.modifierServeur({
              serveurId: serveur.id,
              nom,
              ...(serveur.parDefaut ? {} : { public: public_.champ.checked }),
            }),
          t('servers.updated')
        );
      })
    );
  }

  if (
    !serveur.parDefaut &&
    ChatUiShared.peutServeur(serveur, PERMISSIONS.GERER_SERVEUR)
  ) {
    contenu.push(creerChoixIcone(serveur));
  }

  if (ChatUiShared.peutServeur(serveur, PERMISSIONS.GERER_ROLES)) {
    contenu.push(
      creerBouton(t('servers.manageRoles'), 'secondary-button full-width', () =>
        ouvrirGestionRoles(serveur)
      )
    );
  }

  if (
    !serveur.parDefaut &&
    ChatUiShared.peutServeur(serveur, PERMISSIONS.INVITER)
  ) {
    contenu.push(
      creerBouton(
        t('servers.invitePeople'),
        'secondary-button full-width',
        () => {
          el.dialogue.close();
          el.inviter.click();
        }
      )
    );
  }

  if (!serveur.parDefaut && role !== null && role !== 'proprietaire') {
    contenu.push(
      creerBoutonConfirme(t('servers.leave'), t('servers.leaveConfirm'), () =>
        agir(async () => {
          await window.electronAPI.quitterServeur(serveur.id);
          serveurActifId = null;
          salonActifId = null;
        }, t('servers.left'))
      )
    );
  }

  if (!serveur.parDefaut && (role === 'proprietaire' || role === 'admin')) {
    contenu.push(
      creerBoutonConfirme(t('servers.delete'), t('servers.deleteConfirm'), () =>
        agir(async () => {
          await window.electronAPI.supprimerServeur(serveur.id);
          serveurActifId = null;
          salonActifId = null;
        }, t('servers.deleted'))
      )
    );
  }

  if (!contenu.length) {
    contenu.push(
      creerEl('p', {
        classe: 'empty-state',
        texte: serveur.parDefaut
          ? t('servers.defaultServerInfo')
          : t('servers.noActions'),
      })
    );
  }
  ouvrirDialogue(serveur.nom, contenu);
});

const COULEURS_ROLE = [
  0x3ddc97, 0x1abc9c, 0x3498db, 0x5865f2, 0x9b59b6, 0xe91e63, 0xe74c3c,
  0xe67e22, 0xf1c40f, 0x95a5a6,
];

function creerSelecteurCouleur(couleurInitiale) {
  let valeur = couleurInitiale ?? null;
  const pastilles = [];
  const personnalise = creerEl('input', {
    classe: 'role-color-custom',
    attrs: {
      type: 'color',
      value: ChatUiShared.couleurRole(valeur ?? COULEURS_ROLE[0]),
      title: t('servers.colorCustom'),
      'aria-label': t('servers.colorCustom'),
    },
  });
  const apercu = creerEl('span', { classe: 'role-color-value' });
  const afficher = () => {
    for (const { bouton, couleur } of pastilles) {
      bouton.setAttribute('aria-pressed', String(couleur === valeur));
    }
    const libre = valeur !== null && !COULEURS_ROLE.includes(valeur);
    personnalise.classList.toggle('selected', libre);
    if (valeur !== null) personnalise.value = ChatUiShared.couleurRole(valeur);
    apercu.textContent =
      valeur === null
        ? t('servers.colorNone')
        : ChatUiShared.couleurRole(valeur).toUpperCase();
  };
  const choisir = (couleur) => {
    valeur = couleur;
    afficher();
  };
  for (const couleur of [null, ...COULEURS_ROLE]) {
    const hex = ChatUiShared.couleurRole(couleur);
    const bouton = creerBouton(
      '',
      couleur === null ? 'role-color-swatch none' : 'role-color-swatch',
      () => choisir(couleur)
    );
    const libelle =
      couleur === null
        ? t('servers.colorNone')
        : t(`servers.roleColors.${hex.slice(1)}`);
    bouton.setAttribute('aria-label', libelle);
    bouton.title = libelle;
    if (hex) bouton.style.setProperty('--role-couleur', hex);
    pastilles.push({ bouton, couleur });
  }
  personnalise.addEventListener('input', () =>
    choisir(parseInt(personnalise.value.slice(1), 16))
  );
  afficher();
  const element = creerEl('div', {
    classe: 'role-color-picker',
    attrs: { role: 'group', 'aria-label': t('servers.roleColor') },
    enfants: [...pastilles.map(({ bouton }) => bouton), personnalise, apercu],
  });
  return { element, valeur: () => valeur };
}

function formulaireRole(serveur, role) {
  const parDefaut = role?.parDefaut === true;
  const champNom = creerEl('input', {
    attrs: { maxlength: '50', value: role ? nomRole(role) : '' },
  });
  let nomModifie = false;
  champNom.addEventListener('input', () => {
    nomModifie = true;
  });
  champNom.disabled = parDefaut;
  const couleur = creerSelecteurCouleur(role ? role.couleur : null);
  const cases = Object.entries(PERMISSIONS).map(([cle, bit]) => {
    const choix = creerCaseACocher(
      t(`servers.permissions.${cle}`),
      ChatUiShared.aPermission(role?.permissions ?? 0, bit)
    );
    choix.champ.disabled = !ChatUiShared.aPermission(
      serveur.mesPermissions,
      bit
    );
    choix.ligne.classList.add('role-permission');
    return { bit, champ: choix.champ, ligne: choix.ligne };
  });
  const lire = () => {
    const permissions = cases.reduce(
      (total, { bit, champ }) =>
        champ.checked && (role || !champ.disabled) ? total | bit : total,
      0
    );
    return {
      ...(parDefaut
        ? {}
        : {
            nom: role && !nomModifie ? role.nom : champNom.value.trim(),
          }),
      couleur: couleur.valeur(),
      ...(role && permissions === role.permissions ? {} : { permissions }),
    };
  };
  const elements = [
    creerEl('div', {
      classe: 'role-form-identity',
      enfants: [
        creerEl('label', {
          classe: 'role-form-name',
          enfants: [document.createTextNode(t('servers.roleName')), champNom],
        }),
        creerEl('div', {
          classe: 'role-form-color',
          enfants: [
            creerEl('span', {
              classe: 'role-form-label',
              texte: t('servers.roleColor'),
            }),
            couleur.element,
          ],
        }),
      ],
    }),
    creerEl('fieldset', {
      classe: 'role-permissions',
      enfants: [
        creerEl('legend', { texte: t('servers.rolePermissions') }),
        creerEl('div', {
          classe: 'role-permission-grid',
          enfants: cases.map(({ ligne }) => ligne),
        }),
      ],
    }),
  ];
  const actualiserPermissions = (suivant) => {
    for (const { bit, champ } of cases) {
      champ.disabled = !ChatUiShared.aPermission(suivant.mesPermissions, bit);
    }
  };
  return { elements, lire, actualiserPermissions, champNom };
}

function ouvrirDialogueLarge(titre, contenu) {
  el.dialogue.classList.add('dialog-large');
  ouvrirDialogue(titre, contenu);
}

el.dialogue.addEventListener('close', () =>
  el.dialogue.classList.remove('dialog-large')
);

function ouvrirGestionRoles(serveurInitial) {
  let serveur = serveurInitial;
  const roles = () => serveur.roles ?? [];
  const ordre = () =>
    roles()
      .filter((r) => !r.parDefaut)
      .sort((a, b) => a.position - b.position)
      .map((r) => r.id);
  let deplacementEnCours = false;
  const deplacer = (roleId, delta) => {
    if (deplacementEnCours) return;
    deplacementEnCours = true;
    const ids = ordre();
    const de = ids.indexOf(roleId);
    [ids[de], ids[de + delta]] = [ids[de + delta], ids[de]];
    return agir(
      () => window.electronAPI.ordonnerRoles({ serveurId: serveur.id, ids }),
      t('servers.roleUpdated'),
      () => ouvrirGestionRoles(etat.serveurActif)
    ).finally(() => {
      deplacementEnCours = false;
    });
  };
  const ouvrirEdition = (r) => {
    const formulaire = formulaireRole(serveur, r);
    ouvrirDialogueLarge(nomRole(r), [
      ...formulaire.elements,
      creerBouton(t('roomSettings.save'), 'primary-button full-width', () => {
        const valeurs = formulaire.lire();
        if (valeurs.nom === '') {
          notifier(t('servers.roleNameRequired'), true);
          formulaire.champNom.focus();
          return undefined;
        }
        return agir(
          () =>
            window.electronAPI.modifierRole({
              serveurId: serveur.id,
              roleId: r.id,
              ...valeurs,
            }),
          t('servers.roleUpdated'),
          () => ouvrirGestionRoles(etat.serveurActif)
        );
      }),
    ]);
  };
  const creerLignes = () => {
    const ids = ordre();
    return roles().map((r) => {
      const index = ids.indexOf(r.id);
      const pastille = creerEl('span', {
        classe: 'profile-card-role-dot',
        attrs: { 'aria-hidden': 'true' },
      });
      const hex = ChatUiShared.couleurRole(r.couleur);
      const nom = creerEl('span', {
        classe: 'member-name role-row-name',
        enfants: [pastille, document.createTextNode(nomRole(r))],
      });
      if (hex) nom.style.setProperty('--role-couleur', hex);
      const actions = [];
      const nommer = (bouton, cle) => {
        const libelle = `${t(cle)} · ${nomRole(r)}`;
        bouton.setAttribute('aria-label', libelle);
        bouton.title = libelle;
        return bouton;
      };
      if (r.gerable) {
        actions.push(
          nommer(
            creerBouton(t('servers.editRole'), 'member-action', () =>
              ouvrirEdition(r)
            ),
            'servers.editRole'
          )
        );
        if (index >= 0 && index < ids.length - 1) {
          actions.push(
            nommer(
              avecCleFocus(
                creerBouton('↑', 'member-action', () => deplacer(r.id, 1)),
                `monter:${r.id}`,
                `descendre:${r.id}`
              ),
              'servers.moveRoleUp'
            )
          );
        }
        if (index > 0) {
          actions.push(
            nommer(
              avecCleFocus(
                creerBouton('↓', 'member-action', () => deplacer(r.id, -1)),
                `descendre:${r.id}`,
                `monter:${r.id}`
              ),
              'servers.moveRoleDown'
            )
          );
        }
        if (!r.parDefaut && !r.moderateur) {
          actions.push(
            creerBoutonConfirme(
              t('servers.deleteRole'),
              t('servers.deleteRoleConfirm', { name: nomRole(r) }),
              () =>
                agir(
                  () =>
                    window.electronAPI.supprimerRole({
                      serveurId: serveur.id,
                      roleId: r.id,
                    }),
                  t('servers.roleDeleted'),
                  () => ouvrirGestionRoles(etat.serveurActif)
                ),
              'member-action danger'
            )
          );
          nommer(actions.at(-1), 'servers.deleteRole');
        }
      }
      return creerEl('div', {
        classe: 'member-row role-row',
        enfants: [
          nom,
          creerEl('div', { classe: 'member-actions', enfants: actions }),
        ],
      });
    });
  };
  const listeRoles = creerEl('div', {
    classe: 'member-list',
    enfants: creerLignes(),
  });
  const nouveau = formulaireRole(serveur, null);
  ouvrirDialogueLarge(t('servers.rolesTitle', { name: serveur.nom }), [
    creerEl('div', {
      classe: 'roles-layout',
      enfants: [
        creerEl('section', {
          classe: 'roles-layout-list',
          enfants: [
            creerEl('h3', { texte: t('servers.rolesListTitle') }),
            listeRoles,
          ],
        }),
        creerEl('section', {
          classe: 'roles-layout-form',
          enfants: [
            creerEl('h3', { texte: t('servers.newRole') }),
            ...nouveau.elements,
            creerBouton(
              t('servers.createRole'),
              'primary-button full-width',
              () => {
                const valeurs = nouveau.lire();
                if (!valeurs.nom) {
                  notifier(t('servers.roleNameRequired'), true);
                  nouveau.champNom.focus();
                  return undefined;
                }
                return agir(
                  () =>
                    window.electronAPI.creerRole({
                      serveurId: serveur.id,
                      ...valeurs,
                    }),
                  t('servers.roleCreated'),
                  () => ouvrirGestionRoles(etat.serveurActif)
                );
              }
            ),
          ],
        }),
      ],
    }),
  ]);
  el.dialogue.dataset.rolesServeur = serveur.id;
  let rafraichissementEnAttente = false;
  listeRoles.addEventListener('click', () =>
    queueMicrotask(() => {
      if (
        rafraichissementEnAttente &&
        !listeRoles.querySelector('.confirm-delete-row')
      ) {
        el.dialogue.rafraichirRoles?.(serveur);
      }
    })
  );
  el.dialogue.rafraichirRoles = (suivant) => {
    serveur = suivant;
    nouveau.actualiserPermissions(suivant);
    rafraichissementEnAttente = Boolean(
      listeRoles.querySelector('.confirm-delete-row')
    );
    if (rafraichissementEnAttente) return;
    const actif = listeRoles.contains(document.activeElement)
      ? document.activeElement.getAttribute('aria-label')
      : null;
    listeRoles.replaceChildren(...creerLignes());
    if (actif) {
      [...listeRoles.querySelectorAll('button')]
        .find((bouton) => bouton.getAttribute('aria-label') === actif)
        ?.focus();
    }
  };
}

const CLES_PERMISSION_SALON = {
  1: 'VOIR_SALON',
  2: 'ECRIRE',
  4: 'GERER_MESSAGES',
};

function nomCibleSurcharge(cible) {
  if (cible.role) {
    return nomRole(cible.role);
  }
  const nom = ChatUiShared.nomAffiche(
    cible.utilisateur ?? utilisateur(cible.cibleId)
  );
  return nom
    ? t('roomSettings.permissionsMember', { name: nom })
    : t('roomSettings.permissionsUnknownMember');
}

function blocSurcharge(salon, cible) {
  const choix = {};
  const lignes = window.LogiqueInterface.BITS_SALON.map((bit) => {
    const liste = creerEl('select', {
      attrs: {
        'aria-label': `${nomCibleSurcharge(cible)} · ${t(`servers.channelPermissions.${CLES_PERMISSION_SALON[bit]}`)}`,
      },
      enfants: ['heriter', 'autoriser', 'refuser'].map((valeur) =>
        creerEl('option', {
          texte: t(
            `roomSettings.${{ heriter: 'inherit', autoriser: 'allow', refuser: 'deny' }[valeur]}`
          ),
          attrs: { value: valeur },
        })
      ),
    });
    liste.value = window.LogiqueInterface.choixSurcharge(cible.surcharge, bit);
    choix[bit] = liste;
    return creerEl('label', {
      classe: 'channel-permission-row',
      enfants: [
        creerEl('span', {
          texte: t(`servers.channelPermissions.${CLES_PERMISSION_SALON[bit]}`),
        }),
        liste,
      ],
    });
  });
  const enregistrer = (valeurs) =>
    agir(
      () =>
        window.electronAPI.definirSurchargeSalon({
          salonId: salon.id,
          type: cible.type,
          cibleId: cible.cibleId,
          ...valeurs,
        }),
      t('roomSettings.permissionsSaved'),
      () =>
        ouvrirPermissionsSalon(
          etat.serveurActif,
          etat.salons.find((s) => s.id === salon.id)
        )
    );
  const titre = creerEl('h3', {
    classe: 'role-row-name',
    enfants: [
      creerEl('span', {
        classe: 'profile-card-role-dot',
        attrs: { 'aria-hidden': 'true' },
      }),
      document.createTextNode(nomCibleSurcharge(cible)),
    ],
  });
  const hex = ChatUiShared.couleurRole(cible.role?.couleur ?? null);
  if (hex) titre.style.setProperty('--role-couleur', hex);
  const actions = [
    creerBouton(t('roomSettings.save'), 'member-action', () =>
      enregistrer(
        window.LogiqueInterface.surchargeDepuisChoix(
          Object.fromEntries(
            Object.entries(choix).map(([bit, liste]) => [bit, liste.value])
          )
        )
      )
    ),
  ];
  if (cible.surcharge) {
    actions.push(
      creerBouton(
        t('roomSettings.permissionsClear'),
        'member-action danger',
        () => enregistrer({ autoriser: 0, refuser: 0 })
      )
    );
  }
  return creerEl('section', {
    classe: 'channel-permission-target',
    enfants: [
      titre,
      ...lignes,
      creerEl('div', { classe: 'member-actions', enfants: actions }),
    ],
  });
}

function ouvrirPermissionsSalon(serveur, salon) {
  if (!serveur || !salon) return;
  const cibles = window.LogiqueInterface.ciblesSurcharges(
    serveur,
    salon.surcharges
  );
  const grille = creerEl('div', {
    classe: 'channel-permissions',
    enfants: cibles.map((cible) => blocSurcharge(salon, cible)),
  });
  ouvrirDialogueLarge(
    t('roomSettings.permissionsTitle', {
      name: salon.vocal ? nomSalon(salon) : `#${nomSalon(salon)}`,
    }),
    [
      creerEl('p', {
        classe: 'dialog-hint',
        texte: t('roomSettings.permissionsHint'),
      }),
      ...(salon.surcharges?.length
        ? []
        : [
            creerEl('p', {
              classe: 'dialog-hint',
              texte: t('roomSettings.permissionsNone'),
            }),
          ]),
      grille,
      ajoutMembreSurcharge(serveur, salon, cibles, grille),
    ]
  );
}

const PAGES_MEMBRES_SURCHARGE = 20;

function ajoutMembreSurcharge(serveur, salon, cibles, grille) {
  const choix = creerEl('select', {
    attrs: { 'aria-label': t('roomSettings.permissionsChooseMember') },
    enfants: [
      creerEl('option', {
        texte: t('roomSettings.permissionsChooseMember'),
        attrs: { value: '' },
      }),
    ],
  });
  const membres = new Map();
  const ajouter = creerBouton(
    t('roomSettings.permissionsAddMember'),
    'secondary-button',
    () => {
      const membre = membres.get(choix.value);
      if (!membre) return;
      choix.selectedOptions[0].remove();
      choix.value = '';
      grille.appendChild(
        blocSurcharge(salon, {
          type: 'membre',
          cibleId: membre.id,
          role: null,
          surcharge: null,
          utilisateur: membre,
        })
      );
    }
  );
  const dejaRegles = new Set(
    cibles.filter((c) => c.type === 'membre').map((c) => c.cibleId)
  );
  (async () => {
    let decalage = 0;
    for (
      let page = 0;
      decalage !== null && page < PAGES_MEMBRES_SURCHARGE;
      page += 1
    ) {
      const resultat = await window.electronAPI.obtenirMembresServeur({
        serveurId: serveur.id,
        decalage,
      });
      const connus = new Map(resultat.utilisateurs.map((u) => [u.id, u]));
      for (const { utilisateurId } of resultat.membres) {
        if (dejaRegles.has(utilisateurId) || membres.has(utilisateurId)) {
          continue;
        }
        const membre = connus.get(utilisateurId) ?? { id: utilisateurId };
        membres.set(utilisateurId, membre);
        choix.appendChild(
          creerEl('option', {
            texte: ChatUiShared.nomAffiche(membre) || utilisateurId,
            attrs: { value: utilisateurId },
          })
        );
      }
      decalage = resultat.suivant ?? null;
    }
  })().catch((erreur) => notifier(messageErreur(erreur), true));
  return creerEl('div', {
    classe: 'channel-permission-add',
    enfants: [choix, ajouter],
  });
}
