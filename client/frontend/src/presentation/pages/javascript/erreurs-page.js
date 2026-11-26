(function (racine) {
  let enCours = false;

  function relayer(donnees) {
    if (enCours) return;
    enCours = true;
    try {
      Promise.resolve(racine.electronAPI?.signalerErreurPage?.(donnees))
        .catch(() => undefined)
        .finally(() => {
          enCours = false;
        });
    } catch {
      enCours = false;
    }
  }

  racine.addEventListener('error', (evenement) => {
    relayer({
      message: evenement.message,
      source: evenement.filename,
      ligne: evenement.lineno,
      colonne: evenement.colno,
      pile: evenement.error?.stack,
    });
  });

  racine.addEventListener('unhandledrejection', (evenement) => {
    const raison = evenement.reason;
    relayer({
      message: raison?.message ?? String(raison),
      source: racine.location?.href,
      pile: raison?.stack,
    });
  });
})(globalThis);
