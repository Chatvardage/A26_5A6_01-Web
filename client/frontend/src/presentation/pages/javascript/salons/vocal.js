const elVocal = {
  main: document.querySelector('#main'),
  panneau: document.querySelector('#vocal-panel'),
  scene: document.querySelector('#vocal-stage'),
  accueil: document.querySelector('#vocal-welcome'),
  accueilNom: document.querySelector('#vocal-welcome-name'),
  statut: document.querySelector('#vocal-status'),
  audio: document.querySelector('#vocal-audio'),
  rejoindre: document.querySelector('#vocal-join'),
  controles: document.querySelector('#vocal-controls'),
  micro: document.querySelector('#vocal-mic'),
  sourdine: document.querySelector('#vocal-deafen'),
  camera: document.querySelector('#vocal-camera'),
  ecran: document.querySelector('#vocal-screen'),
  quitter: document.querySelector('#vocal-leave'),
  chat: document.querySelector('#vocal-chat-toggle'),
  pleinEcran: document.querySelector('#vocal-fullscreen'),
  chiffrement: document.querySelector('#vocal-e2ee'),
  barre: document.querySelector('#vocal-bar'),
  barreSalon: document.querySelector('#vocal-bar-channel'),
  barreServeur: document.querySelector('#vocal-bar-server'),
  barreQuitter: document.querySelector('#vocal-bar-leave'),
  barreCamera: document.querySelector('#vocal-bar-camera'),
  barreEcran: document.querySelector('#vocal-bar-screen'),
  barreMicro: document.querySelector('#vocal-bar-mic'),
  barreSourdine: document.querySelector('#vocal-bar-deafen'),
  utilisateurMicro: document.querySelector('#user-mic'),
  utilisateurSourdine: document.querySelector('#user-deafen'),
};

const QUALITES_ECRAN = {
  720: { largeur: 1280, hauteur: 720, debit: 2_500_000 },
  1080: { largeur: 1920, hauteur: 1080, debit: 4_500_000 },
  source: { largeur: 3840, hauteur: 2160, debit: 8_000_000 },
};
const IMAGES_PAR_SECONDE = [15, 30, 60];
const CLEF_VOLUMES_VOCAUX = 'chatvardage:volumes-vocaux';
const SUJET_CLES_VOCALES = 'chatvardage-cles';
const TAILLE_TROUSSEAU_VOCAL = 16;
const ATTENTES_RELANCE_CLES_MS = [1000, 3000, 10000, 30000];
const DELAI_ILLISIBLE_MS = 2000;
const OUBLI_ILLISIBLE_MS = 4000;
const CHEMIN_WORKER_CHIFFREMENT =
  '../../../node_modules/livekit-client/dist/livekit-client.e2ee.worker.js';

const SONS_VOCAUX = {
  rejoindre: {
    volume: 0.12,
    notes: [
      [523, 0, 0.12],
      [784, 0.1, 0.18],
    ],
  },
  quitter: {
    volume: 0.12,
    notes: [
      [784, 0, 0.12],
      [523, 0.1, 0.18],
    ],
  },
  arrivee: {
    volume: 0.07,
    notes: [
      [660, 0, 0.1],
      [880, 0.08, 0.14],
    ],
  },
  depart: {
    volume: 0.07,
    notes: [
      [880, 0, 0.1],
      [660, 0.08, 0.14],
    ],
  },
  microCoupe: {
    volume: 0.08,
    notes: [
      [440, 0, 0.07],
      [330, 0.06, 0.1],
    ],
  },
  microActif: {
    volume: 0.08,
    notes: [
      [330, 0, 0.07],
      [440, 0.06, 0.1],
    ],
  },
  sourdine: {
    volume: 0.08,
    notes: [
      [392, 0, 0.09],
      [262, 0.08, 0.14],
    ],
  },
  sourdineFin: {
    volume: 0.08,
    notes: [
      [262, 0, 0.09],
      [392, 0.08, 0.14],
    ],
  },
};

const ICONES_VOCALES = {
  micro:
    'M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3Z M19 11a7 7 0 0 1-14 0 M12 18v3',
  microCoupe:
    'M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3Z M19 11a7 7 0 0 1-14 0 M12 18v3 M4 4l16 16',
  casque:
    'M4 16v-4a8 8 0 0 1 16 0v4 M4 15h3v6H5a1 1 0 0 1-1-1Z M20 15h-3v6h2a1 1 0 0 0 1-1Z',
  casqueCoupe:
    'M4 16v-4a8 8 0 0 1 16 0v4 M4 15h3v6H5a1 1 0 0 1-1-1Z M20 15h-3v6h2a1 1 0 0 0 1-1Z M4 4l16 16',
  camera: 'M3 7h12v10H3Z M15 11l6-4v10l-6-4',
  cameraCoupee: 'M3 7h12v10H3Z M15 11l6-4v10l-6-4 M3 4l18 16',
  ecran: 'M3 4h18v12H3Z M8 20h8 M12 16v4 M9 11l3-3 3 3 M12 8v5',
  raccrocher:
    'M3 14.5c5-4 13-4 18 0l-1.8 2.8-3.6-1.3v-2.6c-2.4-.8-4.8-.8-7.2 0V16l-3.6 1.3Z',
  pleinEcran: 'M4 9V4h5 M20 9V4h-5 M4 15v5h5 M20 15v5h-5',
  chat: 'M4 5h16v11H10l-6 4Z',
  hautParleur:
    'M4 9h4l5-4v14l-5-4H4Z M16 9a4 4 0 0 1 0 6 M18.5 6.5a8 8 0 0 1 0 11',
  hautParleurCoupe: 'M4 9h4l5-4v14l-5-4H4Z M16 9l5 6 M21 9l-5 6',
  signal: 'M5 19v-3 M10 19v-7 M15 19V8 M20 19V4',
};

const vocal = {
  salle: null,
  salonId: null,
  serveurId: null,
  nomSalon: '',
  nomServeur: '',
  peutParler: false,
  connexionEnCours: false,
  salonEnConnexion: null,
  salonDemande: null,
  cleStatut: null,
  elementsPistes: new Map(),
  microCoupe: false,
  sourdine: false,
  regardes: new Set(),
  focus: null,
  chatOuvert: false,
  contexteAudio: null,
  menu: null,
  menuOrigine: null,
  chiffrement: null,
  processeurGain: null,
  presence: {},
  presenceServeurId: null,
  minuteriePresence: null,
};

const INTERVALLE_PRESENCE_MS = 5000;

async function rafraichirPresenceVocale() {
  const serveurId = etat.serveurActif?.id ?? null;
  vocal.presenceServeurId = serveurId;
  if (!serveurId || !etat.salons.some((salon) => salon.vocal)) {
    vocal.presence = {};
    afficherParticipantsBarreLaterale();
    return;
  }
  const presence = await window.electronAPI
    .obtenirPresenceVocale(serveurId)
    .catch(() => null);
  if (!presence || etat.serveurActif?.id !== serveurId) return;
  vocal.presence = presence;
  afficherParticipantsBarreLaterale();
}

function suivrePresenceVocale() {
  if (!vocal.minuteriePresence) {
    vocal.minuteriePresence = setInterval(
      rafraichirPresenceVocale,
      INTERVALLE_PRESENCE_MS
    );
  }
  if (vocal.presenceServeurId !== (etat.serveurActif?.id ?? null)) {
    rafraichirPresenceVocale();
  }
}

function nouvelEtatChiffrement(fournisseur) {
  return {
    fournisseur,
    cle: null,
    source: null,
    demandeA: null,
    enveloppes: new Map(),
    relances: 0,
    minuterieRelance: null,
    servis: new Set(),
    erreurs: new Map(),
    nonChiffres: new Set(),
    file: Promise.resolve(),
  };
}

function creerFournisseurClesVocal(bibliotheque) {
  class FournisseurClesSalon extends bibliotheque.BaseKeyProvider {
    constructor() {
      super({
        sharedKey: true,
        ratchetWindowSize: 0,
        failureTolerance: -1,
        keyringSize: TAILLE_TROUSSEAU_VOCAL,
      });
    }

    async definirCle(cleBase64, index) {
      const materiel =
        await bibliotheque.createKeyMaterialFromString(cleBase64);
      this.onSetEncryptionKey(materiel, undefined, index);
    }
  }
  return new FournisseurClesSalon();
}

function nouvelleCleVocale(indexPrecedent) {
  const octets = crypto.getRandomValues(new Uint8Array(32));
  return {
    index:
      indexPrecedent === undefined
        ? 0
        : (indexPrecedent + 1) % TAILLE_TROUSSEAU_VOCAL,
    cle: btoa(String.fromCharCode(...octets)),
  };
}

function enFileChiffrement(action) {
  const chiffrement = vocal.chiffrement;
  if (!chiffrement) return Promise.resolve();
  chiffrement.file = chiffrement.file
    .then(() => (vocal.chiffrement === chiffrement ? action() : undefined))
    .catch(() => undefined);
  return chiffrement.file;
}

