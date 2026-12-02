'use strict';

const TYPES = ['groupe', 'direct'];

function cheminTheme({ type, id }) {
  if (!TYPES.includes(type) || typeof id !== 'string' || !id) {
    throw new Error('ERR_CONVERSATION_THEME_INVALIDE');
  }
  const base =
    type === 'groupe'
      ? `/api/messages/groupes/${encodeURIComponent(id)}`
      : `/api/messages/conversations/${encodeURIComponent(id)}`;
  return `${base}/theme`;
}

module.exports = {
  async avecFondConversation(cible, theme) {
    const cle = `${cible.type}:${cible.id}`;
    this.fondsConversations ??= new Map();
    if (!theme.fondVersion) {
      this.fondsConversations.delete(cle);
      return { ...theme, fond: null };
    }
    const connu = this.fondsConversations.get(cle);
    if (connu?.version === theme.fondVersion) {
      return { ...theme, fond: connu.fond };
    }
    const fond = await this.appelHttp(`${cheminTheme(cible)}/fond`).then(
      (reponse) => reponse.fond,
      () => undefined
    );
    if (fond === undefined) return { ...theme, fond: connu?.fond ?? null };
    this.fondsConversations.set(cle, { version: theme.fondVersion, fond });
    return { ...theme, fond };
  },

  async obtenirThemeConversation({ type, id }) {
    const cible = { type, id };
    return this.avecFondConversation(
      cible,
      await this.appelHttp(cheminTheme(cible))
    );
  },

  async modifierThemeConversation({
    type,
    id,
    theme,
    couleursPerso,
    fond,
    fondCadrage,
    fondTransparent,
  }) {
    const cible = { type, id };
    const corps = {};
    if (theme !== undefined) corps.theme = theme;
    if (couleursPerso !== undefined) corps.couleursPerso = couleursPerso;
    if (fond !== undefined) corps.fond = fond;
    if (fondCadrage !== undefined) corps.fondCadrage = fondCadrage;
    if (fondTransparent !== undefined) {
      corps.fondTransparent = fondTransparent;
    }
    const resultat = await this.appelHttp(cheminTheme(cible), {
      methode: 'PATCH',
      corps,
      delaiMs: 30_000,
    });
    if (typeof fond === 'string') {
      this.fondsConversations ??= new Map();
      this.fondsConversations.set(`${type}:${id}`, {
        version: resultat.fondVersion,
        fond,
      });
    }
    return this.avecFondConversation(cible, resultat);
  },

  async effacerThemeConversation({ type, id }) {
    const cible = { type, id };
    const resultat = await this.appelHttp(cheminTheme(cible), {
      methode: 'DELETE',
    });
    return this.avecFondConversation(cible, resultat);
  },
};
