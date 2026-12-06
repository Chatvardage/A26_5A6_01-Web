# Guide de la BETA de Chatvardage

Ce guide s'adresse à toute personne qui veut essayer Chatvardage, sans connaissance technique. Pour l'utiliser, il suffit d'un téléphone Android ou d'un ordinateur Windows, macOS ou Linux : **il n'y a rien à cloner ni aucun serveur à démarrer.**

> **BETA** : l'application est en cours de test. Des bogues sont possibles. Lis la section [Limites et avertissements](#limites-et-avertissements) avant de commencer.

Ce guide est aussi accessible depuis le site : [Guide d’utilisation](https://chatvardage.xyz/guide-beta.html). La page web lit les versions et les instructions d'installation dans le manifeste, afin de suivre les fichiers réellement distribués.

## Sommaire

1. [Liens utiles](#liens-utiles)
2. [Installer Chatvardage](#installer-chatvardage)
3. [Créer un compte et se connecter](#créer-un-compte-et-se-connecter)
4. [Autorisations et rôles](#autorisations-et-rôles)
5. [Échanger des messages](#échanger-des-messages)
6. [Connecter un assistant IA](#connecter-un-assistant-ia)
7. [Mettre à jour Chatvardage](#mettre-à-jour-chatvardage)
8. [Signaler un problème](#signaler-un-problème)
9. [Limites et avertissements](#limites-et-avertissements)
10. [Questions fréquentes](#questions-fréquentes)

## Liens utiles

| Besoin                                                   | Lien                                                                 |
| -------------------------------------------------------- | -------------------------------------------------------------------- |
| Utiliser Chatvardage dans le navigateur, sans installer  | https://chatvardage.xyz                                              |
| Télécharger Chatvardage (Android, Windows, macOS, Linux) | https://chatvardage.xyz/telechargement/                              |
| Signaler un problème                                     | Courriel : [chatvardage@outlook.com](mailto:chatvardage@outlook.com) |

Sur un ordinateur, https://chatvardage.xyz ouvre Chatvardage directement dans le navigateur, avec la même interface que l'application. Le bouton **Télécharger**, en haut à droite, mène à la page de téléchargement.

Sur la page de téléchargement, chaque carte indique la **version**, la **date**, la **taille** et, lorsqu’elle est connue, la **version minimale du système** avant le clic. Prends toujours la version affichée sur le site : ce guide correspond aux versions qui y sont distribuées.

Ce guide correspond aux versions suivantes :

| Plateforme                       | Fichier                                 | Version |
| -------------------------------- | --------------------------------------- | ------- |
| Android                          | Application `.apk`                      | 1.3.0   |
| Windows                          | Installateur `.exe`                     | 2.4.0   |
| macOS (Apple Silicon uniquement) | Image disque `.dmg`                     | 2.4.0   |
| Linux                            | Fichier `AppImage`                      | 2.4.0   |
| iOS                              | Non disponible (« Bientôt disponible ») | —       |

Une carte qui affiche « Bientôt disponible » n'a pas encore de fichier à télécharger.

## Installer Chatvardage

### Sur Android

Il te faut un téléphone Android (la version minimale est indiquée sur la carte Android du site).

1. Ouvre https://chatvardage.xyz **depuis le navigateur du téléphone**.
2. Dans la carte **Android**, touche le bouton **Télécharger la version …**. Un fichier se termine par `.apk`.
3. Une fois le téléchargement terminé, touche la notification ou ouvre le fichier depuis le dossier **Téléchargements**.
4. Si Android affiche « Pour votre sécurité, l'installation d'applications inconnues est bloquée » :
   - touche **Paramètres** ;
   - active **Autoriser depuis cette source** pour le navigateur utilisé (Chrome, Firefox…) ;
   - reviens en arrière, puis touche **Installer**.
5. Si **Play Protect** affiche un avertissement (« Application non reconnue ») : touche **Plus de détails**, puis **Installer quand même**. Cet avertissement apparaît parce que l'application n'est pas encore publiée sur le Play Store.
6. Touche **Ouvrir**. Tu peux ensuite retirer l'autorisation donnée au navigateur dans les paramètres Android.

Les mises à jour ne sont pas automatiques : pour obtenir une nouvelle version, reviens sur la page de téléchargement et installe le nouveau fichier par-dessus l'ancien.

### Sur Windows

1. Ouvre https://chatvardage.xyz dans ton navigateur.
2. Dans la carte **Windows**, clique sur **Télécharger la version …**. Un fichier se termine par `.exe`.
3. Ouvre le fichier téléchargé (double-clic). Si le navigateur affiche « Ce fichier n'est pas couramment téléchargé », choisis de le **conserver**.
4. Si Windows affiche **« Windows a protégé votre ordinateur »** (SmartScreen), clique sur **Informations complémentaires**, puis **Exécuter quand même**. Cet avertissement apparaît parce que l'installateur n'est pas encore signé numériquement.
5. Suis l'assistant d'installation, puis lance **Chatvardage** depuis le menu Démarrer.

### Sur macOS

1. Ouvre https://chatvardage.xyz dans ton navigateur.
2. Dans la carte **macOS**, clique sur **Télécharger la version …**. Un fichier se termine par `.dmg`.
3. Ouvre le fichier `.dmg`, puis glisse **ChatVardage** dans le dossier **Applications**.
4. Ouvre **ChatVardage** depuis le dossier **Applications**. Comme l'application n'est pas encore signée par Apple, macOS refuse de l'ouvrir la première fois :
   - ferme le message ;
   - ouvre **Réglages Système > Confidentialité et sécurité** ;
   - en bas de la page, à côté du message concernant ChatVardage, clique sur **Ouvrir quand même**, puis confirme avec ton mot de passe.
5. Les fois suivantes, l'application s'ouvre normalement.

### Sur Linux

1. Ouvre https://chatvardage.xyz dans ton navigateur.
2. Dans la carte **Linux**, clique sur **Télécharger la version …**. Un fichier se termine par `.AppImage`.
3. Rends le fichier exécutable : clic droit sur le fichier, **Propriétés > Permissions**, coche **Autoriser l'exécution du fichier comme un programme**.
4. Double-clique sur le fichier pour lancer Chatvardage. Il n'y a rien d'autre à installer.

> Télécharge toujours Chatvardage depuis https://chatvardage.xyz. Chaque carte du site affiche l'empreinte SHA-256 du fichier : elle permet de vérifier qu'il n'a pas été modifié (facultatif).

## Créer un compte et se connecter

Chatvardage fonctionne avec un **compte** : tu le crées toi-même dans l'application, aucune invitation n'est nécessaire pour s'inscrire. Un même compte fonctionne sur le téléphone et sur l'ordinateur.

### Créer un compte

1. Ouvre Chatvardage. À l'écran de connexion, touche **Créer un compte** (ou **S'inscrire**).
2. Remplis les champs :
   - **Pseudo** : 3 à 20 caractères (lettres, chiffres, `_` ou `-`). C'est le nom que les autres verront.
   - **Courriel** : une adresse valide.
   - **Mot de passe** : de 8 à 128 caractères, avec des lettres et au moins un chiffre ou un symbole ; les mots de passe trop courants sont refusés.
   - **Confirmation du mot de passe** : le même mot de passe.
3. Touche **S'inscrire**. Si le pseudo ou le courriel est déjà pris, un message te le dit : essaies-en un autre.
4. Ouvre le lien de confirmation reçu par courriel, puis connecte-toi. S'il n'arrive pas, touche **Renvoyer le lien** à l'écran de connexion.

### Se connecter

1. Entre ton identifiant et ton mot de passe, puis touche **Se connecter**.
2. Si le message « Pseudo, courriel ou mot de passe incorrect » s'affiche, vérifie la saisie.
3. Après trop d'essais, « Trop de tentatives » apparaît : attends quelques instants.

Ta session se renouvelle automatiquement. Si l'application affiche « Ta session a expiré », reconnecte-toi. Pour te déconnecter, ouvre les **Paramètres** (Préférences) puis choisis la déconnexion. Tu peux aussi y modifier ton mot de passe, ta photo et ton alias.

## Autorisations et rôles

### Autorisations de l'appareil

- **Android** : à la première connexion, Android demande l'autorisation d'envoyer des notifications. Touche **Autoriser**. Plus tard, tu peux les activer dans **Paramètres > Notifications** de Chatvardage, ou dans les paramètres Android de l'application.
- **Windows** : les paramètres de notifications se trouvent dans l'application (icône de notifications) ; vérifie aussi que les notifications ne sont pas coupées dans Windows (mode « Ne pas déranger »).

Même sans notification, une **pastille** de messages non lus reste visible dans l'application.

Chatvardage demande l'accès au **micro** pour les messages vocaux et les appels, et à l'**appareil photo** pour la vidéo, seulement quand tu les utilises. Il ne demande jamais ta position. La galerie de photos n'est utilisée que si tu choisis toi-même une photo (profil, groupe ou fond de conversation).

### Rôles dans un serveur

Ce que tu peux faire dépend de tes rôles dans chaque serveur. Les boutons d'une action qui ne t'est pas permise n'apparaissent pas.

Chaque serveur a ses propres **rôles**, comme sur Discord. Tout le monde a le rôle de base **@everyone** (lire et écrire dans les salons). Les personnes qui en ont la permission créent d'autres rôles, avec un nom, une couleur et une liste de permissions (gérer les messages, gérer les salons, expulser, bannir, inviter, gérer les rôles, gérer le serveur…), puis les donnent aux membres. Une personne peut avoir plusieurs rôles ; leurs permissions s'additionnent. On ne peut gérer que les rôles placés sous le sien.

| Rôle           | Ce qu'il permet                                                                                                                         |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| @everyone      | Lire et écrire dans les salons, modifier ou supprimer ses propres messages, quitter le serveur                                          |
| Modérateur     | Créé avec chaque serveur : supprimer les messages des autres, gérer les salons, inviter, expulser ou bannir un membre de rang inférieur |
| Rôles créés    | Les permissions choisies par la personne qui les crée                                                                                   |
| Propriétaire   | Toutes les permissions ; garde toujours le rôle Modérateur                                                                              |
| Administrateur | Équipe Chatvardage : gère l'ensemble de la BETA                                                                                         |

Sur ordinateur, **Gérer les rôles** crée et modifie les rôles, et le panneau **Membres** les donne ou les retire. Clique sur ton avatar pour voir tes rôles dans le serveur affiché. Sur téléphone, ces actions se trouvent dans **Gérer** et **Membres** ; dans **Membres**, touche ton avatar pour voir tes rôles.

Tu deviens propriétaire d'un serveur en le créant. Dans le serveur **Chatvardage**, où tout le monde est inscrit automatiquement, seuls les administrateurs écrivent dans `#annonces`.

## Échanger des messages

Au premier lancement, un message de bienvenue te présente l'application. Voici l'essentiel.

### Les serveurs et les salons

- Un **serveur** regroupe des personnes ; il contient des **salons** (par exemple `#général`).
- Dans l'onglet **Serveurs**, découvre les serveurs publics ou crée le tien. Un serveur **privé** se rejoint sur **invitation** : une pastille signale tes invitations en attente, que tu peux accepter ou refuser.
- `#annonces` contient les nouvelles de l'application (seuls les administrateurs y écrivent). `#général` est ouvert à tous.

### Écrire un message

1. Ouvre un salon, écris dans la zone de saisie en bas, puis envoie.
2. Les messages arrivent en temps réel chez les autres participants.
3. Un message peut contenir jusqu'à **4 000 caractères**.

### Les messages privés

1. Ouvre l'onglet **Messages**, puis **Nouveau message privé**.
2. Cherche un pseudo (au moins 2 caractères) et choisis la personne.
3. Écris ton message : seule cette personne le voit.

### Modifier ou supprimer un message

- Sur téléphone, **appuie longtemps** sur l'un de tes messages pour le **modifier** ou le **supprimer pour tout le monde**.
- Les personnes qui ont la permission « Gérer les messages » (le rôle Modérateur, par exemple) peuvent supprimer le message d'une autre personne.

### Répondre à un message

- Sur ordinateur, survole le message puis clique sur **Répondre**. L'aperçu de la réponse apparaît au-dessus de la zone de saisie ; la croix l'annule sans effacer ton texte.
- Sur téléphone, **glisse** le message de l'autre personne vers la droite (le tien vers la gauche), ou choisis **Répondre** dans le menu d'appui long.
- Ton message affiche l'auteur et un extrait du message d'origine. Si ce dernier est supprimé, la réponse l'indique sans en montrer le contenu.

### Réagir avec un emoji

- Une personne a **une seule réaction par message**. En choisir une autre remplace la précédente ; rechoisir la même la retire.
- Sur ordinateur, **double-clique** un message pour ajouter ou retirer ❤️, ou ouvre le sélecteur d'emojis depuis la barre d'actions du message.
- Sur téléphone, **appuie deux fois** sur un message pour ❤️, ou **appuie longtemps** pour choisir un emoji dans la barre ou dans le sélecteur complet.
- Les réactions s'affichent sous le message avec leur compteur. Touche-les pour ouvrir le panneau **Réactions** : il liste les personnes et permet de retirer la tienne.

### Thème d'une conversation

- Dans un message privé ou un groupe, le bouton **Thème de la conversation** de l'en-tête choisit une palette, des couleurs personnalisées ou une photo de fond.
- Tous les membres voient ce thème, qui change en direct chez eux.
- Dans **Cadrage de la photo**, on glisse la photo pour la placer et on zoome à la molette sur ordinateur, ou en pinçant sur téléphone. **Recentrer** la remet au centre.
- Avec une photo, la carte **Transparent** l'affiche sans voile de couleur.
- **Par défaut (thème de l'app)** retire tout : couleurs, photo et cadrage.

### Retrouver un message

L'onglet **Recherche** permet de chercher dans tes conversations et tes serveurs.

## Connecter un assistant IA

Sur ordinateur, un assistant IA (Claude Desktop, Claude Code, Cursor, VS Code ou tout client MCP) peut consulter et gérer les rôles de tes serveurs en ton nom : « Crée un rôle Animateur qui peut gérer les messages », « Donne le rôle VIP à bob ». L'application installée contient tout ce qu'il faut : il n'y a rien d'autre à télécharger.

1. Ouvre ton **profil**, section **Assistant IA**.
2. Entre ton mot de passe actuel et choisis **Connecter un assistant**. Une session réservée à l'assistant s'ouvre ; elle est distincte de celle de l'application.
3. **Claude Desktop** : choisis **Ajouter à Claude Desktop**, puis quitte et relance Claude Desktop. Une copie de sa configuration est gardée.
4. **Autres assistants** : choisis **Copier la configuration** et colle-la dans les serveurs MCP de ton assistant, puis redémarre-le. Pour Claude Code, **Copier la commande** donne une commande à lancer dans un terminal.

L'assistant ne peut jamais faire plus que toi : il agit avec tes permissions, et une suppression de rôle ou l'octroi d'une permission sensible t'est d'abord demandé. **Déconnecter l'assistant**, dans la même section, ferme sa session : les assistants configurés ne peuvent alors plus agir. Laisse l'application installée au même endroit, car l'assistant s'en sert pour démarrer.

## Mettre à jour Chatvardage

Les mises à jour ne sont pas automatiques. Quand le site affiche une version plus récente que la tienne (voir [Comment savoir quelle version j'ai ?](#questions-fréquentes)) :

- **Android** : télécharge le nouvel `.apk` et installe-le par-dessus l'ancien, sans désinstaller.
- **Windows** : lance le nouvel installateur `.exe`.
- **macOS** : glisse la nouvelle version dans **Applications** et choisis **Remplacer**.
- **Linux** : remplace l'ancien fichier `.AppImage` par le nouveau.

Ton compte, tes serveurs, tes salons et tes messages sont conservés sur le serveur : rien n'est perdu à la mise à jour. Ta session et tes préférences d'affichage restent aussi enregistrées sur l'appareil. En revanche, **désinstaller** l'application efface la session : il faudra te reconnecter.

## Signaler un problème

Pour signaler un bogue ou un problème de l'application, écris-nous à [chatvardage@outlook.com](mailto:chatvardage@outlook.com).

Si Chatvardage ne répond plus du tout, l'équipe est probablement déjà au courant : les pannes du serveur sont détectées automatiquement et nous sommes alertés aussitôt. Tu peux quand même nous écrire pour nous dire ce que tu as constaté.

Pour qu'on puisse corriger rapidement, indique dans ton message :

1. **Ce que tu voulais faire** et **ce qui s'est passé** (par exemple : « j'ai touché Envoyer, rien ne s'est passé »).
2. **Quand** c'est arrivé (date et heure).
3. **Ton appareil** : modèle du téléphone ou système de l'ordinateur, et la **version de Chatvardage** (voir [Comment savoir quelle version j'ai ?](#questions-fréquentes)).
4. **Une capture d'écran** si possible. Caches-y tout ce qui est privé.
5. Si le problème est reproductible, les **étapes** pour le refaire.

> Ne communique **jamais ton mot de passe**. L'équipe ne te le demandera pas.

## Limites et avertissements

- **BETA** : des bogues, des lenteurs et des changements sont normaux. Ne confie pas à Chatvardage d'informations sensibles ou confidentielles. Les comptes et messages de la BETA seront conservés à la fin de la période de test.
- **Installation hors des boutiques** : l'APK Android n'est pas publié sur le Play Store et les applications Windows et macOS ne sont pas signées. Les avertissements Play Protect, SmartScreen et macOS décrits plus haut sont donc attendus ; n'installe que le fichier téléchargé depuis https://chatvardage.xyz.
- **Notifications Android** : autorise les notifications système pour être averti·e même lorsque l'application est fermée. Les pastilles de non-lus restent visibles dans l'application.
- **Connexion Internet requise** : il n'y a pas de mode hors ligne ; sans réseau, l'application affiche « Impossible de joindre le serveur ».
- **Mises à jour manuelles** : il faut retélécharger la nouvelle version depuis le site.
- **Plateformes** : iOS n'est pas encore disponible (« Bientôt disponible »).
- **Brouillons** : un message commencé mais non envoyé est conservé tant que l'application reste ouverte, pas après sa fermeture.
- **Limites d'usage** : envoyer trop de messages trop vite affiche « Tu envoies des messages trop rapidement » ; patiente un instant. Une session reste active tant que tu ne te déconnectes pas.
- **Supprimer son compte** : possible depuis les **Paramètres** de l'application (« Supprimer mon compte »).

## Questions fréquentes

**« Le site chatvardage.xyz ne s'ouvre pas sur mon Wi-Fi (école, travail) »** : certains réseaux filtrent les sites récents ou non classés. Signes possibles : page d'avertissement d'un filtre (par exemple `safebrowse.io`) ou erreur `ERR_SSL_PROTOCOL_ERROR`. Essaie avec les **données mobiles**, ou demande à l'administrateur du réseau d'autoriser `chatvardage.xyz` et `api.chatvardage.xyz`. L'application elle-même peut aussi être bloquée sur ces réseaux.

**« Ce site est inaccessible » (`DNS_PROBE_FINISHED_NXDOMAIN`)** : vérifie l'orthographe. L'adresse est `https://chatvardage.xyz`, avec un **t** (comme « chat »).

**« Impossible de joindre le serveur »** : vérifie ta connexion Internet (Wi-Fi ou données mobiles), puis réessaie. Si le message persiste, signale-le.

**« L'installation est bloquée sur Android »** : autorise l'installation depuis ton navigateur (étape 4 de l'installation Android).

**« Windows ne me laisse pas lancer l'installateur »** : clique sur **Informations complémentaires** puis **Exécuter quand même** (étape 4 de l'installation Windows).

**« Je n'ai pas reçu de notification »** : vérifie l'autorisation dans les paramètres de l'application et du téléphone ; sur Android, les notifications système doivent être autorisées (voir les limites).

**« J'ai oublié mon mot de passe »** : touche **Mot de passe oublié** à l'écran de connexion et suis le lien reçu par courriel. S'il ne te parvient pas après quelques minutes, écris à [chatvardage@outlook.com](mailto:chatvardage@outlook.com), sans jamais transmettre ton mot de passe.

**« Comment savoir quelle version j'ai ? »** :

- **Android** : **Paramètres > Applications > Chatvardage** ; la version est en bas de la page.
- **Windows** : **Paramètres > Applications > Applications installées**, ligne ChatVardage.
- **macOS** : dans **Applications**, clic droit sur ChatVardage, **Lire les informations**.
- **Linux** : la version figure dans le nom du fichier `.AppImage`.

Compare-la avec la version affichée sur la carte de ta plateforme sur https://chatvardage.xyz. Si le site affiche une version plus récente, [mets à jour](#mettre-à-jour-chatvardage).
