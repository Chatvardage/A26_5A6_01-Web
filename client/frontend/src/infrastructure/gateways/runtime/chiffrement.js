'use strict';

const { idSauvegardeDm } = require('../../../partage/chiffrement.ts');
const { coffreJeton } = require('./jeton');
const { mapperReactions } = require('./constantes');

const CLE_VALIDE = /^[A-Za-z0-9+/]{43}=$/;
const MAX_TEXTES_DM = 500;
const LONGUEUR_EXTRAIT = 140;

function extraitTexte(texte) {
  const net = [...texte.replace(/\s+/g, ' ').trim()];
  return net.length > LONGUEUR_EXTRAIT
    ? `${net.slice(0, LONGUEUR_EXTRAIT - 1).join('')}…`
    : net.join('');
}

module.exports = {
  annuaireCles() {
    return {
      compteConnecte: () => this.utilisateurConnecte?.id,
      lister: async (idUtilisateur) => {
        const reponse = await this.appelHttp(
          `/api/config-utilisateur/cles/${encodeURIComponent(idUtilisateur)}`
        );
        if (!Array.isArray(reponse?.cles)) throw new Error('ERR_ANNUAIRE_CLES');
        const valides = (liste) =>
          (Array.isArray(liste) ? liste : []).filter(
            (cle) => typeof cle === 'string' && CLE_VALIDE.test(cle)
          );
        return {
          cles: valides(reponse.cles),
          historiques: valides(reponse.historiques),
          appareils: (Array.isArray(reponse.appareils)
            ? reponse.appareils
            : []
          ).filter(
            (appareil) =>
              typeof appareil?.cle === 'string' &&
              CLE_VALIDE.test(appareil.cle) &&
              typeof appareil.creeLe === 'string'
          ),
        };
      },
      publier: async (cle) => {
        await this.appelHttp('/api/config-utilisateur/cles', {
          methode: 'POST',
          corps: { cle },
        });
      },
      retirer: async (cle) => {
        await this.appelHttp('/api/config-utilisateur/cles/retrait', {
          methode: 'POST',
          corps: { cle },
        });
      },
    };
  },

  serviceChiffrement() {
    const id = this.utilisateurConnecte?.id;
    if (!this.fabriqueChiffrement || !id) return null;
    if (this.chiffrementCourant?.id !== id) {
      this.oublierChiffrement();
      this.chiffrementCourant = {
        id,
        service: this.fabriqueChiffrement(id, this.annuaireCles()),
      };
    }
    return this.chiffrementCourant.service;
  },

  preparerChiffrement() {
    void this.serviceChiffrement()
      ?.preparer()
      .catch(() => undefined);
  },

  oublierChiffrement() {
    this.chiffrementCourant?.service.oublier();
    if (this.chiffrementCourant) {
      this.oublierClesAppareil?.(this.chiffrementCourant.id);
    }
    this.chiffrementCourant = null;
    this.textesDm.clear();
    this.secretsVocaux.clear();
    this.secretsFichiers.clear();
  },

  memoriserTexteDm(id, texte) {
    this.textesDm.delete(id);
    this.textesDm.set(id, texte);
    if (this.textesDm.size > MAX_TEXTES_DM) {
      this.textesDm.delete(this.textesDm.keys().next().value);
    }
  },

  clairEnvoye(brut, contenu) {
    if (brut?.chiffre !== true) return brut;
    if (brut.vocalDureeMs != null) {
      this.memoriserSecretVocal(brut.id, contenu);
      return { ...brut, content: contenu };
    }
    const ouvert = this.ouvrirFichiersChiffres(brut, contenu);
    if (ouvert === false) {
      return { ...brut, content: '', chiffre: false, illisible: true };
    }
    const texte = ouvert ? ouvert.texte : contenu;
    this.memoriserTexteDm(brut.id, texte);
    return {
      ...brut,
      content: texte,
      ...(ouvert ? { fichiers: ouvert.fichiers } : {}),
    };
  },

  extraitReponseDm(reference) {
    const texte = reference?.chiffre ? this.textesDm.get(reference.id) : null;
    return typeof texte === 'string' ? extraitTexte(texte) : null;
  },

  async numeroSecurite({ autreUtilisateurId }) {
    const service = this.serviceChiffrement();
    if (!service) return null;
    return service.numeroSecurite(
      this.utilisateurConnecte.id,
      autreUtilisateurId
    );
  },

  async appareilsChanges({ autreUtilisateurId }) {
    const service = this.serviceChiffrement();
    return service ? service.appareilsChanges(autreUtilisateurId) : false;
  },

  async accepterAppareils({ autreUtilisateurId }) {
    await this.serviceChiffrement()?.accepterAppareils(autreUtilisateurId);
  },

  async mesAppareils() {
    const service = this.serviceChiffrement();
    if (!service) return { appareils: [], changes: false };
    const id = this.utilisateurConnecte.id;
    const [appareils, changes] = await Promise.all([
      service.appareils(id),
      service.appareilsChanges(id),
    ]);
    return { appareils, changes };
  },

  async sauvegarderHistoriqueDm() {
    const service = this.serviceChiffrement();
    const idUtilisateur = this.utilisateurConnecte?.id;
    const generation = this.generationSession;
    if (!service) throw new Error('RECOVERY_SESSION_REQUIRED');
    const { code, id, enveloppe } = await service.sauvegarder(idUtilisateur);
    if (generation !== this.generationSession)
      throw new Error('RECOVERY_SESSION_REQUIRED');
    await this.appelHttp(`/api/config-utilisateur/sauvegardes-dm/${id}`, {
      methode: 'PUT',
      corps: { enveloppe },
    });
    if (generation !== this.generationSession)
      throw new Error('RECOVERY_SESSION_REQUIRED');
    return code;
  },

  async restaurerHistoriqueDm({ code } = {}) {
    if (typeof code !== 'string' || code.length > 128)
      throw new Error('RECOVERY_CODE_INVALID');
    const service = this.serviceChiffrement();
    const idUtilisateur = this.utilisateurConnecte?.id;
    const generation = this.generationSession;
    if (!service) throw new Error('RECOVERY_SESSION_REQUIRED');
    const id = idSauvegardeDm(code);
    const { enveloppe } = await this.appelHttp(
      `/api/config-utilisateur/sauvegardes-dm/${id}`
    );
    if (generation !== this.generationSession)
      throw new Error('RECOVERY_SESSION_REQUIRED');
    await service.restaurer(idUtilisateur, enveloppe, code);
    if (generation !== this.generationSession)
      throw new Error('RECOVERY_SESSION_REQUIRED');
    this.textesDm.clear();
    this.secretsVocaux.clear();
    this.secretsFichiers.clear();
    return { persistant: Boolean(coffreJeton()) };
  },

  async corpsDm(destinataireId, contenu, chiffrer) {
    if (chiffrer === false) return { content: contenu };
    const service = this.serviceChiffrement();
    if (!service) {
      if (chiffrer) throw new Error('ERR_ENCRYPTION_UNAVAILABLE');
      return { content: contenu };
    }
    const generation = this.generationSession;
    let corps;
    try {
      corps = await service.chiffrer(
        this.utilisateurConnecte.id,
        destinataireId,
        contenu
      );
    } catch (erreur) {
      if (erreur?.name !== 'DestinataireSansCle') throw erreur;
      if (chiffrer) throw new Error('ERR_ENCRYPTION_UNAVAILABLE');
      corps = { content: contenu };
    }
    if (generation !== this.generationSession)
      throw new Error('ERR_SESSION_EXPIREE');
    return corps;
  },

  async avecPhotoGroupe(groupe) {
    if (!groupe?.avatarVersion) return { ...groupe, avatar: null };
    this.photosGroupes ??= new Map();
    const connue = this.photosGroupes.get(groupe.id);
    if (connue?.version === groupe.avatarVersion)
      return { ...groupe, avatar: connue.avatar };
    const avatar = await this.appelHttp(
      `/api/messages/groupes/${encodeURIComponent(groupe.id)}/avatar`
    ).then(
      (reponse) => reponse.avatar,
      () => undefined
    );
    if (avatar === undefined)
      return { ...groupe, avatar: connue?.avatar ?? null };
    this.photosGroupes.set(groupe.id, {
      version: groupe.avatarVersion,
      avatar,
    });
    return { ...groupe, avatar };
  },

  async listerGroupesPrives() {
    const groupes = await this.appelHttp('/api/messages/groupes');
    return Promise.all(
      groupes.map(async (brut) => {
        const dernier = brut.dernierMessage
          ? await this.dechiffrerBrutDm(brut.dernierMessage)
          : null;
        return {
          ...(await this.avecPhotoGroupe(brut)),
          dernierMessage:
            dernier?.vocalDureeMs != null
              ? { ...dernier, content: '[Vocal]' }
              : dernier,
        };
      })
    );
  },

  async creerGroupePrive({ nom, membres, avatar }) {
    return this.avecPhotoGroupe(
      await this.appelHttp('/api/messages/groupes', {
        methode: 'POST',
        corps: { nom, membres, avatar },
      })
    );
  },

  async quitterGroupePrive({ id }) {
    await this.appelHttp(
      `/api/messages/groupes/${encodeURIComponent(id)}/quitter`,
      { methode: 'POST' }
    );
  },

  async supprimerGroupePrive({ id }) {
    await this.appelHttp(`/api/messages/groupes/${encodeURIComponent(id)}`, {
      methode: 'DELETE',
    });
  },

  async obtenirGroupePrive({ id }) {
    const brut = await this.appelHttp(
      `/api/messages/groupes/${encodeURIComponent(id)}`
    );
    const [groupe] = await Promise.all([
      this.avecPhotoGroupe(brut),
      this.resoudrePseudos(brut.membres),
    ]);
    return {
      ...groupe,
      personnes: groupe.membres.map((idMembre) => ({
        id: idMembre,
        pseudo:
          idMembre === this.utilisateurConnecte?.id
            ? this.utilisateurConnecte.pseudo
            : (this.nomLecteur(idMembre) ?? idMembre),
        avatar: this.profilsPublics.get(idMembre)?.avatar ?? null,
      })),
    };
  },

  async modifierGroupePrive({ id, nom, membres, revision, avatar }) {
    return this.avecPhotoGroupe(
      await this.appelHttp(`/api/messages/groupes/${encodeURIComponent(id)}`, {
        methode: 'PATCH',
        corps: { nom, membres, revision, avatar },
      })
    );
  },

  marquerGroupePriveLu({ id, messageId }) {
    return this.appelHttp(
      `/api/messages/groupes/${encodeURIComponent(id)}/lecture`,
      { methode: 'PUT', corps: messageId ? { messageId } : {} }
    );
  },

  async historiqueGroupePrive({ id, avant }) {
    const chemin = `/api/messages/groupes/${encodeURIComponent(id)}/messages`;
    const page = await this.appelHttp(
      avant ? `${chemin}?avant=${encodeURIComponent(avant)}` : chemin
    );
    const [, groupe, clairs] = await Promise.all([
      this.resoudrePseudos([
        ...new Set(page.messages.map((message) => message.senderId)),
      ]),
      page.groupe ? this.avecPhotoGroupe(page.groupe) : null,
      Promise.all(
        page.messages.map((message) => this.dechiffrerBrutDm(message))
      ),
    ]);
    return {
      ...page,
      ...(groupe ? { groupe } : {}),
      messages: page.messages.map((message, index) => {
        const clair = clairs[index];
        this.indexMessages.set(message.id, { type: 'groupe', groupeId: id });
        return {
          id: clair.id,
          senderId: clair.senderId,
          content: clair.vocalDureeMs != null ? '[Vocal]' : clair.content,
          ...(clair.vocalDureeMs != null
            ? {
                vocal: {
                  dureeMs: clair.vocalDureeMs,
                  chiffre: message.chiffre === true,
                },
              }
            : {}),
          chiffre: message.chiffre === true,
          createdAt: clair.createdAt,
          modifie: Boolean(message.modifieLe),
          illisible: clair.illisible === true,
          pseudo:
            clair.senderId === this.utilisateurConnecte?.id
              ? this.utilisateurConnecte?.pseudo
              : this.nomLecteur(clair.senderId),
          avatar: this.profilsPublics.get(clair.senderId)?.avatar ?? null,
          ...this.reponseDm(message),
          ...mapperReactions(message),
          ...this.mapperFichiers(clair),
        };
      }),
    };
  },

  async corpsGroupe(id, contenu, chiffrer) {
    const generation = this.generationSession;
    const chemin = `/api/messages/groupes/${encodeURIComponent(id)}`;
    let corps = { content: contenu };
    if (chiffrer === true) {
      const groupe = await this.appelHttp(chemin);
      const service = this.serviceChiffrement();
      if (generation !== this.generationSession || !service)
        throw new Error('ERR_GROUP_ENCRYPTION_UNAVAILABLE');
      try {
        corps = {
          ...(await service.chiffrerPour(
            this.utilisateurConnecte.id,
            groupe.membres,
            contenu
          )),
          revision: groupe.revision,
        };
      } catch (erreur) {
        if (erreur?.name === 'DestinataireSansCle')
          throw new Error(
            `ERR_GROUP_MEMBER_NO_KEY|${this.nomLecteur(erreur.idUtilisateur) ?? erreur.idUtilisateur}`
          );
        throw new Error('ERR_GROUP_ENCRYPTION_UNAVAILABLE');
      }
    }
    if (generation !== this.generationSession)
      throw new Error('ERR_SESSION_EXPIREE');
    return corps;
  },

  async envoyerMessageGroupePrive({ id, contenu, chiffrer, reponseAId }) {
    const corps = await this.corpsGroupe(id, contenu, chiffrer);
    await this.appelHttp(
      `/api/messages/groupes/${encodeURIComponent(id)}/messages`,
      {
        methode: 'POST',
        corps: reponseAId ? { ...corps, replyId: reponseAId } : corps,
      }
    );
  },

  async dechiffrerBrutDm(brut) {
    if (brut?.chiffre !== true) return brut;
    const service = this.serviceChiffrement();
    const texte = service
      ? await service
          .dechiffrer({
            senderId: brut.senderId,
            content: brut.content,
            chiffre: true,
          })
          .catch(() => null)
      : null;
    const ouvert =
      texte !== null && brut.vocalDureeMs == null
        ? this.ouvrirFichiersChiffres(brut, texte)
        : null;
    if (texte === null || ouvert === false) {
      return { ...brut, content: '', chiffre: false, illisible: true };
    }
    if (brut.vocalDureeMs != null) {
      this.memoriserSecretVocal(brut.id, texte);
      return { ...brut, content: texte, chiffre: false, dechiffre: true };
    }
    const clair = ouvert ? ouvert.texte : texte;
    this.memoriserTexteDm(brut.id, clair);
    return {
      ...brut,
      content: clair,
      chiffre: false,
      dechiffre: true,
      ...(ouvert ? { fichiers: ouvert.fichiers } : {}),
    };
  },

  avecBrutDmClair(brut, suite) {
    this.enOrdreDm(
      brut?.id,
      brut?.chiffre === true ? this.dechiffrerBrutDm(brut) : brut,
      suite
    );
  },

  enOrdreDm(id, valeur, suite) {
    this.fileDm ??= new Map();
    const precedent = this.fileDm.get(id);
    if (!precedent && !(valeur instanceof Promise)) {
      suite(valeur);
      return;
    }
    const generation = this.generationSession;
    const tache = Promise.resolve(precedent)
      .then(() => valeur)
      .then((resolue) => {
        if (generation === this.generationSession) suite(resolue);
      })
      .finally(() => {
        if (this.fileDm.get(id) === tache) this.fileDm.delete(id);
      });
    this.fileDm.set(id, tache);
  },

  serviceChiffrementVocal() {
    const service = this.serviceChiffrement();
    if (!service) throw new Error('ERR_ENCRYPTION_UNAVAILABLE');
    return service;
  },

  async cleAppareilVocal() {
    return this.serviceChiffrementVocal().cleAppareil();
  },

  async scellerCleSalonVocal({ salonId, cleSalon, destinataires } = {}) {
    const valides =
      typeof salonId === 'string' &&
      Number.isInteger(cleSalon?.index) &&
      cleSalon.index >= 0 &&
      cleSalon.index <= 255 &&
      typeof cleSalon.cle === 'string' &&
      CLE_VALIDE.test(cleSalon.cle) &&
      Array.isArray(destinataires) &&
      destinataires.every(
        (appareil) =>
          typeof appareil?.idUtilisateur === 'string' &&
          typeof appareil?.cle === 'string' &&
          CLE_VALIDE.test(appareil.cle)
      );
    if (!valides) throw new Error('ERR_CLE_SALON_INVALIDE');
    return this.serviceChiffrementVocal().scellerCleSalon(
      salonId,
      { index: cleSalon.index, cle: cleSalon.cle },
      destinataires.map(({ idUtilisateur, cle }) => ({ idUtilisateur, cle }))
    );
  },

  async ouvrirCleSalonVocal({ salonId, contenu, emetteurId } = {}) {
    if (
      typeof salonId !== 'string' ||
      typeof contenu !== 'string' ||
      typeof emetteurId !== 'string'
    ) {
      return null;
    }
    return this.serviceChiffrementVocal().ouvrirCleSalon(
      salonId,
      contenu,
      emetteurId
    );
  },
};
