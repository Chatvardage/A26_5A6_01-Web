const CLEF_SERVEUR_ACTIF = 'chatvardage:serveur-actif';

function ecrireStockage(stockage, clef, valeur) {
  try {
    stockage.setItem(clef, valeur);
  } catch {}
}

let serveursRail = [];

async function actualiserCompteurInvitations() {
  const compteur = document.getElementById('invitation-count');
  if (!compteur) return;
  let nombre = 0;
  try {
    nombre = (await window.electronAPI.compterInvitations?.()) ?? 0;
  } catch {
    return;
  }
  compteur.textContent = String(nombre);
  compteur.hidden = nombre === 0;
}

async function actualiserBadgeSalons({ recharger = true } = {}) {
  if (recharger) {
    void actualiserCompteurInvitations();
    try {
      serveursRail = (await window.electronAPI.obtenirServeurs()) ?? [];
    } catch {
      return;
    }
  }
  const pastilles = NotifPrefs.afficheRonds(state.currentUserId)
    ? new Map(
        serveursRail.map((serveur) => [
          serveur.id,
          NotifPrefs.totalNonLus({
            type: 'salon',
            conversationIds: serveur.salonIds ?? [],
          }),
        ])
      )
    : new Map();
  ChatUiShared.afficherRailServeurs({
    conteneur: document.getElementById('server-rail'),
    avant: document.getElementById('open-create-channel-rail'),
    serveurs: serveursRail,
    serveurActifId: null,
    nonLus: pastilles,
    libelleVoirPlus: t('servers.showMoreRail'),
    t,
    surChoix: (serveur) => {
      ecrireStockage(localStorage, CLEF_SERVEUR_ACTIF, serveur.id);
      window.electronAPI.navigate('index.html');
    },
  });
}

function mettreAJourBadgeApplication() {
  if (typeof serviceNotifications?.setBadgeCount !== 'function') return;
  NotifPrefs.appliquerBadge(
    serviceNotifications,
    NotifPrefs.afficheRonds(state.currentUserId)
      ? NotifPrefs.totalNonLus() + (window.groupesPrivesDm?.totalNonLus() ?? 0)
      : 0
  );
}

function fermerMenuNotif() {
  if (!notifMenu || notifMenu.hidden) return;
  notifMenu.hidden = true;
  notifBtn?.setAttribute('aria-expanded', 'false');
}

function ouvrirMenuNotif() {
  if (!notifMenu) return;
  const modeActuel = NotifPrefs.obtenirMode(state.currentUserId);
  notifMenu.querySelectorAll('input[name="notif-mode"]').forEach((radio) => {
    radio.checked = radio.value === modeActuel;
  });
  const caseApercu = notifMenu.querySelector('#notif-apercu');
  if (caseApercu) {
    caseApercu.checked = NotifPrefs.afficheApercu(state.currentUserId);
  }
  notifMenu.hidden = false;
  notifBtn?.setAttribute('aria-expanded', 'true');
  notifMenu
    .querySelector('input[name="notif-mode"]:checked, input[name="notif-mode"]')
    ?.focus();
}

function brancherChoixModeNotification() {
  let auPointeur = false;
  notifMenu?.addEventListener('pointerdown', () => {
    auPointeur = true;
  });
  notifMenu?.addEventListener('keydown', () => {
    auPointeur = false;
  });
  notifMenu?.querySelectorAll('input[name="notif-mode"]').forEach((radio) => {
    radio.addEventListener('change', async () => {
      const precedent = NotifPrefs.obtenirMode(state.currentUserId);
      NotifPrefs.definirMode(state.currentUserId, radio.value);
      if (auPointeur) {
        fermerMenuNotif();
        notifBtn?.focus();
      }
      const rafraichir = async () => {
        renderConversationList();
        await actualiserBadgeSalons({ recharger: false });
        mettreAJourBadgeApplication();
      };
      await rafraichir();
      try {
        await window.electronAPI.modifierPreferences({
          modeNotification: radio.value,
        });
        notifier(t('notifications.preferenceUpdated'));
      } catch (erreur) {
        NotifPrefs.definirMode(state.currentUserId, precedent);
        await rafraichir();
        notifier(messageErreur(erreur), true);
      }
    });
  });
}
