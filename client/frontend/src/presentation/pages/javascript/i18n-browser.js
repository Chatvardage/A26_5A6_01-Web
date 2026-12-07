'use strict';

(function (global) {
  let langueActuelle = 'fr';
  let langueParDefaut = 'fr';

  let dictionnaires = {};
  let langues = [];
  let source = null;
  let demande = 0;

  function chercher(dictionnaire, cle) {
    const brut = cle
      .split('.')
      .reduce(
        (acc, partie) =>
          acc && typeof acc === 'object' ? acc[partie] : undefined,
        dictionnaire
      );
    return typeof brut === 'string' ? brut : undefined;
  }

  function t(cle, params) {
    let texte =
      chercher(dictionnaires[langueActuelle], cle) ??
      chercher(dictionnaires[langueParDefaut], cle) ??
      cle;
    if (params) {
      for (const cleParam of Object.keys(params)) {
        texte = texte.split(`{${cleParam}}`).join(String(params[cleParam]));
      }
    }
    return texte;
  }

  function appliquerTraductionsStatiques() {
    global.document.documentElement.lang = langueActuelle;
    global.document.documentElement.dir = direction();
    global.document.documentElement.classList.remove('i18n-en-attente');
    global.document.querySelectorAll('[data-i18n]').forEach((element) => {
      element.textContent = t(element.dataset.i18n);
    });
    global.document.querySelectorAll('[data-i18n-title]').forEach((element) => {
      element.setAttribute('title', t(element.dataset.i18nTitle));
    });
    global.document
      .querySelectorAll('[data-i18n-aria-label]')
      .forEach((element) => {
        element.setAttribute('aria-label', t(element.dataset.i18nAriaLabel));
      });
    global.document
      .querySelectorAll('[data-i18n-placeholder]')
      .forEach((element) => {
        element.setAttribute('placeholder', t(element.dataset.i18nPlaceholder));
      });
  }

  function messageErreur(erreur) {
    const brutAvecPrefixe =
      erreur instanceof Error ? erreur.message : String(erreur);
    const brut = brutAvecPrefixe.replace(
      /^Error invoking remote method '[^']+': (?:Error: )?/,
      ''
    );

    const [code, ...params] = brut.split('|');
    const cle = `errors.${code}`;
    const brutTraduit = t(cle);

    if (brutTraduit === cle) {
      return brut;
    }
    if (!params.length) return brutTraduit;
    const nomParametre = brutTraduit.match(/\{(\w+)\}/)?.[1];
    return nomParametre ? t(cle, { [nomParametre]: params[0] }) : brutTraduit;
  }

  async function chargerDictionnaires(langue) {
    if (!source || Object.hasOwn(dictionnaires, langue)) return true;
    try {
      const recus = await source.obtenirDictionnairesI18n(langue);
      dictionnaires = { ...dictionnaires, [langue]: {}, ...recus };
      return true;
    } catch {
      return false;
    }
  }

  async function initialiserDepuisElectronAPI(electronAPI) {
    source = electronAPI;
    const [resultatLangue, resultatLangueParDefaut, resultatLangues] =
      await Promise.allSettled([
        electronAPI.obtenirLangue(),
        electronAPI.obtenirLangueParDefaut(),
        electronAPI.obtenirLanguesI18n(),
      ]);

    if (resultatLangueParDefaut.status === 'fulfilled') {
      langueParDefaut = resultatLangueParDefaut.value;
    }
    if (
      resultatLangues.status === 'fulfilled' &&
      Array.isArray(resultatLangues.value)
    ) {
      langues = resultatLangues.value;
    }

    await definirLangueActuelle(
      resultatLangue.status === 'fulfilled'
        ? resultatLangue.value
        : langueParDefaut
    );
    return langueActuelle;
  }

  function entreeLangue(langue) {
    return (
      langues.find((entree) => entree.code === langue) ??
      langues.find((entree) => entree.code === langueParDefaut)
    );
  }

  function languesProposees() {
    const disponibles = langues.filter((entree) => entree.disponible);
    return disponibles.length > 0
      ? disponibles.map(({ code, nomNatif }) => ({ code, nomNatif }))
      : [{ code: langueActuelle, nomNatif: langueActuelle }];
  }

  function direction(langue = langueActuelle) {
    return entreeLangue(langue)?.direction === 'rtl' ? 'rtl' : 'ltr';
  }

  function nomNatif(langue) {
    return langues.find((entree) => entree.code === langue)?.nomNatif ?? langue;
  }

  function localeIntl(langue = langueActuelle) {
    return entreeLangue(langue)?.localeIntl ?? langue;
  }

  function obtenirLangue() {
    return langueActuelle;
  }

  function langueChargee(langue) {
    return Object.hasOwn(dictionnaires, langue);
  }

  async function definirLangueActuelle(langue) {
    const numero = ++demande;
    const charge = await chargerDictionnaires(langue);
    if (!charge || numero !== demande) return false;
    langueActuelle = langue;
    global.dispatchEvent(new global.Event('i18n:change'));
    return true;
  }

  global.I18n = {
    t,
    appliquerTraductionsStatiques,
    messageErreur,
    initialiserDepuisElectronAPI,
    obtenirLangue,
    langueChargee,
    localeIntl,
    languesProposees,
    nomNatif,
    direction,
    definirLangueActuelle,
  };
})(window);
