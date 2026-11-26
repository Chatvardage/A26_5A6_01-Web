'use strict';

(() => {
  const hote = window.parent === window ? null : window.parent.chatvardagePont;
  if (!hote) {
    window.location.replace('/');
    return;
  }
  const cloner = (valeur) => (valeur === undefined ? undefined : structuredClone(valeur));
  const retraits = new Map();

  const ipcRenderer = {
    invoke(canal, donnees) {
      return new Promise((resoudre, rejeter) => {
        hote.invoquer(canal, donnees).then(
          (resultat) => resoudre(cloner(resultat)),
          (erreur) => rejeter(new Error(String(erreur?.message ?? erreur ?? ''))),
        );
      });
    },
    on(canal, ecouteur) {
      const retirer = hote.ecouter(canal, (donnees) => ecouteur({}, cloner(donnees)));
      const parCanal = retraits.get(canal) ?? new Map();
      parCanal.set(ecouteur, retirer);
      retraits.set(canal, parCanal);
      return ipcRenderer;
    },
    removeListener(canal, ecouteur) {
      retraits.get(canal)?.get(ecouteur)?.();
      retraits.get(canal)?.delete(ecouteur);
      return ipcRenderer;
    },
  };

  window.addEventListener('pagehide', () => {
    for (const parCanal of retraits.values()) {
      for (const retirer of parCanal.values()) retirer();
    }
    retraits.clear();
  });
  window.addEventListener('pointerdown', () => hote.demanderPermissionNotifications(), {
    once: true,
  });

  window.process = { platform: 'web' };
  window.require = (module) => {
    if (module !== 'electron') throw new Error(`Module inconnu : ${module}`);
    return {
      ipcRenderer,
      contextBridge: {
        exposeInMainWorld(cle, api) {
          Object.defineProperty(window, cle, {
            value: Object.freeze(api),
            enumerable: true,
          });
        },
      },
    };
  };
})();
