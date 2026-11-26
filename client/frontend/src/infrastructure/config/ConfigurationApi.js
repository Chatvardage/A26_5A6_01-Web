'use strict';

const URL_API_HTTP_PAR_DEFAUT = 'http://localhost:3000';
const URL_API_BETA = 'https://api.chatvardage.xyz';

function obtenirConfiguration({ empaquetee = false } = {}) {
  const baseUrlHttp = verifierOrigine(
    process.env.CHATVARDAGE_API_URL ||
      (empaquetee ? URL_API_BETA : URL_API_HTTP_PAR_DEFAUT)
  );
  return {
    baseUrlHttp,
    baseUrlSocket: verifierOrigine(
      process.env.CHATVARDAGE_SOCKET_URL || baseUrlHttp
    ),
  };
}

function verifierOrigine(valeur) {
  const url = new URL(valeur);
  if (
    !['http:', 'https:'].includes(url.protocol) ||
    url.username ||
    url.password ||
    url.pathname !== '/' ||
    url.search ||
    url.hash
  ) {
    throw new Error(
      'Le serveur doit être une origine HTTP(S) sans identifiants.'
    );
  }
  const locale = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
  if (
    url.protocol !== 'https:' &&
    !locale &&
    process.env.NODE_ENV !== 'development'
  ) {
    throw new Error('HTTPS est requis pour un serveur distant.');
  }
  return url.origin;
}

module.exports = {
  obtenirConfiguration,
  verifierOrigine,
};
