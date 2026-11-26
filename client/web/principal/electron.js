'use strict';

module.exports = {
  app: { getPath: () => '', isPackaged: true },
  Menu: { setApplicationMenu() {} },
  safeStorage: {
    isEncryptionAvailable: () => true,
    getSelectedStorageBackend: () => 'navigateur',
  },
};
