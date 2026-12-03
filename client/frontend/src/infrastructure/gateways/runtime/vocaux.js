'use strict';

const nacl = require('tweetnacl');
const { decodeBase64, encodeBase64 } = require('tweetnacl-util');

const CONTENU_VOCAL = '[Vocal]';
const LIMITE_VOCAL = 10_000_000;
const DELAI_TRANSCRIPTION_MS = 35_000;
const CHEMIN_TRANSCRIPTION = '/api/messages/transcriptions';

function descriptionChiffree() {
  const cle = nacl.randomBytes(nacl.secretbox.keyLength);
  const nonce = nacl.randomBytes(nacl.secretbox.nonceLength);
  return {
    cle,
    nonce,
    contenu: JSON.stringify({
      v: 1,
      cle: encodeBase64(cle),
      nonce: encodeBase64(nonce),
    }),
  };
}

function octetsBase64(texte) {
  try {
    return decodeBase64(texte);
  } catch {
    throw new Error('ERR_VOCAL_ILLISIBLE');
  }
}

function dechiffrerVocal(donnees, description) {
  let objet;
  try {
    objet = JSON.parse(description);
  } catch {
    throw new Error('ERR_VOCAL_ILLISIBLE');
  }
  if (
    objet?.v !== 1 ||
    typeof objet.cle !== 'string' ||
    typeof objet.nonce !== 'string'
  ) {
    throw new Error('ERR_VOCAL_ILLISIBLE');
  }
  const cle = octetsBase64(objet.cle);
  const nonce = octetsBase64(objet.nonce);
  if (
    cle.length !== nacl.secretbox.keyLength ||
    nonce.length !== nacl.secretbox.nonceLength
  ) {
    throw new Error('ERR_VOCAL_ILLISIBLE');
  }
  const ouvert = nacl.secretbox.open(new Uint8Array(donnees), nonce, cle);
  if (!ouvert) throw new Error('ERR_VOCAL_ILLISIBLE');
  return ouvert;
}

module.exports = {
  memoriserSecretVocal(id, contenu) {
    this.secretsVocaux.delete(id);
    this.secretsVocaux.set(id, contenu);
    if (this.secretsVocaux.size > 500) {
      this.secretsVocaux.delete(this.secretsVocaux.keys().next().value);
    }
  },

  async envoyerVocal({
    type,
    cibleId,
    donnees,
    dureeMs,
    reponseAId,
    chiffrer,
  }) {
    this.verifierReseauConnecte();
    if (
      !(donnees instanceof ArrayBuffer) ||
      donnees.byteLength < 1 ||
      donnees.byteLength > LIMITE_VOCAL ||
      !Number.isInteger(dureeMs) ||
      dureeMs < 1000 ||
      dureeMs > 30_000 ||
      !['dm', 'salon', 'groupe'].includes(type) ||
      typeof cibleId !== 'string' ||
      !cibleId
    ) {
      throw new Error('ERR_VOCAL_INVALIDE');
    }

    const secret = chiffrer && type !== 'salon' ? descriptionChiffree() : null;
    const contenu = secret?.contenu ?? CONTENU_VOCAL;
    let chemin;
    let corps;
    let autreId;
    if (type === 'dm') {
      autreId = this.autreParticipantDm(cibleId);
      corps = {
        recipientId: autreId,
        ...(await this.corpsDm(autreId, contenu, Boolean(secret))),
      };
      chemin = '/api/messages/vocaux';
    } else if (type === 'groupe') {
      corps = await this.corpsGroupe(cibleId, contenu, Boolean(secret));
      chemin = `/api/messages/groupes/${encodeURIComponent(cibleId)}/vocaux`;
    } else {
      corps = { content: contenu };
      chemin = `/api/messages/rooms/${encodeURIComponent(cibleId)}/vocaux`;
    }
    if (secret && corps.chiffre !== true) {
      throw new Error('ERR_ENCRYPTION_UNAVAILABLE');
    }
    const octets = secret
      ? nacl.secretbox(new Uint8Array(donnees), secret.nonce, secret.cle)
      : new Uint8Array(donnees);
    const formulaire = new FormData();
    formulaire.append(
      'metadata',
      JSON.stringify({
        ...corps,
        dureeMs,
        ...(reponseAId ? { replyId: reponseAId } : {}),
      })
    );
    formulaire.append(
      'vocal',
      new Blob([octets], { type: 'application/octet-stream' }),
      'vocal.webm'
    );
    const brut = await this.appelHttp(chemin, {
      methode: 'POST',
      corps: formulaire,
      multipart: true,
    });
    if (type === 'groupe') return;
    const message =
      type === 'dm'
        ? this.mapperMessageDm(this.clairEnvoye(brut, contenu))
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

  async lireVocal({ messageId, chiffre }) {
    this.verifierReseauConnecte();
    const info = this.indexMessages.get(messageId);
    if (!info) throw new Error('ERR_MESSAGE_INTROUVABLE');
    const id = encodeURIComponent(messageId);
    let chemin;
    if (info.type === 'salon') {
      chemin = `/api/messages/rooms/${encodeURIComponent(info.roomId)}/${id}`;
    } else if (info.type === 'groupe') {
      chemin = this.cheminMessageGroupe(info, messageId);
    } else {
      chemin = `/api/messages/${id}`;
    }
    const audio = this.appelHttp(`${chemin}/vocal`, { binaire: true });
    if (!chiffre) return audio;
    const connue = this.secretsVocaux.get(messageId);
    const [donnees, description] = await Promise.all([
      audio,
      connue ||
        this.appelHttp(chemin)
          .then((brut) => this.dechiffrerBrutDm(brut))
          .then((clair) => {
            if (clair.illisible) throw new Error('ERR_VOCAL_ILLISIBLE');
            return clair.content;
          }),
    ]);
    return dechiffrerVocal(donnees, description).slice().buffer;
  },

  async transcrireVocal({ messageId, chiffre }) {
    this.verifierReseauConnecte();
    const info = this.indexMessages.get(messageId);
    if (!info) throw new Error('ERR_MESSAGE_INTROUVABLE');
    const metadata = { type: info.type, messageId };
    if (info.type === 'salon') metadata.conversationId = info.roomId;
    if (info.type === 'groupe') metadata.conversationId = info.groupeId;
    const formulaire = new FormData();
    formulaire.append('metadata', JSON.stringify(metadata));
    if (chiffre) {
      const clair = await this.lireVocal({ messageId, chiffre: true });
      formulaire.append(
        'audio',
        new Blob([clair], { type: 'audio/webm' }),
        'vocal.webm'
      );
    }
    const reponse = await this.appelHttp(CHEMIN_TRANSCRIPTION, {
      methode: 'POST',
      corps: formulaire,
      multipart: true,
      delaiMs: DELAI_TRANSCRIPTION_MS,
    });
    if (typeof reponse?.text !== 'string') {
      throw new Error('ERR_TRANSCRIPTION_INDISPONIBLE');
    }
    return { text: reponse.text };
  },
};
