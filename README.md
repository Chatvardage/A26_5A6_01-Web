# Chatvardage – Client web et site de téléchargement

Site web officiel de **Chatvardage**. À la racine, il ouvre Chatvardage directement dans le navigateur,
comme Discord sur le web : la même interface que l'application desktop (connexion, serveurs, salons,
messages privés chiffrés, profil). Le bouton **Télécharger**, en haut à droite, mène à la page de
téléchargement (`/telechargement/`), qui détecte l'appareil du visiteur, met en avant le build adapté
et affiche, pour chaque plateforme, la version, la date de publication et les instructions d'installation.

🌐 **Site en production :** https://chatvardage.xyz

## Aperçu

Captures du 5 décembre 2026, sur la pile locale.

| Dans le navigateur                                                                                         | Sur un téléphone (390 px)                                                                                                               |
| ---------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| ![Client web à 1280 px : serveurs, salons et discussion du salon « général »](doc/captures/navigateur.png) | ![Client web à 390 px : barre de titre avec le menu et le bouton Télécharger, discussion en pleine largeur](doc/captures/telephone.png) |

---

## Fonctionnalités

- Client web (`/`) : l'interface du client Electron dans le navigateur, sans installation
- Page de téléchargement (`/telechargement/`) : présentation de Chatvardage et des plateformes prises en charge
- Détection automatique de l'OS et bouton de téléchargement recommandé
- Une carte par plateforme : version, date, architecture, taille, version minimale de l'OS
- Instructions d'installation et restrictions propres à chaque plateforme (Android, iOS, Windows, macOS, Linux)
- Bouton désactivé « Bientôt disponible » pour les builds pas encore publiés
- Interface responsive (mobile-first) et accessible (WCAG 2.1 AA)
- Page de téléchargement et guide d'utilisation en 15 langues (`src/i18n/textes/`, français en source) : langue du navigateur au premier passage, puis sélecteur de l'en-tête mémorisé (`chatvardage.langue-site`). Dates et tailles au format de la langue. Les étapes d'installation de `releases.json` sont traduites phrase par phrase (`installation` de chaque dictionnaire) ; une phrase ajoutée au manifeste sans traduction reste en français, marquée `lang="fr"`. `tests/i18n.test.tsx` vérifie que chaque langue a la même structure, les mêmes marques et toutes les phrases du manifeste.

## Client web

