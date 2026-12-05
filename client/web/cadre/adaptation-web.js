'use strict';

(() => {
  const LIBELLES = {
    fr: { telecharger: 'Télécharger', menu: 'Menu', appel: 'En appel' },
    en: { telecharger: 'Download', menu: 'Menu', appel: 'In a call' },
    es: { telecharger: 'Descargar', menu: 'Menú', appel: 'En llamada' },
    zh: { telecharger: '下载', menu: '菜单', appel: '通话中' },
    ja: { telecharger: 'ダウンロード', menu: 'メニュー', appel: '通話中' },
    'pt-BR': { telecharger: 'Baixar', menu: 'Menu', appel: 'Em chamada' },
    de: { telecharger: 'Herunterladen', menu: 'Menü', appel: 'Im Anruf' },
    it: { telecharger: 'Scarica', menu: 'Menu', appel: 'In chiamata' },
    nl: { telecharger: 'Downloaden', menu: 'Menu', appel: 'In gesprek' },
    ko: { telecharger: '다운로드', menu: '메뉴', appel: '통화 중' },
    ru: { telecharger: 'Скачать', menu: 'Меню', appel: 'В звонке' },
    hi: { telecharger: 'डाउनलोड करें', menu: 'मेनू', appel: 'कॉल में' },
    tr: { telecharger: 'İndir', menu: 'Menü', appel: 'Aramada' },
    pl: { telecharger: 'Pobierz', menu: 'Menu', appel: 'W rozmowie' },
    vi: { telecharger: 'Tải xuống', menu: 'Menu', appel: 'Đang gọi' },
  };
  const NON_LUS = {
    fr: 'messages non lus',
    en: 'unread messages',
    es: 'mensajes no leídos',
    zh: '有未读消息',
    ja: '未読メッセージあり',
    'pt-BR': 'mensagens não lidas',
    de: 'ungelesene Nachrichten',
    it: 'messaggi non letti',
    nl: 'ongelezen berichten',
    ko: '읽지 않은 메시지',
    ru: 'непрочитанные сообщения',
    hi: 'अपठित संदेश',
    tr: 'okunmamış mesajlar',
    pl: 'nieprzeczytane wiadomości',
    vi: 'tin nhắn chưa đọc',
  };
  const CLASSE_TIROIR = 'web-tiroir-ouvert';
  const CLE_TIROIR = 'chatvardage.tiroir';
  const EVENEMENT_TIROIR = 'chatvardage:tiroir';
  const DELAI_RESTAURATION_MS = 1500;
  const SELECTEUR_NON_LUS =
    '#message-prive-btn .notif-dot:not([hidden]), #server-rail .notif-count:not([hidden])';
  let restaurationJusqua = 0;
  let langueActuelle = 'fr';
  const MOBILE = window.matchMedia('(max-width: 768px)');
  const TACTILE = window.matchMedia('(hover: none)');
  const racine = document.documentElement;

  racine.classList.add('web');
  const style = document.createElement('link');
  style.rel = 'stylesheet';
  style.href = '/app/adaptation-web.css';
  document.head.appendChild(style);

  function superpositionVisible() {
    const cadre = document.getElementById('superposition');
    return cadre && !cadre.hidden ? cadre.contentWindow : null;
  }

  function suivreLaSuperposition() {
    new MutationObserver(() => {
      if (!document.body.classList.contains('superposition-ouverte')) {
        basculerTiroir(tiroirOuvert());
        return;
      }
      if (!tiroirOuvert()) return;
      try {
        sessionStorage.setItem(CLE_TIROIR, '1');
      } catch {
        return;
      } finally {
        basculerTiroir(false);
      }
    }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  }

  function dialogueModalOuvert(doc = document) {
    if ([...doc.querySelectorAll('dialog[open]')].some((dialogue) => dialogue.matches(':modal'))) {
      return true;
    }
    return [...doc.querySelectorAll('iframe')].some((cadre) => {
      try {
        return cadre.contentDocument ? dialogueModalOuvert(cadre.contentDocument) : false;
      } catch {
        return false;
      }
    });
  }

  function tiroirOuvert() {
    return racine.classList.contains(CLASSE_TIROIR);
  }

  function boutonMenu() {
    if (window.parent !== window.top) {
      return window.parent.document.querySelector('.app-titlebar-menu');
    }
    return document.querySelector('.app-titlebar-menu');
  }

  function basculerTiroir(ouvrir) {
    racine.classList.toggle(CLASSE_TIROIR, ouvrir && MOBILE.matches);
    boutonMenu()?.setAttribute('aria-expanded', String(tiroirOuvert()));
  }

  function creerBoutonMenu() {
    const bouton = document.createElement('button');
    bouton.type = 'button';
    bouton.className = 'app-titlebar-menu';
    bouton.setAttribute('aria-controls', 'server-rail');
    bouton.setAttribute('aria-expanded', 'false');
    for (let i = 0; i < 3; i += 1) {
      bouton.appendChild(document.createElement('span'));
    }
    bouton.addEventListener('click', () => {
      if (dialogueModalOuvert()) return;
      const superposee = superpositionVisible();
      if (superposee) {
        superposee.dispatchEvent(new Event(EVENEMENT_TIROIR));
        return;
      }
      basculerTiroir(!tiroirOuvert());
    });
    return bouton;
  }

  function creerLienTelecharger() {
    const lien = document.createElement('a');
    lien.className = 'app-titlebar-telecharger';
    lien.href = '/telechargement/';
    lien.target = '_blank';
    lien.rel = 'noopener';
    return lien;
  }

  function etiqueterMenu(menu) {
    if (!menu) return;
    const libelles = LIBELLES[langueActuelle] ?? LIBELLES.fr;
    const nonLus = menu.classList.contains('web-non-lus');
    menu.setAttribute(
      'aria-label',
      nonLus ? `${libelles.menu}, ${NON_LUS[langueActuelle] ?? NON_LUS.fr}` : libelles.menu,
    );
    menu.title = libelles.menu;
  }

  function suivreLesNonLus(menu) {
    const rail = document.getElementById('server-rail');
    if (!menu || !rail) return;
    const actualiser = () => {
      const nonLus = Boolean(document.querySelector(SELECTEUR_NON_LUS));
      if (nonLus === menu.classList.contains('web-non-lus')) return;
      menu.classList.toggle('web-non-lus', nonLus);
      etiqueterMenu(menu);
    };
    new MutationObserver(actualiser).observe(rail, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['hidden'],
    });
    actualiser();
  }

  function traduire(langue, menu, lien, appel) {
    langueActuelle = LIBELLES[langue] ? langue : 'fr';
    const libelles = LIBELLES[langueActuelle];
    lien.textContent = libelles.telecharger;
    if (appel) appel.lastChild.textContent = libelles.appel;
    etiqueterMenu(menu);
  }

  function surveillerSelection() {
    document.addEventListener(
      'click',
      (evenement) => {
        if (
          evenement.target.closest?.(
            '#channel-list > *, #conversation-list > *, #open-invitations, .recherche-globale .search-result:not(.recherche-ligne)',
          )
        ) {
          basculerTiroir(false);
        }
      },
      true,
    );
    const invites = new Set();
    const nomDm = document.querySelector('#topbar .user-name');
    const appliquerNomDm = () => {
      if (Date.now() < restaurationJusqua) return;
      const texte = nomDm?.textContent.trim() ?? '';
      if (texte) basculerTiroir(invites.has(texte));
    };
    window.electronAPI
      ?.obtenirDictionnairesI18n()
      .then((dictionnaires) => {
        for (const dictionnaire of Object.values(dictionnaires ?? {})) {
          const invite = dictionnaire?.dm?.selectConversation;
          if (typeof invite === 'string') invites.add(invite);
        }
        appliquerNomDm();
      })
      .catch(() => undefined);
    const surveilles = ['#active-channel-name', '#topbar .user-name', '#private-group-title']
      .map((selecteur) => document.querySelector(selecteur))
      .filter(Boolean);
    const textes = new Map(surveilles.map((element) => [element, element.textContent.trim()]));
    const observateur = new MutationObserver(() => {
      const changes = surveilles.filter(
        (element) => element.textContent.trim() !== textes.get(element),
      );
      for (const element of changes) textes.set(element, element.textContent.trim());
      if (Date.now() < restaurationJusqua || changes.length === 0) return;
      if (nomDm && changes.includes(nomDm)) {
        appliquerNomDm();
      } else if (changes.some((element) => textes.get(element))) {
        basculerTiroir(false);
      }
    });
    for (const element of surveilles) {
      observateur.observe(element, {
        childList: true,
        characterData: true,
        subtree: true,
      });
    }
  }

  function surveillerActionsTactiles() {
    document.addEventListener('click', (evenement) => {
      if (!TACTILE.matches) return;
      const cible = evenement.target;
      const action = cible.closest?.('.message-action');
      if (action) {
        const rangee = action.closest('.message-row');
        setTimeout(() => {
          if (!rangee?.querySelector('.confirming-delete')) {
            rangee?.classList.remove('web-actions-visibles');
          }
        }, 0);
        return;
      }
      if (cible.closest?.('button, a, input, textarea, [role="button"]')) return;
      const ligne = cible.closest?.('.message-row');
      for (const autre of document.querySelectorAll('.message-row.web-actions-visibles')) {
        if (autre !== ligne) autre.classList.remove('web-actions-visibles');
      }
      ligne?.classList.toggle('web-actions-visibles');
    });
  }

  function surveillerConfirmations() {
    new MutationObserver((mutations) => {
      for (const { target } of mutations) {
        if (target.classList?.contains('confirming-delete')) {
          target.scrollIntoView({ block: 'nearest' });
        }
      }
    }).observe(document.body, {
      attributes: true,
      attributeFilter: ['class'],
      subtree: true,
    });
  }

  function garderLeBas(liste) {
    const SEUIL_BAS_PX = 48;
    const identifiant = (ligne) => ligne?.dataset?.messageId ?? null;
    const mesurer = () => {
      const lignes = liste.querySelectorAll('.message-row');
      return {
        enBas: liste.scrollHeight - liste.scrollTop - liste.clientHeight <= SEUIL_BAS_PX,
        premier: identifiant(lignes[0]),
        dernier: identifiant(lignes[lignes.length - 1]),
        defilement: liste.scrollTop,
        hauteur: liste.scrollHeight,
      };
    };
    let etat = mesurer();
    liste.addEventListener(
      'scroll',
      () => {
        etat = mesurer();
      },
      { passive: true },
    );
    new MutationObserver(() => {
      const apres = mesurer();
      if (
        etat.enBas &&
        apres.hauteur > etat.hauteur &&
        apres.defilement === etat.defilement &&
        etat.premier === apres.premier &&
        etat.dernier === apres.dernier
      ) {
        liste.scrollTop = liste.scrollHeight;
      }
      etat = mesurer();
    }).observe(liste, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
    });
  }

  function creerPastilleAppel() {
    const barreVocale = document.getElementById('vocal-bar');
    if (!barreVocale) return null;
    const pastille = document.createElement('button');
    pastille.type = 'button';
    pastille.className = 'app-titlebar-appel';
    const point = document.createElement('span');
    point.setAttribute('aria-hidden', 'true');
    pastille.append(point, document.createTextNode(''));
    pastille.addEventListener('click', () => {
      if (!dialogueModalOuvert()) basculerTiroir(true);
    });
    const suivre = () => racine.classList.toggle('web-en-appel', !barreVocale.hidden);
    new MutationObserver(suivre).observe(barreVocale, {
      attributes: true,
      attributeFilter: ['hidden'],
    });
    suivre();
    return pastille;
  }

  function installerTiroir() {
    if (!document.getElementById('server-rail')) return null;
    const voile = document.createElement('div');
    voile.className = 'web-voile';
    voile.addEventListener('click', () => basculerTiroir(false));
    document.body.appendChild(voile);
    document.addEventListener(
      'keydown',
      (evenement) => {
        if (evenement.key !== 'Escape' || !tiroirOuvert() || dialogueModalOuvert()) return;
        basculerTiroir(false);
        boutonMenu()?.focus();
      },
      true,
    );
    MOBILE.addEventListener('change', () => basculerTiroir(false));
    window.addEventListener('pagehide', () => {
      if (window.parent !== window.top) return;
      try {
        sessionStorage.setItem(CLE_TIROIR, tiroirOuvert() ? '1' : '0');
      } catch {
        return;
      }
    });
    try {
      if (
        sessionStorage.getItem(CLE_TIROIR) === '1' &&
        MOBILE.matches &&
        document.querySelector('#channel-list, #conversation-list')
      ) {
        restaurationJusqua = Date.now() + DELAI_RESTAURATION_MS;
        basculerTiroir(true);
      }
    } catch {
      restaurationJusqua = 0;
    }
    window.addEventListener(EVENEMENT_TIROIR, () => basculerTiroir(!tiroirOuvert()));
    surveillerSelection();
    suivreLaSuperposition();
    return creerBoutonMenu();
  }

  function ignorerDeposesHorsZone() {
    for (const type of ['dragover', 'drop']) {
      window.addEventListener(type, (evenement) => {
        if (evenement.defaultPrevented || !evenement.dataTransfer?.types.includes('Files')) return;
        evenement.preventDefault();
        evenement.dataTransfer.dropEffect = 'none';
      });
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    delete window.require;
    delete window.process;
    surveillerActionsTactiles();
    surveillerConfirmations();
    ignorerDeposesHorsZone();
    for (const liste of document.querySelectorAll('#message-list, #private-group-messages')) {
      garderLeBas(liste);
    }
    const menu = installerTiroir();
    if (window.parent !== window.top) basculerTiroir(tiroirOuvert());
    const barre = document.querySelector('.app-titlebar');
    const controles = barre?.querySelector('.app-titlebar-controls');
    if (!barre || !controles) return;
    if (menu) {
      barre.prepend(menu);
      basculerTiroir(tiroirOuvert());
      suivreLesNonLus(menu);
    }
    const appel = creerPastilleAppel();
    if (appel) barre.querySelector('.app-titlebar-title')?.after(appel);
    const lien = creerLienTelecharger();
    controles.replaceChildren(lien);
    traduire('fr', menu, lien, appel);
    window.electronAPI
      ?.obtenirLangue()
      .then((langue) => traduire(langue, menu, lien, appel))
      .catch(() => undefined);
    window.electronAPI?.onPreferencesChange?.((preferences) => {
      if (preferences?.langue) traduire(preferences.langue, menu, lien, appel);
    });
  });
})();
