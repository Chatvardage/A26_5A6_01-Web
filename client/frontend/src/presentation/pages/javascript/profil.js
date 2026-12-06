'use strict';

const I18n =
  window.I18n ??
  (() => {
    console.error(
      '[profil] window.I18n est introuvable : i18n-browser.js doit être chargé avant profil.js (voir profil.html). Traductions désactivées pour cette session (clés brutes affichées).'
    );
    return {
      t: (cle) => cle,
      appliquerTraductionsStatiques: () => {},
      messageErreur: (erreur) =>
        erreur instanceof Error ? erreur.message : String(erreur),
      initialiserDepuisElectronAPI: async () => 'fr',
      obtenirLangue: () => 'fr',
      langueChargee: () => true,
      localeIntl: () => 'fr-CA',
      languesProposees: () => [{ code: 'fr', nomNatif: 'Français' }],
      nomNatif: (code) => code,
      definirLangueActuelle: async () => false,
    };
  })();
const t = I18n.t;
const SelecteurThemes = window.SelecteurThemes;
const EditeurCouleurs = window.EditeurCouleurs;
const appliquerTraductionsStatiques = I18n.appliquerTraductionsStatiques;
const messageErreur = I18n.messageErreur;

const ThemeManager =
  window.ThemeManager ??
  (() => {
    console.error(
      '[profil] window.ThemeManager est introuvable : theme-browser.js doit être chargé avant profil.js (voir profil.html). Le thème reste bloqué sur sombre pour cette session.'
    );
    return {
      appliquerTheme: () => {},
      obtenirTheme: () => 'sombre',
      initialiserDepuisElectronAPI: async () => 'sombre',
    };
  })();

function creerEl(tag, options = {}) {
  const { classe, texte, attrs, enfants } = options;
  const element = document.createElement(tag);
  if (classe) element.className = classe;
  if (texte !== undefined) element.textContent = texte;
  if (attrs) {
    for (const [nom, valeur] of Object.entries(attrs)) {
      element.setAttribute(nom, valeur);
    }
  }
  if (enfants) {
    for (const enfant of enfants) {
      if (enfant) element.appendChild(enfant);
    }
  }
  return element;
}

