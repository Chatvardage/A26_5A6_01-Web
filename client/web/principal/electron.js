'use strict';

module.exports = {
  app: {
    getPath: () => '',
    isPackaged: true,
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
    isEncryptionAvailable: () => true,
    getSelectedStorageBackend: () => 'navigateur',
  },
};
