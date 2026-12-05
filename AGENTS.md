# AGENTS.md — Chatvardage Web (client web et site de téléchargement)

Ce fichier explique aux agents IA (Claude Code, Codex, Copilot, etc.) comment travailler dans ce dépôt.
Lis-le en entier avant toute modification.

## Mission du projet

Site statique avec deux parties :

- **Client web** (`/`) : Chatvardage dans le navigateur, comme Discord sur le web. C'est le client Electron du Frontend, repris tel quel (`client/frontend/`), avec des équivalents navigateur pour ce qui dépend d'Electron (`client/web/`). Voir la section « Client web » du `README.md`.
- **Page de téléchargement** (`/telechargement/`) : **point d'accès central pour télécharger Chatvardage** sur desktop
  (Windows, macOS, Linux) et mobile (Android ; iOS affiché « Bientôt disponible »). Le visiteur doit pouvoir identifier la version et la
  plateforme d'un build **avant** de le télécharger, et savoir comment l'installer. Le client web y mène par le bouton « Télécharger » de sa barre de titre.

## Commandes

```bash
npm install          # installer les dépendances
npm run dev          # serveur de développement (http://localhost:5173)
npm run build        # build de production
npm run lint         # ESLint (aucun avertissement toléré)
npm run format:check # Prettier
npm run release:add  # met à jour public/releases.json (voir RELEASING.md)
npm run client:synchroniser -- ../A26_5A6_01-Frontend origin/develop  # recopie le client Electron
npm run typecheck    # tsc --noEmit
npm test             # tests (Vitest)
```

Avant de considérer une tâche terminée, **`npm audit --audit-level=high`, `lint`, `format:check`, `typecheck`, `test` et `build` doivent tous passer.**
Le CI (`.github/workflows/ci.yml`) exécute les mêmes étapes avec la couverture (`npm run test:coverage`), qui doit rester à **100 %** (instructions, branches, fonctions, lignes) : le seuil est dans `vite.config.ts` et fait échouer la CI en dessous.

## Règles fondamentales

1. **`public/releases.json` est la source unique de vérité.**
   Ne code jamais en dur une version, une date, une URL de build ou une taille de fichier dans un composant.
   Toute donnée de release passe par le manifeste et par le type `Release` (`src/types/`).

2. **Jamais de lien mort.**
   Une plateforme avec `status: "coming_soon"` affiche un bouton désactivé « Bientôt disponible sur … », sans badge qui le répète.
   N'affiche jamais un bouton actif sans `url` valide.

3. **Ne fabrique pas de données.**
   N'invente pas d'URL de build, de numéro de version, de checksum, de domaine ou de lien de store.
   S'il manque une information, mets une valeur `TODO` clairement marquée et signale-le dans ton résumé.

4. **Cohérence visuelle avec l'app.**
   Le design reprend l'application mobile et le frontend Chatvardage :
   - App mobile : https://github.com/Chatvardage/A26_5A6_01-Mobile (`src/constants/theme.ts`)
   - Frontend desktop : https://github.com/Chatvardage/A26_5A6_01-Frontend (`src/presentation/pages/css/styles.css`)

   Utilise les design tokens de `src/styles/` (couleurs, typographie, espacements, rayons, ombres).
   N'introduis pas de nouvelle couleur, police ou librairie UI sans raison valable. Si un token manque,
   reprends-le depuis les dépôts de référence plutôt que d'en inventer un.

5. **Pas de backend.** Le site reste statique. Aucune dépendance serveur, aucune clé API côté client. Le client web parle à l'API publique de Chatvardage, comme l'application desktop.