function participantsAvecCle() {
  return participantsVocaux().filter(
    (participant) => typeof participant.attributes?.cleAppareil === 'string'
  );
}

function distributeurVocal() {
  const moment = (participant) => {
    const date = participant.joinedAt?.getTime?.();
    return Number.isFinite(date) ? date : Number.POSITIVE_INFINITY;
  };
  return (
    participantsAvecCle().sort(
      (a, b) =>
        moment(a) - moment(b) ||
        String(a.identity).localeCompare(String(b.identity))
    )[0] ?? null
  );
}

function estDistributeurVocal() {
  const local = vocal.salle?.localParticipant;
  return Boolean(local) && distributeurVocal() === local;
}

async function appliquerCleVocale(cleSalon, source) {
  const chiffrement = vocal.chiffrement;
  if (!chiffrement) return;
  await chiffrement.fournisseur.definirCle(cleSalon.cle, cleSalon.index);
  chiffrement.cle = cleSalon;
  chiffrement.source = source;
  for (const participant of vocal.salle?.remoteParticipants.values() ?? []) {
    abonnerParticipant(participant);
  }
  afficherVocal();
}

function publierMessageCles(message, identites) {
  return vocal.salle.localParticipant.publishData(
    new TextEncoder().encode(JSON.stringify(message)),
    {
      reliable: true,
      topic: SUJET_CLES_VOCALES,
      destinationIdentities: identites,
    }
  );
}

async function envoyerCleVocale(participants) {
  const chiffrement = vocal.chiffrement;
  const salle = vocal.salle;
  if (!chiffrement?.cle || !salle) return;
  const destinataires = participants
    .filter((participant) => !estLocal(participant))
    .map((participant) => ({
      idUtilisateur: participant.identity,
      cle: participant.attributes?.cleAppareil,
    }))
    .filter((appareil) => typeof appareil.cle === 'string');
  if (destinataires.length === 0) return;
  const { contenu, refuses } = await window.electronAPI.scellerCleSalon({
    salonId: vocal.salonId,
    cleSalon: chiffrement.cle,
    destinataires,
  });
  const servis = destinataires
    .map((appareil) => appareil.idUtilisateur)
    .filter((identite) => !refuses.includes(identite));
  if (!contenu || servis.length === 0) return;
  await publierMessageCles({ v: 1, s: vocal.salonId, contenu }, servis);
  for (const identite of servis) chiffrement.servis.add(identite);
}

async function synchroniserCleVocale() {
  const chiffrement = vocal.chiffrement;
  const distributeur = distributeurVocal();
  if (!chiffrement || !distributeur || estLocal(distributeur)) return;
  const enveloppe = chiffrement.enveloppes.get(distributeur.identity);
  chiffrement.enveloppes.clear();
  if (enveloppe) await ouvrirEnveloppeVocale(enveloppe, distributeur);
  if (
    chiffrement.source === distributeur.identity ||
    chiffrement.demandeA === distributeur.identity
  ) {
    return;
  }
  chiffrement.demandeA = distributeur.identity;
  planifierRelanceCles();
  await publierMessageCles({ v: 1, s: vocal.salonId, demande: true }, [
    distributeur.identity,
  ]);
}

function planifierRelanceCles() {
  const chiffrement = vocal.chiffrement;
  if (!chiffrement || chiffrement.minuterieRelance) return;
  const attente = ATTENTES_RELANCE_CLES_MS[chiffrement.relances];
  if (attente === undefined) return;
  chiffrement.relances += 1;
  chiffrement.minuterieRelance = setTimeout(() => {
    chiffrement.minuterieRelance = null;
    if (vocal.chiffrement !== chiffrement) return;
    chiffrement.demandeA = null;
    servirNouveauxParticipants();
  }, attente);
}

async function envoyerCleVocaleOuRelancer(participants) {
  try {
    await envoyerCleVocale(participants);
    vocal.chiffrement.relances = 0;
  } catch {
    planifierRelanceCles();
  }
}

function servirNouveauxParticipants() {
  return enFileChiffrement(async () => {
    if (!estDistributeurVocal()) {
      await synchroniserCleVocale().catch(() => planifierRelanceCles());
      return;
    }
    if (!vocal.chiffrement?.cle) {
      await renouvelerCleVocale();
      return;
    }
    const attente = participantsAvecCle().filter(
      (participant) =>
        !estLocal(participant) &&
        !vocal.chiffrement.servis.has(participant.identity)
    );
    if (attente.length) await envoyerCleVocaleOuRelancer(attente);
  });
}

function faireTournerCleVocale() {
  return enFileChiffrement(async () => {
    if (!estDistributeurVocal()) {
      await synchroniserCleVocale().catch(() => planifierRelanceCles());
      return;
    }
    await renouvelerCleVocale();
  });
}

async function renouvelerCleVocale() {
  const cleSalon = nouvelleCleVocale(vocal.chiffrement.cle?.index);
  vocal.chiffrement.cle = cleSalon;
  vocal.chiffrement.servis.clear();
  await appliquerCleVocale(cleSalon, vocal.salle.localParticipant.identity);
  await envoyerCleVocaleOuRelancer(participantsAvecCle());
}

async function ouvrirEnveloppeVocale(message, participant) {
  const cleSalon = await window.electronAPI.ouvrirCleSalon({
    salonId: vocal.salonId,
    contenu: message.contenu,
    emetteurId: participant.identity,
  });
  if (!cleSalon) return;
  vocal.chiffrement.relances = 0;
  const actuelle = vocal.chiffrement?.cle;
  if (actuelle?.index === cleSalon.index && actuelle.cle === cleSalon.cle) {
    vocal.chiffrement.source = participant.identity;
    return;
  }
  await appliquerCleVocale(cleSalon, participant.identity);
}

function recevoirCleVocale(charge, participant, _type, sujet) {
  if (sujet !== SUJET_CLES_VOCALES || !participant) return undefined;
  return enFileChiffrement(async () => {
    let message;
    try {
      message = JSON.parse(new TextDecoder().decode(charge));
    } catch {
      return;
    }
    if (message?.v !== 1 || message.s !== vocal.salonId) return;
    if (message.demande === true) {
      if (!estDistributeurVocal()) return;
      vocal.chiffrement.servis.delete(participant.identity);
      await envoyerCleVocaleOuRelancer([participant]);
      return;
    }
    if (participant !== distributeurVocal()) {
      vocal.chiffrement.enveloppes.set(participant.identity, message);
      return;
    }
    await ouvrirEnveloppeVocale(message, participant);
  });
}

function ecouterChiffrementVocal(salle, Evenement) {
  salle.on(Evenement.DataReceived, recevoirCleVocale);
  salle.on(Evenement.ParticipantConnected, servirNouveauxParticipants);
  salle.on(Evenement.ParticipantAttributesChanged, servirNouveauxParticipants);
  salle.on(Evenement.ParticipantDisconnected, (participant) => {
    const erreur = vocal.chiffrement?.erreurs.get(participant?.identity);
    if (erreur) clearTimeout(erreur.oubli);
    vocal.chiffrement?.erreurs.delete(participant?.identity);
    vocal.chiffrement?.nonChiffres.delete(participant?.identity);
    faireTournerCleVocale();
  });
  salle.on(Evenement.EncryptionError, signalerErreurChiffrement);
  salle.on(
    Evenement.ParticipantEncryptionStatusChanged,
    (chiffre, participant) => {
      if (!vocal.chiffrement || !participant || estLocal(participant)) return;
      if (chiffre || participant.trackPublications.size === 0) {
        vocal.chiffrement.nonChiffres.delete(participant.identity);
      } else {
        vocal.chiffrement.nonChiffres.add(participant.identity);
      }
      afficherVocal();
    }
  );
}

async function preparerChiffrementVocal(salle) {
  const cleAppareil = await window.electronAPI.cleAppareilVocal();
  await salle.localParticipant.setAttributes({ cleAppareil });
  await salle.setE2EEEnabled(true);
  if (participantsAvecCle().length === 1) {
    await faireTournerCleVocale();
  } else {
    await servirNouveauxParticipants();
  }
}

function bibliothequeVocale() {
  return window.LivekitClient ?? null;
}

function sourcesVocales() {
  return bibliothequeVocale()?.Track?.Source ?? {};
}

const LIBELLES_ETAT_VOCAL = {
  microCoupe: 'voice.stateMuted',
  casqueCoupe: 'voice.stateDeafened',
  hautParleurCoupe: 'voice.stateMutedForMe',
};

function iconeEtatVocal(nom) {
  const icone = iconeVocale(nom);
  icone.removeAttribute('aria-hidden');
  icone.setAttribute('role', 'img');
  icone.setAttribute('aria-label', t(LIBELLES_ETAT_VOCAL[nom]));
  return icone;
}

