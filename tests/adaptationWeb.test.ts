import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const source = readFileSync(resolve(process.cwd(), 'client/web/cadre/adaptation-web.js'), 'utf8');

let surPreferences: ((preferences: { langue?: string }) => void) | null = null;

const ecouteurs: Array<() => void> = [];

function suivre(cible: EventTarget) {
  const original = cible.addEventListener;
  cible.addEventListener = function (
    type: string,
    rappel: EventListenerOrEventListenerObject | null,
    options?: boolean | AddEventListenerOptions,
  ) {
    if (rappel) ecouteurs.push(() => cible.removeEventListener(type, rappel, options));
    return original.call(cible, type, rappel, options);
  };
  return () => {
    cible.addEventListener = original;
  };
}

function executerScript() {
  for (const retirer of ecouteurs.splice(0)) retirer();
  const restaurer = [suivre(window), suivre(document)];
  try {
    new Function(source)();
    window.dispatchEvent(new Event('DOMContentLoaded'));
  } finally {
    for (const r of restaurer) r();
  }
}

function preparerPage(corps: string, mobile = true, tactile = false) {
  document.documentElement.className = '';
  document.head.innerHTML = '';
  document.body.innerHTML = `<div class="app-titlebar"><span class="app-titlebar-title">Chatvardage</span><div class="app-titlebar-controls"><button>x</button></div></div>${corps}`;
  window.matchMedia = vi.fn().mockImplementation((requete: string) => ({
    matches: requete.includes('max-width') ? mobile : requete.includes('hover: none') && tactile,
    addEventListener: vi.fn(),
  })) as unknown as typeof window.matchMedia;
  Object.defineProperty(window, 'electronAPI', {
    configurable: true,
    value: {
      obtenirLangue: () => Promise.resolve('en'),
      onPreferencesChange: (rappel: (preferences: { langue?: string }) => void) => {
        surPreferences = rappel;
      },
      obtenirDictionnairesI18n: () =>
        Promise.resolve({
          fr: { dm: { selectConversation: 'Choisis une conversation' } },
          en: { dm: { selectConversation: 'Pick a conversation' } },
        }),
    },
  });
  const processus = globalThis.process;
  executerScript();
  globalThis.process = processus;
}

const ouvert = () => document.documentElement.classList.contains('web-tiroir-ouvert');
const attendre = () => new Promise((resoudre) => setTimeout(resoudre, 0));

