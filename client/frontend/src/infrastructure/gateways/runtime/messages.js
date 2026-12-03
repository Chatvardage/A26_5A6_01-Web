'use strict';

const {
  CODE_SERVEUR_CITE_INVALIDE,
  MESSAGE_SERVEUR_CITE_INVALIDE,
  TAILLE_PAGE_MESSAGES,
  TAILLE_PAGE_RECHERCHE,
  MESSAGE_SERVEUR_REACTION_INTROUVABLE,
  creerDmId,
  mapperCompteurs,
  mapperReactions,
  mapperReponse,
} = require('./constantes');

function erreurReponseInvalide(erreur, reponseAId) {
  if (
    reponseAId &&
    erreur?.statut === 400 &&
    (erreur.codeServeur === CODE_SERVEUR_CITE_INVALIDE ||
      erreur.messageServeur === MESSAGE_SERVEUR_CITE_INVALIDE)
  ) {
    throw new Error('ERR_MESSAGE_CITE_INVALIDE');
  }
  throw erreur;
}

module.exports = {
  async envoyerMessage({ salonId, contenu, reponseAId }) {
    this.verifierReseauConnecte();
    const brut = await this.appelHttp(
      `/api/messages/rooms/${encodeURIComponent(salonId)}`,
      {
        methode: 'POST',
        corps: {
          content: contenu,
          ...(reponseAId ? { replyId: reponseAId } : {}),
        },
      }
    ).catch((erreur) => erreurReponseInvalide(erreur, reponseAId));
    const message = this.mapperMessageSalon(brut);
    this.indexMessages.set(message.id, { type: 'salon', roomId: salonId });
    return message;
  },

  async confirmerLivraisonDm(brut) {
    if (
      !brut.id ||
      brut.recipientId !== this.utilisateurConnecte?.id ||
      brut.deliveredAt
    )
      return;
    try {
      await this.appelHttp(
        `/api/messages/${encodeURIComponent(brut.id)}/delivered`,
        { methode: 'PUT' }
      );
    } catch {}
  },

  async signalerMessage({ messageId, version, raison, contenu }) {
    this.verifierReseauConnecte();
    const info = this.indexMessages.get(messageId);
    const id = encodeURIComponent(messageId);
    const texte =
      this.textesDm.get(messageId) ??
      (typeof contenu === 'string' && contenu ? contenu : undefined);
    const corps = {
      ...(raison?.trim() ? { raison: raison.trim() } : {}),
      ...(typeof texte === 'string' ? { contenu: texte } : {}),
    };
    if (info?.type === 'salon') {
      return this.appelHttp(
        `/api/messages/rooms/${encodeURIComponent(info.roomId)}/${id}/signalement`,
        { methode: 'POST', corps }
      );
    }
    if (info?.type === 'groupe') {
      return this.appelHttp(
        `${this.cheminMessageGroupe(info, messageId)}/signalement`,
        { methode: 'POST', corps }
      );
    }
    const generation = this.generationSession;
    const message = await this.appelHttp(`/api/messages/${id}`);
    if (message.recipientId !== this.utilisateurConnecte?.id)
      throw new Error('ERR_SIGNALEMENT_DESTINATAIRE');
    if (new Date(message.updatedAt).getTime() !== version)
      throw new Error('ERR_SIGNALEMENT_MESSAGE_MODIFIE');
    if (message.chiffre && typeof texte !== 'string')
      throw new Error('ERR_SIGNALEMENT_CHIFFRE');
    if (generation !== this.generationSession)
      throw new Error('ERR_SESSION_FERMEE');
    return this.appelHttp(`/api/messages/${id}/signalement`, {
      methode: 'POST',
      corps,
    });
  },

  async listerBloques() {
    const { bloques } = await this.appelHttp('/api/messages/blocages');
    return Array.isArray(bloques) ? bloques : [];
  },

  async bloquerUtilisateur({ utilisateurId, bloquer }) {
    await this.appelHttp(
      `/api/messages/blocages/${encodeURIComponent(utilisateurId)}`,
      { methode: bloquer ? 'PUT' : 'DELETE' }
    );
  },

  mapperMessageDm(brut) {
    const cree = new Date(brut.createdAt).getTime();
    const modifie = new Date(brut.updatedAt).getTime();
    return {
      id: brut.id,
      conversationId: creerDmId(brut.senderId, brut.recipientId),
      auteurId: brut.senderId,
      contenu: brut.vocalDureeMs != null ? '[Vocal]' : brut.content,
      ...(brut.vocalDureeMs != null
        ? {
            vocal: {
              dureeMs: brut.vocalDureeMs,
              chiffre: brut.chiffre === true || brut.dechiffre === true,
            },
          }
        : {}),
      envoi: cree,
      ...(brut.chiffre === true || brut.dechiffre === true
        ? { chiffre: true }
        : {}),
      ...(brut.illisible === true ? { chiffre: true, illisible: true } : {}),
      ...(brut.deliveredAt
        ? { livraison: new Date(brut.deliveredAt).getTime() }
        : {}),
      ...(modifie !== cree ? { modification: modifie } : {}),
      ...this.reponseDm(brut),
      ...mapperReactions(brut),
    };
  },

  reponseDm(brut) {
    const reponse = mapperReponse(brut);
    const extrait = this.extraitReponseDm(brut.replyTo);
    if (!reponse.reponseA || extrait === null) return reponse;
    return { reponseA: { ...reponse.reponseA, extrait } };
  },

  autreParticipantDm(conversationId) {
    const [a, b] = String(conversationId).split(':');
    const moi = this.utilisateurConnecte?.id;
    return a === moi ? b : a;
  },

  async obtenirMessagesPriveesAvantParUtilisateur(
    autreUtilisateurId,
    { avantId, autourId, apresId, taille } = {}
  ) {
    const limite = taille || TAILLE_PAGE_MESSAGES;
    const params = new URLSearchParams({ limit: String(limite) });
    if (avantId) params.set('cursor', avantId);
    if (autourId) params.set('around', autourId);
    if (apresId) {
      params.set('cursor', apresId);
      params.set('direction', 'after');
    }
    const bruts = await Promise.all(
      (
        await this.appelHttp(
          `/api/messages/history/${encodeURIComponent(autreUtilisateurId)}?${params.toString()}`
        )
      ).map((brut) => this.dechiffrerBrutDm(brut))
    );
    for (const brut of bruts) void this.confirmerLivraisonDm(brut);
    const messages = bruts.map((m) => this.mapperMessageDm(m));
    messages.forEach((m) =>
      this.indexMessages.set(m.id, { type: 'dm', autreId: autreUtilisateurId })
    );
    return { messages, finHistorique: bruts.length < limite };
  },

  async obtenirMessagesPriveesAvant({
    conversationId,
    avantId,
    autourId,
    apresId,
    taille,
  }) {
    return this.obtenirMessagesPriveesAvantParUtilisateur(
      this.autreParticipantDm(conversationId),
      { avantId, autourId, apresId, taille }
    );
  },

  async construireConversationPrivee(
    autreUtilisateurId,
    dernierMessageConnu,
    pseudosResolus = null
  ) {
    const { messages, finHistorique } =
      await this.obtenirMessagesPriveesAvantParUtilisateur(
        autreUtilisateurId
      ).catch(() => ({ messages: [], finHistorique: false }));
    await (pseudosResolus ?? this.resoudrePseudos([autreUtilisateurId]));
    const autre = this.utilisateursConnus.get(autreUtilisateurId);
    const dernier =
      messages[messages.length - 1] ??
      (dernierMessageConnu
        ? this.mapperMessageDm(await this.dechiffrerBrutDm(dernierMessageConnu))
        : null);
    return {
      id: creerDmId(this.utilisateurConnecte.id, autreUtilisateurId),
      participantIds: [this.utilisateurConnecte.id, autreUtilisateurId],
      otherUser: {
        id: autreUtilisateurId,
        pseudo: autre?.pseudo ?? autreUtilisateurId,
        pseudoInconnu: !autre,
        present: this.presences[autreUtilisateurId] === 'en-ligne',
        alias: this.profilsPublics.get(autreUtilisateurId)?.alias ?? null,
        avatar: this.profilsPublics.get(autreUtilisateurId)?.avatar ?? null,
      },
      messages,
      finHistorique,
      lastMessage: dernier,
    };
  },

  async obtenirConversationsPrivees() {
    const resume = await this.appelHttp('/api/messages/conversations');
    const partenaireIds = new Map();
    for (const item of resume) {
      partenaireIds.set(item.otherUserId, item.lastMessage);
      this.partenairesDmConnus.add(item.otherUserId);
    }
    for (const id of this.partenairesDmConnus) {
      if (!partenaireIds.has(id)) partenaireIds.set(id, null);
    }
    const pseudosResolus = this.resoudrePseudos([...partenaireIds.keys()]);
    const conversations = await Promise.all(
      [...partenaireIds.entries()].map(([id, dernier]) =>
        this.construireConversationPrivee(id, dernier, pseudosResolus)
      )
    );
    return conversations.sort(
      (a, b) => (b.lastMessage?.envoi ?? 0) - (a.lastMessage?.envoi ?? 0)
    );
  },

  async demarrerConversationPrivee({ autreUtilisateurId }) {
    this.partenairesDmConnus.add(autreUtilisateurId);
    return this.construireConversationPrivee(autreUtilisateurId);
  },

  async envoyerMessagePrive({ conversationId, contenu, reponseAId, chiffrer }) {
    this.verifierReseauConnecte();
    const autreUtilisateurId = this.autreParticipantDm(conversationId);
    const brut = await this.appelHttp('/api/messages', {
      methode: 'POST',
      corps: {
        recipientId: autreUtilisateurId,
        ...(await this.corpsDm(autreUtilisateurId, contenu, chiffrer)),
        ...(reponseAId ? { replyId: reponseAId } : {}),
      },
    }).catch((erreur) => erreurReponseInvalide(erreur, reponseAId));
    const message = this.mapperMessageDm(this.clairEnvoye(brut, contenu));
    this.indexMessages.set(message.id, {
      type: 'dm',
      autreId: autreUtilisateurId,
    });
    this.partenairesDmConnus.add(autreUtilisateurId);
    return message;
  },

  cheminMessageGroupe(info, messageId) {
    return `/api/messages/groupes/${encodeURIComponent(info.groupeId)}/messages/${encodeURIComponent(messageId)}`;
  },

  cheminReaction(messageId, ressource = 'reaction') {
    const info = this.indexMessages.get(messageId);
    if (!info) throw new Error('ERR_MESSAGE_INTROUVABLE');
    const id = encodeURIComponent(messageId);
    if (info.type === 'groupe')
      return `/api/messages/groupes/${encodeURIComponent(info.groupeId)}/messages/${id}/${ressource}`;
    return info.type === 'salon'
      ? `/api/messages/rooms/${encodeURIComponent(info.roomId)}/${id}/${ressource}`
      : `/api/messages/${id}/${ressource}`;
  },

  async reagirMessage({ messageId, emoji }) {
    this.verifierReseauConnecte();
    const brut = await this.appelHttp(this.cheminReaction(messageId), {
      methode: 'POST',
      corps: { emoji },
    });
    return mapperReactions(brut);
  },

  async retirerReaction({ messageId }) {
    this.verifierReseauConnecte();
    try {
      const brut = await this.appelHttp(this.cheminReaction(messageId), {
        methode: 'DELETE',
      });
      const etat = mapperReactions(brut);
      return etat.reactions ? etat : { dejaRetiree: true };
    } catch (erreur) {
      if (
        erreur?.statut === 404 &&
        erreur.messageServeur === MESSAGE_SERVEUR_REACTION_INTROUVABLE
      ) {
        return { dejaRetiree: true };
      }
      throw erreur;
    }
  },

  async obtenirReactionsMessage({ messageId, emoji }) {
    this.verifierReseauConnecte();
    const filtre = emoji ? `&emoji=${encodeURIComponent(emoji)}` : '';
    const brut = await this.appelHttp(
      `${this.cheminReaction(messageId, 'reactions')}?limit=100${filtre}`
    );
    const lignes = brut?.reactions ?? [];
    const moi = this.utilisateurConnecte?.id;
    await this.resoudrePseudos(
      lignes.map((ligne) => ligne.userId).filter((id) => id !== moi)
    );
    return {
      total: brut?.total ?? lignes.length,
      compteurs: Array.isArray(brut?.counts)
        ? mapperCompteurs(brut.counts)
        : null,
      reactions: lignes.map((ligne) => ({
        utilisateurId: ligne.userId,
        nom:
          ligne.userId === moi
            ? this.utilisateurConnecte.pseudo
            : (this.nomLecteur(ligne.userId) ?? ligne.userId),
        avatar: this.profilsPublics.get(ligne.userId)?.avatar ?? null,
        emoji: ligne.emoji,
        moi: ligne.userId === moi,
      })),
    };
  },

  async modifierMessage({ messageId, contenu, chiffrer }) {
    this.verifierReseauConnecte();
    const info = this.indexMessages.get(messageId);
    if (!info) throw new Error('ERR_MESSAGE_INTROUVABLE');
    if (info.type === 'salon') {
      const brut = await this.appelHttp(
        `/api/messages/rooms/${encodeURIComponent(info.roomId)}/${encodeURIComponent(messageId)}`,
        { methode: 'PATCH', corps: { content: contenu } }
      );
      return this.mapperMessageSalon(brut);
    }
    if (info.type === 'groupe') {
      const corps = await this.corpsGroupe(info.groupeId, contenu, chiffrer);
      await this.appelHttp(this.cheminMessageGroupe(info, messageId), {
        methode: 'PATCH',
        corps,
      });
      return { messageId, contenu };
    }
    const corps = info.autreId
      ? await this.corpsDm(info.autreId, contenu, chiffrer)
      : { content: contenu };
    const brut = await this.appelHttp(
      `/api/messages/${encodeURIComponent(messageId)}`,
      { methode: 'PATCH', corps }
    );
    return this.mapperMessageDm(this.clairEnvoye(brut, contenu));
  },

  async supprimerMessage({ messageId }) {
    this.verifierReseauConnecte();
    const info = this.indexMessages.get(messageId);
    if (!info) throw new Error('ERR_MESSAGE_INTROUVABLE');
    if (info.type === 'salon') {
      await this.appelHttp(
        `/api/messages/rooms/${encodeURIComponent(info.roomId)}/${encodeURIComponent(messageId)}`,
        { methode: 'DELETE' }
      );
    } else if (info.type === 'groupe') {
      await this.appelHttp(this.cheminMessageGroupe(info, messageId), {
        methode: 'DELETE',
      });
    } else {
      await this.appelHttp(`/api/messages/${encodeURIComponent(messageId)}`, {
        methode: 'DELETE',
      });
    }
    this.indexMessages.delete(messageId);
    return { messageId };
  },

  versConversationLocale(idServeur) {
    const [genre, cible] = String(idServeur).split(':');
    if (!cible) return null;
    if (genre === 'room') return { type: 'salon', conversationId: cible };
    if (genre === 'dm') {
      return {
        type: 'prive',
        conversationId: creerDmId(this.utilisateurConnecte.id, cible),
      };
    }
    return null;
  },

  async obtenirNonLus() {
    const nonLus = { salons: {}, prives: {} };
    if (!this.utilisateurConnecte) return nonLus;
    const { counts } = (await this.appelHttp('/api/messages/unread')) ?? {};
    for (const [idServeur, nombre] of Object.entries(counts ?? {})) {
      const locale = this.versConversationLocale(idServeur);
      if (!locale || !(nombre > 0)) continue;
      const cible = locale.type === 'salon' ? nonLus.salons : nonLus.prives;
      cible[locale.conversationId] = nombre;
    }
    return nonLus;
  },

  async marquerConversationLue({ type, conversationId, messageId }) {
    if (!messageId) throw new Error('ERR_MESSAGE_INTROUVABLE');
    const chemin =
      type === 'salon'
        ? `/api/messages/rooms/${encodeURIComponent(conversationId)}/read`
        : `/api/messages/conversations/${encodeURIComponent(this.autreParticipantDm(conversationId))}/read`;
    const etat = await this.appelHttp(chemin, {
      methode: 'PUT',
      corps: { messageId },
    });
    return { nonLus: etat?.unreadCount ?? 0 };
  },

  async rechercherMessages({ texte, curseur, type, conversationId }) {
    const params = new URLSearchParams({
      q: texte,
      limit: String(TAILLE_PAGE_RECHERCHE),
      conversationId:
        type === 'salon'
          ? `room:${conversationId}`
          : `dm:${this.autreParticipantDm(conversationId)}`,
    });
    if (curseur) params.set('cursor', curseur);
    const page = await this.appelHttp(
      `/api/messages/search?${params.toString()}`
    );
    const moi = this.utilisateurConnecte?.id;
    const bruts = page?.results ?? [];
    await this.resoudrePseudos(
      bruts
        .map(({ message }) => message.authorId ?? message.senderId)
        .filter((id) => id && id !== moi)
    );
    const nom = (id) =>
      this.profilsPublics.get(id)?.alias ??
      this.utilisateursConnus.get(id)?.pseudo ??
      (id === moi ? this.utilisateurConnecte.pseudo : null);
    const resultats = bruts.map(({ kind, message }) => {
      const mappe =
        kind === 'room'
          ? this.mapperMessageSalon(message)
          : this.mapperMessageDm(message);
      this.indexMessages.set(
        mappe.id,
        kind === 'room'
          ? { type: 'salon', roomId: message.roomId }
          : {
              type: 'dm',
              autreId:
                message.senderId === moi
                  ? message.recipientId
                  : message.senderId,
            }
      );
      return {
        type: kind === 'room' ? 'salon' : 'prive',
        conversationId: kind === 'room' ? message.roomId : mappe.conversationId,
        auteurNom: nom(mappe.auteurId),
        message: mappe,
      };
    });
    return { resultats, curseurSuivant: page?.nextCursor ?? null };
  },

  async resumerRecherche({ texte }) {
    const generation = this.generationSession;
    const brut = await this.appelHttp(
      `/api/messages/search/summary?${new URLSearchParams({ q: texte })}`
    );
    this.verifierGenerationSession(generation);
    const moi = this.utilisateurConnecte?.id;
    const total = (entree) =>
      Number.isSafeInteger(entree?.count) && entree.count > 0
        ? entree.count
        : 0;
    const cible = (entree, prefixe) =>
      typeof entree?.conversationId === 'string' &&
      entree.conversationId.startsWith(prefixe)
        ? entree.conversationId.slice(prefixe.length)
        : null;
    const prives = (
      Array.isArray(brut?.directMessages) ? brut.directMessages : []
    )
      .map((entree) => ({
        autreId: cible(entree, 'dm:'),
        total: total(entree),
      }))
      .filter(({ autreId, total }) => autreId && total > 0);
    const serveursBruts = (Array.isArray(brut?.servers) ? brut.servers : [])
      .filter((entree) => typeof entree?.serverId === 'string')
      .filter((entree) => total(entree) > 0);
    await Promise.all([
      this.resoudrePseudos(prives.map(({ autreId }) => autreId)),
      serveursBruts.some(({ serverId }) => !this.serveurs.has(serverId)) &&
        this.chargerServeurs().catch(() => undefined),
    ]);
    this.verifierGenerationSession(generation);
    const nom = (id) =>
      this.profilsPublics.get(id)?.alias ??
      this.utilisateursConnus.get(id)?.pseudo ??
      null;
    return {
      prives: prives.map(({ autreId, total }) => ({
        conversationId: creerDmId(moi, autreId),
        nom: nom(autreId),
        total,
      })),
      serveurs: serveursBruts.map((entree) => {
        const serveur = this.serveurs.get(entree.serverId);
        const salons = new Map(
          (serveur?.salons ?? []).map((salon) => [salon.id, salon])
        );
        return {
          serveurId: entree.serverId,
          nom: serveur?.nom ?? null,
          parDefaut: Boolean(serveur?.parDefaut),
          total: total(entree),
          salons: (Array.isArray(entree.channels) ? entree.channels : [])
            .map((salon) => ({
              salonId: cible(salon, 'room:'),
              total: total(salon),
            }))
            .filter(({ salonId, total }) => salonId && total > 0)
            .map(({ salonId, total }) => ({
              salonId,
              nom: salons.get(salonId)?.nom ?? null,
              vocal: Boolean(salons.get(salonId)?.vocal),
              total,
            })),
        };
      }),
    };
  },

  nomLecteur(id) {
    return (
      this.profilsPublics.get(id)?.alias ??
      this.utilisateursConnus.get(id)?.pseudo ??
      null
    );
  },

  async obtenirLectures({ type, conversationId }) {
    const bruts =
      type === 'salon'
        ? ((
            await this.appelHttp(
              `/api/messages/rooms/${encodeURIComponent(conversationId)}/read-states`
            )
          )?.lecteurs ?? [])
        : [
            await this.appelHttp(
              `/api/messages/conversations/${encodeURIComponent(this.autreParticipantDm(conversationId))}/read-state`
            ),
          ].filter(Boolean);
    await this.resoudrePseudos(bruts.map((brut) => brut.userId));
    return {
      lecteurs: bruts.map((brut) => ({
        utilisateurId: brut.userId,
        nom: this.nomLecteur(brut.userId),
        luJusqua: brut.lastReadAt ? new Date(brut.lastReadAt).getTime() : null,
        dernierMessageLuId: brut.lastReadMessageId ?? null,
      })),
    };
  },

  async traiterLectureEntrante(evt) {
    const moi = this.utilisateurConnecte?.id;
    if (
      !moi ||
      typeof evt?.userId !== 'string' ||
      typeof evt.targetId !== 'string' ||
      typeof evt.lastReadAt !== 'string'
    ) {
      return;
    }
    const luJusqua = Date.parse(evt.lastReadAt);
    if (!Number.isFinite(luJusqua)) return;
    const deMoi = evt.userId === moi;
    let lecture;
    if (evt.kind === 'room') {
      lecture = { type: 'salon', conversationId: evt.targetId };
    } else if (evt.kind === 'dm' && (deMoi || evt.targetId === moi)) {
      lecture = {
        type: 'prive',
        conversationId: creerDmId(moi, deMoi ? evt.targetId : evt.userId),
      };
    } else {
      return;
    }
    await (deMoi ? undefined : this.resoudrePseudos([evt.userId]));
    this.emettre('lecture', {
      ...lecture,
      utilisateurId: evt.userId,
      nom: this.nomLecteur(evt.userId),
      luJusqua,
      dernierMessageLuId: evt.lastReadMessageId ?? null,
      deMoi,
    });
  },
};