6. **`client/frontend/` est une copie.** Ne jamais la modifier à la main : corriger dans le dépôt Frontend, puis `npm run client:synchroniser`. La revue automatique des PR l'exclut de son diff (déjà revue dans le Frontend, et trop volumineuse pour les relecteurs) : vérifier plutôt que `client/frontend/source.json` pointe sur un commit de `develop` du Frontend. Tout ce qui diffère du desktop va dans `client/web/` (processus principal dans `principal/`, pont des pages dans `cadre/`) ou dans `config/pluginClientWeb.ts`. Les modules de `principal/` qui remplacent ceux d'Electron gardent le nom du module remplacé (`gateway`, `securite`, `fenetre`, `notifications`, `menu`, `reseau`, `telemetrie-electron`, `assistant-mcp-canaux`, `fichiers`).

7. **Pas de builds dans le dépôt.** Les fichiers `.apk`, `.exe`, `.dmg`, `.AppImage`, etc. sont hébergés
   sur le serveur OVH (`/var/www/chatvardage/downloads/`, servi sous `https://chatvardage.xyz/downloads/`), jamais committés ici.

## Façon de travailler

- Présenter un plan avant les modifications.
- Les commits ne sont permis que si le demandeur les autorise explicitement, après vérification des changements et des tests. Branches : `develop` (travail), `main` (déploiement en production).
- Rester dans la tâche demandée ; signaler tout changement hors de son périmètre.

## Documentation à tenir à jour

La documentation suit le code et ce qui a été demandé. Tout changement qui modifie le comportement, la procédure ou le serveur met aussi à jour :