function iconeVocale(nom) {
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', '20');
  svg.setAttribute('height', '20');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  svg.setAttribute('class', `icone-vocale icone-${nom}`);
  const chemin = document.createElementNS(NS, 'path');
  chemin.setAttribute('d', ICONES_VOCALES[nom]);
  if (nom === 'raccrocher') {
    chemin.setAttribute('fill', 'currentColor');
  } else {
    chemin.setAttribute('fill', 'none');
    chemin.setAttribute('stroke', 'currentColor');
    chemin.setAttribute('stroke-width', '2');
    chemin.setAttribute('stroke-linecap', 'round');
    chemin.setAttribute('stroke-linejoin', 'round');
  }
  svg.appendChild(chemin);
  return svg;
}

function remplirBoutonVocal(bouton, { icone, cleTitre, actif = false }) {
  if (!bouton) return;
  bouton.replaceChildren(iconeVocale(icone));
  bouton.title = t(cleTitre);
  bouton.setAttribute('aria-label', t(cleTitre));
  bouton.classList.toggle('actif', actif);
}

function connecteIci(salon = salonActif()) {
  return Boolean(vocal.salle) && vocal.salonId === salon?.id;
}

function participantsVocaux() {
  if (!vocal.salle) return [];
  return [
    vocal.salle.localParticipant,
    ...vocal.salle.remoteParticipants.values(),
  ];
}

function estLocal(participant) {
  return participant === vocal.salle?.localParticipant;
}

function utilisateurVocal(participant) {
  return (
    etat.utilisateurs.find(
      (utilisateur) => utilisateur.id === participant.identity
    ) ?? null
  );
}

function nomParticipantVocal(participant) {
  const connu = utilisateurVocal(participant);
  return connu?.alias || connu?.pseudo || participant.name || '?';
}

function enSourdine(participant) {
  if (estLocal(participant)) return vocal.sourdine;
  return participant.attributes?.sourdine === '1';
}

function publicationDe(participant, source) {
  for (const publication of participant.trackPublications.values()) {
    if (publication.source === source) return publication;
  }
  return null;
}

function pisteVisible(publication) {
  return publication?.track && !publication.isMuted ? publication.track : null;
}

function elementVideo(piste) {
  const cle = piste.sid ?? piste;
  let element = vocal.elementsPistes.get(cle);
  if (!element) {
    element = piste.attach();
    element.classList.add('vocal-video');
    vocal.elementsPistes.set(cle, element);
  }
  return element;
}

function creerAvatarVocal(participant, classe = 'vocal-avatar') {
  const nom = nomParticipantVocal(participant);
  const avatar = creerEl('div', {
    classe: `avatar ${classe}`,
    texte: nom.slice(0, 1).toUpperCase(),
  });
  ChatUiShared.remplirAvatar?.(avatar, utilisateurVocal(participant)?.avatar);
  return avatar;
}

function etatSonParticipant(participant) {
  if (!estLocal(participant) && reglageVolume(participant.identity).muet) {
    return 'hautParleurCoupe';
  }
  if (enSourdine(participant)) return 'casqueCoupe';
  return participant.isMicrophoneEnabled ? null : 'microCoupe';
}

function nomAccessibleParticipant(participant, nom) {
  const etat = etatSonParticipant(participant);
  return etat ? `${nom}, ${t(LIBELLES_ETAT_VOCAL[etat])}` : nom;
}

function etiquetteParticipant(participant, suffixe = '') {
  const etiquette = creerEl('span', { classe: 'vocal-tile-name' });
  const etat = etatSonParticipant(participant);
  if (etat) etiquette.append(iconeEtatVocal(etat));
  etiquette.append(
    document.createTextNode(nomParticipantVocal(participant) + suffixe)
  );
  return etiquette;
}

function tuilesVocales() {
  const Source = sourcesVocales();
  const tuiles = [];
  for (const participant of participantsVocaux()) {
    const ecran = publicationDe(participant, Source.ScreenShare);
    if (ecran) {
      tuiles.push({ cle: `ecran:${participant.identity}`, participant, ecran });
    }
    tuiles.push({ cle: `cam:${participant.identity}`, participant });
  }
  return tuiles;
}

function regardeEcran(participant) {
  return estLocal(participant) || vocal.regardes.has(participant.identity);
}

function creerBoutonTuile(icone, cleTitre, action) {
  const bouton = creerEl('button', {
    classe: 'vocal-tile-action',
    attrs: { type: 'button' },
  });
  remplirBoutonVocal(bouton, { icone, cleTitre });
  bouton.addEventListener('click', (evenement) => {
    evenement.stopPropagation();
    action(bouton);
  });
  return bouton;
}

function estIllisible(identite) {
  const erreur = vocal.chiffrement?.erreurs.get(identite);
  return Boolean(erreur) && Date.now() - erreur.debut >= DELAI_ILLISIBLE_MS;
}

function voileIllisible(participant) {
  const cle = vocal.chiffrement?.nonChiffres.has(participant.identity)
    ? 'voice.e2eeNotEncrypted'
    : estIllisible(participant.identity)
      ? 'voice.e2eeUndecryptable'
      : null;
  return cle
    ? creerEl('div', { classe: 'vocal-illisible', texte: t(cle) })
    : null;
}

function signalerErreurChiffrement(_erreur, participant) {
  const chiffrement = vocal.chiffrement;
  if (!chiffrement || !participant || estLocal(participant)) return;
  const identite = participant.identity;
  const existante = chiffrement.erreurs.get(identite);
  if (existante) clearTimeout(existante.oubli);
  const debut = existante?.debut ?? Date.now();
  chiffrement.erreurs.set(identite, {
    debut,
    oubli: setTimeout(() => {
      chiffrement.erreurs.delete(identite);
      afficherVocal();
    }, OUBLI_ILLISIBLE_MS),
  });
  if (!existante) setTimeout(afficherVocal, DELAI_ILLISIBLE_MS);
  else afficherVocal();
}

function creerTuileVocale({ cle, participant, ecran }) {
  const tuile = creerEl('div', {
    classe: 'vocal-tile',
    dataset: { cle },
  });
  const nom = nomParticipantVocal(participant);
  tuile.tabIndex = 0;
  tuile.setAttribute('role', 'button');
  tuile.setAttribute('aria-pressed', String(vocal.focus === cle));
  tuile.setAttribute(
    'aria-label',
    ecran
      ? `${t('voice.live')} · ${nom}`
      : nomAccessibleParticipant(participant, nom)
  );
  const basculer = () => {
    vocal.focus = vocal.focus === cle ? null : cle;
    afficherVocal();
  };
  tuile.addEventListener('click', basculer);
  tuile.addEventListener('keydown', (evenement) => {
    if (evenement.target !== tuile) return;
    if (evenement.key !== 'Enter' && evenement.key !== ' ') return;
    evenement.preventDefault();
    basculer();
  });
  tuile.addEventListener('contextmenu', (evenement) =>
    ouvrirMenuVocal(evenement, participant)
  );

  if (ecran) {
    tuile.classList.add('ecran');
    const piste = regardeEcran(participant) ? pisteVisible(ecran) : null;
    const actions = creerEl('div', { classe: 'vocal-tile-actions' });
    if (piste) {
      tuile.append(elementVideo(piste));
      actions.append(
        creerBoutonTuile('pleinEcran', 'voice.fullscreen', () =>
          tuile.requestFullscreen?.()
        )
      );
      if (!estLocal(participant)) {
        const arreter = creerEl('button', {
          classe: 'vocal-tile-text-action',
          texte: t('voice.stopWatching'),
          attrs: { type: 'button' },
        });
        arreter.addEventListener('click', (evenement) => {
          evenement.stopPropagation();
          arreterDeRegarder(participant.identity);
        });
        actions.append(arreter);
      }
    } else {
      const regarder = creerEl('button', {
        classe: 'primary-button vocal-watch',
        texte: t('voice.watchStream'),
        attrs: { type: 'button' },
      });
      regarder.addEventListener('click', (evenement) => {
        evenement.stopPropagation();
        regarderEcran(participant.identity);
      });
      tuile.append(
        creerEl('div', {
          classe: 'vocal-tile-apercu',
          enfants: [creerAvatarVocal(participant), regarder],
        })
      );
    }
    tuile.append(
      creerEl('span', { classe: 'vocal-live', texte: t('voice.live') }),
      etiquetteParticipant(participant),
      actions
    );
    const voile = voileIllisible(participant);
    if (voile) tuile.append(voile);
    return tuile;
  }

  const camera = pisteVisible(
    publicationDe(participant, sourcesVocales().Camera)
  );
  tuile.classList.toggle('parle', Boolean(participant.isSpeaking));
  tuile.append(
    camera ? elementVideo(camera) : creerAvatarVocal(participant),
    etiquetteParticipant(participant)
  );
  const voile = voileIllisible(participant);
  if (voile) tuile.append(voile);
  return tuile;
}

