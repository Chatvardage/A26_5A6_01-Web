'use strict';

const { io } = require('socket.io-client');
const {
  CHEMINS_SANS_SESSION,
  CHEMIN_CONNEXION,
  CHEMIN_INSCRIPTION,
  CODES_ERREUR_SERVEUR,
  DELAI_RECONNEXION_INITIAL_MS,
  creerDmId,
} = require('./runtime/constantes');
const {
  chargerSessionPersiste,
  sauvegarderSessionPersiste,
} = require('./runtime/jeton');
const { obtenirConfiguration } = require('../config/ConfigurationApi.js');

function corpsRequete(corps, multipart) {
  if (multipart) return { entetes: {}, corps };
  return {
    entetes: { 'Content-Type': 'application/json' },
    corps: corps === undefined ? undefined : JSON.stringify(corps),
  };
}

function entete(texte) {
  return String(texte).replace(/["\r\n]/g, '_');
}

function partiesMultipart(formulaire, frontiere) {
  const encodeur = new TextEncoder();
  const parties = [];
  for (const [nom, valeur] of formulaire.entries()) {
    const fichier = typeof valeur !== 'string';
    parties.push(
      encodeur.encode(
        `--${frontiere}\r\nContent-Disposition: form-data; name="${entete(nom)}"${
          fichier
            ? `; filename="${entete(valeur.name)}"\r\nContent-Type: ${entete(valeur.type || 'application/octet-stream')}`
            : ''
        }\r\n\r\n`
      ),
      fichier ? valeur : encodeur.encode(valeur),
      encodeur.encode('\r\n')
    );
  }
  parties.push(encodeur.encode(`--${frontiere}--\r\n`));
  return parties;
}

function corpsAvecProgression(formulaire, progression) {
  const frontiere = `----chatvardage-${crypto.randomUUID()}`;
  const parties = partiesMultipart(formulaire, frontiere);
  const total = parties.reduce(
    (somme, partie) => somme + (partie.byteLength ?? partie.size),
    0
  );
  let envoyes = 0;
  let lecteur = null;
  const transmettre = (controleur, morceau) => {
    envoyes += morceau.byteLength;
    controleur.enqueue(morceau);
    progression(envoyes, total);
  };
  return {
    entetes: {
      'Content-Type': `multipart/form-data; boundary=${frontiere}`,
      'Content-Length': String(total),
    },
    flux: true,
    corps: new ReadableStream({
      async pull(controleur) {
        for (;;) {
          if (lecteur) {
            const { done, value } = await lecteur.read();
            if (!done) {
              transmettre(controleur, value);
              return;
            }
            lecteur = null;
          }
          const partie = parties.shift();
          if (!partie) {
            controleur.close();
            return;
          }
          if (partie instanceof Uint8Array) {
            transmettre(controleur, partie);
            return;
          }
          lecteur = partie.stream().getReader();
        }
      },
    }),
  };
}

class RealGatewayRuntime {
  constructor(config = obtenirConfiguration(), options = {}) {
    this.baseUrlHttp = config.baseUrlHttp;
    this.baseUrlSocket = config.baseUrlSocket;

    this.jeton = null;
    this.refreshToken = null;
    this.renouvellementEnCours = null;
    this.utilisateurConnecte = null;
    this.etatConnexion = {
      statut: 'deconnecte',
      depuis: Date.now(),
      reconnexions: 0,
    };
    this.reconnexions = 0;
    this.ecouteurs = new Map();
    this.socket = null;
    this.fermetureVoulue = false;
    this.delaiReconnexionActuelMs = DELAI_RECONNEXION_INITIAL_MS;
    this.minuteurReconnexion = null;
    this.minuteurBattementCoeur = null;
    this.horsLigneSysteme = false;

    this.etatsSaisie = [];

    this.presences = {};
    this.ecrituresConfigEnCours = 0;
    this.ecrituresConfigReussies = 0;
    this.profilSoiARelire = false;

    this.profilsPublics = new Map();
    this.avatarsARafraichir = false;
    this.dejaConnecte = false;
    this.horsLigneTempsReel = new Map();
    this.enLigneTempsReel = null;

    this.utilisateursConnus = new Map();

    this.indexMessages = new Map();

    this.salonsRejoints = new Set();
    this.roomsSocketRejointes = new Set();
    this.socketPret = false;
    this.minuteurRepliConnexionPrete = null;
    this.verificationSessionEnCours = false;
    this.rotationJetonEnCours = false;

    this.partenairesDmConnus = new Set();

    this.serveurs = new Map();
    this.generationSession = 0;
    this.salonVersServeur = new Map();

    this.minuteurPollPresence = null;

    this.chargerSessionPersiste =
      options.chargerSessionPersiste ?? chargerSessionPersiste;
    this.sauvegarderSessionPersiste =
      options.sauvegarderSessionPersiste ?? sauvegarderSessionPersiste;
    this.creerSocket = options.creerSocket ?? io;
    this.fabriqueChiffrement = options.fabriqueChiffrement ?? null;
    this.oublierClesAppareil = options.oublierClesAppareil ?? null;
    this.chiffrementCourant = null;
    this.textesDm = new Map();
    this.secretsVocaux = new Map();
    this.secretsFichiers = new Map();
    this.lecturesFichiers = new Map();
  }

  on(type, ecouteur) {
    const liste = this.ecouteurs.get(type) ?? [];
    liste.push(ecouteur);
    this.ecouteurs.set(type, liste);
    return () => {
      const courants = this.ecouteurs.get(type) ?? [];
      this.ecouteurs.set(
        type,
        courants.filter((item) => item !== ecouteur)
      );
    };
  }

  emettre(type, donnees) {
    for (const ecouteur of this.ecouteurs.get(type) ?? []) {
      ecouteur(donnees);
    }
  }

  async appelHttp(
    chemin,
    {
      methode = 'GET',
      corps,
      rotationExplicite = false,
      multipart = false,
      binaire = false,
      delaiMs = 10_000,
      progression,
    } = {},
    reessayer = true
  ) {
    const generation = this.generationSession;
    const jeton = this.jeton;
    let reponse;
    try {
      const requete =
        multipart && progression
          ? corpsAvecProgression(corps, progression)
          : corpsRequete(corps, multipart);
      reponse = await fetch(`${this.baseUrlHttp}${chemin}`, {
        method: methode,
        headers: {
          ...requete.entetes,
          ...(this.jeton ? { Authorization: `Bearer ${this.jeton}` } : {}),
        },
        body: requete.corps,
        ...(requete.flux ? { duplex: 'half' } : {}),
        signal: AbortSignal.timeout(delaiMs),
      });
    } catch {
      throw new Error('ERR_RESEAU_INDISPONIBLE');
    }
    if (generation !== this.generationSession)
      throw new Error('ERR_SESSION_FERMEE');
    if (
      reponse.status === 401 &&
      jeton &&
      this.refreshToken &&
      (!this.rotationJetonEnCours || rotationExplicite) &&
      reessayer &&
      !CHEMINS_SANS_SESSION.includes(chemin)
    ) {
      if (this.jeton === jeton)
        await this.renouvelerSession({ rotationExplicite });
      return this.appelHttp(
        chemin,
        { methode, corps, multipart, binaire, delaiMs, progression },
        false
      );
    }
    if (!reponse.ok) {
      if (
        reponse.status === 401 &&
        this.utilisateurConnecte &&
        !CHEMINS_SANS_SESSION.includes(chemin)
      ) {
        void this.verifierSessionApres401();
      }
      const corpsErreur = await reponse.json().catch(() => null);
      let codeErreur = `ERR_HTTP_${reponse.status}`;
      if (chemin === CHEMIN_CONNEXION && reponse.status === 401) {
        codeErreur = 'ERR_IDENTIFIANTS_INVALIDES';
      } else if (chemin === CHEMIN_INSCRIPTION && reponse.status === 400) {
        codeErreur = 'ERR_INSCRIPTION_INVALIDE';
      }
      if (String(corpsErreur?.erreur ?? '').startsWith('mot_de_passe:')) {
        codeErreur = 'ERR_MOT_DE_PASSE_FAIBLE';
      }
      codeErreur = CODES_ERREUR_SERVEUR[corpsErreur?.code] ?? codeErreur;
      const erreur = new Error(codeErreur);
      erreur.statut = reponse.status;
      erreur.detail = corpsErreur?.erreur;
      erreur.messageServeur =
        typeof corpsErreur?.message === 'string'
          ? corpsErreur.message
          : undefined;
      erreur.codeServeur =
        typeof corpsErreur?.code === 'string' ? corpsErreur.code : undefined;
      throw erreur;
    }
    if (reponse.status === 204) return undefined;
    const resultat = binaire
      ? await reponse.arrayBuffer()
      : await reponse.json();
    if (generation !== this.generationSession)
      throw new Error('ERR_SESSION_FERMEE');
    return resultat;
  }

  definirEtatConnexion(statut, { cause, prochaineTentative } = {}) {
    this.etatConnexion = {
      statut,
      depuis:
        this.etatConnexion?.statut === statut
          ? this.etatConnexion.depuis
          : Date.now(),
      reconnexions: this.reconnexions,
      cause: statut === 'connecte' ? undefined : cause,
      prochaineTentative,
    };
    this.emettre('etat-connexion', this.etatConnexion);
    return { ...this.etatConnexion };
  }

  obtenirEtatConnexion() {
    return { ...this.etatConnexion };
  }

  verifierReseauConnecte() {
    if (this.etatConnexion.statut !== 'connecte') {
      throw new Error('ERR_RESEAU_NON_CONNECTE');
    }
  }
}

Object.assign(
  RealGatewayRuntime.prototype,
  require('./runtime/utilisateurs'),
  require('./runtime/session'),
  require('./runtime/configuration'),
  require('./runtime/temps-reel'),
  require('./runtime/serveurs'),
  require('./runtime/messages'),
  require('./runtime/vocaux'),
  require('./runtime/pieces-jointes'),
  require('./runtime/chiffrement'),
  require('./runtime/theme-conversation'),
  require('./runtime/presence'),
  require('./runtime/reseau')
);

module.exports = {
  RealGatewayRuntime,
  creerDmId,
  chargerSessionPersiste,
  sauvegarderSessionPersiste,
};