Le client web reprend **tel quel** le client Electron du [Frontend](https://github.com/Chatvardage/A26_5A6_01-Frontend) : ses pages (connexion React, `index.html`, `message-prive.html`, `profil.html`), leurs scripts et styles, `preload.js`, le runtime `RealGatewayRuntime` et les modules du processus principal qui ne dépendent pas d'Electron (`preferences`, `relecture-preferences`, `session`, `canaux-donnees`, `contexte`). Seul ce qui touche au système est réécrit pour le navigateur :

| Electron                                                              | Navigateur                                                                                                                                                                                                                                                |
| --------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Processus principal (passerelle HTTP + Socket.IO, canaux `ipcMain`)   | Page hôte `/` (`client/web/principal/`), assemblée par esbuild dans le plugin Vite `config/pluginClientWeb.ts`                                                                                                                                            |
| `BrowserWindow` qui charge les pages                                  | Cadre (`iframe`) de même origine ; la page hôte garde la connexion d'une page à l'autre                                                                                                                                                                   |
| Pages et scripts lus sur le disque                                    | Pages servies par le réseau : le plugin ajoute un `<link rel="preload">` par script avant la CSP en balise `meta` de la page, car Chrome ne précharge plus rien après cette balise et les scripts se chargeaient alors un par un (un aller-retour chacun) |
| `preload.js` + `contextBridge`                                        | `client/web/cadre/pont.js` fournit `ipcRenderer` et `contextBridge`, puis le même `preload.js` expose `electronAPI`                                                                                                                                       |
| Boutons de fenêtre de la barre de titre                               | Bouton **Télécharger** (`client/web/cadre/adaptation-web.js`)                                                                                                                                                                                             |
| Session chiffrée par `safeStorage`                                    | `localStorage` (`chatvardage.session`)                                                                                                                                                                                                                    |
| Clés d'appareil chiffrées par `safeStorage`                           | IndexedDB (`chatvardage-coffre`), chiffrées par une clé AES-GCM WebCrypto non exportable                                                                                                                                                                  |
| Notifications système, badge                                          | API Notification du navigateur (permission demandée au premier clic ou à la première touche), compteur dans le titre de l'onglet                                                                                                                          |
| `net` / `powerMonitor`                                                | Événements `online` / `offline` et retour au premier plan                                                                                                                                                                                                 |
| Salons vocaux (LiveKit, `desktopCapturer`)                            | Même code LiveKit chiffré de bout en bout ; partage d'écran par le sélecteur du navigateur (`getDisplayMedia`)                                                                                                                                            |
| Filtres de la caméra dans l'appel (MediaPipe)                         | Même code (`salons/filtres-appel.js`, bouton Filtres de la barre de l'appel) ; MediaPipe servi depuis les dépendances du site (`/app/assets/mediapipe/`), CSP avec `'wasm-unsafe-eval'` ; WebGL requis pour la détection du visage                        |
| Assistant IA (serveur MCP local pour Claude Desktop)                  | Absent : le navigateur ne peut pas lancer le serveur MCP ; la section du profil guide vers l'app de bureau (téléchargement, guide BETA) et les actions sont refusées (`assistant-mcp-canaux`)                                                             |
| Pièces jointes : « Enregistrer sous », envoi en flux avec progression | Téléchargement du navigateur (lien `download` sur un `blob:`) ; envoi par `XMLHttpRequest` pour suivre la progression (`client/web/principal/fichiers.js`)                                                                                                |

### Interface web et téléphone

`client/web/cadre/adaptation-web.css` et `adaptation-web.js` adaptent les pages du Frontend au navigateur sans les modifier, en gardant les couleurs, rayons et polices de l'app :