function afficherScene() {
  const actif = document.activeElement;
  const cleActive = actif?.classList?.contains('vocal-tile')
    ? actif.dataset.cle
    : null;
  dessinerScene();
  if (cleActive === null) return;
  [...elVocal.scene.querySelectorAll('.vocal-tile')]
    .find((tuile) => tuile.dataset.cle === cleActive)
    ?.focus();
}

function dessinerScene() {
  const tuiles = tuilesVocales();
  if (vocal.focus && !tuiles.some((tuile) => tuile.cle === vocal.focus)) {
    vocal.focus = null;
  }
  elVocal.scene.classList.toggle('focus', Boolean(vocal.focus));
  if (vocal.focus) {
    const principale = tuiles.find((tuile) => tuile.cle === vocal.focus);
    const autres = tuiles.filter((tuile) => tuile.cle !== vocal.focus);
    const principal = creerEl('div', {
      classe: 'vocal-focus-principal',
      enfants: [creerTuileVocale(principale)],
    });
    elVocal.scene.replaceChildren(
      ...(autres.length
        ? [
            principal,
            creerEl('div', {
              classe: 'vocal-bande',
              enfants: autres.map(creerTuileVocale),
            }),
          ]
        : [principal])
    );
    elVocal.scene.lastElementChild?.classList.toggle(
      'vide',
      autres.length === 0
    );
    return;
  }
  elVocal.scene.replaceChildren(
    creerEl('div', {
      classe: 'vocal-grille',
      enfants: tuiles.map(creerTuileVocale),
    })
  );
  ajusterColonnesVocales(tuiles.length);
}

function ajusterColonnesVocales(
  nombre = elVocal.scene.querySelector('.vocal-grille')?.childElementCount ?? 0
) {
  const style = getComputedStyle(elVocal.scene);
  const largeur =
    elVocal.scene.clientWidth -
    parseFloat(style.paddingLeft) -
    parseFloat(style.paddingRight);
  const hauteur =
    elVocal.scene.clientHeight -
    parseFloat(style.paddingTop) -
    parseFloat(style.paddingBottom);
  const grille = window.LogiqueInterface.grilleVocale(nombre, largeur, hauteur);
  elVocal.scene.style.setProperty('--colonnes', String(grille.colonnes));
  if (grille.largeur) {
    elVocal.scene.style.setProperty('--largeur-tuile', `${grille.largeur}px`);
  } else {
    elVocal.scene.style.removeProperty('--largeur-tuile');
  }
  centrerDerniereRangee(grille.colonnes);
}

function centrerDerniereRangee(colonnes) {
  const tuiles = [
    ...(elVocal.scene.querySelector('.vocal-grille')?.children ?? []),
  ];
  const reste = tuiles.length % colonnes;
  tuiles.forEach((tuile, rang) => {
    tuile.style.gridColumnStart =
      reste && rang === tuiles.length - reste
        ? String(colonnes - reste + 1)
        : '';
  });
}

if ('ResizeObserver' in window) {
  new ResizeObserver(() => ajusterColonnesVocales()).observe(elVocal.scene);
}

function afficherControles() {
  const local = vocal.salle?.localParticipant;
  const microActif = !vocal.microCoupe && !vocal.sourdine;
  for (const bouton of [
    elVocal.micro,
    elVocal.utilisateurMicro,
    elVocal.barreMicro,
  ]) {
    remplirBoutonVocal(bouton, {
      icone: microActif ? 'micro' : 'microCoupe',
      cleTitre: microActif ? 'voice.mute' : 'voice.unmute',
      actif: !microActif,
    });
  }
  for (const bouton of [
    elVocal.sourdine,
    elVocal.utilisateurSourdine,
    elVocal.barreSourdine,
  ]) {
    remplirBoutonVocal(bouton, {
      icone: vocal.sourdine ? 'casqueCoupe' : 'casque',
      cleTitre: vocal.sourdine ? 'voice.undeafen' : 'voice.deafen',
      actif: vocal.sourdine,
    });
  }
  const cameraActive = Boolean(local?.isCameraEnabled);
  for (const bouton of [elVocal.camera, elVocal.barreCamera]) {
    remplirBoutonVocal(bouton, {
      icone: cameraActive ? 'camera' : 'cameraCoupee',
      cleTitre: cameraActive ? 'voice.cameraOff' : 'voice.cameraOn',
      actif: cameraActive,
    });
    if (bouton) bouton.disabled = !vocal.peutParler;
  }
  window.FiltresAppel?.actualiser(vocal.salle, vocal.peutParler);
  const partage = Boolean(local?.isScreenShareEnabled);
  for (const bouton of [elVocal.ecran, elVocal.barreEcran]) {
    remplirBoutonVocal(bouton, {
      icone: 'ecran',
      cleTitre: partage ? 'voice.stopShare' : 'voice.shareScreen',
      actif: partage,
    });
    if (bouton) bouton.disabled = !vocal.peutParler;
  }
  if (elVocal.micro) elVocal.micro.disabled = !vocal.peutParler;
  remplirBoutonVocal(elVocal.quitter, {
    icone: 'raccrocher',
    cleTitre: 'voice.leave',
  });
  remplirBoutonVocal(elVocal.barreQuitter, {
    icone: 'raccrocher',
    cleTitre: 'voice.leave',
  });
  remplirBoutonVocal(elVocal.chat, {
    icone: 'chat',
    cleTitre: vocal.chatOuvert ? 'voice.hideChat' : 'voice.showChat',
    actif: vocal.chatOuvert,
  });
  remplirBoutonVocal(elVocal.pleinEcran, {
    icone: 'pleinEcran',
    cleTitre: 'voice.fullscreen',
  });
}

function creerItemPresence(salonId, present) {
  const participant = { identity: present.utilisateurId, name: present.nom };
  const item = creerEl('li', {
    enfants: [
      creerAvatarVocal(participant, 'vocal-avatar-mini'),
      creerEl('span', {
        classe: 'vocal-participant-nom',
        texte: nomParticipantVocal(participant),
      }),
    ],
  });
  if (present.enDirect) {
    const live = creerEl('button', {
      classe: 'vocal-live',
      texte: t('voice.live'),
      attrs: { type: 'button', title: t('voice.watchStream') },
      dataset: {
        cleFocus: `live:${salonId}:${present.utilisateurId}`,
        cleRepli: `salon:${salonId}`,
      },
    });
    live.addEventListener('click', async () => {
      const salon = etat.salons.find((candidat) => candidat.id === salonId);
      if (!salon) return;
      salonActifId = salonId;
      afficherTout();
      await rejoindreVocal(salon);
      if (vocal.salonId === salonId) regarderEcran(present.utilisateurId);
    });
    item.append(live);
  }
  if (present.sourdine) item.append(iconeEtatVocal('casqueCoupe'));
  else if (present.microCoupe) item.append(iconeEtatVocal('microCoupe'));
  return item;
}

function afficherParticipantsBarreLaterale() {
  ChatUiShared.garderFocus(el.salons, remplirParticipantsBarreLaterale);
}

function remplirParticipantsBarreLaterale() {
  for (const liste of document.querySelectorAll('.vocal-participants')) {
    const salonId = liste.dataset.salonId;
    if (!vocal.salle || salonId !== vocal.salonId) {
      liste.replaceChildren(
        ...(vocal.presence[salonId] ?? []).map((present) =>
          creerItemPresence(salonId, present)
        )
      );
      continue;
    }
    liste.replaceChildren(
      ...participantsVocaux().map((participant) => {
        const avatar = creerAvatarVocal(participant, 'vocal-avatar-mini');
        avatar.classList.toggle('parle', Boolean(participant.isSpeaking));
        const item = creerEl('li', {
          enfants: [
            avatar,
            creerEl('span', {
              classe: 'vocal-participant-nom',
              texte: nomParticipantVocal(participant),
            }),
          ],
        });
        if (publicationDe(participant, sourcesVocales().ScreenShare)) {
          const live = creerEl('button', {
            classe: 'vocal-live',
            texte: t('voice.live'),
            attrs: { type: 'button', title: t('voice.watchStream') },
            dataset: {
              cleFocus: `live:${salonId}:${participant.identity}`,
              cleRepli: estLocal(participant)
                ? `salon:${salonId}`
                : `participant:${salonId}:${participant.identity}`,
            },
          });
          live.addEventListener('click', () => {
            salonActifId = vocal.salonId;
            if (!estLocal(participant)) regarderEcran(participant.identity);
            afficherTout();
          });
          item.append(live);
        }
        const etat = etatSonParticipant(participant);
        if (!estLocal(participant)) {
          item.tabIndex = 0;
          item.dataset.cleFocus = `participant:${salonId}:${participant.identity}`;
          item.setAttribute(
            'aria-label',
            nomAccessibleParticipant(
              participant,
              nomParticipantVocal(participant)
            )
          );
        }
        item.addEventListener('contextmenu', (evenement) =>
          ouvrirMenuVocal(evenement, participant)
        );
        if (etat) item.append(iconeEtatVocal(etat));
        return item;
      })
    );
  }
}

