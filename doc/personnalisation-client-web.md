# Porter la personnalisation dans le client web

Guide pour le client web (branche `feature/client-web`, [Web #19](https://github.com/Chatvardage/A26_5A6_01-Web/issues/19)). La fonctionnalité « Personnalisation de l'expérience » du Contrôle 6 est développée dans le client Electron (Frontend) et le Mobile ; ce document liste ce que le client web reçoit sans effort et ce qu'il faut adapter à la main.

Rédigé le 26 novembre 2026, à partir de `feature/client-web` au commit `c0e1383` (copie du Frontend `a25defa`). Les chemins cités sont ceux de cette branche.

## Dossier de remise (K-05)

Mis à jour le 2 décembre 2026. La [section 6 du contrat de personnalisation](https://github.com/Chatvardage/A26_5A6_01-Infra/blob/develop/docs/api/personnalisation.md#6-remise-pour-le-client-web-k-05) réunit : les fichiers à reprendre, le passage des jetons aux variables CSS, la réaction à `preferences.changed`, les dictionnaires à charger et un exemple minimal.

- **Copie, pas import** : ce dépôt copie les fichiers du Frontend par `npm run client:synchroniser` ; `client/frontend/source.json` dit quel commit est servi. Rien n'est ajouté à `scripts/verifier-fichiers-partages.sh` d'Infra.
- **Thème d'une conversation** : [contrat](https://github.com/Chatvardage/A26_5A6_01-Infra/blob/develop/docs/api/personnalisation-conversation.md) ; il vient avec la copie.
- **Pour comprendre et maintenir** : [architecture et maintenance](https://github.com/Chatvardage/A26_5A6_01-Infra/blob/develop/docs/controle-6/architecture-et-maintenance.md).
- **À confirmer** : le critère de K-05 demande que la personne responsable du web confirme par écrit que ce document suffit. Cette confirmation n'est pas encore reçue.

## 1. La fonctionnalité en bref

- **Apparence** : 27 palettes, chacune en sombre et en clair, plus des couleurs personnalisées (`theme: "personnalise"` et `couleursPerso`). Émeraude reste l'apparence actuelle : `sombre` et `clair` ne changent pas.
- **Langues** : 15 langues au lieu de 2 (`fr`, `en`, `es`, `pt-BR`, `de`, `it`, `nl`, `zh`, `ja`, `ko`, `ru`, `hi`, `tr`, `pl`, `vi`).
- **Temps réel** : un changement de thème, de couleurs, de langue ou de mode de notification sur un appareil s'applique aux autres appareils du compte par l'événement Socket.IO `preferences.changed`, suivi d'une relecture de `GET /api/config-utilisateur`.
- **Filtres vidéo** : filtres de couleur et accessoires sur le visage, appliqués sur l'appareil à la caméra des appels (le Frontend a retiré l'aperçu du profil, V-09).

Contrats de référence, dans la branche `develop` du dépôt Infra :

- [Contrat de personnalisation](https://github.com/Chatvardage/A26_5A6_01-Infra/blob/develop/docs/api/personnalisation.md) : champs, validation, événement `preferences.changed`, règles de repli ;
- [Contrat des filtres vidéo](https://github.com/Chatvardage/A26_5A6_01-Infra/blob/develop/docs/controle-6/contrat-filtres-video.md) : moteur, processeur LiveKit, sélecteur, erreurs ;
- [Proposition](https://github.com/Chatvardage/A26_5A6_01-Infra/blob/develop/docs/controle-6/proposition.md) et [palettes](https://github.com/Chatvardage/A26_5A6_01-Infra/blob/develop/docs/controle-6/palettes.json) : critères de réussite et valeurs de chaque palette.

## 2. Ce qui arrive par la resynchronisation

`npm run client:synchroniser -- ../A26_5A6_01-Frontend origin/develop` recopie `CHEMINS_COPIES` (`scripts/synchroniser-client.mjs`). Une fois la fonctionnalité fusionnée dans `develop` du Frontend, ces parties arrivent sans réécriture :

| Partie                                                                       | Pourquoi elle suit                                                                                  |
| ---------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| Préréglages, éditeur de couleurs et application du thème                     | Pages, CSS et `theme-browser.js` sont dans `src/presentation/pages`                                 |
| Noyau partagé `personnalisation.json`                                        | Dans `src/partage`                                                                                  |
| 15 dictionnaires et liste des langues                                        | `src/i18n` ; `LANGUES_SUPPORTEES` est déjà lue depuis `i18n.js` par `principal.js`                  |
| Champs `theme`, `langue`, `couleursPerso` et écoute de `preferences.changed` | `RealGatewayRuntime` et `runtime/` dans `src/infrastructure`                                        |
| Copie locale des préférences et diffusion aux pages                          | `src/main/preferences.js`                                                                           |
| Moteur de filtres, processeur LiveKit et sélecteur                           | Scripts de page classiques dans `src/presentation/pages/javascript`, branchés par `salons/vocal.js` |

Ne rien modifier dans `client/frontend/` : corriger dans le Frontend, puis resynchroniser, comme le décrit le README.

## 3. Ce qu'il faut adapter dans `client/web/`

### 3.1 Fond de la fenêtre

`client/web/principal/fenetre.js` a sa propre `couleurFondFenetre()`, limitée à deux couleurs :

```js
const COULEUR_FOND = '#0d3d38';
const COULEUR_FOND_CLAIR = '#e3f6ef';

function couleurFondFenetre() {
  return etat.themeActuel === 'clair' ? COULEUR_FOND_CLAIR : COULEUR_FOND;
}
```

Avec les préréglages, `etat.themeActuel` peut valoir `or-clair`, `graphite-sombre` ou `personnalise`. Prendre la couleur `rail` du thème courant dans `personnalisation.json` (pour `personnalise`, `couleursPerso.jetons.rail`, sinon la valeur d'Émeraude du mode `base`). Le Frontend fera le même changement dans son `src/main/fenetre.js`, qui n'est pas copié : reprendre sa fonction de choix de couleur si elle est exportée par un fichier partagé. La balise `<meta name="theme-color">` de `index.html` suit déjà `setBackgroundColor`.

### 3.2 Langue du navigateur (fait, décembre 2026)

Corrigé par la PR #43 : `langueNavigateur` compare l'étiquette entière, puis la langue principale de chaque code disponible (`pt_PT` → `pt-BR`, `zh-Hant-TW` → `zh`). Constat d'origine :

`client/web/principal/preferences-navigateur.js` ne garde que la base du code :

```js
const base = String(langue).toLowerCase().split('-')[0];
if (supportees.includes(base)) return base;
```

Un navigateur en `pt-BR` donne `pt`, qui n'est pas dans la liste : le visiteur retombe en français. Comparer d'abord le code complet (sans tenir compte de la casse), puis la base, puis la base avec la variante connue (`pt` → `pt-BR`). Mêmes règles pour `zh-CN`, `zh-Hans` → `zh`.

### 3.3 Relecture au retour au premier plan

Le contrat demande de relire la configuration à chaque `connexion.prete` et à chaque retour au premier plan, pour rattraper un `preferences.changed` perdu. `fenetre.js` émet déjà `window:focus-changed` à partir de `focus` et de `visibilitychange`. Vérifier, après la resynchronisation, que la relecture du Frontend s'appuie sur cet événement de page. Si le Frontend la déclenche plutôt depuis son processus principal (`src/main/fenetre.js`, non copié), ajouter l'appel équivalent dans `client/web/principal/fenetre.js`.

### 3.4 Nouveaux modules du processus principal

`CHEMINS_COPIES` ne copie que quatre modules de `src/main/`. Si la fonctionnalité ajoute un module dans le `src/main/` du Frontend (par exemple pour la personnalisation), l'ajouter à `CHEMINS_COPIES` et le charger dans `client/web/principal/principal.js`, comme `preferences.js`.

### 3.5 Fichiers des filtres vidéo (fait, décembre 2026)

- **Images et modèle** : `CHEMINS_COPIES` copie `assets/filtres/` (accessoires SVG) et `assets/modeles/` (`face_landmarker.task`). `config/pluginClientWeb.ts` les sert sous `/app/assets/`, avec les types `image/svg+xml` et `application/wasm`.
- **MediaPipe** : `@mediapipe/tasks-vision` est une dépendance du Web, à la même version exacte que le Frontend. Le plugin sert `vision_bundle.js` et les fichiers `wasm/` depuis `node_modules`, au chemin `assets/mediapipe/` attendu par la page des salons (c'est la copie que fait `scripts/copier-mediapipe.mjs` côté Frontend). La synchronisation échoue si les deux versions diffèrent (`versionsDifferentes`).
- **Caméra** : depuis V-09, les filtres ne s'appliquent que pendant un appel. `salons/filtres-appel.js` pose un processeur sur la piste caméra LiveKit de l'appel (bouton Filtres de la barre de l'appel) ; il n'y a plus d'aperçu dans le profil, ni de canal du processus principal à adapter.

### 3.6 En-têtes du serveur web (fait, décembre 2026)

Les trois fichiers d'en-têtes ajoutent `'wasm-unsafe-eval'` à `script-src` (compilation de MediaPipe) et `media-src 'self' blob:`. Sans `media-src`, `default-src 'none'` bloquait aussi la lecture des messages vocaux, servis en `blob:`. Vérifié avec nginx et ces en-têtes : la détection se charge sans violation, et l'ancienne CSP donne une `CompileError` WebAssembly et une violation `media-src`. La détection s'exécute dans la page, sans worker : `worker-src` n'est pas nécessaire. Un flux de caméra passé par `srcObject` n'est pas soumis à `media-src`. Réinstaller les en-têtes sur les serveurs au déploiement.

### 3.7 Langue de la page hôte

`index.html` déclare `<html lang="fr">`. Les pages de l'application, dans le cadre, corrigent leur `lang` au chargement des traductions ; mettre aussi à jour le `lang` de la page hôte quand la langue change, pour les lecteurs d'écran.

## 4. Vérifications dans le navigateur

Critères de la proposition, appliqués au client web :

- [ ] Choisir un préréglage change toute l'interface sans recharger la page, fond de la fenêtre compris.
- [ ] Des couleurs personnalisées s'enregistrent, restent après rechargement et se retrouvent dans Electron et sur Mobile.
- [ ] Le même compte ouvert dans le navigateur, Electron et Mobile : un changement de thème, de couleurs ou de langue sur l'un s'applique aux autres en moins de 5 secondes, dans les deux sens.
- [ ] Un onglet revenu au premier plan après un changement fait ailleurs affiche le bon thème et la bonne langue.
- [ ] Un navigateur en `pt-BR` ou `zh-CN` ouvre l'inscription dans la bonne langue.
- [ ] Les 15 langues s'affichent, dates et heures comprises ; aucune clé brute visible.
- [ ] Un filtre de caméra se choisit, se voit en direct et se retire pendant un appel, aussi depuis le tiroir sur téléphone.
- [ ] Caméra refusée, absente ou occupée : message clair, rien ne se fige.
- [ ] La console ne signale aucune violation de CSP en utilisant les filtres.
- [ ] Hors ligne, l'apparence et la langue affichées restent celles de l'usager.

## 5. Questions

Les questions sur la fonctionnalité se posent sur les issues du Contrôle 6 dans Room-Service (du cadrage, [#40](https://github.com/Chatvardage/A26_5A6_01-Room-Service/issues/40), à la remise, [#67](https://github.com/Chatvardage/A26_5A6_01-Room-Service/issues/67)).
