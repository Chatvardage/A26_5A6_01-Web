'use strict';

const { t } = require('../../frontend/src/i18n/i18n.js');
const { etat, cleanText, envoyerVersRenderer } = require('../../frontend/src/main/contexte');
const { exposerCanal } = require('./securite');

const ICONE_NOTIFICATION = '/icons/logo-192.png';
const TITRE_PAGE = 'Chatvardage';
const notificationsParMessage = new Map();

function notificationsPermises() {
  return typeof Notification !== 'undefined' && Notification.permission === 'granted';
}

let permissionDemandee = false;

function demanderPermissionNotifications() {
  if (permissionDemandee) return;
  if (typeof Notification === 'undefined' || Notification.permission !== 'default') return;
  if (navigator.userActivation?.isActive === false) return;
  permissionDemandee = true;
  Promise.resolve(Notification.requestPermission()).catch(() => undefined);
}

function retirerNotificationMessage(messageId) {
  notificationsParMessage.get(messageId)?.close();
  notificationsParMessage.delete(messageId);
}

function showMessageNotification(message) {
  const conversationId = cleanText(message?.conversationId, 120);
  const body = message?.apercuMasque
    ? t(etat.langueActuelle, 'notifications.hiddenPreview')
    : cleanText(message?.contenu, 180);
  if (!conversationId || !body) return false;
  if (etat.fenetreEstFocusee && conversationId === etat.activeConversationId) {
    return false;
  }
  const type = message?.type === 'salon' || message?.type === 'prive' ? message.type : null;
  if (!notificationsPermises()) {
    envoyerVersRenderer('notifications:repli', {
      type,
      conversationId,
      contenu: body,
      apercuMasque: Boolean(message?.apercuMasque),
    });
    return true;
  }
  const notification = new Notification(t(etat.langueActuelle, 'notifications.newMessageTitle'), {
    body,
    icon: ICONE_NOTIFICATION,
  });
  notification.onclick = () => {
    window.focus();
    notification.close();
    if (type) {
      envoyerVersRenderer('notifications:naviguer-vers-conversation', {
        type,
        conversationId,
      });
    }
  };
  if (typeof message?.id === 'string') {
    notificationsParMessage.set(message.id, notification);
    notification.onclose = () => notificationsParMessage.delete(message.id);
  }
  return true;
}

function mettreAJourBadge(count) {
  const nombre = Number.isFinite(count) && count > 0 ? Math.trunc(count) : 0;
  document.title = nombre > 0 ? `(${nombre}) ${TITRE_PAGE}` : TITRE_PAGE;
}

exposerCanal('notification:set-active-conversation', (conversationId) => {
  etat.activeConversationId = cleanText(conversationId, 120) || null;
  return true;
});

exposerCanal('notification:message-received', (message) => {
  if (etat.modeNotificationActuel !== 'systeme') {
    return { shown: false };
  }
  return { shown: showMessageNotification(message) };
});

exposerCanal('window:is-focused', () => etat.fenetreEstFocusee);

exposerCanal('notifications:set-badge-count', (donnees) => {
  mettreAJourBadge(donnees?.count);
  return true;
});

module.exports = {
  demanderPermissionNotifications,
  retirerNotificationMessage,
};
