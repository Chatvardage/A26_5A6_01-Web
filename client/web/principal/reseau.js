'use strict';

const { chatGateway } = require('./gateway');

const DUREE_SOMMEIL_MS = 60_000;

function surveillerReseauSysteme() {
  window.addEventListener('online', () => chatGateway.signalerReseauSysteme(true));
  window.addEventListener('offline', () => chatGateway.signalerReseauSysteme(false));
  let masqueeDepuis = null;
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      masqueeDepuis = Date.now();
      return;
    }
    if (masqueeDepuis && Date.now() - masqueeDepuis > DUREE_SOMMEIL_MS) {
      chatGateway.signalerReveil();
    }
    masqueeDepuis = null;
  });
  document.addEventListener('resume', () => chatGateway.signalerReveil());
  if (!navigator.onLine) chatGateway.signalerReseauSysteme(false);
}

module.exports = { surveillerReseauSysteme };