- **Ordinateur** (plus de 1024 px) : la mise en page de l'app desktop, inchangée.
- **Tablette** (769 à 1024 px) : même mise en page, barre latérale ramenée à 240 px.
- **Téléphone** (768 px et moins) : un bouton menu apparaît dans la barre de titre. Les serveurs et la liste des salons ou des conversations s'ouvrent en tiroir par-dessus la conversation, comme Discord sur mobile ; le tiroir se ferme au choix d'un salon ou d'une conversation (pas quand l'en-tête du salon ouvert est seulement réaffiché, par exemple à l'arrivée d'un message), en touchant le voile ou avec Échap. Sur la page des messages privés, il est ouvert tant qu'aucune conversation n'est choisie. Barre du haut compacte (icônes seules), messages et dialogues à la largeur de l'écran, carte de connexion ajustée jusqu'à 320 px. Tant qu'une fenêtre modale est ouverte (par exemple la confirmation de transcription d'un vocal chiffré), le bouton menu et la pastille d'appel sont sans effet. La barre de titre (menu, « Télécharger », « En appel », traduits dans les 15 langues) reste lisible jusqu'à 280 px : seul le titre se tronque.
- **Messages** : les actions (réagir, répondre, modifier, supprimer, signaler) apparaissent dans une barre flottante au survol, comme sur Discord, au lieu d'occuper une ligne vide sous chaque message ; la confirmation de suppression et les messages non livrés restent affichés en place.
- **Liste des messages** : quand on est en bas, elle y reste si le dernier message grandit (réaction, modification), sans gêner un saut vers un message trouvé par la recherche.
- **Langue et thème des visiteurs** : tant que personne n'est connecté, la page de connexion suit la langue du navigateur parmi les 15 langues de l'application (étiquette complète d'abord, comme `pt-BR`, puis langue principale ; sinon français) et son thème clair ou sombre. Un compte créé sur le web garde ces préférences, ou la langue choisie dans le sélecteur de la page de connexion ; si le courriel doit d'abord être vérifié, elles sont appliquées à la première connexion de ce courriel (mémoire `chatvardage.inscription`, effacée si l'inscription échoue). Un compte existant garde ses propres préférences. À la déconnexion, on revient aux préférences du navigateur.
- **Écran tactile** : un toucher sur un message affiche ses actions (le survol n'existe pas) ; champs en 16 px pour éviter le zoom automatique d'iOS ; boutons d'action agrandis.
- **Appel en cours sur téléphone** : la barre de l'appel (raccrocher, micro, casque, caméra, écran) est dans le tiroir. Une pastille « En appel » dans la barre de titre l'ouvre depuis n'importe quelle page, y compris les messages privés ouverts par-dessus un appel.
- **Réglages audio sur téléphone** : les sous-menus du micro et du casque (périphérique, profil d'entrée) s'ouvrent au-dessus de leur entrée au lieu de sortir de l'écran, et le vumètre du test du micro se resserre à la largeur disponible. Sans autorisation du micro, le navigateur ne liste que « Par défaut du système ».
- La couleur de la barre du navigateur mobile (`theme-color`) suit le thème de l'app.

### Pièces jointes

`client/web/principal/fichiers.js` relaie les canaux des pièces jointes (images et fichiers, jusqu'à 10 par message, 10 Mo chacun, 25 Mo au total) vers la passerelle, comme `src/main/fichiers.js` d'Electron :

- **Envoi** : le runtime du Frontend envoie le corps multipart en flux (`duplex: 'half'`), ce que Firefox et Safari ne savent pas faire et que Chrome refuse hors HTTP/2. Sur le web, un envoi suivi passe donc par `XMLHttpRequest`, qui envoie le même `FormData` et rapporte la progression (`upload.onprogress`) ; le renouvellement de session après un 401 et les codes d'erreur restent ceux du runtime.
- **Téléchargement** : les octets (déchiffrés en mémoire si le message est chiffré) sont proposés au navigateur par un lien `download` sur une adresse `blob:`, libérée une minute plus tard. Le nom vient du message, donc de l'expéditeur : il est nettoyé avant (séparateurs, caractères de contrôle et d'inversion du sens d'écriture remplacés, 200 caractères au plus, `fichier` s'il ne reste que des points).
- **Glisser-déposer et coller** : gérés par les pages du Frontend dans le cadre. Un fichier lâché hors de la zone de dépôt est ignoré (`adaptation-web.js`), au lieu d'être ouvert par le navigateur à la place de l'application.
- Les aperçus et les images affichées sont des adresses `blob:`, déjà permises par la CSP (`img-src 'self' data: blob:`).

### Salons vocaux

`client/web/principal/vocal.js` relaie les canaux `vocal:*` vers la passerelle, comme le processus principal d'Electron. LiveKit (`livekit-client` et son worker de chiffrement) est servi sous `/app/node_modules/livekit-client/dist/` depuis les dépendances du site : garder sa version alignée sur celle du Frontend. De même, MediaPipe (`@mediapipe/tasks-vision`, filtres vidéo des appels) est servi sous `/app/assets/mediapipe/` à la version exacte du Frontend ; la synchronisation refuse un écart. Le partage d'écran passe par le sélecteur du navigateur. Pendant un appel, les messages privés s'ouvrent dans une superposition (`#superposition`) au lieu de quitter la page, pour garder l'appel : `config/pluginClientWeb.ts` (`ADAPTATIONS`) adapte la détection de la superposition dans `preload.js` au cadre imbriqué, et le build échoue si le Frontend change ce code. Le cadre autorise micro, caméra et partage d'écran (`allow` de l'`iframe`, `Permissions-Policy`), et `connect-src` autorise `wss://voice.chatvardage.xyz`.

En local, il faut un serveur LiveKit joignable (`LIVEKIT_URL` de la pile Compose, par exemple `ws://127.0.0.1:7880`).

### Plusieurs onglets

Un seul compte par navigateur, comme sur Discord : la session est partagée par tous les onglets (`client/web/principal/sessions-onglets.js`). Se connecter, se déconnecter ou changer de compte dans un onglet est suivi par les autres. Les opérations qui font tourner le jeton de rafraîchissement (renouvellement, changement de mot de passe, « Déconnecter les autres appareils ») passent par un même verrou Web Locks : un onglet en retard reprend les nouveaux jetons au lieu de présenter un jeton déjà consommé, ce qui ferait révoquer la session par l'API. Un onglet n'efface la session partagée que si c'est encore la sienne.

Les sources copiées sont dans `client/frontend/` (commit d'origine dans `client/frontend/source.json`). **Ne pas les modifier ici** : corriger dans le Frontend, puis resynchroniser :

```bash
npm run client:synchroniser -- ../A26_5A6_01-Frontend origin/develop
```

L'API visée est fixée au build par `CHATVARDAGE_API_URL` : `http://localhost:3000` avec `npm run dev`, `https://api.chatvardage.xyz` par défaut au build, `https://api-dev.chatvardage.xyz` pour le site de dev (job `dev` de `deploy.yml`). L'API doit accepter l'origine du site dans `CORS_ORIGINS` (dépôt Infra) : `http://localhost:5173` en local, `https://chatvardage.xyz` et `https://dev.chatvardage.xyz` sur les serveurs.

Pour essayer en local contre une pile Compose : `CHATVARDAGE_API_URL=http://127.0.0.1:23000 npm run dev`, puis ouvrir http://localhost:5173 (et non 127.0.0.1, refusé par `CORS_ORIGINS`).

## Plateformes prises en charge

| Plateforme | Canal de distribution                                        |
| ---------- | ------------------------------------------------------------ |
| Android    | APK direct sur le serveur OVH                                |
| Windows    | Installateur `.exe` x64 sur le serveur OVH                   |
| macOS      | Image disque `.dmg` arm64 (Apple Silicon) sur le serveur OVH |
| Linux      | `AppImage` x64 sur le serveur OVH                            |
| iOS        | App Store / TestFlight, bientôt disponible                   |

Les versions, les dates et la disponibilité figurent dans le [manifeste de téléchargement](public/releases.json). Le [guide d’utilisation](https://chatvardage.xyz/guide-beta.html) présente les instructions d’installation. La procédure de publication est décrite dans [RELEASING.md](./RELEASING.md).

---

## Stack technique

- [React](https://react.dev/) + TypeScript
- [Vite](https://vitejs.dev/)
- Style : CSS pur avec variables (mêmes tokens que le frontend Electron, voir `src/styles/tokens.css`)
- Tests : [Vitest](https://vitest.dev/) + [Testing Library](https://testing-library.com/)
- Hébergement : serveur OVH (SSH + nginx, HTTPS Let's Encrypt), domaine `chatvardage.xyz`
- Distribution des builds : même serveur, sous `/downloads/` (jamais dans le dépôt)

## Prérequis

- Node.js ≥ 22
- npm

## Démarrage rapide

```bash
git clone git@github.com:Chatvardage/A26_5A6_01-Web.git
cd A26_5A6_01-Web
npm install
npm run dev
```

Le site est alors accessible sur http://localhost:5173.

## Scripts disponibles

| Commande                      | Description                                                             |
| ----------------------------- | ----------------------------------------------------------------------- |
| `npm run dev`                 | Lance le serveur de développement                                       |
| `npm run build`               | Génère la version de production dans `dist/`                            |
| `npm run preview`             | Sert localement le build de production                                  |
| `npm run lint`                | Vérifie le code avec ESLint                                             |
| `npm run format:check`        | Vérifie le format avec Prettier                                         |
| `npm run typecheck`           | Vérifie les types TypeScript                                            |
| `npm run release:add`         | Met à jour `public/releases.json` (voir [RELEASING.md](./RELEASING.md)) |
| `npm run client:synchroniser` | Recopie le client du Frontend dans `client/frontend/`                   |
| `npm test`                    | Lance les tests                                                         |
| `npm run test:coverage`       | Tests avec couverture, seuil de 100 %                                   |

Régression de la personnalisation : `npm ci && npm run test:coverage` lance aussi `tests/apparenceParcoursWeb.test.ts`, la version web du parcours du Frontend (`src/main/apparence-parcours.test.ts`) : préréglage, couleurs, langue, rechargement de la page, changement venu d’un autre appareil, valeurs inconnues ou couleurs trop grandes dans le stockage local. Le test charge `principal.js` et le vrai `preferences.js` du Frontend avec les mêmes redirections que le paquet web (`electron`, `./gateway`, `./securite`… vers `client/web/principal/`, `fs` et `path` vides) ; seuls le serveur et quelques voisins sont simulés, et la synchronisation entre deux appareils réels reste un essai manuel.

---

## Structure du projet

```
.
├── index.html               # Client web (page hôte)
├── app/connexion/           # Page de connexion du client (React du Frontend)
├── telechargement/          # Page de téléchargement
├── client/
│   ├── frontend/            # Copie du client Electron (ne pas modifier, voir « Client web »)
│   └── web/                 # Équivalents navigateur : principal/ (processus principal), cadre/ (pont)
├── demo/                    # releases.demo.json : données fictives, mode démo (dev seulement)
├── doc/                     # Guide des testeurs, distribution BETA, personnalisation du client web
├── public/
│   ├── releases.json        # Source unique des versions et liens de téléchargement
│   └── icons/               # Logo et favicon (icônes des plateformes en SVG dans src/components)
├── src/
│   ├── components/          # Composants UI (Hero, PlatformCard, InstallSteps, Badge…)
│   ├── hooks/               # useReleases, useDetectedPlatform…
│   ├── i18n/                # Textes du site en 15 langues (français en source)
│   ├── lib/                 # Détection d'OS, formatage des dates et tailles
│   ├── styles/              # Design tokens et styles globaux (repris de l'app)
│   ├── types/               # Types TypeScript (Release, Platform…)
│   ├── App.tsx
│   └── main.tsx
├── config/                  # allowed-hosts.json, plugin Vite du client web
├── deploy/                  # Configuration nginx du serveur OVH (voir RELEASING.md)
├── SECURITY.md              # Mesures de sécurité et durcissement du serveur
├── scripts/                 # ajouter-release.mjs (manifeste), synchroniser-client.mjs (copie du Frontend), deployer.sh
├── tests/
├── AGENTS.md                # Consignes pour les agents de code
├── RELEASING.md             # Procédure de publication des builds
└── README.md
```

## Mode démo (développement)

`npm run dev`, puis ouvrir http://localhost:5173/telechargement/?demo : le site charge `demo/releases.demo.json` (Android 1.0.2 et Windows 2.1.0 « disponibles », valeurs fictives, bandeau d'avertissement, clics de téléchargement bloqués). Ce mode n'existe pas dans le build de production et le fichier de démo n'est jamais déployé.

## Le manifeste `releases.json`

Toutes les versions et tous les liens viennent de ce fichier. Un fichier hébergé sur `chatvardage.xyz` doit avoir l'extension de sa plateforme (`.apk`, `.exe`, `.dmg`, `.AppImage`, `.deb`) : voir `config/allowed-hosts.json` et [RELEASING.md](./RELEASING.md). **Aucune URL ni aucun numéro de version
ne doit être codé en dur dans les composants.**

```json
{
  "updatedAt": "2026-10-27T00:00:00Z",
  "platforms": [
    {
      "platform": "android",
      "status": "available",
      "version": "1.4.2",
      "releaseDate": "2026-10-20",
      "url": "https://[CDN]/chatvardage-1.4.2.apk",
      "fileName": "chatvardage-1.4.2.apk",
      "fileSize": 48234567,
      "checksum": "sha256:…",
      "architecture": "universal",
      "minOsVersion": "Android 9",
      "installSteps": [
        "Télécharger le fichier APK.",
        "Autoriser l'installation depuis des sources inconnues si Android le demande.",
        "Ouvrir le fichier et confirmer l'installation."
      ],
      "restrictions": [
        "Play Protect peut afficher un avertissement pour les APK installés hors du Play Store."
      ]
    },
    {
      "platform": "ios",
      "status": "coming_soon"
    }
  ]
}
```

| Champ           | Obligatoire            | Description                                                                                                                                       |
| --------------- | ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `platform`      | oui                    | `windows`, `macos`, `linux`, `android`, `ios`                                                                                                     |
| `status`        | oui                    | `available` ou `coming_soon`                                                                                                                      |
| `version`       | si `available`         | Numéro de version (SemVer)                                                                                                                        |
| `releaseDate`   | si `available`         | Date ISO 8601                                                                                                                                     |
| `url`           | si `available`         | Fichier direct, lien de store ou lien TestFlight                                                                                                  |
| `fileName`      | fichier direct         | Nom du fichier téléchargé                                                                                                                         |
| `fileSize`      | fichier direct         | Taille en octets                                                                                                                                  |
| `checksum`      | fichier direct         | Empreinte SHA-256                                                                                                                                 |
| `architecture`  | non                    | `x64`, `arm64`, `universal`…                                                                                                                      |
| `minOsVersion`  | non                    | Version minimale de l'OS                                                                                                                          |
| `installSteps`  | si `available`         | Étapes d'installation                                                                                                                             |
| `installFormat` | géré par `release:add` | Format des instructions (`apk`, `exe`, `dmg`, `appimage`, `deb`, `testflight`, `appstore`, `playstore`) : sert à détecter un changement de format |
| `restrictions`  | non                    | Avertissements et limitations                                                                                                                     |

---

## Publier une nouvelle version

La procédure complète (téléversement des builds, calcul des checksums, mise à jour du manifeste,
déploiement, vérifications) est décrite dans **[RELEASING.md](./RELEASING.md)**.

En résumé :

1. Téléverser le build sur le serveur OVH (`/var/www/chatvardage/downloads/<plateforme>/`).
2. Mettre à jour l'entrée de la plateforme dans `public/releases.json` (`npm run release:add` ou workflow _Mise à jour du manifeste_).
3. Ouvrir une pull request vers `develop` ; une fois `develop` fusionné dans `main`, le site est redéployé automatiquement.
4. Vérifier le téléchargement sur un appareil réel.

## Déploiement

**État actuel (2026-10-28)** : le site est en ligne sur https://chatvardage.xyz (serveur OVH, nginx, certificat Let's Encrypt renouvelé automatiquement, redirection HTTP vers HTTPS, en-têtes de sécurité). Le DNS est dans la zone Cloudflare, en « DNS only ». Le déploiement se fait pour l'instant à la main (`npm run build` puis `rsync`, voir [RELEASING.md](./RELEASING.md)).

**Prévu** : déploiement automatique à chaque push sur `main` (workflow `.github/workflows/deploy.yml`, `rsync` par SSH vers `/var/www/chatvardage/site/`). Il n'est pas actif tant que les secrets GitHub `OVH_SSH_*` ne sont pas créés. Les pull requests passent par le CI (`.github/workflows/ci.yml`) mais n'ont pas d'aperçu.

**Dev** : chaque push sur `develop` publie le site sur https://dev.chatvardage.xyz (job `dev` de `deploy.yml`). Le job tourne sur le runner `chatvardage-dev` du VPS de dev, qui copie le build dans `/var/www/chatvardage-dev/site/`. Sur ce VPS, nginx écoute seulement sur `127.0.0.1:3081` ([`deploy/nginx-dev.conf`](./deploy/nginx-dev.conf)) et le tunnel Cloudflare publie le site en HTTPS. Ses en-têtes sont dans [`deploy/nginx-dev-headers.conf`](./deploy/nginx-dev-headers.conf). Ce sont ceux de [`deploy/nginx-security-headers-http.conf`](./deploy/nginx-security-headers-http.conf), plus `X-Robots-Tag: noindex, nofollow` pour que le site de dev ne soit pas indexé. Le manifeste (`/releases.json`) et les builds (`/downloads/`) de l'édition dev sont servis depuis `/var/www/chatvardage-dev/releases.json` et `/var/www/chatvardage-dev/downloads/`, **hors** de `site/` : le déploiement du site les laisse intacts. Ils pointent vers `https://dev.chatvardage.xyz/downloads/…`, autorisé dans [`config/allowed-hosts.json`](./config/allowed-hosts.json) avec les mêmes règles d'extension que `chatvardage.xyz` (voir « Édition dev » dans [RELEASING.md](./RELEASING.md)). Installation sur le VPS de dev :

```bash
sudo install -m 644 deploy/nginx-dev-headers.conf /etc/nginx/snippets/chatvardage-dev-headers.conf
sudo install -m 644 deploy/nginx-dev.conf /etc/nginx/sites-available/chatvardage-dev-site
sudo ln -sf /etc/nginx/sites-available/chatvardage-dev-site /etc/nginx/sites-enabled/chatvardage-dev-site
sudo install -d -o dev -g dev -m 755 /var/www/chatvardage-dev/site /var/www/chatvardage-dev/downloads
# Manifeste de départ, seulement s'il n'existe pas encore (ne jamais écraser celui de l'édition dev).
[ -e /var/www/chatvardage-dev/releases.json ] || sudo install -o dev -g dev -m 644 public/releases.json /var/www/chatvardage-dev/releases.json
sudo nginx -t && sudo systemctl reload nginx
```

La configuration nginx est dans [`deploy/nginx.conf`](./deploy/nginx.conf). La mise en place du serveur et la liste des secrets sont dans [RELEASING.md](./RELEASING.md) ; les mesures de sécurité dans [SECURITY.md](./SECURITY.md).

## Problèmes connus et points ouverts (2026-10-28)

| Sujet                              | Détail                                                                                                                                                                                                                                                            | Action                                                                                                                                         |
| ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Distribution des builds            | Versions et fichiers déclarés dans le manifeste.                                                                                                                                                                                                                  | Publier le manifeste avec chaque nouvelle version.                                                                                             |
| Réseau Wi-Fi qui filtre le domaine | Sur un Wi-Fi à filtre web, `http://chatvardage.xyz` est redirigé vers une page d'avertissement (`safebrowse.io`) et HTTPS échoue (`ERR_SSL_PROTOCOL_ERROR`). Le site répond 200 en LTE et depuis 6 pays testés. `api.chatvardage.xyz` peut subir le même blocage. | Faire autoriser ou catégoriser le domaine par l'administrateur du réseau. Mentionné dans [doc/guide-beta.md](./doc/guide-beta.md).             |
| Déploiement automatique inactif    | Les secrets GitHub `OVH_SSH_*` ne sont pas créés : le workflow construit et teste le site puis s'arrête avec un avertissement ; le déploiement se fait à la main (`rsync`).                                                                                       | Créer les secrets ([RELEASING.md](./RELEASING.md)).                                                                                            |
| Support et contact                 | chatvardage@outlook.com, visible sur le site et dans le guide.                                                                                                                                                                                                    | Renseigné.                                                                                                                                     |
| Lighthouse mobile                  | Pas encore mesuré (pas de navigateur dans l'environnement de développement).                                                                                                                                                                                      | Mesurer en production, viser ≥ 90.                                                                                                             |
| Inscription et mot de passe oublié | Inscription avec confirmation du courriel et réinitialisation par lien ; elles exigent le fournisseur de courriel (`EMAIL_PROVIDER`) en production.                                                                                                               | Activer et tester l’envoi de courriel séparément.                                                                                              |
| Client web : CORS de l'API         | Le client web appelle l'API depuis `https://chatvardage.xyz` : sans cette origine dans `CORS_ORIGINS` (Infra), la connexion échoue.                                                                                                                               | Ajouter `https://chatvardage.xyz` (prod) et `https://dev.chatvardage.xyz` (dev) à `CORS_ORIGINS`, puis réinstaller les en-têtes nginx du site. |
| Licence                            | ISC supposée, à confirmer.                                                                                                                                                                                                                                        | À confirmer.                                                                                                                                   |

## Critères d'acceptation

| Critère                                                        | État                                                                                 |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Site accessible publiquement en HTTPS                          | Fait côté serveur (certificat valide, redirection). À confirmer depuis un navigateur |
| Lien fonctionnel vers la dernière version de chaque plateforme | Liens des quatre plateformes vérifiés ; mise en ligne du site en attente             |
| Version et plateforme identifiables avant le téléchargement    | Fait (cartes, testé)                                                                 |
| Instructions et restrictions, surtout mobile                   | Fait (`releases.json`, `doc/guide-beta.md`)                                          |
| Affichage et téléchargements sur ordinateur et téléphone       | Affichage prévu mobile-first ; téléchargements à tester avec de vrais builds         |
| Builds indisponibles signalés, sans lien mort                  | Fait (testé)                                                                         |
| Style cohérent avec le Mobile et le Frontend                   | Fait (tokens repris)                                                                 |
| Lighthouse mobile ≥ 90                                         | À mesurer                                                                            |

## Guide d’utilisation

Le [guide de la BETA](./doc/guide-beta.md) explique, pour une personne non programmeuse, comment installer Chatvardage, créer un compte, échanger des messages et signaler un problème.

La page `/guide-beta.html`, accessible dans la navigation et le pied de page, reprend les informations du guide : installation, compte, messages, rôles, limites, dépannage et mises à jour. Les versions et instructions d'installation sont lues dans `public/releases.json`. Le contact [chatvardage@outlook.com](mailto:chatvardage@outlook.com) reste visible même lorsque le manifeste ne charge pas.

Le build génère des pages HTML autonomes (client, connexion, téléchargement, guide), compatibles avec la configuration nginx actuelle. Les vérifications du rendu couvrent 320, 375, 768 et 1280 px.

## Design

Le visuel reprend celui de l'application mobile et du frontend Chatvardage :

- App mobile : https://github.com/Chatvardage/A26_5A6_01-Mobile
- Frontend desktop : https://github.com/Chatvardage/A26_5A6_01-Frontend

Les design tokens (couleurs, typographie, espacements, rayons, ombres) sont centralisés dans `src/styles/tokens.css`, repris de `Colors` (Mobile) et des variables CSS du Frontend, avec les thèmes sombre (par défaut) et clair (`prefers-color-scheme`).
Toute modification doit rester cohérente avec ces deux projets.

## Contribuer

1. Créer une branche depuis `develop` : `feat/…`, `fix/…`, `release/…`
2. Vérifier que `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm test` et `npm run build` passent. Voir [AGENTS.md](./AGENTS.md).
3. Ouvrir une pull request avec une description et des captures (mobile et desktop) si l'interface change.

## Licence

ISC (comme le Frontend). TODO : confirmer avec l'équipe.
