/* global t -- défini par profil.js */
(() => {
  const $ = (id) => document.getElementById(id);
  const el = {
    statut: $('assistant-statut'),
    connexion: $('assistant-connexion'),
    motDePasse: $('assistant-mot-de-passe'),
    connecter: $('assistant-connecter'),
    connecte: $('assistant-connecte'),
    claudeStatut: $('assistant-claude-statut'),
    claude: $('assistant-claude'),
    deconnecter: $('assistant-deconnecter'),
    message: $('assistant-message'),
    bureau: $('assistant-bureau'),
    telecharger: $('assistant-telecharger'),
    guide: $('assistant-guide'),
  };
  const api = window.electronAPI;
  if (!el.statut || typeof api?.etatAssistantMcp !== 'function') return;

  const traduire = (cle) => (typeof t === 'function' ? t(cle) : cle);
  let extraits = {};

  function annoncer(cle, genre, detail = '', surChamp = false) {
    el.message.textContent = [traduire(cle), detail].filter(Boolean).join(' ');
    el.message.dataset.kind = genre;
    el.message.hidden = false;
    lierErreurChamp(surChamp);
  }

  function lierErreurChamp(lie) {
    if (lie) {
      el.motDePasse.setAttribute('aria-invalid', 'true');
      el.motDePasse.setAttribute('aria-describedby', el.message.id);
    } else {
      el.motDePasse.removeAttribute('aria-invalid');
      el.motDePasse.removeAttribute('aria-describedby');
    }
  }

  function ecrireStatut(element, cle) {
    element.dataset.i18n = cle;
    element.textContent = traduire(cle);
  }

  function afficher(etat) {
    const bureau = etat?.bureau;
    el.bureau.hidden = !bureau;
    el.statut.hidden = Boolean(bureau);
    if (bureau) {
      el.telecharger.href = bureau.telechargement;
      el.guide.href = bureau.guide;
    }
    const disponible = etat?.disponible === true;
    const connecte = disponible && etat.connecte === true;
    ecrireStatut(
      el.statut,
      !disponible
        ? 'assistantMcp.unavailable'
        : connecte
          ? 'assistantMcp.connected'
          : 'assistantMcp.disconnected'
    );
    el.connexion.hidden = !disponible || connecte;
    el.connecte.hidden = !connecte;
    if (!connecte) return;
    extraits = { json: etat.json, claudeCode: etat.claudeCode };
    const { detecte, configure } = etat.claudeDesktop;
    el.claude.hidden = !detecte;
    ecrireStatut(
      el.claudeStatut,
      !detecte
        ? 'assistantMcp.claudeMissing'
        : configure
          ? 'assistantMcp.claudeConfigured'
          : 'assistantMcp.claudeNotConfigured'
    );
  }

  async function actualiser() {
    try {
      afficher(await api.etatAssistantMcp());
    } catch {
      afficher(null);
    }
  }

  async function avecBouton(bouton, action) {
    const avaitLeFocus = document.activeElement === bouton;
    bouton.disabled = true;
    try {
      await action();
    } catch {
      annoncer('assistantMcp.error', 'error');
    } finally {
      bouton.disabled = false;
      if (avaitLeFocus && document.activeElement === document.body) {
        bouton.focus();
      }
    }
  }

  const RAISONS_CONNEXION = {
    identifiants: 'assistantMcp.passwordRequired',
    motDePasse: 'profile.currentPasswordIncorrect',
    debit: 'errors.ERR_HTTP_429',
    reseau: 'errors.ERR_RESEAU_INDISPONIBLE',
    lancement: 'assistantMcp.launchFailed',
  };

  el.motDePasse.addEventListener('input', () => lierErreurChamp(false));

  el.connexion.addEventListener('submit', (event) => {
    event.preventDefault();
    const motDePasse = el.motDePasse.value;
    if (!motDePasse) {
      annoncer('assistantMcp.passwordRequired', 'error', '', true);
      el.motDePasse.focus();
      return;
    }
    void avecBouton(el.connecter, async () => {
      const resultat = await api.connecterAssistantMcp(motDePasse);
      el.motDePasse.value = '';
      if (resultat?.ok) {
        annoncer('assistantMcp.connectedDone', 'ok');
        await actualiser();
        el.connecte.querySelector('button:not([hidden])')?.focus();
        return;
      }
      annoncer(
        RAISONS_CONNEXION[resultat?.raison] ?? 'assistantMcp.connectFailed',
        'error',
        resultat?.raison === 'refus' ? resultat.detail : '',
        ['refus', 'identifiants', 'motDePasse'].includes(resultat?.raison)
      );
    });
  });

  const RAISONS_CLAUDE = {
    absent: 'assistantMcp.claudeMissing',
    invalide: 'assistantMcp.claudeInvalid',
  };

  el.claude.addEventListener('click', () =>
    avecBouton(el.claude, async () => {
      const resultat = await api.configurerClaudeDesktop();
      if (resultat?.ok) annoncer('assistantMcp.claudeAdded', 'ok');
      else
        annoncer(
          RAISONS_CLAUDE[resultat?.raison] ?? 'assistantMcp.error',
          'error'
        );
      await actualiser();
    })
  );

  for (const bouton of document.querySelectorAll('[data-copier]')) {
    bouton.addEventListener('click', () =>
      avecBouton(bouton, async () => {
        await navigator.clipboard.writeText(extraits[bouton.dataset.copier]);
        annoncer('assistantMcp.copied', 'ok');
      })
    );
  }

  el.deconnecter.addEventListener('click', () =>
    avecBouton(el.deconnecter, async () => {
      const resultat = await api.deconnecterAssistantMcp();
      annoncer(
        resultat?.ok
          ? 'assistantMcp.disconnectedDone'
          : resultat?.enAttente
            ? 'assistantMcp.revocationPending'
            : resultat?.perdu
              ? 'assistantMcp.revocationLost'
              : 'assistantMcp.error',
        resultat?.ok ? 'ok' : 'error'
      );
      await actualiser();
      if (!el.connexion.hidden) el.motDePasse.focus();
    })
  );

  void actualiser();
})();
