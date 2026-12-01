/* global CameraApercu, SelecteurFiltres, t -- définis par camera-apercu.js, selecteur-filtres.js et profil.js */
(() => {
  const section = document.getElementById('section-camera');
  if (!section || typeof CameraApercu === 'undefined') return;
  const mediaDevices = navigator.mediaDevices;
  if (!mediaDevices) return;
  const grille = section.querySelector('[data-filtres]');
  const message = section.querySelector('[data-filtres-message]');
  let codeMessage = null;

  function afficherMessage(code) {
    codeMessage = code;
    message.textContent = code ? t(`errors.${code}`) : '';
    message.hidden = !code;
  }

  const filtreInitial = SelecteurFiltres.lireChoix();
  let selecteur = null;
  const apercu = CameraApercu.monter(section, {
    t,
    mediaDevices,
    moteur: globalThis.PipelineFiltres,
    filtre: filtreInitial,
    surErreurFiltre: () => {
      selecteur.choisir('aucun');
      SelecteurFiltres.ecrireChoix('aucun');
      afficherMessage('ERR_FILTRE_INDISPONIBLE');
    },
  });
  selecteur = SelecteurFiltres.monter(grille, {
    filtreCourant: filtreInitial,
    t,
    surChoix: (id) => {
      afficherMessage(null);
      SelecteurFiltres.ecrireChoix(id);
      apercu.changerFiltre(id);
    },
  });

  window.addEventListener('pagehide', apercu.arreter);
  window.addEventListener('i18n:change', () => {
    apercu.retraduire();
    selecteur.retraduire();
    afficherMessage(codeMessage);
  });
})();