function afficherVocal() {
  if (!elVocal.panneau) return;
  suivrePresenceVocale();
  const salon = salonActif();
  const ici = connecteIci(salon);
  elVocal.panneau.hidden = !salon?.vocal;
  elVocal.main?.classList.toggle('vocal-actif', Boolean(salon?.vocal));
  elVocal.main?.classList.toggle(
    'vocal-chat',
    Boolean(salon?.vocal) && vocal.chatOuvert
  );

  elVocal.accueil.hidden = ici;
  elVocal.scene.hidden = !ici;
  elVocal.controles.hidden = !ici;
  elVocal.accueilNom.textContent = salon?.vocal ? nomSalon(salon) : '';
  elVocal.rejoindre.disabled = vocal.connexionEnCours;
  elVocal.rejoindre.textContent = t(
    vocal.connexionEnCours ? 'voice.connecting' : 'voice.join'
  );

  const cleStatut = !ici
    ? (vocal.cleStatut ?? 'voice.notJoined')
    : vocal.peutParler
      ? null
      : 'voice.listenOnly';
  elVocal.statut.hidden = !cleStatut;
  elVocal.statut.textContent = cleStatut ? t(cleStatut) : '';

  if (ici) afficherScene();
  else elVocal.scene.replaceChildren();
  const pret = Boolean(vocal.chiffrement?.cle);
  elVocal.chiffrement.hidden = !ici;
  elVocal.chiffrement.classList.toggle('pret', pret);
  elVocal.chiffrement.textContent = ici
    ? t(pret ? 'voice.e2eeActive' : 'voice.e2eeWaiting')
    : '';
  afficherControles();
  afficherParticipantsBarreLaterale();

  elVocal.barre.hidden = !vocal.salle;
  reserverPlaceBarreVocale();
  if (vocal.salle) {
    elVocal.barreSalon.textContent = vocal.nomSalon;
    elVocal.barreServeur.textContent = vocal.nomServeur;
  }
}

function jouerSonVocal(nom) {
  const son = SONS_VOCAUX[nom];
  const ContexteAudio = window.AudioContext ?? window.webkitAudioContext;
  if (!son || !ContexteAudio) return;
  if (vocal.sourdine && nom !== 'sourdine' && nom !== 'sourdineFin') return;
  try {
    vocal.contexteAudio ??= new ContexteAudio();
    const contexte = vocal.contexteAudio;
    const debut = contexte.currentTime;
    for (const [frequence, decalage, duree] of son.notes) {
      const oscillateur = contexte.createOscillator();
      const gain = contexte.createGain();
      oscillateur.type = 'sine';
      oscillateur.frequency.value = frequence;
      gain.gain.setValueAtTime(0, debut + decalage);
      gain.gain.linearRampToValueAtTime(son.volume, debut + decalage + 0.015);
      gain.gain.linearRampToValueAtTime(0, debut + decalage + duree);
      oscillateur.connect(gain).connect(contexte.destination);
      oscillateur.start(debut + decalage);
      oscillateur.stop(debut + decalage + duree + 0.02);
    }
  } catch {
    vocal.contexteAudio = null;
  }
}

function lireVolumesVocaux() {
  try {
    const brut = JSON.parse(localStorage.getItem(CLEF_VOLUMES_VOCAUX) ?? '{}');
    return brut && typeof brut === 'object' ? brut : {};
  } catch {
    return {};
  }
}

function reglageVolume(identite) {
  const reglage = lireVolumesVocaux()[identite];
  const volume = Number(reglage?.volume);
  return {
    volume: Number.isFinite(volume) ? Math.min(2, Math.max(0, volume)) : 1,
    muet: reglage?.muet === true,
  };
}

function enregistrerReglageVolume(identite, reglage) {
  const volumes = lireVolumesVocaux();
  volumes[identite] = reglage;
  try {
    localStorage.setItem(CLEF_VOLUMES_VOCAUX, JSON.stringify(volumes));
  } catch {
    return;
  }
}

function appliquerVolume(participant) {
  if (!participant || estLocal(participant)) return;
  const { volume, muet } = reglageVolume(participant.identity);
  const sortie = reglagesAudio().volumeSortie / 100;
  participant.setVolume?.(muet ? 0 : volume * sortie);
}

function reglagesAudio() {
  return (
    window.AudioVocal?.lire() ?? {
      micro: 'default',
      sortie: 'default',
      volumeMicro: 100,
      volumeSortie: 100,
    }
  );
}

function optionsCaptureMicro(reglages = reglagesAudio()) {
  return window.AudioVocal?.contrainteMicro(reglages) ?? {};
}

function pisteMicroLocale() {
  const local = vocal.salle?.localParticipant;
  return local
    ? (publicationDe(local, sourcesVocales().Microphone)?.track ?? null)
    : null;
}

async function appliquerVolumeMicro(reglages = reglagesAudio()) {
  const piste = pisteMicroLocale();
  if (!piste?.setProcessor) return;
  const gain = reglages.volumeMicro / 100;
  try {
    if (gain === 1) {
      if (vocal.processeurGain) {
        vocal.processeurGain = null;
        await piste.stopProcessor?.();
      }
    } else if (vocal.processeurGain && piste.getProcessor?.()) {
      vocal.processeurGain.regler(gain);
    } else {
      vocal.processeurGain = window.AudioVocal.creerProcesseurGain(gain);
      await piste.setProcessor(vocal.processeurGain);
    }
  } catch {
    vocal.processeurGain = null;
  }
}

async function appliquerReglagesAudio(precedents, reglages) {
  const salle = vocal.salle;
  if (!salle) return reglages;
  const appliques = { ...reglages };
  const basculer = async (type, id) =>
    (await salle.switchActiveDevice?.(type, id).catch(() => false)) !== false;
  if (
    precedents.sortie !== reglages.sortie &&
    !(await basculer('audiooutput', reglages.sortie))
  ) {
    appliques.sortie = precedents.sortie;
  }
  const traitementsChanges =
    JSON.stringify(window.AudioVocal?.traitements(precedents)) !==
    JSON.stringify(window.AudioVocal?.traitements(reglages));
  const piste = pisteMicroLocale();
  if (
    precedents.micro !== reglages.micro &&
    !(await basculer('audioinput', reglages.micro))
  ) {
    appliques.micro = precedents.micro;
  }
  if (traitementsChanges && piste?.restartTrack) {
    await piste
      .restartTrack(optionsCaptureMicro(reglages))
      .catch(() => undefined);
  }
  await appliquerVolumeMicro(reglages);
  for (const participant of salle.remoteParticipants.values()) {
    appliquerVolume(participant);
  }
  return appliques;
}

function changerReglagesAudio(changements) {
  const reglages = window.AudioVocal.ecrire(changements);
  planifierReglagesAudio();
  return reglages;
}

let fileReglagesAudio = Promise.resolve();
function planifierReglagesAudio() {
  fileReglagesAudio = fileReglagesAudio
    .then(async () => {
      const reglages = reglagesAudio();
      reglagesAudioAppliques = await appliquerReglagesAudio(
        reglagesAudioAppliques,
        reglages
      );
    })
    .catch(() => undefined);
  return fileReglagesAudio;
}

function creerEntreeSousMenu(titre, sousTitre, options, choisir) {
  const liste = creerEl('div', {
    classe: 'vocal-menu-sous',
    attrs: { role: 'menu' },
    enfants: options.map((option) => {
      const bouton = creerEl('button', {
        classe: `vocal-menu-option${option.actif ? ' actif' : ''}`,
        attrs: {
          type: 'button',
          role: 'menuitemradio',
          'aria-checked': String(option.actif),
        },
        enfants: [
          creerEl('span', { texte: option.nom }),
          option.detail ? creerEl('small', { texte: option.detail }) : null,
        ],
      });
      bouton.addEventListener('click', () => {
        choisir(option.id);
        fermerMenuVocal();
      });
      return bouton;
    }),
  });
  return creerEl('div', {
    classe: 'vocal-menu-entree',
    attrs: { tabindex: '0', role: 'menuitem', 'aria-haspopup': 'menu' },
    enfants: [
      creerEl('span', {
        classe: 'vocal-menu-entree-texte',
        enfants: [
          creerEl('b', { texte: titre }),
          creerEl('small', { texte: sousTitre }),
        ],
      }),
      creerEl('span', { classe: 'vocal-menu-chevron', texte: '›' }),
      liste,
    ],
  });
}

function suivreRemplissage(curseur) {
  const remplir = () =>
    curseur.style.setProperty(
      '--remplissage',
      `${(Number(curseur.value) / Number(curseur.max)) * 100}%`
    );
  remplir();
  curseur.addEventListener('input', remplir);
}