- `README.md` (fonctionnalités, plateformes, état du déploiement, critères d'acceptation) ;
- `RELEASING.md` (publication, état du serveur) ;
- `SECURITY.md` (mesures et checklist du serveur) ;
- `doc/guide-beta.md` (guide des testeurs : versions distribuées, installation, support) ;
- ce fichier si une règle ou une commande change.

Les `TODO` ouverts (support, versions, licence) se règlent dans ces fichiers, pas dans le code.

Le tableau « Problèmes connus et points ouverts » du `README.md` liste ce qui bloque ou reste à faire (builds absents, filtrage réseau, secrets de déploiement…) : le tenir à jour à chaque changement d'état.

## Architecture

```
src/
├── components/   # Composants présentationnels, un par fichier (PascalCase.tsx)
├── hooks/        # Hooks React (useReleases, useDetectedPlatform)
├── i18n/         # Textes du site en 15 langues, langue du visiteur, formats de date et de taille
├── lib/          # Fonctions pures : détection d'OS, formatage dates/tailles, validation du manifeste
├── styles/       # Design tokens et styles globaux
└── types/        # Types partagés (Platform, Release, Manifest)
```

Hors de `src/` :

- `public/releases.json` : manifeste de production, seule source des versions.
- `index.html`, `app/connexion/index.html`, `client/` : client web (voir le `README.md`).
- `telechargement/index.html` : page de téléchargement ; `src/` est son code.
- `demo/releases.demo.json` : données fictives du mode démo (`npm run dev`, puis `/telechargement/?demo`). Jamais dans `public/` ni déployé ; ne jamais le copier dans le manifeste de production.
- `config/allowed-hosts.json` : hôtes autorisés pour les liens de téléchargement.
- `config/pluginClientWeb.ts` : plugin Vite du client web (assemble le processus principal avec esbuild, sert et copie les pages sous `/app/`).
- `deploy/` : configuration nginx et en-têtes de sécurité du serveur OVH.
- `scripts/ajouter-release.mjs` : mise à jour du manifeste (`npm run release:add`).
- `scripts/deployer.sh` : déploiement par `rsync` en deux temps (assets d'abord, anciens assets conservés 7 jours). Il demande un rsync complet : l'`openrsync` de macOS ne connaît pas `--chmod`, et `tests/deployer.test.ts` est alors sauté (la CI Ubuntu le lance).
- `doc/guide-beta.md` : guide des testeurs.

- La logique (détection d'OS, formatage, validation) va dans `lib/` sous forme de fonctions pures testées.
- Les composants restent présentationnels autant que possible.
- Le manifeste est validé au chargement : une entrée invalide ne doit pas casser la page, seulement la carte concernée.

## Conventions de code

- TypeScript strict, pas de `any` sans justification.
- Composants fonctionnels et hooks uniquement.
- Noms de fichiers : composants en `PascalCase.tsx`, utilitaires en `camelCase.ts`.
- Textes de l'interface rédigés en **français** dans `src/i18n/textes/fr.ts`, puis traduits dans les 14 autres langues de l'application dans la même demande de fusion (même structure, mêmes marques `{…}` et `**…**`, vocabulaire de `client/frontend/src/i18n/translations.json`) ; une nouvelle phrase de `releases.json` s'ajoute à `installation` de chaque langue. Identifiants en anglais.
- Pas de commentaires dans le code (comme dans le Mobile) : ce qui mérite une explication va dans le README, `RELEASING.md` ou ce fichier.
- Dates et tailles au format de la langue affichée (`formaterDate`, `formaterTaille` de `src/i18n`, `Intl`).
- Pas de dépendance ajoutée sans nécessité ; justifie-la dans le résumé ou la PR.

## Détection de plateforme

- Utilise `navigator.userAgentData` quand il est disponible, sinon `navigator.userAgent`.
- Attention : sur iPadOS, Safari se présente comme macOS. Vérifie `navigator.maxTouchPoints > 1` pour reconnaître un iPad.
- La détection ne fait que **mettre en avant** une plateforme. Toutes les plateformes restent toujours visibles et accessibles.
- Si la détection échoue, n'affiche pas de recommandation erronée : affiche simplement la liste complète.

## Instructions d'installation

Le texte vient de `installSteps` et `restrictions` dans le manifeste. Points à couvrir :

- **Android** : sources inconnues, avertissement Play Protect (APK) ou lien Play Store.
- **iOS** : pas d'installation directe ; App Store ou TestFlight uniquement (installer TestFlight, puis ouvrir le lien d'invitation).
- **Windows** : avertissement SmartScreen si le build n'est pas signé.
- **macOS** : Gatekeeper ; procédure « Ouvrir quand même » si l'app n'est pas notarisée ; préciser Apple Silicon / Intel.
- **Linux** : `chmod +x` pour un AppImage, ou commande d'installation pour un `.deb`/`.rpm`.

## Accessibilité et responsive

- Mobile-first ; teste au minimum à 320 px, 375 px, 768 px et 1280 px.
- WCAG 2.1 AA : contrastes, navigation au clavier, focus visible, HTML sémantique (`<main>`, `<section>`, `<button>`, `<a>`).
- Les boutons de téléchargement ont un libellé explicite, par ex. « Télécharger Chatvardage 1.4.2 pour Windows (x64) ». Dans une carte, le texte visible est « Télécharger la version 1.4.2 » et le nom accessible le complète (« … pour Windows (x64) »).
- Les icônes décoratives ont `aria-hidden="true"` ; les icônes porteuses de sens ont un texte alternatif.
- Respecte `prefers-reduced-motion` et `prefers-color-scheme` (si l'app a un mode sombre).

## Tests attendus

- `lib/` : détection d'OS (Windows, macOS, iPad, iPhone, Android, Linux, inconnu), formatage, validation du manifeste.
- Composants : carte `available` (version, date et lien affichés) et carte `coming_soon` (bouton désactivé « Bientôt disponible sur … », sans badge en double).
- Un manifeste invalide ou incomplet ne fait pas planter l'application.

## Publication des builds

Ne modifie la procédure de release qu'en mettant aussi à jour `RELEASING.md`.
Pour une nouvelle version, seul `public/releases.json` devrait changer (plus éventuellement le workflow CI).

## Définition de « terminé »

- [ ] `lint`, `typecheck`, `test` et `build` passent.
- [ ] Aucune donnée de release codée en dur hors de `releases.json`.
- [ ] Aucun lien mort ; les plateformes indisponibles sont signalées.
- [ ] Rendu vérifié sur mobile et desktop.
- [ ] Style cohérent avec l'app mobile et le frontend.
- [ ] `README.md` et `RELEASING.md` à jour si le comportement ou la procédure a changé.
- [ ] Résumé final : ce qui a été fait, les `TODO` restants, les points à vérifier manuellement.

## Ce qu'il ne faut pas faire

- Committer des builds, des secrets ou des fichiers `.env` contenant des clés.
- Ajouter du tracking ou des analytics sans demande explicite.
- Modifier les design tokens pour qu'ils divergent de l'app.
- Supprimer l'affichage d'une plateforme parce qu'elle n'est pas encore disponible.

## Revue CI/runners du 19 novembre 2026

- **Runners persistants et PR non fiables** : le risque de persistance est réel si du code non fiable est exécuté sur un hôte recevant ensuite des secrets. La vérification GitHub du 19 novembre 2026 établit toutefois que les dix dépôts Chatvardage sont privés, que `run_workflows_from_fork_pull_requests`, `send_write_tokens_to_workflows` et `send_secrets_and_variables` sont désactivés, et que le groupe de runners `Default` refuse les dépôts publics (`allows_public_repositories: false`). Le scénario d'une PR externe exécutée automatiquement ne s'applique donc pas à cette configuration. Les contributeurs pouvant pousser une branche interne peuvent aussi modifier les workflows : ils appartiennent au périmètre de confiance de cette CI. Le partage actuel est conservé dans ce périmètre ; il ne garantit aucune isolation entre jobs ni entre contributeurs internes. Avant d'ouvrir un dépôt, d'autoriser les workflows de forks ou d'accepter des contributeurs non fiables, isoler les PR sur des hôtes éphémères sans accès aux runners et secrets privilégiés. Un simple label distinct ou une condition dans un workflow modifiable par une PR ne suffit pas.
- **Préparation AppArmor** : les remarques sur un profil absent ou non chargé sont fondées. Le workflow teste d'abord réellement `bwrap` pour éviter tout `sudo` sur un hôte déjà prêt ; en cas d'échec avec restriction active, il prépare séparément les dépendances AppArmor, copie le profil si nécessaire, le recharge même si le fichier existe et exige un nouvel essai réussi. Ne pas désactiver la restriction globale du noyau.
- **Fichiers de revue** : Claude et Copilot utilisent des fichiers distincts dans `$RUNNER_TEMP`, comme Codex. Ne pas réintroduire `/tmp/diff.txt` ou `/tmp/review.md`, qui peuvent appartenir à un autre compte sur un hôte persistant.
- **Ordre des revues** : Copilot est essayé en premier, puis Codex si la revue ou sa publication échoue (PR internes seulement), puis Claude si Codex échoue, n'a rien publié ou ne peut pas s'exécuter (PR de fork). Conserver les exclusions Dependabot et `develop` vers `main`, ainsi que la restriction de Codex aux PR internes.
- **Entrée Copilot** : `-p`/`--prompt` fait ignorer stdin au CLI. Les consignes et le diff sont transmis ensemble sur stdin, sans `-p`, avec les outils désactivés. Un diff vide, une commande échouée, une réponse vide ou `REVIEW_INPUT_MISSING` déclenchent le relais Codex. Voir la [documentation GitHub](https://docs.github.com/en/copilot/how-tos/copilot-cli/automate-copilot-cli/run-cli-programmatically).
- **Contexte des revues Copilot** : le diff est transmis avec 40 lignes de contexte. L'étape `Post Copilot review` possède bien `if: steps.copilot-review.outcome == 'success'` : une erreur, une réponse vide ou `REVIEW_INPUT_MISSING` ne peut pas être publiée par cette étape. Une garde hors du contexte visible d'un diff n'est pas une garde absente. La préparation `bwrap` doit rester bloquante si le sandbox ne fonctionne pas, même pour une cause autre qu'AppArmor ; l'absence d'une remédiation arbitraire pour tous les noyaux n'est pas un défaut. Le format JSON de `RUNNER_CI` est le contrat du guide Infra, confirmé par les CI exécutées ; une future valeur invalide relève de la configuration et ne justifie pas un repli silencieux vers un runner facturé. Les préférences de nommage d'étapes sans défaut de comportement ne sont pas des anomalies fonctionnelles.

## Choix délibérés (ne pas « corriger »)

- **Session du client web dans `localStorage`** : comme Discord sur le web. Le chiffrement par une clé WebCrypto ne protégerait pas d'un script injecté dans la page, qui pourrait l'utiliser ; la CSP stricte (`script-src 'self'`) est la protection. Les clés d'appareil, elles, sont chiffrées dans IndexedDB par une clé non exportable pour ne pas apparaître en clair dans le profil du navigateur.
- **Barre d'actions des messages et focus** : elle reste affichée quand un de ses boutons a le focus clavier (`:focus-visible`), y compris après Échap dans le sélecteur d'émojis, pour la navigation au clavier ; un focus donné par la souris ne la retient pas.
- **Un seul compte par navigateur** : tous les onglets partagent la session, comme sur Discord. Ne pas isoler la session par onglet (`sessionStorage`) : la rotation du jeton de rafraîchissement ferait révoquer la session d'un onglet par l'autre ; la coordination est dans `client/web/principal/sessions-onglets.js`.
- **Pas de repli au verrou Web Locks** (revue de la PR #24) : `navigator.locks` existe dans tous les navigateurs pris en charge (Chrome 69, Firefox 96, Safari 15.4 et suivants). Sans lui, `sessions-onglets.js` exécute l'action sans exclusion entre onglets ; ne pas ajouter de verrou maison sur `localStorage`, fragile et sans navigateur cible.
- **Adaptation de `preload.js` au service** (`ADAPTATIONS` de `config/pluginClientWeb.ts`) : la seule modification servie d'un fichier du Frontend, parce que la superposition vocale y est un cadre dans le cadre. Elle échoue au build si le code visé change : ne pas la rendre silencieuse, adapter la règle.
- **Cadre de même origine** : la page hôte garde la passerelle et la connexion Socket.IO, les pages du client s'affichent dans un `iframe`, comme le processus principal et la fenêtre d'Electron. D'où `frame-src 'self'`, `frame-ancestors 'self'` et `X-Frame-Options: SAMEORIGIN`.
- **Clé d'appareil en mémoire si IndexedDB manque** (revue de la PR #24) : même contrat que le Frontend quand le trousseau du système est indisponible (`coffre-cles.js` d'Electron garde aussi la paire en mémoire). Les appareils connus des contacts suivent le même repli, pour que l'alerte de changement d'appareil reste active. La sauvegarde chiffrée de l'historique (code de récupération) rattrape les messages après rechargement ; ne pas bloquer l'usage du client pour ce cas rare.

- **Le guide décrit la réinitialisation par courriel comme disponible** (revue de la PR #11) : le guide décrit la version de production, où Authentification exige un fournisseur de courriel (`EMAIL_PROVIDER`) pour la confirmation de l'inscription comme pour la réinitialisation. Configurer ce fournisseur fait partie de la mise en production ; d'ici là, le guide garde le recours au support si le lien n'arrive pas.
- **Polices Noto du client après `sans-serif`** (revue de la PR #50) : `client/frontend/.../css/polices.css` place `Chatvardage Sans SC`, `JP`, `KR` et `Devanagari` après la famille générique dans `--police-ui`. La recherche d'un glyphe se fait caractère par caractère dans toute la liste (CSS Fonts, correspondance des polices) : une famille générique sans le caractère n'arrête pas la recherche, et les polices embarquées servent bien de repli. Vérifié dans Electron (Chromium) sous WSL sans police CJK (Frontend #245). C'est un fichier copié du Frontend : toute modification se fait là-bas.