window.addEventListener('DOMContentLoaded', async () => {
  const $ = (id) => document.getElementById(id);
  const el = {
    homeBtn: $('home-btn'),
    avatar: $('profile-avatar'),
    avatarWrap: document.querySelector('.profile-avatar-wrap'),
    avatarInput: $('avatar-input'),
    avatarRemove: $('avatar-remove'),
    nomAffiche: $('profile-display-name'),
    handle: $('profile-handle'),
    roleBadge: $('profile-role-badge'),
    courrielAffiche: $('profile-email-display'),
    identityForm: $('identity-form'),
    pseudoInput: $('pseudo-input'),
    aliasInput: $('alias-input'),
    identityMessage: $('identity-message'),
    accountForm: $('account-form'),
    emailInput: $('email-input'),
    newPasswordInput: $('new-password-input'),
    currentPasswordField: $('current-password-field'),
    currentPasswordInput: $('current-password-input'),
    accountMessage: $('account-message'),
    deletePasswordInput: $('delete-password-input'),
    deleteMessage: $('delete-message'),
    deleteActions: $('delete-account-actions'),
    backToDashboard: $('back-to-dashboard'),
    logoutBtn: $('logout-btn'),
    logoutAllBtn: $('logout-all-btn'),
    logoutAllMessage: $('logout-all-message'),
    logoutOthersBtn: $('logout-others-btn'),
    logoutOthersMessage: $('logout-others-message'),
    toast: $('toast'),
  };

  let utilisateur = null;
  let preferences = null;

  let minuteurToast = null;

  function notifier(message, erreur = false) {
    if (!el.toast) return;
    el.toast.textContent = message;
    el.toast.classList.toggle('error', erreur);
    el.toast.classList.add('visible');
    window.clearTimeout(minuteurToast);
    minuteurToast = window.setTimeout(
      () => el.toast.classList.remove('visible'),
      2600
    );
  }

  function delierErreur(champ, id) {
    const restants = (champ.getAttribute('aria-describedby') ?? '')
      .split(/\s+/)
      .filter((jeton) => jeton && jeton !== id);
    if (restants.length) {
      champ.setAttribute('aria-describedby', restants.join(' '));
    } else {
      champ.removeAttribute('aria-describedby');
    }
    champ.removeAttribute('aria-invalid');
    delete champ.dataset.erreur;
  }

  function afficherMessageChamp(element, texte, genre, champ = null) {
    if (!element) return;
    element.textContent = texte;
    element.hidden = !texte;
    element.dataset.kind = genre;
    document
      .querySelectorAll(`[data-erreur="${element.id}"]`)
      .forEach((lie) => delierErreur(lie, element.id));
    if (!champ || genre !== 'error' || !texte) return;
    const jetons = (champ.getAttribute('aria-describedby') ?? '')
      .split(/\s+/)
      .filter(Boolean);
    champ.setAttribute('aria-describedby', [...jetons, element.id].join(' '));
    champ.setAttribute('aria-invalid', 'true');
    champ.dataset.erreur = element.id;
  }

  let focusAvantBlocage = null;

  function memoriserFocus() {
    focusAvantBlocage = document.activeElement;
  }

  function rendreFocus() {
    if (
      document.activeElement === document.body &&
      focusAvantBlocage?.isConnected
    ) {
      focusAvantBlocage.focus();
    }
    focusAvantBlocage = null;
  }

  async function avecChargement(bouton, action) {
    const libelle = bouton.textContent;
    bouton.disabled = true;
    bouton.dataset.loading = 'true';
    bouton.textContent = t('profile.saving');
    try {
      return await action();
    } finally {
      bouton.dataset.loading = 'false';
      bouton.textContent = libelle;
    }
  }

  await I18n.initialiserDepuisElectronAPI(window.electronAPI);
  appliquerTraductionsStatiques();
  await ThemeManager.initialiserDepuisElectronAPI(window.electronAPI);

  function afficherEntete() {
    const pseudo = el.pseudoInput?.value.trim() || utilisateur?.pseudo || '';
    const alias = el.aliasInput?.value.trim() || '';
    const nom = alias || pseudo || '…';
    if (el.nomAffiche) el.nomAffiche.textContent = nom;
    if (el.avatar) {
      if (preferences?.avatar) {
        let image = el.avatar.querySelector('img');
        if (!image) {
          image = creerEl('img', { attrs: { alt: '', draggable: 'false' } });
          el.avatar.replaceChildren(image);
        }
        if (image.getAttribute('src') !== preferences.avatar) {
          image.src = preferences.avatar;
        }
      } else {
        el.avatar.textContent = nom.charAt(0).toUpperCase() || '?';
      }
    }
    if (el.avatarRemove) el.avatarRemove.hidden = !preferences?.avatar;
    if (el.handle) el.handle.textContent = pseudo ? `@${pseudo}` : '';
    if (el.courrielAffiche)
      el.courrielAffiche.textContent = utilisateur?.courriel ?? '';
    if (el.roleBadge) {
      const role = utilisateur?.role;
      const cle = role === 'admin' ? 'channels.roleAdmin' : null;
      el.roleBadge.hidden = !cle;
      el.roleBadge.textContent = cle ? t(cle) : '';
    }
  }

  function cocher(nom, valeur) {
    document
      .querySelectorAll(`input[name="${nom}"]`)
      .forEach((radio) => (radio.checked = radio.value === valeur));
  }

  let catalogueThemes = [];
  let modeAffiche = 'sombre';
  let apercuEnCours = false;
  let editeurBloque = false;
  const SELECTEUR_BLOCABLE =
    '#editeur-couleurs input, #editeur-couleurs button, #theme-grid input, input[name="themeMode"]';

  function appliquerBlocage() {
    document
      .querySelectorAll(SELECTEUR_BLOCABLE)
      .forEach((element) => (element.disabled = editeurBloque));
  }
  let rafraichirTextesEditeur = () => {};

  function afficherSelecteurTheme() {
    const grille = $('theme-grid');
    if (!grille) return;
    SelecteurThemes.afficherGrille(grille, {
      catalogue: catalogueThemes,
      mode: modeAffiche,
      themeActuel: preferences?.theme,
      t,
    });
    cocher('themeMode', modeAffiche);
    if (editeurBloque) appliquerBlocage();
  }

  let langueDemandee = null;
  let demandeLangue = 0;

  function afficherPreferences(nouvelles) {
    const avatarChange = nouvelles.avatar !== preferences?.avatar;
    if (
      nouvelles.theme !== preferences?.theme ||
      JSON.stringify(nouvelles.couleursPerso ?? null) !==
        JSON.stringify(preferences?.couleursPerso ?? null)
    ) {
      modeAffiche = SelecteurThemes.modeDuTheme(
        nouvelles.theme,
        nouvelles.couleursPerso
      );
    }
    preferences = nouvelles;
    if (avatarChange) afficherEntete();
    if (!apercuEnCours) {
      ThemeManager.appliquerTheme(nouvelles.theme, nouvelles.couleursPerso);
    }
    if (
      nouvelles.langue &&
      (nouvelles.langue !== (langueDemandee ?? I18n.obtenirLangue()) ||
        !I18n.langueChargee(nouvelles.langue))
    ) {
      const numero = ++demandeLangue;
      langueDemandee = nouvelles.langue;
      void I18n.definirLangueActuelle(nouvelles.langue).then((appliquee) => {
        if (numero !== demandeLangue) return;
        if (appliquee) retraduirePage();
        else langueDemandee = null;
      });
    }
    afficherSelecteurTheme();
    choisirLangueAffichee(nouvelles.langue);
    cocher('modeNotification', nouvelles.modeNotification);
  }

  function retraduirePage() {
    appliquerTraductionsStatiques();
    document
      .querySelectorAll('.field-message')
      .forEach((message) => afficherMessageChamp(message, '', 'ok'));
    document
      .querySelectorAll('[data-confirme]')
      .forEach((bouton) => delete bouton.dataset.confirme);
    rafraichirTextesEditeur();
    afficherEntete();
    afficherBoutonSupprimer();
    void afficherAppareils();
    afficherSelecteurTheme();
  }

  function dateAppareil(valeur) {
    const date = new Date(valeur);
    if (Number.isNaN(date.getTime())) return String(valeur);
    return new Intl.DateTimeFormat(I18n.localeIntl(), {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(date);
  }

  let preferencesConfirmees = null;
  let lectureAppareils = 0;
  let appareilsConnus = null;
  let chaineEnregistrements = Promise.resolve();

  function enregistrerPreferences(modifications) {
    const envoi = chaineEnregistrements.then(() =>
      window.electronAPI.modifierPreferences(modifications)
    );
    chaineEnregistrements = envoi.catch(() => {});
    return envoi;
  }
  let enregistrementEnCours = null;
  let modificationsEnAttente = null;
  let envoiEnCours = null;

  function confirmerPreferences(nouvelles) {
    preferencesConfirmees = nouvelles;
    afficherPreferences({
      ...nouvelles,
      ...envoiEnCours,
      ...modificationsEnAttente,
    });
  }

  async function enregistrerEnAttente() {
    let erreurNonSignalee = null;
    while (modificationsEnAttente) {
      const envoi = modificationsEnAttente;
      envoiEnCours = envoi;
      modificationsEnAttente = null;
      try {
        preferencesConfirmees = await enregistrerPreferences(envoi);
      } catch (erreur) {
        const perdus = Object.keys(envoi).filter(
          (nom) => !(modificationsEnAttente && nom in modificationsEnAttente)
        );
        if (perdus.length > 0) {
          erreurNonSignalee = erreur;
          const retour = {};
          for (const nom of perdus) retour[nom] = preferencesConfirmees?.[nom];
          afficherPreferences({ ...preferences, ...retour });
        }
      }
    }
    envoiEnCours = null;
    enregistrementEnCours = null;
    if (preferencesConfirmees) confirmerPreferences(preferencesConfirmees);
    if (erreurNonSignalee) notifier(messageErreur(erreurNonSignalee), true);
    else notifier(t('profile.preferencesUpdated'));
  }

  function changerPreference(nom, valeur) {
    afficherPreferences({ ...preferences, [nom]: valeur });
    modificationsEnAttente = { ...modificationsEnAttente, [nom]: valeur };
    enregistrementEnCours ??= enregistrerEnAttente();
    return enregistrementEnCours;
  }

  function remplirLangues() {
    const choix = $('langue');
    if (!choix) return;
    choix.replaceChildren(
      ...I18n.languesProposees().map(({ code, nomNatif }) => {
        const option = document.createElement('option');
        option.value = code;
        option.lang = code;
        option.textContent = nomNatif;
        return option;
      })
    );
    choisirLangueAffichee(preferences?.langue ?? I18n.obtenirLangue());
  }

  function choisirLangueAffichee(langue) {
    const choix = $('langue');
    if (!choix || !langue) return;
    choix.querySelector('option[data-indisponible]')?.remove();
    if (![...choix.options].some((option) => option.value === langue)) {
      const option = document.createElement('option');
      option.value = langue;
      option.lang = langue;
      option.textContent = I18n.nomNatif(langue);
      option.disabled = true;
      option.hidden = true;
      option.dataset.indisponible = '';
      choix.prepend(option);
    }
    choix.value = langue;
  }

  remplirLangues();
  $('langue')?.addEventListener('change', (evenement) => {
    void changerPreference('langue', evenement.target.value);
  });

  for (const nom of ['modeNotification']) {
    document.querySelectorAll(`input[name="${nom}"]`).forEach((radio) => {
      radio.addEventListener('change', () => {
        void changerPreference(nom, radio.value);
      });
    });
  }

  $('theme-grid')?.addEventListener('click', (evenement) => {
    if (
      evenement.target.value === SelecteurThemes.THEME_PERSONNALISE &&
      preferences?.theme === SelecteurThemes.THEME_PERSONNALISE
    ) {
      void ouvrirEditeur();
    }
  });

  $('theme-grid')?.addEventListener('change', (evenement) => {
    if (evenement.target.name !== 'theme') return;
    if (evenement.target.value === SelecteurThemes.THEME_PERSONNALISE) {
      cocher('theme', preferences?.theme);
      void ouvrirEditeur();
      return;
    }
    void fermerEditeur();
    void changerPreference('theme', evenement.target.value);
  });

  const editeur = {
    section: $('editeur-couleurs'),
    avertissements: $('editeur-avertissements'),
    erreur: $('editeur-erreur'),
    enregistrer: $('editeur-enregistrer'),
    champs: [...document.querySelectorAll('#editeur-couleurs [data-jeton]')],
    depart: null,
    etat: null,
    avertissementsCourants: [],
    erreurCourante: null,
    numeroApercu: 0,
    numeroOuverture: 0,
  };

  function afficherErreurEditeur(erreur) {
    editeur.erreurCourante = erreur;
    if (!editeur.erreur) return;
    editeur.erreur.hidden = !erreur;
    editeur.erreur.textContent = !erreur
      ? ''
      : erreur.cle
        ? t(erreur.cle)
        : messageErreur(erreur.erreur);
    editeur.erreur.classList.toggle('error', Boolean(erreur));
  }

  function afficherAvertissements() {
    if (!editeur.avertissements) return;
    editeur.avertissements.replaceChildren(
      ...EditeurCouleurs.messagesAvertissement(
        editeur.avertissementsCourants,
        t,
        I18n.localeIntl()
      ).map((texte) => creerEl('li', { texte }))
    );
  }

  function afficherEtatEditeur() {
    for (const champ of editeur.champs) {
      champ.value = editeur.etat.jetons[champ.dataset.jeton] ?? '#000000';
    }
    cocher('editeurBase', editeur.etat.base);
  }

  async function apercevoir() {
    const numero = ++editeur.numeroApercu;
    let resultat;
    try {
      resultat = await window.electronAPI.apercuTheme(
        EditeurCouleurs.couleursPerso(editeur.etat)
      );
    } catch (erreur) {
      if (numero === editeur.numeroApercu) {
        afficherErreurEditeur(null);
        notifier(messageErreur(erreur), true);
      }
      return;
    }
    if (numero !== editeur.numeroApercu) return;
    const cle = EditeurCouleurs.cleErreurValidation(resultat.erreurs);
    afficherErreurEditeur(cle ? { cle } : null);
    editeur.avertissementsCourants = resultat.avertissements;
    afficherAvertissements();
    ThemeManager.apercu?.(resultat);
  }

  async function ouvrirEditeur() {
    if (!editeur.section) return;
    if (!editeur.section.hidden) {
      editeur.section.scrollIntoView?.({ block: 'nearest' });
      return;
    }
    const numero = ++editeur.numeroOuverture;
    const enregistrees = preferences?.couleursPerso;
    let complet;
    try {
      complet = enregistrees
        ? await window.electronAPI.apercuTheme(enregistrees)
        : await window.electronAPI.obtenirThemeComplet();
    } catch (erreur) {
      if (numero === editeur.numeroOuverture) {
        notifier(messageErreur(erreur), true);
      }
      return;
    }
    if (numero !== editeur.numeroOuverture) return;
    editeur.depart = EditeurCouleurs.etatDepart(complet);
    editeur.etat = editeur.depart;
    apercuEnCours = true;
    editeur.section.hidden = false;
    afficherErreurEditeur(null);
    afficherEtatEditeur();
    editeur.section.scrollIntoView?.({ block: 'nearest' });
    await apercevoir();
  }

  function masquerEditeur() {
    editeur.section.hidden = true;
    editeur.numeroApercu += 1;
    editeur.etat = null;
    apercuEnCours = false;
    afficherErreurEditeur(null);
  }

  async function fermerEditeur() {
    editeur.numeroOuverture += 1;
    if (!editeur.section || editeur.section.hidden) return;
    masquerEditeur();
    await ThemeManager.annulerApercu?.();
  }

  function bloquerEditeur(bloque) {
    if (bloque) memoriserFocus();
    editeurBloque = bloque;
    editeur.section.setAttribute('aria-busy', String(bloque));
    appliquerBlocage();
    if (!bloque) rendreFocus();
  }

  rafraichirTextesEditeur = () => {
    afficherErreurEditeur(editeur.erreurCourante);
    afficherAvertissements();
  };

  for (const champ of editeur.champs) {
    champ.addEventListener('input', () => {
      editeur.etat = EditeurCouleurs.modifierJeton(
        editeur.etat,
        champ.dataset.jeton,
        champ.value
      );
      void apercevoir();
    });
  }

  document.querySelectorAll('input[name="editeurBase"]').forEach((radio) => {
    radio.addEventListener('change', async () => {
      const numero = ++editeur.numeroApercu;
      let depart;
      bloquerEditeur(true);
      try {
        depart = await window.electronAPI.apercuTheme({
          base: radio.value,
          jetons: {},
        });
      } catch (erreur) {
        if (numero === editeur.numeroApercu) {
          afficherErreurEditeur({ erreur });
          afficherEtatEditeur();
        }
        return;
      } finally {
        bloquerEditeur(false);
      }
      if (numero !== editeur.numeroApercu || !editeur.etat) return;
      editeur.etat = EditeurCouleurs.etatDepart(depart);
      afficherEtatEditeur();
      await apercevoir();
    });
  });

  function focusSurThemeChoisi() {
    if (editeur.section.hidden && document.activeElement === document.body) {
      document.querySelector('#theme-grid input:checked')?.focus();
    }
  }

  $('editeur-annuler')?.addEventListener('click', async () => {
    await fermerEditeur();
    focusSurThemeChoisi();
  });

  $('editeur-avance')?.addEventListener('change', (evenement) => {
    editeur.section.classList.toggle(
      'editeur-couleurs--avance',
      evenement.target.checked
    );
  });

  $('editeur-exporter')?.addEventListener('click', () => {
    const fichier = new Blob([EditeurCouleurs.contenuExport(editeur.etat)], {
      type: 'application/json',
    });
    const lien = document.createElement('a');
    lien.href = URL.createObjectURL(fichier);
    lien.download = 'couleurs-chatvardage.json';
    lien.click();
    URL.revokeObjectURL(lien.href);
  });

  $('editeur-importer')?.addEventListener('click', () =>
    $('editeur-fichier')?.click()
  );

  async function lireFichierImporte(fichier) {
    let texte = '';
    if (fichier.size <= EditeurCouleurs.TAILLE_MAX_IMPORT) {
      try {
        texte = await fichier.text();
      } catch {
        return { erreur: { cle: 'theme.editor.importInvalid' } };
      }
    }
    const lu = EditeurCouleurs.lireImport(texte, fichier.size);
    if (lu.cleErreur) return { erreur: { cle: lu.cleErreur } };
    let resultat;
    try {
      resultat = await window.electronAPI.apercuTheme(lu.couleursPerso);
    } catch (erreur) {
      return { erreur: { erreur } };
    }
    const cle = EditeurCouleurs.cleErreurValidation(resultat.erreurs);
    return cle ? { erreur: { cle } } : { resultat };
  }

  $('editeur-fichier')?.addEventListener('change', async (evenement) => {
    const fichier = evenement.target.files?.[0];
    evenement.target.value = '';
    if (!fichier || !editeur.etat) return;
    const numero = ++editeur.numeroApercu;
    bloquerEditeur(true);
    try {
      const lu = await lireFichierImporte(fichier);
      if (numero !== editeur.numeroApercu || !editeur.etat) return;
      if (lu.erreur) {
        await apercevoir();
        afficherErreurEditeur(lu.erreur);
        return;
      }
      editeur.etat = EditeurCouleurs.etatDepart(lu.resultat);
      afficherEtatEditeur();
      notifier(t('theme.editor.imported'));
      await apercevoir();
    } finally {
      bloquerEditeur(false);
    }
  });

  $('editeur-reinitialiser')?.addEventListener('click', () => {
    editeur.etat = editeur.depart;
    afficherEtatEditeur();
    void apercevoir();
  });

  editeur.enregistrer?.addEventListener('click', async () => {
    const ouverture = editeur.numeroOuverture;
    bloquerEditeur(true);
    editeur.numeroApercu += 1;
    editeur.enregistrer.textContent = t('theme.editor.saving');
    afficherErreurEditeur(null);
    try {
      const nouvelles = await enregistrerPreferences({
        theme: SelecteurThemes.THEME_PERSONNALISE,
        couleursPerso: EditeurCouleurs.couleursPerso(editeur.etat),
      });
      masquerEditeur();
      confirmerPreferences(nouvelles);
      notifier(t('theme.editor.saved'));
    } catch (erreur) {
      if (ouverture === editeur.numeroOuverture) {
        await apercevoir();
        if (ouverture === editeur.numeroOuverture) {
          afficherErreurEditeur({ erreur });
        }
      }
    } finally {
      bloquerEditeur(false);
      editeur.enregistrer.textContent = t('theme.editor.save');
      focusSurThemeChoisi();
    }
  });

  document.querySelectorAll('input[name="themeMode"]').forEach((radio) => {
    radio.addEventListener('change', () => {
      modeAffiche = radio.value;
      const palette = catalogueThemes.find(({ modes }) =>
        Object.values(modes).some(({ theme }) => theme === preferences?.theme)
      );
      const voulu = palette?.modes[modeAffiche]?.theme;
      if (voulu && voulu !== preferences.theme) {
        void fermerEditeur();
        void changerPreference('theme', voulu);
      }
      afficherSelecteurTheme();
    });
  });

  window.electronAPI.onPreferencesChange?.((nouvelles) => {
    const aliasModifie = aliasEnCoursDEdition();
    confirmerPreferences(nouvelles);
    if (!aliasModifie && el.aliasInput) {
      el.aliasInput.value = nouvelles.alias ?? '';
      majEtatFormulaireIdentite();
    }
  });

  async function enregistrerAvatar(avatar, messageSucces) {
    if (el.avatarWrap) el.avatarWrap.dataset.loading = 'true';
    try {
      confirmerPreferences(await enregistrerPreferences({ avatar }));
      notifier(messageSucces);
    } catch (erreur) {
      notifier(messageErreur(erreur), true);
    } finally {
      if (el.avatarWrap) el.avatarWrap.dataset.loading = 'false';
    }
  }

  el.avatarInput?.addEventListener('change', async () => {
    const fichier = el.avatarInput.files?.[0];
    el.avatarInput.value = '';
    if (!fichier) return;
    if (fichier.size > window.AvatarImage.tailleMaxFichier) {
      notifier(t('profile.avatarTooLarge'), true);
      return;
    }
    let avatar;
    try {
      avatar = await window.AvatarImage.redimensionner(fichier);
    } catch {
      notifier(t('profile.avatarInvalid'), true);
      return;
    }
    await enregistrerAvatar(avatar, t('profile.avatarUpdated'));
  });

  el.avatarRemove?.addEventListener('click', () =>
    enregistrerAvatar('', t('profile.avatarRemoved'))
  );

  document.querySelectorAll('input[name="presence"]').forEach((radio) => {
    radio.addEventListener('change', async () => {
      const precedente = radio.value === 'en-ligne' ? 'hors-ligne' : 'en-ligne';
      try {
        await window.electronAPI.modifierPresence(radio.value);
        notifier(t('profile.preferencesUpdated'));
      } catch (erreur) {
        cocher('presence', precedente);
        notifier(messageErreur(erreur), true);
      }
    });
  });

  window.electronAPI.onPresenceChange?.((presence) => {
    if (presence?.utilisateurId === utilisateur?.id) {
      cocher('presence', presence.statut);
    }
  });

  function aliasEnCoursDEdition() {
    return (el.aliasInput?.value.trim() ?? '') !== (preferences?.alias ?? '');
  }

  function majEtatFormulaireIdentite() {
    const bouton = el.identityForm?.querySelector('button[type="submit"]');
    if (!bouton || bouton.dataset.loading === 'true') return;
    const pseudo = el.pseudoInput.value.trim();
    const change =
      pseudo !== (utilisateur?.pseudo ?? '') || aliasEnCoursDEdition();
    bouton.disabled = !change || !pseudo;
    afficherEntete();
  }

  function surSaisieIdentite() {
    afficherMessageChamp(el.identityMessage, '', 'ok');
    majEtatFormulaireIdentite();
  }

  el.pseudoInput?.addEventListener('input', surSaisieIdentite);
  el.aliasInput?.addEventListener('input', surSaisieIdentite);

  el.identityForm?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const bouton =
      event.submitter ?? el.identityForm.querySelector('button[type="submit"]');
    const pseudo = el.pseudoInput.value.trim();
    const alias = el.aliasInput.value.trim();
    if (!pseudo) return;
    if (
      pseudo !== utilisateur?.pseudo &&
      !window.LogiqueInterface.pseudoValide(pseudo)
    ) {
      afficherMessageChamp(
        el.identityMessage,
        t('auth.invalidFormat'),
        'error',
        el.pseudoInput
      );
      el.pseudoInput.focus();
      return;
    }
    afficherMessageChamp(el.identityMessage, '', 'ok');
    try {
      await avecChargement(bouton, async () => {
        if (pseudo !== utilisateur?.pseudo) {
          utilisateur = await window.electronAPI.profilModifierPseudo(pseudo);
          el.pseudoInput.value = utilisateur.pseudo;
        }
        if (alias !== (preferences?.alias ?? '')) {
          const nouvelles = await enregistrerPreferences({ alias });
          confirmerPreferences(nouvelles);
          el.aliasInput.value = nouvelles.alias ?? '';
        }
      });
      afficherMessageChamp(el.identityMessage, t('profile.saved'), 'ok');
    } catch (erreur) {
      afficherMessageChamp(
        el.identityMessage,
        messageErreur(erreur),
        'error',
        el.pseudoInput
      );
      el.pseudoInput.focus();
    }
    majEtatFormulaireIdentite();
  });

  function messageErreurMotDePasse(erreur) {
    return String(erreur?.message ?? '').includes('ERR_HTTP_401')
      ? t('profile.currentPasswordIncorrect')
      : messageErreur(erreur);
  }

  function majEtatFormulaireCompte() {
    const bouton = el.accountForm?.querySelector('button[type="submit"]');
    if (!bouton || bouton.dataset.loading === 'true') return;
    const change = Boolean(el.newPasswordInput.value);
    if (el.currentPasswordField) el.currentPasswordField.hidden = !change;
    bouton.disabled = !change || !el.currentPasswordInput.value;
  }

  function surSaisieCompte() {
    afficherMessageChamp(el.accountMessage, '', 'ok');
    majEtatFormulaireCompte();
  }

  el.newPasswordInput?.addEventListener('input', surSaisieCompte);
  el.currentPasswordInput?.addEventListener('input', surSaisieCompte);

  el.accountForm?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const bouton =
      event.submitter ?? el.accountForm.querySelector('button[type="submit"]');
    const motDePasse = el.newPasswordInput.value;
    const motDePasseActuel = el.currentPasswordInput.value;
    if (!motDePasse) return;
    if (
      [...motDePasse].length < 8 ||
      !/\p{L}/u.test(motDePasse) ||
      !/[^\p{L}]/u.test(motDePasse)
    ) {
      afficherMessageChamp(
        el.accountMessage,
        t('auth.invalidPassword'),
        'error',
        el.newPasswordInput
      );
      el.newPasswordInput.focus();
      return;
    }
    if (!motDePasseActuel) {
      afficherMessageChamp(
        el.accountMessage,
        t('profile.currentPasswordRequiredHint'),
        'error',
        el.currentPasswordInput
      );
      el.currentPasswordInput.focus();
      return;
    }
    const donnees = { motDePasseActuel, motDePasse };
    try {
      utilisateur = await avecChargement(bouton, () =>
        window.electronAPI.profilModifierCompte(donnees)
      );
      el.emailInput.value = utilisateur.courriel ?? '';
      el.newPasswordInput.value = '';
      el.currentPasswordInput.value = '';
      afficherMessageChamp(
        el.accountMessage,
        t('profile.accountUpdated'),
        'ok'
      );
      afficherEntete();
      el.newPasswordInput.focus();
    } catch (erreur) {
      const champ = String(erreur?.message ?? '').includes('ERR_HTTP_401')
        ? el.currentPasswordInput
        : el.newPasswordInput;
      afficherMessageChamp(
        el.accountMessage,
        messageErreurMotDePasse(erreur),
        'error',
        champ
      );
      champ.focus();
      champ.select();
    }
    majEtatFormulaireCompte();
  });

  el.deletePasswordInput?.addEventListener('input', () =>
    afficherMessageChamp(el.deleteMessage, '', 'ok')
  );

  function afficherBoutonSupprimer() {
    if (!el.deleteActions) return;
    const bouton = creerEl('button', {
      classe: 'danger-button',
      texte: t('profile.deleteButton'),
      attrs: { type: 'button' },
    });
    bouton.addEventListener('click', afficherConfirmationSuppression);
    el.deleteActions.replaceChildren(bouton);
  }

  function exigerMotDePasseSuppression() {
    if (el.deletePasswordInput.value) return true;
    afficherMessageChamp(
      el.deleteMessage,
      t('profile.currentPasswordRequiredHint'),
      'error',
      el.deletePasswordInput
    );
    el.deletePasswordInput.focus();
    return false;
  }

  function afficherConfirmationSuppression() {
    if (!el.deleteActions || !exigerMotDePasseSuppression()) return;
    afficherMessageChamp(el.deleteMessage, '', 'ok');
    const question = creerEl('span', {
      classe: 'confirm-question',
      texte: t('profile.deleteConfirm'),
    });
    const boutonAnnuler = creerEl('button', {
      classe: 'ghost-button',
      texte: t('messages.cancel'),
      attrs: { type: 'button' },
    });
    const boutonConfirmer = creerEl('button', {
      classe: 'danger-button',
      texte: t('profile.deleteButton'),
      attrs: { type: 'button' },
    });

    boutonAnnuler.addEventListener('click', () => {
      afficherBoutonSupprimer();
      el.deleteActions.querySelector('button').focus();
    });
    boutonConfirmer.addEventListener('click', async () => {
      if (!exigerMotDePasseSuppression()) return;
      const motDePasseActuel = el.deletePasswordInput.value;
      boutonAnnuler.disabled = true;
      boutonConfirmer.disabled = true;
      try {
        await window.electronAPI.profilSupprimerCompte(motDePasseActuel);
        oublierRailEnCache();
        await window.electronAPI.allerALaConnexion();
      } catch (erreur) {
        afficherMessageChamp(
          el.deleteMessage,
          messageErreurMotDePasse(erreur),
          'error',
          el.deletePasswordInput
        );
        boutonAnnuler.disabled = false;
        boutonConfirmer.disabled = false;
        el.deletePasswordInput.focus();
        el.deletePasswordInput.select();
      }
    });

    el.deleteActions.replaceChildren(
      creerEl('div', {
        classe: 'confirm-delete-row',
        enfants: [question, boutonAnnuler, boutonConfirmer],
      })
    );
    boutonAnnuler.focus();
  }

  afficherBoutonSupprimer();

  const boutonSauvegarder = $('backup-history');
  const formulaireRestauration = $('restore-history');
  if (boutonSauvegarder && formulaireRestauration) {
    const boutonRestaurer = formulaireRestauration.querySelector('button');
    const codeSauvegarde = $('backup-code');
    const messageRecuperation = $('recovery-message');
    const agirSurHistorique = async (operation) => {
      memoriserFocus();
      boutonSauvegarder.disabled = true;
      boutonRestaurer.disabled = true;
      afficherMessageChamp(messageRecuperation, '', 'ok');
      try {
        await operation();
      } catch (erreur) {
        const codeRefuse = /RECOVERY_CODE_INVALID|ERR_HTTP_404/.test(
          String(erreur?.message)
        );
        afficherMessageChamp(
          messageRecuperation,
          codeRefuse ? t('recovery.wrongCode') : t('recovery.failed'),
          'error',
          codeRefuse ? $('recovery-code') : null
        );
      } finally {
        boutonSauvegarder.disabled = false;
        boutonRestaurer.disabled = false;
        rendreFocus();
      }
    };
    $('copy-backup-code')?.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(codeSauvegarde.value);
        afficherMessageChamp(messageRecuperation, t('recovery.copied'), 'ok');
      } catch {
        codeSauvegarde.select();
      }
    });
    boutonSauvegarder.addEventListener('click', () =>
      agirSurHistorique(async () => {
        codeSauvegarde.value =
          await window.electronAPI.sauvegarderHistoriqueDm();
        $('backup-code-panel').hidden = false;
        codeSauvegarde.select();
      })
    );
    formulaireRestauration.addEventListener('submit', (evenement) => {
      evenement.preventDefault();
      if (boutonRestaurer.disabled) return;
      if (!$('recovery-code').value.trim()) {
        afficherMessageChamp(
          messageRecuperation,
          t('recovery.codeRequired'),
          'error',
          $('recovery-code')
        );
        $('recovery-code').focus();
        return;
      }
      void agirSurHistorique(async () => {
        const { persistant } = await window.electronAPI.restaurerHistoriqueDm(
          $('recovery-code').value
        );
        formulaireRestauration.reset();
        afficherMessageChamp(
          messageRecuperation,
          t(persistant ? 'recovery.restored' : 'recovery.restoredTemporary'),
          'ok'
        );
      });
    });
  }

  async function afficherAppareils() {
    const liste = $('device-list');
    if (!liste) return;
    const numero = ++lectureAppareils;
    const lus = await window.electronAPI.mesAppareils().catch(() => null);
    if (numero !== lectureAppareils) return;
    appareilsConnus = lus ??
      appareilsConnus ?? { appareils: [], changes: false };
    const { appareils, changes } = appareilsConnus;
    $('own-devices-changed').hidden = !changes;
    liste.replaceChildren(
      ...(appareils.length
        ? appareils.map((appareil) =>
            creerEl('li', {
              enfants: [
                creerEl('strong', {
                  texte: t('devices.name', { cle: appareil.cle.slice(0, 8) }),
                }),
                creerEl('span', {
                  texte: t('devices.addedOn', {
                    date: dateAppareil(appareil.creeLe),
                  }),
                }),
              ],
            })
          )
        : [creerEl('li', { texte: t('devices.none') })])
    );
  }
  $('own-devices-ok')?.addEventListener('click', async () => {
    try {
      await window.electronAPI.accepterAppareils(utilisateur?.id);
    } catch (erreur) {
      notifier(messageErreur(erreur), true);
      return;
    }
    lectureAppareils += 1;
    $('own-devices-changed').hidden = true;
    if (appareilsConnus)
      appareilsConnus = { ...appareilsConnus, changes: false };
  });
  void afficherAppareils();

  const boutonsNav = [...document.querySelectorAll('.profile-nav button')];
  const zoneProfil = $('profile-main');
  let sectionCliquee = null;
  let minuteurClic = null;
  const activerSection = (id) => {
    for (const bouton of boutonsNav) {
      const actif = bouton.dataset.target === id;
      bouton.classList.toggle('active', actif);
      if (actif) bouton.setAttribute('aria-current', 'true');
      else bouton.removeAttribute('aria-current');
    }
  };
  const sectionAffichee = () => {
    const sections = boutonsNav
      .map((bouton) => $(bouton.dataset.target))
      .filter(Boolean);
    if (
      zoneProfil.scrollTop + zoneProfil.clientHeight >=
      zoneProfil.scrollHeight - 2
    ) {
      return sections.at(-1)?.id;
    }
    const seuil = zoneProfil.getBoundingClientRect().top + 96;
    let id = sections[0]?.id;
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= seuil) id = section.id;
    }
    return id;
  };
  const libererClic = () => {
    sectionCliquee = null;
    window.clearTimeout(minuteurClic);
    activerSection(sectionAffichee());
  };
  for (const bouton of boutonsNav) {
    bouton.addEventListener('click', () => {
      sectionCliquee = bouton.dataset.target;
      activerSection(sectionCliquee);
      window.clearTimeout(minuteurClic);
      minuteurClic = window.setTimeout(libererClic, 1500);
      $(bouton.dataset.target)?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    });
  }
  if (zoneProfil) {
    zoneProfil.addEventListener(
      'scroll',
      () => {
        if (!sectionCliquee) activerSection(sectionAffichee());
      },
      { passive: true }
    );
    zoneProfil.addEventListener('scrollend', libererClic);
    activerSection(sectionAffichee());
  }

  function oublierRailEnCache() {
    try {
      localStorage.removeItem('chatvardage:rail-serveurs');
    } catch {}
  }

  const allerAuTableauDeBord = () => window.electronAPI.navigate('index.html');
  el.backToDashboard?.addEventListener('click', allerAuTableauDeBord);
  el.homeBtn?.addEventListener('click', allerAuTableauDeBord);
  el.logoutBtn?.addEventListener('click', async () => {
    oublierRailEnCache();
    try {
      await window.electronAPI.deconnexionSession();
    } catch (erreur) {
      console.error('[logout] échec de deconnexionSession :', erreur);
    }
    await window.electronAPI.allerALaConnexion();
  });
  el.logoutOthersBtn?.addEventListener('click', async () => {
    if (el.logoutOthersBtn.dataset.confirme !== 'true') {
      el.logoutOthersBtn.dataset.confirme = 'true';
      afficherMessageChamp(
        el.logoutOthersMessage,
        t('profile.logoutOthersConfirm'),
        'error'
      );
      return;
    }
    delete el.logoutOthersBtn.dataset.confirme;
    afficherMessageChamp(el.logoutOthersMessage, '', 'ok');
    memoriserFocus();
    el.logoutOthersBtn.disabled = true;
    try {
      await window.electronAPI.deconnexionAutres();
      afficherMessageChamp(
        el.logoutOthersMessage,
        t('profile.logoutOthersDone'),
        'ok'
      );
    } catch (erreur) {
      afficherMessageChamp(
        el.logoutOthersMessage,
        messageErreur(erreur),
        'error'
      );
    } finally {
      el.logoutOthersBtn.disabled = false;
      rendreFocus();
    }
  });
  el.logoutAllBtn?.addEventListener('click', async () => {
    if (el.logoutAllBtn.dataset.confirme !== 'true') {
      el.logoutAllBtn.dataset.confirme = 'true';
      afficherMessageChamp(
        el.logoutAllMessage,
        t('profile.logoutAllConfirm'),
        'error'
      );
      return;
    }
    delete el.logoutAllBtn.dataset.confirme;
    afficherMessageChamp(el.logoutAllMessage, '', 'ok');
    el.logoutAllBtn.disabled = true;
    try {
      await window.electronAPI.deconnexionPartout();
    } catch (erreur) {
      afficherMessageChamp(el.logoutAllMessage, messageErreur(erreur), 'error');
      el.logoutAllBtn.disabled = false;
      return;
    }
    oublierRailEnCache();
    await window.electronAPI.allerALaConnexion();
  });

  const [resultatProfil, resultatPreferences, resultatCatalogue] =
    await Promise.allSettled([
      window.electronAPI.profilObtenir(),
      window.electronAPI.configObtenir(),
      window.electronAPI.obtenirCatalogueThemes(),
    ]);
  if (resultatCatalogue.status === 'fulfilled') {
    catalogueThemes = resultatCatalogue.value;
  }
  if (resultatProfil.status === 'fulfilled') {
    utilisateur = resultatProfil.value;
    el.pseudoInput.value = utilisateur.pseudo ?? '';
    el.emailInput.value = utilisateur.courriel ?? '';
  } else {
    notifier(messageErreur(resultatProfil.reason), true);
  }
  if (resultatPreferences.status === 'fulfilled') {
    const config = resultatPreferences.value;
    el.aliasInput.value = config.alias ?? '';
    confirmerPreferences({
      theme: config.theme,
      couleursPerso: config.couleursPerso ?? null,
      langue: config.langue,
      modeNotification: config.modeNotification,
      alias: config.alias ?? null,
      avatar: config.avatar ?? null,
    });
  } else {
    confirmerPreferences(await window.electronAPI.obtenirPreferences());
    el.aliasInput.value = preferences?.alias ?? '';
    notifier(messageErreur(resultatPreferences.reason), true);
  }
  try {
    const presences = await window.electronAPI.obtenirPresences();
    cocher('presence', presences?.[utilisateur?.id] ?? 'en-ligne');
  } catch {}
  afficherEntete();
  majEtatFormulaireIdentite();
  majEtatFormulaireCompte();
  ThemeManager.pagePrete?.();
});
