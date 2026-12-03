'use strict';

module.exports = {
  app: {
    getPath: () => '',
    on(evenement, rappel) {
      if (evenement !== 'browser-window-focus') return;
      window.addEventListener('focus', () => rappel());
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') rappel();
      });
    },
  },
  Menu: { setApplicationMenu() {} },
  safeStorage: {
    isEncryptionAvailable: () => require('./coffre-cles.js').coffrePersistant(),
    getSelectedStorageBackend: () => 'navigateur',
  },
};
