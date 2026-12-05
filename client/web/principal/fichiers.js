'use strict';

const { chatGateway } = require('./gateway');
const { envoyer, exposerCanal } = require('./securite');

const LONGUEUR_MAX_NOM = 200;
const CARACTERES_INTERDITS = '\u007f<>:"/\\|?*';
const envoisSuivis = new WeakMap();

function caractereInterdit(caractere) {
  const code = caractere.codePointAt(0);
  return (
    code < 0x20 ||
    (code >= 0x80 && code <= 0x9f) ||
    code === 0x200e ||
    code === 0x200f ||
    (code >= 0x202a && code <= 0x202e) ||
    (code >= 0x2066 && code <= 0x2069) ||
    CARACTERES_INTERDITS.includes(caractere)
  );
}

function nomSur(nom) {
  const net = [...String(nom ?? '')]
    .map((caractere) => (caractereInterdit(caractere) ? '_' : caractere))
    .join('')
    .replace(/[. ]+$/, '')
    .trim();
  const tronque = [...net].slice(0, LONGUEUR_MAX_NOM).join('');
  return tronque.replace(/[._]/g, '') ? tronque : 'fichier';
}

function enregistrerFichier({ nom, donnees } = {}) {
  if (!(donnees instanceof ArrayBuffer)) {
    throw new Error('ERR_FICHIERS_INVALIDES');
  }
  const url = URL.createObjectURL(new Blob([donnees]));
  const lien = document.createElement('a');
  lien.href = url;
  lien.download = nomSur(nom);
  lien.hidden = true;
  document.body.append(lien);
  lien.click();
  lien.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
  return { enregistre: true };
}

function entetes(texte) {
  return new Headers(
    texte
      .trim()
      .split(/\r?\n/)
      .filter(Boolean)
      .map((ligne) => {
        const separateur = ligne.indexOf(':');
        return [ligne.slice(0, separateur).trim(), ligne.slice(separateur + 1).trim()];
      }),
  );
}

function envoyerAvecProgression(url, init, progression) {
  return new Promise((resoudre, rejeter) => {
    const requete = new XMLHttpRequest();
    const signal = init.signal;
    const abandonner = () => requete.abort();
    requete.open(init.method ?? 'GET', url);
    requete.responseType = 'arraybuffer';
    for (const [nom, valeur] of new Headers(init.headers)) requete.setRequestHeader(nom, valeur);
    requete.upload.addEventListener('progress', (evenement) => {
      if (evenement.lengthComputable) progression(evenement.loaded, evenement.total);
    });
    requete.addEventListener('load', () => {
      signal?.removeEventListener('abort', abandonner);
      const sansCorps = [204, 205, 304].includes(requete.status);
      resoudre(
        new Response(sansCorps ? null : requete.response, {
          status: requete.status,
          statusText: requete.statusText,
          headers: entetes(requete.getAllResponseHeaders()),
        }),
      );
    });
    for (const evenement of ['error', 'abort', 'timeout']) {
      requete.addEventListener(evenement, () => {
        signal?.removeEventListener('abort', abandonner);
        rejeter(new TypeError('Failed to fetch'));
      });
    }
    if (signal?.aborted) {
      rejeter(new TypeError('Failed to fetch'));
      return;
    }
    signal?.addEventListener('abort', abandonner, { once: true });
    requete.send(init.body);
  });
}

function suivreEnvoisMultipart(passerelle, portee = globalThis) {
  const appelHttp = passerelle.appelHttp.bind(passerelle);
  passerelle.appelHttp = (chemin, options = {}, ...reste) => {
    if (!options.multipart || !options.progression) return appelHttp(chemin, options, ...reste);
    envoisSuivis.set(options.corps, options.progression);
    return appelHttp(chemin, { ...options, progression: undefined }, ...reste);
  };
  const fetchOrigine = portee.fetch.bind(portee);
  portee.fetch = (url, init) => {
    const progression = init?.body && envoisSuivis.get(init.body);
    return progression ? envoyerAvecProgression(url, init, progression) : fetchOrigine(url, init);
  };
}

suivreEnvoisMultipart(chatGateway);
exposerCanal('messages:envoyer-fichiers', (donnees) => chatGateway.envoyerFichiers(donnees));
exposerCanal('messages:lire-fichier', (donnees) => chatGateway.lireFichier(donnees));
exposerCanal('fichiers:enregistrer', enregistrerFichier);
chatGateway.on('progression-fichiers', (evenement) => {
  envoyer('messages:progression-fichiers', evenement);
});

module.exports = { enregistrerFichier, envoyerAvecProgression, nomSur, suivreEnvoisMultipart };
