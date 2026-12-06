'use strict';

(() => {
  const dialogue = document.getElementById('conversation-theme-dialog');
  const contenu = document.getElementById('conversation-theme-content');
  if (!dialogue || !contenu) return;
  const api = window.electronAPI;
  const main = document.getElementById('main');
  let controle = null;
  let cleAppliquee = null;
  let sequence = 0;

  function cibleActive() {
    if (window.groupesPrivesDm?.estOuvert()) {
      return { type: 'groupe', id: window.groupesPrivesDm.idOuvert() };
    }
    const conversation = state.conversations.find(
      (element) => element.id === state.activeConversationId
    );
    return conversation?.otherUser?.id
      ? { type: 'direct', id: conversation.otherUser.id }
      : null;
  }

  function messageErreurTheme(erreur) {
    const texte = I18n.messageErreur(erreur);
    return texte.startsWith('ERR_') ? t('conversationTheme.saveError') : texte;
  }

  async function actualiser(forcer = false) {
    const cible = cibleActive();
    const cle = cible ? `${cible.type}:${cible.id}` : null;
    if (!forcer && cle === cleAppliquee) return;
    if (cle !== cleAppliquee) window.ThemeConversation.retirer(main);
    cleAppliquee = cle;
    const courant = ++sequence;
    if (!cible || typeof api?.obtenirThemeConversation !== 'function') return;
    let complet = null;
    let fond = null;
    let cadrage = null;
    let transparent = false;
    try {
      const conversation = await api.obtenirThemeConversation(cible);
      fond = conversation?.fond ?? null;
      cadrage = conversation?.fondCadrage ?? null;
      transparent = conversation?.fondTransparent === true;
      if (conversation?.theme) {
        complet = await api.resoudreTheme(
          conversation.theme,
          conversation.theme === window.ThemeConversation.PERSONNALISE
            ? conversation.couleursPerso
            : null
        );
      }
    } catch {
      if (courant === sequence) cleAppliquee = null;
      return;
    }
    if (courant !== sequence) return;
    if (complet) window.ThemeConversation.appliquer(main, complet);
    else window.ThemeConversation.retirer(main);
    window.ThemeConversation.appliquerFond(main, fond, cadrage, transparent);
  }

  function demarrer() {
    api.onThemeConversationChange?.((evenement) => {
      const cible = cibleActive();
      if (cible?.type === evenement?.type && cible?.id === evenement?.id) {
        void actualiser(true);
      }
    });
    api.onSynchronisationRequise?.(() => void actualiser(true));
    void actualiser();
  }

  function fermer() {
    controle?.demonter();
    controle = null;
    if (dialogue.open) dialogue.close();
  }

  function ouvrir() {
    const cible = cibleActive();
    if (!cible) return;
    controle?.demonter();
    controle = window.ThemeConversation.monter(contenu, {
      api,
      cible,
      t,
      preparerFond: (fichier) => window.FondImage.preparer(fichier),
      formeZone: () => ({
        largeur: main.clientWidth,
        hauteur: main.clientHeight,
      }),
      langue: () => I18n.obtenirLangue(),
      messageErreur: messageErreurTheme,
      surEnregistre: () => void actualiser(true),
      surFermer: fermer,
    });
    if (!dialogue.open) dialogue.showModal();
    const monte = controle;
    void controle.charger().then(() => {
      if (controle !== monte || !dialogue.open) return;
      const actif = document.activeElement;
      if (dialogue.contains(actif) && actif.matches('input, button, select')) {
        return;
      }
      contenu
        .querySelector('input:checked, input, button')
        ?.focus({ preventScroll: true });
    });
  }

  window.themeConversationPage = { demarrer, actualiser };
  dialogue.addEventListener('close', () => {
    controle?.demonter();
    controle = null;
  });
  window.addEventListener('i18n:change', () => controle?.retraduire());
  for (const id of [
    'open-conversation-theme',
    'open-group-conversation-theme',
  ]) {
    document.getElementById(id)?.addEventListener('click', ouvrir);
  }
})();
