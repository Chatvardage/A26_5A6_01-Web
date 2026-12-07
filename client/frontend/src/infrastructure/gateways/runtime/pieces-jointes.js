'use strict';

const nacl = require('tweetnacl');
const { decodeBase64, encodeBase64 } = require('tweetnacl-util');
const { erreurReponseInvalide } = require('./constantes');
const { caractereInterdit } = require('./caracteres-noms');

const MAX_FICHIERS = 10;
const TAILLE_MAX_FICHIER = 10_000_000;
const TAILLE_MAX_TOTALE = 25_000_000;
const LONGUEUR_MAX_TEXTE = 2000;
const LONGUEUR_MAX_NOM = 200;
const DIMENSION_MAX = 20_000;
const MAX_SECRETS = 500;
const DELAI_ENVOI_MS = 300_000;
const DELAI_LECTURE_MS = 120_000;
const TYPE_PAR_DEFAUT = 'application/octet-stream';
const TYPES_IMAGES = new Set([
  'image/png',
  'image/jpeg',
  'image/gif',
  'image/webp',
]);
const TYPE_VALIDE =
  /^[a-z0-9][a-z0-9!#$&^_.+-]{0,126}\/[a-z0-9][a-z0-9!#$&^_.+-]{0,126}$/;

function nettoyerNom(nom) {
  const caracteres = [...String(nom ?? '')]
    .map((caractere) => (caractereInterdit(caractere) ? '_' : caractere))
    .join('')
    .trim();
  const net = [...caracteres];
  if (!net.length) return 'fichier';
  if (net.length <= LONGUEUR_MAX_NOM) return caracteres;
  const point = net.lastIndexOf('.');
  const extension =
    point > 0 && net.length - point <= 16 ? net.slice(point) : [];
  return [
    ...net.slice(0, LONGUEUR_MAX_NOM - extension.length),
    ...extension,
  ].join('');
}

function typeValide(type) {
  const net =
    typeof type === 'string' ? type.split(';')[0].trim().toLowerCase() : '';
  return TYPE_VALIDE.test(net) ? net : TYPE_PAR_DEFAUT;
}

function dimension(valeur) {
  return Number.isInteger(valeur) && valeur >= 1 && valeur <= DIMENSION_MAX
    ? valeur
    : null;
}

function decrireFichier(fichier) {
  const donnees = fichier?.donnees;
  if (!(donnees instanceof ArrayBuffer)) {
    throw new Error('ERR_FICHIERS_INVALIDES');
  }
  if (donnees.byteLength > TAILLE_MAX_FICHIER) {
    throw new Error('ERR_FICHIER_TROP_GRAND');
  }
  const type = typeValide(fichier.type);
  const largeur = dimension(fichier.largeur);
  const hauteur = dimension(fichier.hauteur);
  return {
    donnees,
    meta: {
      nom: nettoyerNom(fichier.nom),
      type,
      taille: donnees.byteLength,
      ...(TYPES_IMAGES.has(type) && largeur && hauteur
        ? { largeur, hauteur }
        : {}),
    },
  };
}

function trierFichiers(liste) {
  return (Array.isArray(liste) ? liste : [])
    .filter(
      (fichier) =>
        typeof fichier?.id === 'string' &&
        fichier.id &&
        Number.isSafeInteger(fichier.taille) &&
        fichier.taille >= 0
    )
    .sort((a, b) => (a.ordre ?? 0) - (b.ordre ?? 0));
}

function mapperFichiers(brut) {
  const fichiers = trierFichiers(brut?.fichiers).map((fichier) => ({
    id: fichier.id,
    nom:
      typeof fichier.nom === 'string' && fichier.nom
        ? nettoyerNom(fichier.nom)
        : null,
    type: typeof fichier.type === 'string' ? fichier.type : null,
    taille: fichier.taille,
    largeur: dimension(fichier.largeur),
    hauteur: dimension(fichier.hauteur),
    chiffre: fichier.chiffre === true,
  }));
  return fichiers.length ? { fichiers } : {};
}

function octets(texte, longueur) {
  if (typeof texte !== 'string') return null;
  try {
    const valeur = decodeBase64(texte);
    return valeur.length === longueur ? valeur : null;
  } catch {
    return null;
  }
}

function lireEntrees(texte, nombre) {
  let objet;
  try {
    objet = JSON.parse(texte);
  } catch {
    return null;
  }
  if (
    objet?.v !== 1 ||
    typeof objet.texte !== 'string' ||
    !Array.isArray(objet.fichiers) ||
    objet.fichiers.length !== nombre
  ) {
    return null;
  }
  const entrees = objet.fichiers.map((entree) => ({
    entree,
    cle: octets(entree?.cle, nacl.secretbox.keyLength),
    nonce: octets(entree?.nonce, nacl.secretbox.nonceLength),
  }));
  const valides = entrees.every(
    ({ entree, cle, nonce }) =>
      cle &&
      nonce &&
      typeof entree.nom === 'string' &&
      typeof entree.type === 'string' &&
      Number.isSafeInteger(entree.taille)
  );
  return valides ? { texte: objet.texte, entrees } : null;
}

module.exports = {
  mapperFichiers,

  memoriserSecretsFichiers(id, secrets) {
    this.secretsFichiers.delete(id);
    this.secretsFichiers.set(id, secrets);
    if (this.secretsFichiers.size > MAX_SECRETS) {
      this.secretsFichiers.delete(this.secretsFichiers.keys().next().value);
    }
  },

  ouvrirFichiersChiffres(brut, texte) {
    const serveur = trierFichiers(brut.fichiers);
    if (!serveur.length) return null;
    const lu = lireEntrees(texte, serveur.length);
    if (!lu) return false;
    this.memoriserSecretsFichiers(brut.id, {
      entrees: lu.entrees.map(({ entree }) => entree),
      cles: new Map(
        lu.entrees.map(({ cle, nonce }, index) => [
          serveur[index].id,
          { cle, nonce },
        ])
      ),
    });
    return {
      texte: lu.texte,
      fichiers: serveur.map((fichier, index) => {
        const { entree } = lu.entrees[index];
        return {
          ...fichier,
          nom: nettoyerNom(entree.nom),
          type: typeValide(entree.type),
          taille: entree.taille,
          largeur: dimension(entree.largeur),
          hauteur: dimension(entree.hauteur),
        };
      }),
    };
  },

  cheminMessage(info, messageId) {
    const id = encodeURIComponent(messageId);
    if (info.type === 'salon') {
      return `/api/messages/rooms/${encodeURIComponent(info.roomId)}/${id}`;
    }
    if (info.type === 'groupe')
      return this.cheminMessageGroupe(info, messageId);
    return `/api/messages/${id}`;
  },

  async secretsFichiersDe(info, messageId) {
    const connus = this.secretsFichiers.get(messageId);
    if (connus) return connus;
    await this.dechiffrerBrutDm(
      await this.appelHttp(this.cheminMessage(info, messageId))
    );
    const secrets = this.secretsFichiers.get(messageId);
    if (!secrets) throw new Error('ERR_FICHIER_ILLISIBLE');
    return secrets;
  },

  async contenuAvecFichiers(messageId, texte) {
    const info = this.indexMessages.get(messageId);
    const { entrees } = await this.secretsFichiersDe(info, messageId);
    return JSON.stringify({ v: 1, texte, fichiers: entrees });
  },

  async envoyerFichiers({
    type,
    cibleId,
    contenu = '',
    fichiers,
    reponseAId,
    chiffrer,
    idEnvoi,
  }) {
    this.verifierReseauConnecte();
    if (
      !['dm', 'salon', 'groupe'].includes(type) ||
      typeof cibleId !== 'string' ||
      !cibleId ||
      typeof contenu !== 'string' ||
      contenu.length > LONGUEUR_MAX_TEXTE ||
      !Array.isArray(fichiers) ||
      !fichiers.length
    ) {
      throw new Error('ERR_FICHIERS_INVALIDES');
    }
    if (fichiers.length > MAX_FICHIERS) {
      throw new Error('ERR_FICHIERS_TROP_NOMBREUX');
    }
    const decrits = fichiers.map(decrireFichier);
    const total = decrits.reduce((somme, { meta }) => somme + meta.taille, 0);
    if (total > TAILLE_MAX_TOTALE) throw new Error('ERR_FICHIERS_TROP_GRANDS');
    const texte = contenu.trim();
    const chiffre = chiffrer === true && type !== 'salon';
    const secrets = chiffre
      ? decrits.map(() => ({
          cle: nacl.randomBytes(nacl.secretbox.keyLength),
          nonce: nacl.randomBytes(nacl.secretbox.nonceLength),
        }))
      : null;
    const contenuEnvoye = chiffre
      ? JSON.stringify({
          v: 1,
          texte,
          fichiers: decrits.map(({ meta }, index) => ({
            cle: encodeBase64(secrets[index].cle),
            nonce: encodeBase64(secrets[index].nonce),
            ...meta,
          })),
        })
      : texte;
    let chemin;
    let corps;
    let autreId;
    if (type === 'dm') {
      autreId = this.autreParticipantDm(cibleId);
      corps = {
        recipientId: autreId,
        ...(await this.corpsDm(autreId, contenuEnvoye, chiffre)),
      };
      chemin = '/api/messages/fichiers';
    } else if (type === 'groupe') {
      corps = await this.corpsGroupe(cibleId, contenuEnvoye, chiffre);
      chemin = `/api/messages/groupes/${encodeURIComponent(cibleId)}/fichiers`;
    } else {
      corps = { content: contenuEnvoye };
      chemin = `/api/messages/rooms/${encodeURIComponent(cibleId)}/fichiers`;
    }
    if (chiffre && corps.chiffre !== true) {
      throw new Error('ERR_ENCRYPTION_UNAVAILABLE');
    }
    const formulaire = new FormData();
    formulaire.append(
      'metadata',
      JSON.stringify({
        ...corps,
        ...(chiffre ? {} : { fichiers: decrits.map(({ meta }) => meta) }),
        ...(reponseAId ? { replyId: reponseAId } : {}),
      })
    );
    decrits.forEach(({ donnees }, index) => {
      const partie = chiffre
        ? nacl.secretbox(
            new Uint8Array(donnees),
            secrets[index].nonce,
            secrets[index].cle
          )
        : new Uint8Array(donnees);
      formulaire.append(
        'fichiers',
        new Blob([partie], { type: TYPE_PAR_DEFAUT }),
        'fichier'
      );
    });
    let dernierPourcentage = -1;
    const progression =
      typeof idEnvoi === 'string' && idEnvoi
        ? (envoyes, octetsTotal) => {
            const pourcentage = Math.floor((envoyes * 100) / octetsTotal);
            if (pourcentage === dernierPourcentage) return;
            dernierPourcentage = pourcentage;
            this.emettre('progression-fichiers', {
              idEnvoi,
              envoyes,
              total: octetsTotal,
            });
          }
        : undefined;
    const brut = await this.appelHttp(chemin, {
      methode: 'POST',
      corps: formulaire,
      multipart: true,
      delaiMs: DELAI_ENVOI_MS,
      progression,
    }).catch((erreur) => erreurReponseInvalide(erreur, reponseAId));
    if (type === 'groupe') {
      return {
        fichiers: trierFichiers(brut?.fichiers).map((fichier, index) => ({
          id: fichier.id,
          taille: decrits[index]?.meta.taille,
        })),
      };
    }
    const message =
      type === 'dm'
        ? this.mapperMessageDm(this.clairEnvoye(brut, contenuEnvoye))
        : this.mapperMessageSalon(brut);
    this.indexMessages.set(
      message.id,
      type === 'dm'
        ? { type: 'dm', autreId }
        : { type: 'salon', roomId: cibleId }
    );
    if (autreId) this.partenairesDmConnus.add(autreId);
    return message;
  },

  lireFichier({ messageId, fichierId, chiffre }) {
    this.verifierReseauConnecte();
    const info = this.indexMessages.get(messageId);
    if (!info) throw new Error('ERR_MESSAGE_INTROUVABLE');
    if (typeof fichierId !== 'string' || !fichierId) {
      throw new Error('ERR_FICHIERS_INVALIDES');
    }
    const cle = JSON.stringify([messageId, fichierId, chiffre === true]);
    const enCours = this.lecturesFichiers.get(cle);
    if (enCours) return enCours;
    const lecture = this.lireFichierMaintenant(
      info,
      messageId,
      fichierId,
      chiffre === true
    ).finally(() => this.lecturesFichiers.delete(cle));
    this.lecturesFichiers.set(cle, lecture);
    return lecture;
  },

  async lireFichierMaintenant(info, messageId, fichierId, chiffre) {
    const donnees = this.appelHttp(
      `${this.cheminMessage(info, messageId)}/fichiers/${encodeURIComponent(fichierId)}`,
      { binaire: true, delaiMs: DELAI_LECTURE_MS }
    );
    if (!chiffre) return donnees;
    const [chiffres, secrets] = await Promise.all([
      donnees,
      this.secretsFichiersDe(info, messageId),
    ]);
    const secret = secrets.cles.get(fichierId);
    const ouvert =
      secret &&
      nacl.secretbox.open(new Uint8Array(chiffres), secret.nonce, secret.cle);
    if (!ouvert) throw new Error('ERR_FICHIER_ILLISIBLE');
    return ouvert.slice().buffer;
  },
};