function creerCurseurMenuAudio(cleTitre, valeur, changer) {
  const curseur = creerEl('input', {
    classe: 'voix-curseur',
    attrs: {
      type: 'range',
      min: '0',
      max: '200',
      step: '1',
      'aria-label': t(cleTitre),
    },
  });
  curseur.value = String(valeur);
  suivreRemplissage(curseur);
  curseur.addEventListener('input', () => changer(Number(curseur.value)));
  return creerEl('label', {
    classe: 'vocal-menu-volume',
    enfants: [creerEl('span', { texte: t(cleTitre) }), curseur],
  });
}

const PROFILS_ENTREE = {
  isolement: [
    'voiceSettings.profileIsolation',
    'voiceSettings.profileIsolationHint',
  ],
  studio: ['voiceSettings.profileStudio', 'voiceSettings.profileStudioHint'],
  perso: ['voiceSettings.profileCustom', 'voiceSettings.profileCustomHint'],
};

async function ouvrirMenuAudio(bouton, type) {
  if (!window.AudioVocal) return;
  const entree = type === 'entree';
  const reglages = reglagesAudio();
  const { entrees, sorties } = await window.AudioVocal.peripheriques();
  const bruts = entree ? entrees : sorties;
  const appareils = (bruts.length ? bruts : [{ id: 'default', nom: '' }]).map(
    (appareil, index) => ({
      id: appareil.id,
      nom: window.AudioVocal.nomAffiche(appareil, index, t),
    })
  );
  const choisi = entree ? reglages.micro : reglages.sortie;
  const actuel =
    appareils.find((appareil) => appareil.id === choisi)?.nom ??
    t('voiceSettings.systemDefault');
  fermerMenuVocal();
  const elements = [
    creerEntreeSousMenu(
      t(
        entree
          ? 'voiceSettings.inputDeviceMenu'
          : 'voiceSettings.outputDeviceMenu'
      ),
      actuel,
      appareils.map((appareil) => ({
        ...appareil,
        actif: appareil.id === choisi,
      })),
      (id) => changerReglagesAudio(entree ? { micro: id } : { sortie: id })
    ),
  ];
  if (entree) {
    elements.push(
      creerEntreeSousMenu(
        t('voiceSettings.inputProfile'),
        t(PROFILS_ENTREE[reglages.profil][0]),
        Object.entries(PROFILS_ENTREE).map(([id, [nom, detail]]) => ({
          id,
          nom: t(nom),
          detail: t(detail),
          actif: id === reglages.profil,
        })),
        (id) => changerReglagesAudio({ profil: id })
      )
    );
  }
  elements.push(
    creerEl('hr', { classe: 'vocal-menu-separateur' }),
    entree
      ? creerCurseurMenuAudio(
          'voiceSettings.inputVolumeMenu',
          reglages.volumeMicro,
          (v) => changerReglagesAudio({ volumeMicro: v })
        )
      : creerCurseurMenuAudio(
          'voiceSettings.outputVolumeMenu',
          reglages.volumeSortie,
          (v) => changerReglagesAudio({ volumeSortie: v })
        ),
    creerEl('hr', { classe: 'vocal-menu-separateur' })
  );
  const parametres = creerEl('button', {
    classe: 'vocal-menu-action vocal-menu-parametres',
    attrs: { type: 'button' },
    enfants: [
      creerEl('span', { classe: 'vocal-menu-rouage', texte: '⚙' }),
      creerEl('span', { texte: t('voiceSettings.openSettings') }),
    ],
  });
  parametres.addEventListener('click', () => {
    fermerMenuVocal();
    ouvrirSuperposition('profil.html#section-voix');
  });
  elements.push(parametres);
  const menu = creerEl('div', {
    classe: 'vocal-menu vocal-menu-audio',
    attrs: { role: 'menu' },
    enfants: elements,
  });
  menu.addEventListener('click', (e) => e.stopPropagation());
  document.body.append(menu);
  vocal.menuOrigine = bouton;
  bouton.setAttribute('aria-expanded', 'true');
  menu.querySelector('button, input')?.focus();
  const cadre = bouton.getBoundingClientRect();
  const hauteur = menu.offsetHeight || 220;
  const largeur = menu.offsetWidth || 240;
  menu.style.left = `${Math.max(8, Math.min(cadre.left - 8, window.innerWidth - largeur - 8))}px`;
  menu.style.top = `${Math.max(8, cadre.top - hauteur - 8)}px`;
  vocal.menu = menu;
}

for (const [selecteur, type] of [
  ['#user-mic-options', 'entree'],
  ['#user-deafen-options', 'sortie'],
]) {
  document.querySelector(selecteur)?.addEventListener('click', (evenement) => {
    evenement.stopPropagation();
    void ouvrirMenuAudio(evenement.currentTarget, type);
  });
}

let reglagesAudioAppliques = reglagesAudio();
window.AudioVocal?.surChangement(() => {
  void planifierReglagesAudio();
});

function fermerMenuVocal({ rendreFocus = false } = {}) {
  const origine = vocal.menuOrigine;
  vocal.menu?.remove();
  vocal.menu = null;
  vocal.menuOrigine = null;
  if (origine?.hasAttribute('aria-expanded')) {
    origine.setAttribute('aria-expanded', 'false');
  }
  if (rendreFocus && origine?.isConnected) origine.focus();
}

function ouvrirMenuVocal(evenement, participant) {
  if (!participant || estLocal(participant)) return;
  evenement.preventDefault();
  evenement.stopPropagation();
  fermerMenuVocal();
  const origine = evenement.currentTarget;
  const reglage = reglageVolume(participant.identity);
  const valeur = creerEl('span', {
    classe: 'vocal-menu-valeur',
    texte: `${Math.round(reglage.volume * 100)} %`,
  });
  const curseur = creerEl('input', {
    classe: 'voix-curseur',
    attrs: {
      type: 'range',
      min: '0',
      max: '200',
      step: '5',
      'aria-label': t('voice.userVolume'),
    },
  });
  curseur.value = String(Math.round(reglage.volume * 100));
  suivreRemplissage(curseur);
  curseur.addEventListener('input', () => {
    reglage.volume = Number(curseur.value) / 100;
    valeur.textContent = `${curseur.value} %`;
    enregistrerReglageVolume(participant.identity, reglage);
    appliquerVolume(participant);
  });
  const muet = creerEl('input', { attrs: { type: 'checkbox' } });
  muet.checked = reglage.muet;
  muet.addEventListener('change', () => {
    reglage.muet = muet.checked;
    enregistrerReglageVolume(participant.identity, reglage);
    appliquerVolume(participant);
    afficherVocal();
  });
  const elements = [
    creerEl('div', {
      classe: 'vocal-menu-titre',
      texte: nomParticipantVocal(participant),
    }),
    creerEl('label', {
      classe: 'vocal-menu-volume',
      enfants: [
        creerEl('span', {
          enfants: [document.createTextNode(t('voice.userVolume')), valeur],
        }),
        curseur,
      ],
    }),
    creerEl('label', {
      classe: 'vocal-menu-case',
      enfants: [muet, document.createTextNode(t('voice.localMute'))],
    }),
  ];
  if (publicationDe(participant, sourcesVocales().ScreenShare)) {
    const regarde = vocal.regardes.has(participant.identity);
    const bouton = creerEl('button', {
      classe: 'vocal-menu-action',
      texte: t(regarde ? 'voice.stopWatching' : 'voice.watchStream'),
      attrs: { type: 'button' },
    });
    bouton.addEventListener('click', () => {
      fermerMenuVocal();
      if (regarde) arreterDeRegarder(participant.identity);
      else regarderEcran(participant.identity);
    });
    elements.push(bouton);
  }
  const menu = creerEl('div', {
    classe: 'vocal-menu',
    attrs: { role: 'menu' },
    enfants: elements,
  });
  menu.addEventListener('click', (e) => e.stopPropagation());
  menu.addEventListener('contextmenu', (e) => e.preventDefault());
  document.body.append(menu);
  const largeur = menu.offsetWidth || 240;
  const hauteur = menu.offsetHeight || 160;
  menu.style.left = `${Math.max(8, Math.min(evenement.clientX, window.innerWidth - largeur - 8))}px`;
  menu.style.top = `${Math.max(8, Math.min(evenement.clientY, window.innerHeight - hauteur - 8))}px`;
  vocal.menu = menu;
  vocal.menuOrigine = origine instanceof HTMLElement ? origine : null;
  curseur.focus();
}

function brancherAudioVocal(piste) {
  if (piste.kind !== 'audio') return;
  const element = piste.attach();
  element.muted = vocal.sourdine;
  vocal.elementsPistes.set(piste.sid ?? piste, element);
  elVocal.audio.appendChild(element);
}

function debrancherPisteVocale(piste) {
  const cle = piste.sid ?? piste;
  piste.detach();
  vocal.elementsPistes.get(cle)?.remove();
  vocal.elementsPistes.delete(cle);
}

function abonnerPublication(publication, participant) {
  const Source = sourcesVocales();
  const ecran =
    publication.source === Source.ScreenShare ||
    publication.source === Source.ScreenShareAudio;
  const video =
    publication.source === Source.Camera ||
    publication.source === Source.ScreenShare;
  const voulu =
    (!video || Boolean(vocal.chiffrement?.cle)) &&
    (!ecran || vocal.regardes.has(participant.identity));
  if (publication.isSubscribed !== voulu) publication.setSubscribed(voulu);
}

