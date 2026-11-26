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
    if (rappel) ecouteurs.push(() => cible.removeEventListener(type, rappel));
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

function preparerPage(corps: string, mobile = true) {
  document.documentElement.className = '';
  document.head.innerHTML = '';
  document.body.innerHTML = `<div class="app-titlebar"><span class="app-titlebar-title">ChatVardage</span><div class="app-titlebar-controls"><button>x</button></div></div>${corps}`;
  window.matchMedia = vi.fn().mockImplementation((requete: string) => ({
    matches: requete.includes('max-width') ? mobile : false,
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
  it('suit le changement de langue', async () => {
    preparerPage('');
    await attendre();
    surPreferences?.({ langue: 'fr' });
    expect(document.querySelector('.app-titlebar-telecharger')).toHaveTextContent('Télécharger');
    surPreferences?.({});
    expect(document.querySelector('.app-titlebar-telecharger')).toHaveTextContent('Télécharger');
  });

  it('rouvre le tiroir sur la page suivante s’il était ouvert', async () => {
    const page =
      '<nav id="server-rail"></nav><aside id="channel-sidebar"></aside><main id="main"><span id="active-channel-name">annonces</span></main>';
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
});