describe('adaptation web des pages du client', () => {
  beforeAll(() => {
    Element.prototype.scrollIntoView ??= () => undefined;
  });

  it('remplace les boutons de fenêtre par le lien de téléchargement traduit', async () => {
    preparerPage('');
    const lien = document.querySelector('.app-titlebar-telecharger');
    expect(lien).toHaveAttribute('href', '/telechargement/');
    expect(document.querySelector('.app-titlebar-controls button')).toBeNull();
    expect(document.documentElement).toHaveClass('web');
    expect(document.querySelector('link[href="/app/adaptation-web.css"]')).not.toBeNull();
    await attendre();
    expect(lien).toHaveTextContent('Download');
  });

  it('n’ajoute pas de menu sur une page sans rail', () => {
    preparerPage('<div id="root"></div>');
    expect(document.querySelector('.app-titlebar-menu')).toBeNull();
  });

  it('ouvre et ferme le tiroir avec le menu, le voile, Échap et le choix d’un salon', async () => {
    preparerPage(
      '<nav id="server-rail"></nav><aside id="channel-sidebar"><ul id="channel-list"><li>général</li></ul></aside><main id="main"><span id="active-channel-name">annonces</span></main>',
    );
    const menu = document.querySelector<HTMLButtonElement>('.app-titlebar-menu');
    expect(menu).not.toBeNull();
    menu?.click();
    expect(ouvert()).toBe(true);
    expect(menu).toHaveAttribute('aria-expanded', 'true');
    document.querySelector<HTMLElement>('.web-voile')?.click();
    expect(ouvert()).toBe(false);
    menu?.click();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(ouvert()).toBe(false);
    menu?.click();
    document.querySelector<HTMLElement>('#channel-list li')?.click();
    expect(ouvert()).toBe(false);
    menu?.click();
    const nom = document.getElementById('active-channel-name');
    if (nom) nom.textContent = 'général';
    await attendre();
    expect(ouvert()).toBe(false);
  });

  it('laisse le tiroir et la pastille inactifs tant qu’une fenêtre modale est ouverte dans un cadre', () => {
    preparerPage(
      '<nav id="server-rail"></nav><aside id="channel-sidebar"></aside><div id="vocal-bar"></div><iframe id="superposition" hidden></iframe>',
    );
    const cadre = document.getElementById('superposition') as HTMLIFrameElement;
    const dialogue = cadre.contentDocument!.createElement('dialog');
    dialogue.setAttribute('open', '');
    dialogue.matches = (selecteur: string) => selecteur === ':modal';
    cadre.contentDocument!.body.append(dialogue);
    const menu = document.querySelector<HTMLButtonElement>('.app-titlebar-menu');
    menu?.click();
    expect(ouvert()).toBe(false);
    document.querySelector<HTMLButtonElement>('.app-titlebar-appel')?.click();
    expect(ouvert()).toBe(false);
    dialogue.matches = () => false;
    menu?.click();
    expect(ouvert()).toBe(true);
  });

  it('laisse Échap fermer d’abord la fenêtre modale ouverte par-dessus le tiroir', () => {
    preparerPage(
      '<nav id="server-rail"><button id="ajouter">+</button></nav><aside id="channel-sidebar"></aside>',
    );
    const menu = document.querySelector<HTMLButtonElement>('.app-titlebar-menu');
    menu?.click();
    const dialogue = document.createElement('dialog');
    dialogue.setAttribute('open', '');
    dialogue.matches = (selecteur: string) => selecteur === ':modal';
    document.body.append(dialogue);
    const champ = document.createElement('input');
    dialogue.append(champ);
    champ.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(ouvert()).toBe(true);
    dialogue.remove();
    document
      .getElementById('ajouter')
      ?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(ouvert()).toBe(false);
    expect(document.activeElement).toBe(menu);
  });

  it('remet le menu du cadre parent à jour quand la superposition change de page', () => {
    const parent = document.implementation.createHTMLDocument('');
    parent.body.innerHTML = '<button class="app-titlebar-menu" aria-expanded="true"></button>';
    const original = Object.getOwnPropertyDescriptor(window, 'parent');
    Object.defineProperty(window, 'parent', { configurable: true, value: { document: parent } });
    try {
      preparerPage('<nav id="server-rail"></nav>');
      const etats = [parent.querySelector('.app-titlebar-menu')?.getAttribute('aria-expanded')];
      parent.querySelector('.app-titlebar-menu')?.setAttribute('aria-expanded', 'true');
      document.querySelector('.app-titlebar')?.remove();
      const processus = globalThis.process;
      executerScript();
      globalThis.process = processus;
      etats.push(parent.querySelector('.app-titlebar-menu')?.getAttribute('aria-expanded'));
      expect(etats).toEqual(['false', 'false']);
    } finally {
      if (original) Object.defineProperty(window, 'parent', original);
    }
  });

  it('ferme le tiroir quand la conversation choisie est réaffichée pendant le clic', () => {
    preparerPage(
      '<nav id="server-rail"></nav><aside id="dm-sidebar"><ul id="conversation-list"><li><button>Groupe</button></li></ul></aside><main id="main"></main>',
    );
    const liste = document.getElementById('conversation-list')!;
    liste.addEventListener('click', () => {
      liste.innerHTML = '<li><button>Groupe</button></li>';
    });
    document.querySelector<HTMLButtonElement>('.app-titlebar-menu')?.click();
    expect(ouvert()).toBe(true);
    liste.querySelector('button')?.click();
    expect(ouvert()).toBe(false);
  });

  it('ferme le tiroir au choix d’un message de la recherche globale, pas d’une ligne du résumé', () => {
    preparerPage(
      '<nav id="server-rail"></nav><aside id="channel-sidebar"><ul id="channel-list"></ul></aside><main id="main"></main><dialog class="recherche-globale"><button class="search-result recherche-ligne">#général</button><ul class="search-results"><li><button class="search-result">message</button></li></ul></dialog>',
    );
    document.querySelector<HTMLButtonElement>('.app-titlebar-menu')?.click();
    document.querySelector<HTMLButtonElement>('.recherche-ligne')?.click();
    expect(ouvert()).toBe(true);
    document.querySelector<HTMLButtonElement>('.search-results .search-result')?.click();
    expect(ouvert()).toBe(false);
  });

  it('garde le tiroir ouvert quand le salon actif est seulement réaffiché', async () => {
    preparerPage(
      '<nav id="server-rail"></nav><aside id="channel-sidebar"></aside><main id="main"><span id="active-channel-name"># général</span><header id="topbar"><div class="user-name">Alice</div></header></main>',
    );
    await attendre();
    document.querySelector<HTMLButtonElement>('.app-titlebar-menu')?.click();
    const nom = document.getElementById('active-channel-name')!;
    nom.replaceChildren(document.createTextNode('# général'));
    const dm = document.querySelector('#topbar .user-name')!;
    dm.textContent = 'Alice';
    await attendre();
    expect(ouvert()).toBe(true);
    nom.replaceChildren(document.createTextNode('# annonces'));
    await attendre();
    expect(ouvert()).toBe(false);
  });

  it('ouvre le tiroir des messages privés tant qu’aucune conversation n’est choisie', async () => {
    preparerPage(
      '<nav id="server-rail"></nav><aside id="dm-sidebar"><ul id="conversation-list"></ul></aside><main id="main"><header id="topbar"><div class="user-name">Pick a conversation</div></header></main>',
    );
    await attendre();
    expect(ouvert()).toBe(true);
    const nom = document.querySelector('#topbar .user-name');
    if (nom) nom.textContent = 'Alice';
    await attendre();
    expect(ouvert()).toBe(false);
  });

  it('garde le tiroir fermé sur grand écran', () => {
    preparerPage('<nav id="server-rail"></nav><aside id="channel-sidebar"></aside>', false);
    document.querySelector<HTMLButtonElement>('.app-titlebar-menu')?.click();
    expect(ouvert()).toBe(false);
  });
  it('affiche la pastille « En appel » qui ouvre le tiroir de la barre vocale', async () => {
    preparerPage(
      '<nav id="server-rail"></nav><aside id="channel-sidebar"><div id="vocal-bar" hidden></div></aside>',
    );
    const pastille = document.querySelector<HTMLButtonElement>('.app-titlebar-appel')!;
    expect(pastille.previousElementSibling).toHaveClass('app-titlebar-title');
    expect(document.documentElement).not.toHaveClass('web-en-appel');
    document.getElementById('vocal-bar')!.hidden = false;
    await attendre();
    expect(document.documentElement).toHaveClass('web-en-appel');
    expect(pastille).toHaveTextContent('In a call');
    pastille.click();
    expect(ouvert()).toBe(true);
    surPreferences?.({ langue: 'fr' });
    expect(pastille).toHaveTextContent('En appel');
    document.getElementById('vocal-bar')!.hidden = true;
    await attendre();
    expect(document.documentElement).not.toHaveClass('web-en-appel');
  });

  it('n’ajoute pas de pastille d’appel sans barre vocale', () => {
    preparerPage('<nav id="server-rail"></nav><aside id="channel-sidebar"></aside>');
    expect(document.querySelector('.app-titlebar-appel')).toBeNull();
  });

  it('suit le changement de langue', async () => {
    preparerPage('');
    await attendre();
    surPreferences?.({ langue: 'fr' });
    expect(document.querySelector('.app-titlebar-telecharger')).toHaveTextContent('Télécharger');
    surPreferences?.({});
    expect(document.querySelector('.app-titlebar-telecharger')).toHaveTextContent('Télécharger');
  });

  it('traduit le lien, le menu et la pastille dans chaque langue de l’application', async () => {
    const dictionnaires = JSON.parse(
      readFileSync(resolve(process.cwd(), 'client/frontend/src/i18n/translations.json'), 'utf8'),
    ) as Record<string, unknown>;
    preparerPage(
      '<nav id="server-rail"></nav><aside id="channel-sidebar"></aside><div id="vocal-bar"></div>',
    );
    await attendre();
    const lien = document.querySelector('.app-titlebar-telecharger');
    const menu = document.querySelector('.app-titlebar-menu');
    const pastille = document.querySelector('.app-titlebar-appel');
    const vus = new Set<string>();
    for (const langue of Object.keys(dictionnaires).filter((code) => code !== 'fr')) {
      surPreferences?.({ langue });
      const libelles = `${lien?.textContent}|${menu?.getAttribute('aria-label')}|${pastille?.textContent}`;
      expect(lien?.textContent).not.toBe('Télécharger');
      vus.add(libelles);
    }
    expect(vus.size).toBe(Object.keys(dictionnaires).length - 1);
  });

  it('signale sur le menu les non-lus du rail caché et les annonce dans chaque langue', async () => {
    preparerPage(
      '<nav id="server-rail"><button id="message-prive-btn"><span class="notif-dot notif-dot--rail" hidden></span></button><button class="server-icon"><span class="notif-count notif-count--rail" hidden></span></button></nav><aside id="channel-sidebar"></aside>',
    );
    await attendre();
    const menu = document.querySelector('.app-titlebar-menu');
    const point = document.querySelector<HTMLElement>('#message-prive-btn .notif-dot');
    const compteur = document.querySelector<HTMLElement>('.server-icon .notif-count');
    expect(menu).not.toHaveClass('web-non-lus');
    expect(menu).toHaveAttribute('aria-label', 'Menu');
    if (point) point.hidden = false;
    await attendre();
    expect(menu).toHaveClass('web-non-lus');
    expect(menu).toHaveAttribute('aria-label', 'Menu, unread messages');
    surPreferences?.({ langue: 'fr' });
    expect(menu).toHaveAttribute('aria-label', 'Menu, messages non lus');
    if (point) point.hidden = true;
    await attendre();
    expect(menu).not.toHaveClass('web-non-lus');
    if (compteur) compteur.hidden = false;
    await attendre();
    expect(menu).toHaveClass('web-non-lus');
    document.querySelector('.server-icon')?.remove();
    await attendre();
    expect(menu).not.toHaveClass('web-non-lus');
    expect(menu).toHaveAttribute('aria-label', 'Menu');
    const dictionnaires = JSON.parse(
      readFileSync(resolve(process.cwd(), 'client/frontend/src/i18n/translations.json'), 'utf8'),
    ) as Record<string, unknown>;
    if (point) point.hidden = false;
    await attendre();
    const annonces = new Set<string>();
    for (const langue of Object.keys(dictionnaires)) {
      surPreferences?.({ langue });
      annonces.add(menu?.getAttribute('aria-label') ?? '');
    }
    expect(annonces.size).toBe(Object.keys(dictionnaires).length);
  });

  it('rouvre le tiroir sur la page suivante s’il était ouvert', async () => {
    const page =
      '<nav id="server-rail"></nav><aside id="channel-sidebar"><ul id="channel-list"></ul></aside><main id="main"><span id="active-channel-name">annonces</span></main>';
    preparerPage(page);
    document.querySelector<HTMLButtonElement>('.app-titlebar-menu')?.click();
    window.dispatchEvent(new Event('pagehide'));
    expect(sessionStorage.getItem('chatvardage.tiroir')).toBe('1');
    preparerPage(page);
    expect(ouvert()).toBe(true);
    const nom = document.getElementById('active-channel-name');
    if (nom) nom.textContent = 'général';
    await attendre();
    expect(ouvert()).toBe(true);
    window.dispatchEvent(new Event('pagehide'));
    sessionStorage.setItem('chatvardage.tiroir', '0');
    preparerPage(page);
    expect(ouvert()).toBe(false);
    sessionStorage.setItem('chatvardage.tiroir', '1');
    preparerPage('<nav id="server-rail"></nav><main id="main"></main>');
    expect(ouvert()).toBe(false);
  });

  it('fait défiler jusqu’à la confirmation de suppression', async () => {
    preparerPage('<div class="message-actions"></div>');
    const actions = document.querySelector<HTMLElement>('.message-actions');
    const defiler = vi.fn();
    if (actions) actions.scrollIntoView = defiler;
    actions?.classList.add('confirming-delete');
    await attendre();
    expect(defiler).toHaveBeenCalledWith({ block: 'nearest' });
  });
  it('replie la barre d’actions après une action au toucher, sauf pendant une confirmation', async () => {
    preparerPage(
      '<div class="message-row"><p class="text">Bonjour</p><div class="message-actions"><button class="message-action">❤️</button></div></div>',
      true,
      true,
    );
    const ligne = document.querySelector<HTMLElement>('.message-row')!;
    const actions = document.querySelector<HTMLElement>('.message-actions')!;
    ligne.querySelector<HTMLElement>('.text')!.click();
    expect(ligne).toHaveClass('web-actions-visibles');
    ligne.querySelector<HTMLElement>('.message-action')!.click();
    await new Promise((resoudre) => setTimeout(resoudre, 5));
    expect(ligne).not.toHaveClass('web-actions-visibles');
    ligne.querySelector<HTMLElement>('.text')!.click();
    actions.classList.add('confirming-delete');
    ligne.querySelector<HTMLElement>('.message-action')!.click();
    await new Promise((resoudre) => setTimeout(resoudre, 5));
    expect(ligne).toHaveClass('web-actions-visibles');
  });

  it('ignore les touchers quand l’écran n’est pas tactile', () => {
    preparerPage('<div class="message-row"><p class="text">Bonjour</p></div>', false, false);
    document.querySelector<HTMLElement>('.text')!.click();
    expect(document.querySelector('.message-row')).not.toHaveClass('web-actions-visibles');
  });

  it('n’ouvre pas dans l’onglet un fichier lâché hors de la zone de dépôt', () => {
    preparerPage('<main id="zone"></main><aside id="ailleurs"></aside>');
    const zone = document.getElementById('zone')!;
    zone.addEventListener('dragover', (evenement) => evenement.preventDefault());
    zone.addEventListener('drop', (evenement) => evenement.preventDefault());
    const glisser = (cible: Element, type: string, types: string[]) => {
      const evenement = Object.assign(new Event(type, { bubbles: true, cancelable: true }), {
        dataTransfer: { types, dropEffect: 'copy' },
      });
      cible.dispatchEvent(evenement);
      return evenement;
    };
    const ailleurs = document.getElementById('ailleurs')!;
    for (const type of ['dragover', 'drop']) {
      const hors = glisser(ailleurs, type, ['Files']);
      expect(hors.defaultPrevented).toBe(true);
      expect(hors.dataTransfer.dropEffect).toBe('none');
      const dedans = glisser(zone, type, ['Files']);
      expect(dedans.dataTransfer.dropEffect).toBe('copy');
      const texte = glisser(ailleurs, type, ['text/plain']);
      expect(texte.defaultPrevented).toBe(false);
    }
    const sansDonnees = new Event('drop', { bubbles: true, cancelable: true });
    ailleurs.dispatchEvent(sansDonnees);
    expect(sansDonnees.defaultPrevented).toBe(false);
  });

  it('reste en bas de la liste quand le dernier message grandit, sans gêner un saut', async () => {
    preparerPage(
      '<div id="message-list"><div class="message-row" data-message-id="a"></div><div class="message-row" data-message-id="b"><span class="contenu"></span></div></div>',
    );
    const liste = document.getElementById('message-list')!;
    let hauteur = 500;
    Object.defineProperty(liste, 'scrollHeight', { configurable: true, get: () => hauteur });
    Object.defineProperty(liste, 'clientHeight', { configurable: true, get: () => 200 });
    const contenu = liste.querySelector<HTMLElement>('.contenu')!;
    const scroller = (valeur: number) => {
      liste.scrollTop = valeur;
      liste.dispatchEvent(new Event('scroll'));
    };

    scroller(300);
    hauteur = 540;
    contenu.textContent = 'réaction';
    await attendre();
    expect(liste.scrollTop).toBe(540);

    scroller(100);
    hauteur = 580;
    contenu.textContent = 'autre réaction';
    await attendre();
    expect(liste.scrollTop).toBe(100);

    scroller(380);
    hauteur = 620;
    liste.scrollTop = 50;
    contenu.textContent = 'saut vers un message';
    await attendre();
    expect(liste.scrollTop).toBe(50);

    scroller(420);
    hauteur = 700;
    const nouveau = document.createElement('div');
    nouveau.className = 'message-row';
    nouveau.dataset.messageId = 'c';
    liste.appendChild(nouveau);
    await attendre();
    expect(liste.scrollTop).toBe(420);
  });
});