function abonnerParticipant(participant) {
  for (const publication of participant.trackPublications.values()) {
    abonnerPublication(publication, participant);
  }
}

function regarderEcran(identite) {
  vocal.regardes.add(identite);
  vocal.focus = `ecran:${identite}`;
  const participant = vocal.salle?.remoteParticipants.get(identite);
  if (participant) abonnerParticipant(participant);
  afficherVocal();
}

function arreterDeRegarder(identite) {
  vocal.regardes.delete(identite);
  if (vocal.focus === `ecran:${identite}`) vocal.focus = null;
  const participant = vocal.salle?.remoteParticipants.get(identite);
  if (participant) abonnerParticipant(participant);
  afficherVocal();
}

function reinitialiserVocal() {
  for (const element of vocal.elementsPistes.values()) element.remove();
  vocal.elementsPistes.clear();
  vocal.regardes.clear();
  vocal.focus = null;
  vocal.salle = null;
  vocal.salonId = null;
  vocal.serveurId = null;
  vocal.nomSalon = '';
  vocal.nomServeur = '';
  vocal.peutParler = false;
  vocal.processeurGain = null;
  for (const erreur of vocal.chiffrement?.erreurs.values() ?? []) {
    clearTimeout(erreur.oubli);
  }
  vocal.chiffrement = null;
  afficherVocal();
}

function ecouterSalleVocale(salle, Evenement) {
  const rafraichir = () => afficherVocal();
  for (const nom of [
    'ActiveSpeakersChanged',
    'TrackMuted',
    'TrackUnmuted',
    'TrackUnpublished',
    'LocalTrackPublished',
    'ParticipantAttributesChanged',
  ]) {
    salle.on(Evenement[nom], rafraichir);
  }
  salle.on(Evenement.TrackPublished, (publication, participant) => {
    abonnerPublication(publication, participant);
    afficherVocal();
  });
  salle.on(Evenement.ParticipantConnected, (participant) => {
    appliquerVolume(participant);
    jouerSonVocal('arrivee');
    afficherVocal();
  });
  salle.on(Evenement.ParticipantDisconnected, (participant) => {
    vocal.regardes.delete(participant?.identity);
    if (vocal.menu) fermerMenuVocal();
    jouerSonVocal('depart');
    afficherVocal();
  });
  salle.on(Evenement.TrackSubscribed, (piste, _publication, participant) => {
    brancherAudioVocal(piste);
    appliquerVolume(participant);
    afficherVocal();
  });
  salle.on(Evenement.TrackUnsubscribed, (piste) => {
    debrancherPisteVocale(piste);
    afficherVocal();
  });
  salle.on(Evenement.LocalTrackUnpublished, (publication) => {
    if (publication.track) debrancherPisteVocale(publication.track);
    afficherVocal();
  });
  salle.on(Evenement.Disconnected, () => {
    arreterWorkerChiffrement(salle);
    if (vocal.salle === salle) reinitialiserVocal();
  });
}

let fileEtatAudio = Promise.resolve();
function appliquerEtatAudio() {
  fileEtatAudio = fileEtatAudio
    .then(appliquerEtatAudioMaintenant)
    .catch(() => undefined);
  return fileEtatAudio;
}

async function appliquerEtatAudioMaintenant() {
  for (const element of elVocal.audio.children) {
    element.muted = vocal.sourdine;
  }
  const local = vocal.salle?.localParticipant;
  if (!local) {
    afficherVocal();
    return;
  }
  await Promise.resolve(
    local.setAttributes?.({ sourdine: vocal.sourdine ? '1' : '' })
  ).catch(() => undefined);
  if (vocal.peutParler) {
    try {
      const actif = !vocal.microCoupe && !vocal.sourdine;
      await local.setMicrophoneEnabled(actif, optionsCaptureMicro());
      if (actif) await appliquerVolumeMicro();
    } catch {
      notifier(t('voice.micDenied'), true);
    }
  }
  afficherVocal();
}

const workersChiffrementVocal = new WeakMap();

function arreterWorkerChiffrement(salle) {
  workersChiffrementVocal.get(salle)?.terminate();
  workersChiffrementVocal.delete(salle);
}

async function fermerSalleVocale(salle) {
  try {
    await salle.disconnect();
  } finally {
    arreterWorkerChiffrement(salle);
  }
}

async function quitterVocal() {
  const salle = vocal.salle;
  if (salle) jouerSonVocal('quitter');
  fermerMenuVocal();
  reinitialiserVocal();
  if (salle) await fermerSalleVocale(salle);
  rafraichirPresenceVocale();
}

async function rejoindreVocal(salon) {
  const bibliotheque = bibliothequeVocale();
  if (!bibliotheque) return;
  if (vocal.connexionEnCours) {
    vocal.salonDemande = salon.id === vocal.salonEnConnexion?.id ? null : salon;
    return;
  }
  vocal.connexionEnCours = true;
  vocal.salonEnConnexion = salon;
  vocal.cleStatut = null;
  afficherVocal();
  const remplace = () => vocal.salonDemande !== null;
  let salle = null;
  let worker = null;
  try {
    if (vocal.salle) await quitterVocal();
    const acces = await window.electronAPI.obtenirJetonVocal(salon.id);
    if (remplace()) return;
    if (!bibliotheque.isE2EESupported?.()) {
      throw new Error('ERR_VOCAL_CHIFFREMENT_IMPOSSIBLE');
    }
    const fournisseur = creerFournisseurClesVocal(bibliotheque);
    const audio = reglagesAudio();
    worker = new Worker(CHEMIN_WORKER_CHIFFREMENT);
    salle = new bibliotheque.Room({
      adaptiveStream: true,
      dynacast: true,
      webAudioMix: true,
      audioCaptureDefaults: optionsCaptureMicro(audio),
      audioOutput: { deviceId: audio.sortie },
      e2ee: {
        keyProvider: fournisseur,
        worker,
      },
    });
    workersChiffrementVocal.set(salle, worker);
    vocal.chiffrement = nouvelEtatChiffrement(fournisseur);
    ecouterSalleVocale(salle, bibliotheque.RoomEvent);
    ecouterChiffrementVocal(salle, bibliotheque.RoomEvent);
    await salle.connect(acces.url, acces.jeton, { autoSubscribe: false });
    if (remplace()) {
      vocal.chiffrement = null;
      await fermerSalleVocale(salle).catch(() => undefined);
      return;
    }
    vocal.salle = salle;
    vocal.salonId = salon.id;
    vocal.serveurId = salon.serveurId;
    vocal.nomSalon = nomSalon(salon);
    vocal.nomServeur = etat.serveurActif?.nom ?? '';
    vocal.peutParler = acces.peutParler;
    await preparerChiffrementVocal(salle);
    for (const participant of salle.remoteParticipants.values()) {
      abonnerParticipant(participant);
      appliquerVolume(participant);
    }
    if (remplace()) return;
    await appliquerEtatAudio();
    jouerSonVocal('rejoindre');
    rafraichirPresenceVocale();
  } catch (erreur) {
    if (salle) await fermerSalleVocale(salle).catch(() => undefined);
    else worker?.terminate();
    if (vocal.salle === salle) reinitialiserVocal();
    vocal.chiffrement = null;
    vocal.cleStatut = 'voice.offline';
    notifier(
      erreur instanceof Error && erreur.message.startsWith('ERR_')
        ? messageErreur(erreur)
        : t('voice.offline'),
      true
    );
  } finally {
    vocal.connexionEnCours = false;
    vocal.salonEnConnexion = null;
    const suivant = vocal.salonDemande;
    vocal.salonDemande = null;
    afficherVocal();
    if (suivant) await rejoindreVocal(suivant);
  }
}

function basculerMicroVocal() {
  if (vocal.sourdine) {
    vocal.sourdine = false;
    vocal.microCoupe = false;
  } else {
    vocal.microCoupe = !vocal.microCoupe;
  }
  jouerSonVocal(vocal.microCoupe ? 'microCoupe' : 'microActif');
  return appliquerEtatAudio();
}

function basculerSourdineVocale() {
  vocal.sourdine = !vocal.sourdine;
  jouerSonVocal(vocal.sourdine ? 'sourdine' : 'sourdineFin');
  return appliquerEtatAudio();
}

async function basculerCameraVocale() {
  const local = vocal.salle?.localParticipant;
  if (!local || !vocal.peutParler) return;
  try {
    await local.setCameraEnabled(!local.isCameraEnabled);
  } catch {
    notifier(t('voice.cameraDenied'), true);
  }
  afficherVocal();
}

