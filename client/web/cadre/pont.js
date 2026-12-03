'use strict';

(() => {
  const hote = window.top === window ? null : window.top.chatvardagePont;
  const dansSuperposition = window.parent !== window.top;
  if (!hote) {
    window.location.replace('/');
    return;
  }
  const cloner = (valeur) => (valeur === undefined ? undefined : structuredClone(valeur));
  const retraits = new Map();

  const ipcRenderer = {
    invoke(canal, donnees) {
      const nom =
        dansSuperposition && canal === 'navigate' ? 'navigation:superposition-demande' : canal;
      return new Promise((resoudre, rejeter) => {
        hote.invoquer(nom, donnees).then(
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
  const demanderPermission = () => hote.demanderPermissionNotifications();
  window.addEventListener('click', demanderPermission);
  window.addEventListener('keydown', demanderPermission);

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
