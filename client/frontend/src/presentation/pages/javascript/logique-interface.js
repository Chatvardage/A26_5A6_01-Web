'use strict';
(function (racine) {
  function fusionnerHistorique(messagesAnciens, messagesRecents, champDate) {
    const parId = new Map();
    [...messagesAnciens, ...messagesRecents].forEach((message) => {
      parId.set(message.id, message);
    });
    return Array.from(parId.values()).sort(
      (a, b) => a[champDate] - b[champDate]
    );
  }

  function finHistoriqueApresActualisation(etatHistorique, finServeur) {
    if (
      etatHistorique.messagesAnciens.length > 0 ||
      etatHistorique.finConfirmee
    ) {
      return Boolean(etatHistorique.finHistorique);
    }
    return Boolean(finServeur);
  }

  function fusionnerAvecMessagesEnAttente(
    messagesTries,
    messagesEnAttente,
    champDate
  ) {
    if (!messagesEnAttente.length) return messagesTries;
    const brouillonsTries = [...messagesEnAttente].sort(
      (a, b) => a[champDate] - b[champDate]
    );
    const resultat = [];
    let i = 0;
    let j = 0;
    while (i < messagesTries.length && j < brouillonsTries.length) {
      if (messagesTries[i][champDate] <= brouillonsTries[j][champDate]) {
        resultat.push(messagesTries[i++]);
      } else {
        resultat.push(brouillonsTries[j++]);
      }
    }
    while (i < messagesTries.length) resultat.push(messagesTries[i++]);
    while (j < brouillonsTries.length) resultat.push(brouillonsTries[j++]);
    return resultat;
  }

  function contientMessage(messages, messageId) {
    return (messages ?? []).some((message) => message.id === messageId);
  }

  function ajouterMessage(messages, message, champDate) {
    const liste = messages ?? [];
    if (contientMessage(liste, message.id)) return liste;
    return [...liste, message].sort((a, b) => a[champDate] - b[champDate]);
  }

  function remplacerMessage(messages, message) {
    return (messages ?? []).map((existant) =>
      existant.id === message.id ? { ...existant, ...message } : existant
    );
  }

  function retirerMessage(messages, messageId) {
    return (messages ?? []).filter((message) => message.id !== messageId);
  }

  const LONGUEUR_EXTRAIT_REPONSE = 140;

  function extraitReponse(contenu) {
    const net = [
      ...String(contenu ?? '')
        .replace(/\s+/g, ' ')
        .trim(),
    ];
    return net.length > LONGUEUR_EXTRAIT_REPONSE
      ? `${net.slice(0, LONGUEUR_EXTRAIT_REPONSE - 1).join('')}…`
      : net.join('');
  }

  function creerReponseEnCours(message) {
    return {
      id: message.id,
      auteurId: message.auteurId,
      extrait: extraitReponse(message.contenu),
      ...(message.vocal ? { vocal: true } : {}),
      ...(message.fichiers?.length
        ? { fichiers: message.fichiers.map(({ type }) => ({ type })) }
        : {}),
    };
  }

  function etatReponse(message) {
    const reponse = message?.reponseA;
    if (!reponse) return null;
    return reponse.indisponible || !reponse.id ? 'indisponible' : 'disponible';
  }

  const CODE_CITE_INVALIDE = 'ERR_MESSAGE_CITE_INVALIDE';

  function estErreurCiteInvalide(erreur) {
    const brut = erreur instanceof Error ? erreur.message : String(erreur);
    return (
      brut.replace(
        /^Error invoking remote method '[^']+': (?:Error: )?/,
        ''
      ) === CODE_CITE_INVALIDE
    );
  }

  function retirerReponseDuMessage(messages, messageId) {
    return (messages ?? []).map((message) => {
      if (message.id !== messageId) return message;
      const { reponseA, ...reste } = message;
      return reponseA ? reste : message;
    });
  }

  function actualiserReponseEnCours(reponse, messageModifie) {
    if (
      !reponse ||
      reponse.id !== messageModifie?.id ||
      typeof messageModifie.contenu !== 'string'
    ) {
      return reponse;
    }
    return { ...reponse, extrait: extraitReponse(messageModifie.contenu) };
  }

  function auteurInconnuDansMessage(message, utilisateurActuelId, estConnu) {
    return [message?.auteurId, message?.reponseA?.auteurId].some(
      (id) => Boolean(id) && id !== utilisateurActuelId && !estConnu(id)
    );
  }

  function contientReponseA(messages, messageId) {
    return (messages ?? []).some(
      (message) => message.reponseA?.id === messageId
    );
  }

  function marquerReponsesIndisponibles(messages, messageId) {
    return (messages ?? []).map((message) =>
      message.reponseA?.id === messageId
        ? {
            ...message,
            reponseA: {
              id: null,
              auteurId: null,
              extrait: null,
              indisponible: true,
            },
          }
        : message
    );
  }

  function actualiserExtraitsReponses(messages, messageModifie) {
    if (typeof messageModifie?.contenu !== 'string') return messages ?? [];
    return (messages ?? []).map((message) =>
      message.reponseA?.id === messageModifie.id
        ? {
            ...message,
            reponseA: {
              ...message.reponseA,
              extrait: extraitReponse(messageModifie.contenu),
            },
          }
        : message
    );
  }

  const REACTION_PAR_DEFAUT = '\u2764\uFE0F';

  function appliquerEtatReaction(message, etatReaction) {
    return {
      ...message,
      reactions: etatReaction.reactions ?? message.reactions ?? [],
      maReaction:
        etatReaction.maReaction === undefined
          ? (message.maReaction ?? null)
          : etatReaction.maReaction,
    };
  }

  function appliquerEvenementReaction(message, evenement, utilisateurActuelId) {
    return {
      ...message,
      reactions: evenement.reactions ?? [],
      maReaction:
        evenement.acteurId === utilisateurActuelId
          ? (evenement.reactionActeur ?? null)
          : (message.maReaction ?? null),
    };
  }

  function filtrerReactions(reactions, emoji) {
    return (reactions ?? []).filter(
      (reaction) => !emoji || reaction.emoji === emoji
    );
  }

  function compterParEmoji(reactions) {
    const parEmoji = new Map();
    for (const reaction of reactions ?? []) {
      parEmoji.set(reaction.emoji, (parEmoji.get(reaction.emoji) ?? 0) + 1);
    }
    return [...parEmoji.entries()]
      .map(([emoji, nombre]) => ({ emoji, nombre }))
      .sort((a, b) => b.nombre - a.nombre || a.emoji.localeCompare(b.emoji));
  }

  function reactionsNonAffichees(total, reactions) {
    return Math.max(0, (total ?? 0) - (reactions ?? []).length);
  }

  function appliquerAuMessage(messages, messageId, transformer) {
    return (messages ?? []).map((message) =>
      message.id === messageId ? transformer(message) : message
    );
  }

  function actionDoubleClic(message) {
    return message.maReaction === REACTION_PAR_DEFAUT
      ? { action: 'retirer' }
      : { action: 'poser', emoji: REACTION_PAR_DEFAUT };
  }

  function actionSurPuce(message, emoji) {
    return message.maReaction === emoji
      ? { action: 'retirer' }
      : { action: 'poser', emoji };
  }

  function creerVerrouReactions() {
    const enCours = new Set();
    return {
      prendre(messageId) {
        if (enCours.has(messageId)) return false;
        enCours.add(messageId);
        return true;
      },
      liberer(messageId) {
        enCours.delete(messageId);
      },
      estPris(messageId) {
        return enCours.has(messageId);
      },
    };
  }

  const PAGES_RATTRAPAGE_MAX = 20;
  const TAILLE_PAGE_RATTRAPAGE = 50;

  function creerJournalRattrapage() {
    const supprimes = new Set();
    const modifies = new Map();
    let actif = false;
    return {
      demarrer() {
        supprimes.clear();
        modifies.clear();
        actif = true;
      },
      arreter() {
        supprimes.clear();
        modifies.clear();
        actif = false;
      },
      noterSuppression(messageId) {
        if (!actif) return;
        supprimes.add(messageId);
        modifies.delete(messageId);
      },
      noterModification(message) {
        if (!actif || supprimes.has(message.id)) return;
        modifies.set(message.id, message);
      },
      appliquer(messages) {
        let resultat = messages
          .filter((message) => !supprimes.has(message.id))
          .map((message) => modifies.get(message.id) ?? message);
        for (const messageId of supprimes) {
          resultat = marquerReponsesIndisponibles(resultat, messageId);
        }
        for (const message of modifies.values()) {
          resultat = actualiserExtraitsReponses(resultat, message);
        }
        return resultat;
      },
    };
  }

  function comparerChronologie(a, b, champDate) {
    if (a[champDate] !== b[champDate])
      return a[champDate] < b[champDate] ? -1 : 1;
    if (a.id === b.id) return 0;
    return a.id < b.id ? -1 : 1;
  }

  function plusRecentMessage(messages, champDate) {
    return messages.reduce(
      (plusRecent, message) =>
        !plusRecent || comparerChronologie(message, plusRecent, champDate) > 0
          ? message
          : plusRecent,
      null
    );
  }

  async function relierAuxMessagesAnciens({
    plusRecentAncien,
    recents,
    champDate,
    lirePageAvant,
  }) {
    if (
      !plusRecentAncien ||
      recents.length === 0 ||
      comparerChronologie(recents[0], plusRecentAncien, champDate) <= 0
    ) {
      return {
        ecart: false,
        complet: true,
        verifies: [],
        debutConfirme: false,
      };
    }
    const verifies = [];
    let curseur = recents[0].id;
    try {
      for (let page = 0; page < PAGES_RATTRAPAGE_MAX; page += 1) {
        const messages = await lirePageAvant(curseur, TAILLE_PAGE_RATTRAPAGE);
        verifies.push(...messages);
        const debutConfirme = messages.length < TAILLE_PAGE_RATTRAPAGE;
        if (
          debutConfirme ||
          comparerChronologie(messages[0], plusRecentAncien, champDate) <= 0
        ) {
          return { ecart: true, complet: true, verifies, debutConfirme };
        }
        curseur = messages[0].id;
      }
    } catch {
      return {
        ecart: true,
        complet: false,
        verifies: [],
        debutConfirme: false,
      };
    }
    return { ecart: true, complet: false, verifies: [], debutConfirme: false };
  }

  function remplacerPlageVerifiee(
    anciens,
    verifies,
    champDate,
    debutConfirme = false
  ) {
    if (verifies.length === 0 && !debutConfirme) return anciens;
    const identifiants = new Set(verifies.map((message) => message.id));
    const debut = verifies.reduce(
      (plusAncien, message) =>
        !plusAncien || comparerChronologie(message, plusAncien, champDate) < 0
          ? message
          : plusAncien,
      null
    );
    const gardes = anciens.filter(
      (message) =>
        identifiants.has(message.id) ||
        (!debutConfirme && comparerChronologie(message, debut, champDate) < 0)
    );
    return fusionnerHistorique(gardes, verifies, champDate).sort((a, b) =>
      comparerChronologie(a, b, champDate)
    );
  }

  const SEUIL_PRES_DU_BAS_PX = 80;

  function estPresDuBas(liste, seuil = SEUIL_PRES_DU_BAS_PX) {
    if (!liste) return true;
    return liste.scrollHeight - liste.scrollTop - liste.clientHeight <= seuil;
  }

  function garderEnBasAuRedimensionnement(
    liste,
    Observateur = racine.ResizeObserver
  ) {
    if (!liste || !Observateur) return null;
    let enBas = estPresDuBas(liste);
    liste.addEventListener(
      'scroll',
      () => {
        enBas = estPresDuBas(liste);
      },
      { passive: true }
    );
    const observateur = new Observateur(() => {
      if (enBas) liste.scrollTop = liste.scrollHeight;
    });
    observateur.observe(liste);
    return observateur;
  }

  function doitSuivreNouveauMessage({
    dansConversationAffichee,
    estAuteur,
    presDuBas,
  }) {
    return Boolean(dansConversationAffichee && (estAuteur || presDuBas));
  }

  function trierConversations(conversations) {
    const date = (conversation) =>
      conversation.lastMessage?.envoi ?? conversation.messages?.[0]?.envoi ?? 0;
    return [...conversations].sort((a, b) => date(b) - date(a));
  }

  const SALONS_PAR_DEFAUT = {
    '00000000-0000-4000-8000-000000000002': {
      nomOriginal: 'annonces',
      cle: 'channels.defaultAnnouncements',
    },
    '00000000-0000-4000-8000-000000000003': {
      nomOriginal: 'général',
      cle: 'channels.defaultGeneral',
    },
  };
  const MESSAGE_BIENVENUE_ID = '00000000-0000-4000-8000-000000000101';

  function cleNomSalon(salon) {
    const parDefaut = Object.values(SALONS_PAR_DEFAUT).find(
      ({ nomOriginal }) => nomOriginal === salon.nom
    );
    return parDefaut?.cle ?? null;
  }

  const TYPES_IMAGES_APERCU = [
    'image/png',
    'image/jpeg',
    'image/gif',
    'image/webp',
  ];

  function etiquetteFichiers(fichiers, t) {
    const nombre = Array.isArray(fichiers) ? fichiers.length : 0;
    if (!nombre) return null;
    if (nombre > 1) return t('attachments.previewFiles', { count: nombre });
    return TYPES_IMAGES_APERCU.includes(fichiers[0]?.type)
      ? t('attachments.previewImage')
      : t('attachments.previewFile');
  }

  function texteApercu(texte, t, vocal, fichiers) {
    if (vocal) return t('audio.message');
    if (typeof texte === 'string' && texte.trim()) return texte;
    return etiquetteFichiers(fichiers, t) ?? texte;
  }

  function cleContenuMessage(message) {
    return message.id === MESSAGE_BIENVENUE_ID && !message.modification
      ? 'channels.welcomeMessage'
      : null;
  }

  const LONGUEUR_MIN_RECHERCHE = 2;
  const LONGUEUR_MAX_RECHERCHE = 100;

  function pseudoValide(pseudo) {
    return /^[a-zA-Z0-9_-]{3,20}$/.test(String(pseudo ?? ''));
  }

  function peutRechercher(texte) {
    const longueur = String(texte ?? '').trim().length;
    return (
      longueur >= LONGUEUR_MIN_RECHERCHE && longueur <= LONGUEUR_MAX_RECHERCHE
    );
  }

  function minuscules(groupe, langue) {
    try {
      return groupe.toLocaleLowerCase(langue || undefined);
    } catch {
      return groupe.toLocaleLowerCase();
    }
  }

  function groupesDeCaracteres(texte) {
    return (
      String(texte ?? '').match(
        /[^\u0300-\u036f][\u0300-\u036f]*|[\u0300-\u036f]+/gu
      ) ?? []
    );
  }

  function plierGroupe(groupe, langue) {
    return minuscules(groupe, langue)
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/ς/g, 'σ');
  }

  function plierRecherche(texte, langue) {
    return groupesDeCaracteres(texte)
      .map((groupe) => plierGroupe(groupe, langue))
      .join('');
  }

  function occurrences(source, terme, langue) {
    const cherche = plierRecherche(terme, langue);
    if (!cherche) return [];
    let plie = '';
    const positions = [];
    let index = 0;
    const groupes = groupesDeCaracteres(source);
    for (const groupe of groupes) {
      const morceau = plierGroupe(groupe, langue);
      for (let i = 0; i < morceau.length; i += 1) positions.push(index);
      plie += morceau;
      index += groupe.length;
    }
    positions.push(index);
    const trouvees = [];
    let position = plie.indexOf(cherche);
    while (position >= 0) {
      trouvees.push({
        debut: positions[position],
        fin: positions[position + cherche.length],
      });
      position = plie.indexOf(cherche, position + cherche.length);
    }
    return trouvees;
  }

  function extraitAutour(texte, terme, rayon = 60, langue) {
    const source = String(texte ?? '');
    if (source.length <= rayon * 2) return source;
    const [premiere] = occurrences(source, terme, langue);
    const debut = Math.max(0, (premiere ? premiere.debut : 0) - rayon);
    const longueur = premiere
      ? premiere.fin - premiere.debut
      : String(terme ?? '').length;
    const fin = Math.min(source.length, debut + rayon * 2 + longueur);
    return `${debut > 0 ? '…' : ''}${source.slice(debut, fin)}${fin < source.length ? '…' : ''}`;
  }

  function decouperSurligne(texte, terme, langue) {
    const source = String(texte ?? '');
    const trouvees = occurrences(source, terme, langue);
    if (!trouvees.length) {
      return source ? [{ texte: source, surligne: false }] : [];
    }
    const segments = [];
    let depuis = 0;
    for (const { debut, fin } of trouvees) {
      if (debut > depuis) {
        segments.push({ texte: source.slice(depuis, debut), surligne: false });
      }
      segments.push({ texte: source.slice(debut, fin), surligne: true });
      depuis = fin;
    }
    if (depuis < source.length) {
      segments.push({ texte: source.slice(depuis), surligne: false });
    }
    return segments;
  }

  function indexPremierNonLu(messages, nonLus, moiId) {
    if (!(nonLus > 0)) return -1;
    let restants = nonLus;
    let index = -1;
    for (let i = messages.length - 1; i >= 0 && restants > 0; i -= 1) {
      if (messages[i].auteurId !== moiId && !messages[i].nonLivre) {
        index = i;
        restants -= 1;
      }
    }
    return index;
  }

  function statutLecture(dateMessage, luJusqua, messageId, dernierMessageLuId) {
    const lu =
      luJusqua != null &&
      (luJusqua > dateMessage ||
        (luJusqua === dateMessage &&
          (dernierMessageLuId == null || messageId <= dernierMessageLuId)));
    return lu ? 'lu' : 'distribue';
  }

  function fusionnerLecture(precedente, entrante) {
    if (entrante.luJusqua == null) return precedente;
    if (precedente.luJusqua == null || entrante.luJusqua > precedente.luJusqua)
      return entrante;
    if (entrante.luJusqua < precedente.luJusqua) return precedente;
    if (precedente.dernierMessageLuId == null) return precedente;
    if (
      entrante.dernierMessageLuId == null ||
      entrante.dernierMessageLuId > precedente.dernierMessageLuId
    )
      return entrante;
    return precedente;
  }

  function indexSeparateur(messages, separateur, moiId) {
    if (!Object.prototype.hasOwnProperty.call(separateur, 'premierId')) {
      const index = indexPremierNonLu(messages, separateur.nonLus, moiId);
      separateur.premierId = messages[index]?.id ?? null;
    }
    return messages.findIndex((message) => message.id === separateur.premierId);
  }

  function lecteursJusqua(lecteurs, dateMessage, exclus = [], messageId) {
    return (lecteurs ?? [])
      .filter(
        (lecteur) =>
          statutLecture(
            dateMessage,
            lecteur.luJusqua,
            messageId,
            lecteur.dernierMessageLuId
          ) === 'lu' && !exclus.includes(lecteur.utilisateurId)
      )
      .map((lecteur) => lecteur.nom)
      .filter(Boolean);
  }

  function resumeNoms(noms, max = 3) {
    return { noms: noms.slice(0, max), autres: Math.max(0, noms.length - max) };
  }

  const LIEN =
    /https?:\/\/(?:[^\s<>",]|,(?!https?:\/\/))*[^\s<>".,;:!?)\]}']/giu;
  const compter = (texte, caractere) => texte.split(caractere).length - 1;

  function decouperLiens(texte) {
    const segments = [];
    let suite = 0;
    for (const trouve of texte.matchAll(LIEN)) {
      const debut = trouve.index;
      let url = trouve[0];
      for (;;) {
        const suivant = texte[debut + url.length];
        const ouvrante = suivant === ')' ? '(' : suivant === ']' ? '[' : null;
        if (!ouvrante || compter(url, ouvrante) <= compter(url, suivant)) {
          break;
        }
        url += suivant;
      }
      if (debut > suite) {
        segments.push({ texte: texte.slice(suite, debut), lien: false });
      }
      segments.push({ texte: url, lien: true });
      suite = debut + url.length;
    }
    if (suite < texte.length) {
      segments.push({ texte: texte.slice(suite), lien: false });
    }
    return segments;
  }

  function grilleVocale(nombre, largeur, hauteur, ecart = 10) {
    if (nombre < 1 || largeur <= 0 || hauteur <= 0) {
      return { colonnes: 1, largeur: null };
    }
    let meilleure = { colonnes: 1, largeur: 0 };
    for (let colonnes = 1; colonnes <= nombre; colonnes += 1) {
      const rangees = Math.ceil(nombre / colonnes);
      const l = (largeur - ecart * (colonnes - 1)) / colonnes;
      const h = (hauteur - ecart * (rangees - 1)) / rangees;
      const tuile = Math.floor(Math.min(l, (h * 16) / 9));
      if (tuile > meilleure.largeur) meilleure = { colonnes, largeur: tuile };
    }
    return meilleure;
  }

  function ficheProfil(utilisateur, contexte = {}) {
    const pseudo = utilisateur?.pseudo || '';
    const alias = utilisateur?.alias || '';
    const nom = alias || pseudo;
    const id = utilisateur?.id;
    return {
      nom,
      alias,
      pseudo,
      identifiant: pseudo ? `@${pseudo}` : '',
      initiale: nom.charAt(0).toUpperCase(),
      messagePrive:
        Boolean(id) &&
        id !== contexte.utilisateurActuelId &&
        id !== contexte.conversationAvecId,
    };
  }

  const NOM_ROLE_MODERATEUR = 'Modérateur';

  function cleNomRole(role) {
    if (role.parDefaut) return 'servers.everyoneRole';
    return role.moderateur && role.nom === NOM_ROLE_MODERATEUR
      ? 'channels.roleModerator'
      : null;
  }

  function rolesDuProfil(roles, roleIds, roleAffiche) {
    const ids = roleIds ?? [];
    return {
      statut:
        roleAffiche === 'proprietaire' || roleAffiche === 'admin'
          ? roleAffiche
          : null,
      roles: (roles ?? [])
        .filter((role) => !role.parDefaut && ids.includes(role.id))
        .sort((a, b) => b.position - a.position)
        .map((role) => ({
          id: role.id,
          nom: role.nom,
          cle: cleNomRole(role),
          couleur: role.couleur ?? null,
        })),
    };
  }

  const BITS_SALON = Object.freeze([1, 2, 4]);

  function choixSurcharge(surcharge, bit) {
    if ((surcharge?.refuser ?? 0) & bit) return 'refuser';
    if ((surcharge?.autoriser ?? 0) & bit) return 'autoriser';
    return 'heriter';
  }

  function surchargeDepuisChoix(choix) {
    return BITS_SALON.reduce(
      (total, bit) => ({
        autoriser: total.autoriser | (choix[bit] === 'autoriser' ? bit : 0),
        refuser: total.refuser | (choix[bit] === 'refuser' ? bit : 0),
      }),
      { autoriser: 0, refuser: 0 }
    );
  }

  function ciblesSurcharges(serveur, surcharges) {
    const roles = [...(serveur?.roles ?? [])].sort(
      (a, b) =>
        Number(b.parDefaut) - Number(a.parDefaut) || b.position - a.position
    );
    const parCible = new Map(
      (surcharges ?? []).map((s) => [`${s.type}:${s.cibleId}`, s])
    );
    return [
      ...roles.map((role) => ({
        type: 'role',
        cibleId: role.id,
        role,
        surcharge: parCible.get(`role:${role.id}`) ?? null,
      })),
      ...(surcharges ?? [])
        .filter((s) => s.type === 'membre')
        .map((s) => ({
          type: 'membre',
          cibleId: s.cibleId,
          role: null,
          surcharge: s,
        })),
    ];
  }

  racine.LogiqueInterface = Object.freeze({
    fusionnerHistorique,
    finHistoriqueApresActualisation,
    creerJournalRattrapage,
    comparerChronologie,
    plusRecentMessage,
    relierAuxMessagesAnciens,
    remplacerPlageVerifiee,
    fusionnerAvecMessagesEnAttente,
    contientMessage,
    ajouterMessage,
    remplacerMessage,
    retirerMessage,
    extraitReponse,
    creerReponseEnCours,
    etatReponse,
    estErreurCiteInvalide,
    retirerReponseDuMessage,
    actualiserReponseEnCours,
    auteurInconnuDansMessage,
    contientReponseA,
    marquerReponsesIndisponibles,
    actualiserExtraitsReponses,
    REACTION_PAR_DEFAUT,
    appliquerEtatReaction,
    appliquerEvenementReaction,
    appliquerAuMessage,
    filtrerReactions,
    compterParEmoji,
    reactionsNonAffichees,
    actionDoubleClic,
    actionSurPuce,
    creerVerrouReactions,
    SEUIL_PRES_DU_BAS_PX,
    estPresDuBas,
    garderEnBasAuRedimensionnement,
    doitSuivreNouveauMessage,
    trierConversations,
    SALONS_PAR_DEFAUT,
    cleNomRole,
    MESSAGE_BIENVENUE_ID,
    cleNomSalon,
    cleContenuMessage,
    etiquetteFichiers,
    texteApercu,
    LONGUEUR_MIN_RECHERCHE,
    LONGUEUR_MAX_RECHERCHE,
    peutRechercher,
    pseudoValide,
    extraitAutour,
    decouperSurligne,
    plierRecherche,
    indexPremierNonLu,
    indexSeparateur,
    fusionnerLecture,
    statutLecture,
    lecteursJusqua,
    resumeNoms,
    ficheProfil,
    rolesDuProfil,
    BITS_SALON,
    choixSurcharge,
    surchargeDepuisChoix,
    ciblesSurcharges,
    grilleVocale,
    decouperLiens,
  });
})(globalThis);