async function passerEnDirect(sourceId, qualite, ips) {
  if (el.dialogue.open) el.dialogue.close();
  const profil = QUALITES_ECRAN[qualite];
  const debit = ips >= 60 ? Math.round(profil.debit * 1.5) : profil.debit;
  try {
    await window.electronAPI.choisirSourceEcran(sourceId);
    await vocal.salle?.localParticipant.setScreenShareEnabled(
      true,
      {
        audio: false,
        contentHint: ips >= 60 ? 'motion' : 'detail',
        resolution: {
          width: profil.largeur,
          height: profil.hauteur,
          frameRate: ips,
        },
      },
      { screenShareEncoding: { maxBitrate: debit, maxFramerate: ips } }
    );
    vocal.focus = `ecran:${vocal.salle?.localParticipant.identity}`;
  } catch {
    notifier(t('voice.screenDenied'), true);
  }
  afficherVocal();
}

function creerSegments(options, valeurInitiale, surChoix, nom) {
  const groupe = creerEl('div', {
    classe: 'vocal-segments',
    attrs: { role: 'radiogroup', 'aria-label': nom },
  });
  const marquer = (choisi) => {
    for (const bouton of groupe.children) {
      const coche = bouton === choisi;
      bouton.classList.toggle('actif', coche);
      bouton.setAttribute('aria-checked', String(coche));
      bouton.tabIndex = coche ? 0 : -1;
    }
  };
  const boutons = options.map(({ valeur, libelle }) => {
    const bouton = creerEl('button', {
      texte: libelle,
      attrs: { type: 'button', role: 'radio' },
    });
    const choisir = () => {
      marquer(bouton);
      surChoix(valeur);
    };
    bouton.addEventListener('click', choisir);
    bouton.addEventListener('keydown', (evenement) => {
      const cible = ChatUiShared.indexClavier(
        evenement.key,
        boutons.indexOf(bouton),
        boutons.length,
        { boucler: true }
      );
      if (cible === null) return;
      evenement.preventDefault();
      boutons[cible].focus();
      boutons[cible].click();
    });
    return bouton;
  });
  groupe.append(...boutons);
  marquer(
    boutons[options.findIndex(({ valeur }) => valeur === valeurInitiale)] ??
      boutons[0]
  );
  return groupe;
}

async function ouvrirPartageEcran() {
  let sources;
  try {
    sources = await window.electronAPI.listerSourcesEcran();
  } catch {
    notifier(t('voice.screenDenied'), true);
    return;
  }
  const choix = {
    source: sources === null ? 'systeme' : null,
    qualite: '1080',
    ips: 30,
    onglet: 'applications',
  };
  const demarrer = creerEl('button', {
    classe: 'primary-button',
    texte: t('voice.goLive'),
    attrs: { type: 'button' },
  });
  demarrer.disabled = !choix.source;
  demarrer.addEventListener('click', () =>
    passerEnDirect(choix.source, choix.qualite, choix.ips)
  );

  const contenu = [];
  if (sources === null) {
    contenu.push(
      creerEl('p', { classe: 'vocal-note', texte: t('voice.systemPicker') })
    );
  } else {
    const grille = creerEl('div', { classe: 'vocal-sources' });
    const remplirGrille = () => {
      const visibles = sources.filter((source) =>
        choix.onglet === 'ecrans' ? source.ecran : !source.ecran
      );
      grille.replaceChildren(
        ...visibles.map((source) => {
          const bouton = creerEl('button', {
            classe: `vocal-source${source.id === choix.source ? ' actif' : ''}`,
            attrs: {
              type: 'button',
              title: source.nom,
              'aria-pressed': String(source.id === choix.source),
            },
            dataset: { cleFocus: `source:${source.id}` },
            enfants: [
              source.vignette
                ? creerEl('img', { attrs: { src: source.vignette, alt: '' } })
                : creerEl('div', { classe: 'vocal-source-vide' }),
              creerEl('span', { texte: source.nom }),
            ],
          });
          bouton.addEventListener('click', () => {
            choix.source = source.id;
            demarrer.disabled = false;
            ChatUiShared.garderFocus(grille, remplirGrille);
          });
          return bouton;
        })
      );
    };
    contenu.push(
      creerSegments(
        [
          { valeur: 'applications', libelle: t('voice.tabApplications') },
          { valeur: 'ecrans', libelle: t('voice.tabScreens') },
        ],
        choix.onglet,
        (valeur) => {
          choix.onglet = valeur;
          remplirGrille();
        },
        t('voice.shareScreenTitle')
      ),
      grille
    );
    remplirGrille();
  }

  contenu.push(
    creerEl('h3', { classe: 'vocal-section', texte: t('voice.quality') }),
    creerEl('div', {
      classe: 'vocal-qualite',
      enfants: [
        creerEl('div', {
          enfants: [
            creerEl('span', {
              classe: 'vocal-label',
              texte: t('voice.resolution'),
            }),
            creerSegments(
              [
                { valeur: '720', libelle: '720p' },
                { valeur: '1080', libelle: '1080p' },
                { valeur: 'source', libelle: t('voice.sourceQuality') },
              ],
              choix.qualite,
              (valeur) => {
                choix.qualite = valeur;
              },
              t('voice.resolution')
            ),
          ],
        }),
        creerEl('div', {
          enfants: [
            creerEl('span', {
              classe: 'vocal-label',
              texte: t('voice.frameRate'),
            }),
            creerSegments(
              IMAGES_PAR_SECONDE.map((valeur) => ({
                valeur,
                libelle: `${valeur} ${t('voice.fps')}`,
              })),
              choix.ips,
              (valeur) => {
                choix.ips = valeur;
              },
              t('voice.frameRate')
            ),
          ],
        }),
      ],
    }),
    creerEl('div', {
      classe: 'vocal-dialogue-actions',
      enfants: [
        creerBouton(t('messages.cancel'), 'secondary-button', () =>
          el.dialogue.close()
        ),
        demarrer,
      ],
    })
  );
  ouvrirDialogue(
    t('voice.shareScreenTitle'),
    creerEl('div', { classe: 'vocal-partage', enfants: contenu })
  );
}

async function basculerEcranVocal() {
  const local = vocal.salle?.localParticipant;
  if (!local || !vocal.peutParler) return;
  if (local.isScreenShareEnabled) {
    await local.setScreenShareEnabled(false);
    afficherVocal();
    return;
  }
  await ouvrirPartageEcran();
}

async function allerAuSalonVocal() {
  if (!vocal.salonId) return;
  if (superpositionOuverte) await fermerSuperposition();
  salonActifId = vocal.salonId;
  if (vocal.serveurId !== serveurActifId) {
    serveurActifId = vocal.serveurId;
    actualiser();
    return;
  }
  afficherTout();
}

function focusPerduVers(element) {
  const actif = document.activeElement;
  if (
    actif &&
    actif !== document.body &&
    !actif.disabled &&
    !actif.closest('[hidden]')
  ) {
    return;
  }
  element?.focus();
}

elVocal.rejoindre?.addEventListener('click', async () => {
  const salon = salonActif();
  if (!salon?.vocal) return;
  await rejoindreVocal(salon);
  if (elVocal.controles.hidden) return;
  focusPerduVers(
    [elVocal.micro, elVocal.quitter].find((bouton) => !bouton.disabled)
  );
});
for (const bouton of [
  elVocal.micro,
  elVocal.utilisateurMicro,
  elVocal.barreMicro,
]) {
  bouton?.addEventListener('click', basculerMicroVocal);
}
for (const bouton of [
  elVocal.sourdine,
  elVocal.utilisateurSourdine,
  elVocal.barreSourdine,
]) {
  bouton?.addEventListener('click', basculerSourdineVocale);
}
for (const bouton of [elVocal.camera, elVocal.barreCamera]) {
  bouton?.addEventListener('click', basculerCameraVocale);
}
for (const bouton of [elVocal.ecran, elVocal.barreEcran]) {
  bouton?.addEventListener('click', basculerEcranVocal);
}
for (const bouton of [elVocal.quitter, elVocal.barreQuitter]) {
  bouton?.addEventListener('click', async () => {
    await quitterVocal();
    focusPerduVers(
      elVocal.panneau.hidden
        ? el.salons.querySelector(`[data-cle-focus="salon:${salonActifId}"]`)
        : elVocal.rejoindre
    );
  });
}
elVocal.chat?.addEventListener('click', () => {
  vocal.chatOuvert = !vocal.chatOuvert;
  afficherVocal();
});
elVocal.pleinEcran?.addEventListener('click', () => {
  if (document.fullscreenElement) document.exitFullscreen?.();
  else elVocal.panneau.requestFullscreen?.();
});
elVocal.barreSalon?.addEventListener('click', allerAuSalonVocal);
document.addEventListener('click', () => {
  if (vocal.menu) fermerMenuVocal();
});
document.addEventListener('keydown', (evenement) => {
  if (evenement.key === 'Escape' && vocal.menu) {
    fermerMenuVocal({ rendreFocus: true });
  }
});
window.addEventListener('beforeunload', () => {
  vocal.salle?.disconnect();
});
