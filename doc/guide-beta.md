# Guide de la BETA de Chatvardage

Ce guide s'adresse à toute personne qui veut essayer Chatvardage, sans connaissance technique. Pour l'utiliser, il suffit d'un téléphone Android ou d'un ordinateur Windows, macOS ou Linux : **il n'y a rien à cloner ni aucun serveur à démarrer.**

> **BETA** : l'application est en cours de test. Des bogues sont possibles. Lisez la section [Limites et avertissements](#limites-et-avertissements) avant de commencer.

Ce guide est aussi accessible depuis le site : [Guide d’utilisation](https://chatvardage.xyz/guide-beta.html), après publication de la branche feature. La page web lit les versions et les instructions d'installation dans le manifeste, afin de suivre les fichiers réellement distribués.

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

Sur la page de téléchargement, chaque carte indique la **version**, la **date**, la **taille** et, lorsqu’elle est connue, la **version minimale du système** avant le clic. Prenez toujours la version affichée sur le site : ce guide correspond aux versions qui y sont distribuées.

Ce guide correspond aux versions suivantes :

| Plateforme                       | Fichier                                 | Version |
| -------------------------------- | --------------------------------------- | ------- |
| Android                          | Application `.apk`                      | 1.1.0   |
| Windows                          | Installateur `.exe`                     | 2.2.0   |
| macOS (Apple Silicon uniquement) | Image disque `.dmg`                     | 2.2.0   |
| Linux                            | Fichier `AppImage`                      | 2.2.0   |
| iOS                              | Non disponible (« Bientôt disponible ») | —       |

Une carte qui affiche « Bientôt disponible » n'a pas encore de fichier à télécharger.

## Installer Chatvardage

### Sur Android

Vous aurez besoin d'un téléphone Android (la version minimale est indiquée sur la carte Android du site).

1. Ouvrez https://chatvardage.xyz **depuis le navigateur du téléphone**.
2. Dans la carte **Android**, touchez le bouton **Télécharger la version …**. Un fichier se termine par `.apk`.
3. Une fois le téléchargement terminé, touchez la notification ou ouvrez le fichier depuis le dossier **Téléchargements**.
4. Si Android affiche « Pour votre sécurité, l'installation d'applications inconnues est bloquée » :
   - touchez **Paramètres** ;
   - activez **Autoriser depuis cette source** pour le navigateur utilisé (Chrome, Firefox…) ;
   - revenez en arrière, puis touchez **Installer**.
5. Si **Play Protect** affiche un avertissement (« Application non reconnue ») : touchez **Plus de détails**, puis **Installer quand même**. Cet avertissement apparaît parce que l'application n'est pas encore publiée sur le Play Store.
6. Touchez **Ouvrir**. Vous pouvez ensuite retirer l'autorisation donnée au navigateur dans les paramètres Android.

Les mises à jour ne sont pas automatiques : pour obtenir une nouvelle version, revenez sur la page de téléchargement et installez le nouveau fichier par-dessus l'ancien.

### Sur Windows

1. Ouvrez https://chatvardage.xyz dans votre navigateur.
2. Dans la carte **Windows**, cliquez sur **Télécharger la version …**. Un fichier se termine par `.exe`.
3. Ouvrez le fichier téléchargé (double-clic). Si le navigateur affiche « Ce fichier n'est pas couramment téléchargé », choisissez de le **conserver**.
4. Si Windows affiche **« Windows a protégé votre ordinateur »** (SmartScreen), cliquez sur **Informations complémentaires**, puis **Exécuter quand même**. Cet avertissement apparaît parce que l'installateur n'est pas encore signé numériquement.
5. Suivez l'assistant d'installation, puis lancez **Chatvardage** depuis le menu Démarrer.

### Sur macOS

1. Ouvrez https://chatvardage.xyz dans votre navigateur.
2. Dans la carte **macOS**, cliquez sur **Télécharger la version …**. Un fichier se termine par `.dmg`.
3. Ouvrez le fichier `.dmg`, puis glissez **ChatVardage** dans le dossier **Applications**.
4. Ouvrez **ChatVardage** depuis le dossier **Applications**. Comme l'application n'est pas encore signée par Apple, macOS refuse de l'ouvrir la première fois :
   - fermez le message ;
   - ouvrez **Réglages Système > Confidentialité et sécurité** ;
   - en bas de la page, à côté du message concernant ChatVardage, cliquez sur **Ouvrir quand même**, puis confirmez avec votre mot de passe.
5. Les fois suivantes, l'application s'ouvre normalement.

### Sur Linux

1. Ouvrez https://chatvardage.xyz dans votre navigateur.
2. Dans la carte **Linux**, cliquez sur **Télécharger la version …**. Un fichier se termine par `.AppImage`.
3. Rendez le fichier exécutable : clic droit sur le fichier, **Propriétés > Permissions**, cochez **Autoriser l'exécution du fichier comme un programme**.
4. Double-cliquez sur le fichier pour lancer Chatvardage. Il n'y a rien d'autre à installer.

> Téléchargez toujours Chatvardage depuis https://chatvardage.xyz. Chaque carte du site affiche l'empreinte SHA-256 du fichier : elle permet de vérifier qu'il n'a pas été modifié (facultatif).

## Créer un compte et se connecter

Chatvardage fonctionne avec un **compte** : vous le créez vous-même dans l'application, aucune invitation n'est nécessaire pour s'inscrire. Un même compte fonctionne sur le téléphone et sur l'ordinateur.

### Créer un compte

1. Ouvrez Chatvardage. À l'écran de connexion, touchez **Créer un compte** (ou **S'inscrire**).
2. Remplissez les champs :
   - **Pseudo** : 3 à 20 caractères (lettres, chiffres, `_` ou `-`). C'est le nom que les autres verront.
   - **Courriel** : une adresse valide.
   - **Mot de passe** : de 8 à 128 caractères, avec des lettres et au moins un chiffre ou un symbole ; les mots de passe trop courants sont refusés.
   - **Confirmation du mot de passe** : le même mot de passe.
3. Touchez **S'inscrire**. Si le pseudo ou le courriel est déjà pris, un message vous le dit : essayez-en un autre.
4. Ouvrez le lien de confirmation reçu par courriel, puis connectez-vous. S'il n'arrive pas, touchez **Renvoyer le lien** à l'écran de connexion.

### Se connecter

1. Entrez votre identifiant et votre mot de passe, puis touchez **Se connecter**.
2. Si le message « Identifiant ou mot de passe incorrect » s'affiche, vérifiez la saisie.
3. Après trop d'essais, « Trop de tentatives » apparaît : attendez quelques instants.

Votre session se renouvelle automatiquement. Si l'application affiche « Votre session a expiré », reconnectez-vous. Pour vous déconnecter, ouvrez les **Paramètres** (Préférences) puis choisissez la déconnexion. Vous pouvez aussi y modifier votre mot de passe, votre photo et votre alias.

## Autorisations et rôles

### Autorisations de l'appareil

- **Android** : à la première connexion, Android demande l'autorisation d'envoyer des notifications. Touchez **Autoriser**. Plus tard, vous pouvez les activer dans **Paramètres > Notifications** de Chatvardage, ou dans les paramètres Android de l'application.
- **Windows** : les paramètres de notifications se trouvent dans l'application (icône de notifications) ; vérifiez aussi que les notifications ne sont pas coupées dans Windows (mode « Ne pas déranger »).

Même sans notification, une **pastille** de messages non lus reste visible dans l'application.

Chatvardage demande l'accès au **micro** pour les messages vocaux et les appels, et à l'**appareil photo** pour la vidéo, seulement quand vous les utilisez. Il ne demande jamais votre position. La galerie de photos n'est utilisée que si vous choisissez vous-même une photo (profil, groupe ou fond de conversation).

### Rôles dans un serveur

Ce que vous pouvez faire dépend de vos rôles dans chaque serveur. Les boutons d'une action qui ne vous est pas permise n'apparaissent pas.

Chaque serveur a ses propres **rôles**, comme sur Discord. Tout le monde a le rôle de base **@everyone** (lire et écrire dans les salons). Les personnes qui en ont la permission créent d'autres rôles, avec un nom, une couleur et une liste de permissions (gérer les messages, gérer les salons, expulser, bannir, inviter, gérer les rôles, gérer le serveur…), puis les donnent aux membres. Une personne peut avoir plusieurs rôles ; leurs permissions s'additionnent. On ne peut gérer que les rôles placés sous le sien.

| Rôle           | Ce qu'il permet                                                                                                                         |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| @everyone      | Lire et écrire dans les salons, modifier ou supprimer ses propres messages, quitter le serveur                                          |
| Modérateur     | Créé avec chaque serveur : supprimer les messages des autres, gérer les salons, inviter, expulser ou bannir un membre de rang inférieur |
| Rôles créés    | Les permissions choisies par la personne qui les crée                                                                                   |
| Propriétaire   | Toutes les permissions ; garde toujours le rôle Modérateur                                                                              |
| Administrateur | Équipe Chatvardage : gère l'ensemble de la BETA                                                                                         |

Sur ordinateur, **Gérer les rôles** crée et modifie les rôles, et le panneau **Membres** les donne ou les retire. Cliquez sur votre avatar pour voir vos rôles dans le serveur affiché. Sur téléphone, ces actions se trouvent dans **Gérer** et **Membres** ; dans **Membres**, touchez votre avatar pour voir vos rôles.

Vous devenez propriétaire d'un serveur en le créant. Dans le serveur **Chatvardage**, où tout le monde est inscrit automatiquement, seuls les administrateurs écrivent dans `#annonces`.

## Échanger des messages

Au premier lancement, un message de bienvenue vous présente l'application. Voici l'essentiel.

### Les serveurs et les salons

- Un **serveur** regroupe des personnes ; il contient des **salons** (par exemple `#général`).
- Dans l'onglet **Serveurs**, découvrez les serveurs publics ou créez le vôtre. Un serveur **privé** se rejoint sur **invitation** : une pastille signale vos invitations en attente, que vous pouvez accepter ou refuser.
- `#annonces` contient les nouvelles de l'application (seuls les administrateurs y écrivent). `#général` est ouvert à tous.

### Écrire un message

1. Ouvrez un salon, écrivez dans la zone de saisie en bas, puis envoyez.
2. Les messages arrivent en temps réel chez les autres participants.
3. Un message peut contenir jusqu'à **4 000 caractères**.

### Les messages privés

1. Ouvrez l'onglet **Messages**, puis **Nouveau message privé**.
2. Cherchez un pseudo (au moins 2 caractères) et choisissez la personne.
3. Écrivez votre message : seule cette personne le voit.

### Modifier ou supprimer un message

- Sur téléphone, **appuyez longtemps** sur l'un de vos messages pour le **modifier** ou le **supprimer pour tout le monde**.
- Les personnes qui ont la permission « Gérer les messages » (le rôle Modérateur, par exemple) peuvent supprimer le message d'une autre personne.

### Répondre à un message

- Sur ordinateur, survolez le message puis cliquez sur **Répondre**. L'aperçu de la réponse apparaît au-dessus de la zone de saisie ; la croix l'annule sans effacer votre texte.
- Sur téléphone, **glissez** le message de l'autre personne vers la droite (le vôtre vers la gauche), ou choisissez **Répondre** dans le menu d'appui long.
- Votre message affiche l'auteur et un extrait du message d'origine. Si ce dernier est supprimé, la réponse l'indique sans en montrer le contenu.

### Réagir avec un emoji

- Une personne a **une seule réaction par message**. En choisir une autre remplace la précédente ; rechoisir la même la retire.
- Sur ordinateur, **double-cliquez** un message pour ajouter ou retirer ❤️, ou ouvrez le sélecteur d'emojis depuis la barre d'actions du message.
- Sur téléphone, **appuyez deux fois** sur un message pour ❤️, ou **appuyez longtemps** pour choisir un emoji dans la barre ou dans le sélecteur complet.
- Les réactions s'affichent sous le message avec leur compteur. Touchez-les pour ouvrir le panneau **Réactions** : il liste les personnes et permet de retirer la vôtre.

### Thème d'une conversation

- Dans un message privé ou un groupe, le bouton **Thème de la conversation** de l'en-tête choisit une palette, des couleurs personnalisées ou une photo de fond.
- Tous les membres voient ce thème, qui change en direct chez eux.
- Dans **Cadrage de la photo**, on glisse la photo pour la placer et on zoome à la molette sur ordinateur, ou en pinçant sur téléphone. **Recentrer** la remet au centre.
- Avec une photo, la carte **Transparent** l'affiche sans voile de couleur.
- **Par défaut (thème de l'app)** retire tout : couleurs, photo et cadrage.

### Retrouver un message

L'onglet **Recherche** permet de chercher dans vos conversations et vos serveurs.

## Connecter un assistant IA

Sur ordinateur, un assistant IA (Claude Desktop, Claude Code, Cursor, VS Code ou tout client MCP) peut consulter et gérer les rôles de vos serveurs en votre nom : « Crée un rôle Animateur qui peut gérer les messages », « Donne le rôle VIP à bob ». L'application installée contient tout ce qu'il faut : il n'y a rien d'autre à télécharger.

1. Ouvrez votre **profil**, section **Assistant IA**.
2. Entrez votre mot de passe actuel et choisissez **Connecter un assistant**. Une session réservée à l'assistant s'ouvre ; elle est distincte de celle de l'application.
3. **Claude Desktop** : choisissez **Ajouter à Claude Desktop**, puis quittez et relancez Claude Desktop. Une copie de sa configuration est gardée.
4. **Autres assistants** : choisissez **Copier la configuration** et collez-la dans les serveurs MCP de votre assistant, puis redémarrez-le. Pour Claude Code, **Copier la commande** donne une commande à lancer dans un terminal.

L'assistant ne peut jamais faire plus que vous : il agit avec vos permissions, et une suppression de rôle ou l'octroi d'une permission sensible vous est d'abord demandé. **Déconnecter l'assistant**, dans la même section, ferme sa session : les assistants configurés ne peuvent alors plus agir. Laissez l'application installée au même endroit, car l'assistant s'en sert pour démarrer.

## Mettre à jour Chatvardage

Les mises à jour ne sont pas automatiques. Quand le site affiche une version plus récente que la vôtre (voir [Comment savoir quelle version j'ai ?](#questions-fréquentes)) :

- **Android** : téléchargez le nouvel `.apk` et installez-le par-dessus l'ancien, sans désinstaller.
- **Windows** : lancez le nouvel installateur `.exe`.
- **macOS** : glissez la nouvelle version dans **Applications** et choisissez **Remplacer**.
- **Linux** : remplacez l'ancien fichier `.AppImage` par le nouveau.

Vos comptes, serveurs, salons et messages sont conservés sur le serveur : rien n'est perdu à la mise à jour. Votre session et vos préférences d'affichage restent aussi enregistrées sur l'appareil. En revanche, **désinstaller** l'application efface la session : il faudra vous reconnecter.

## Signaler un problème

Aucun bouton de signalement n'est encore intégré à l'application. Écrivez-nous à [chatvardage@outlook.com](mailto:chatvardage@outlook.com).

Si Chatvardage ne répond plus du tout, l'équipe est probablement déjà au courant : les pannes du serveur sont détectées automatiquement et nous sommes alertés aussitôt. Vous pouvez quand même nous écrire pour nous dire ce que vous avez constaté.

Pour qu'on puisse corriger rapidement, indiquez dans votre message :

1. **Ce que vous vouliez faire** et **ce qui s'est passé** (par exemple : « j'ai touché Envoyer, rien ne s'est passé »).
2. **Quand** c'est arrivé (date et heure).
3. **Votre appareil** : modèle du téléphone ou système de l'ordinateur, et la **version de Chatvardage** (voir [Comment savoir quelle version j'ai ?](#questions-fréquentes)).
4. **Une capture d'écran** si possible. Cachez-y tout ce qui est privé.
5. Si le problème est reproductible, les **étapes** pour le refaire.

> Ne communiquez **jamais votre mot de passe**. L'équipe ne vous le demandera pas.

## Limites et avertissements

- **BETA** : des bogues, des lenteurs et des changements sont normaux. Ne confiez pas à Chatvardage d'informations sensibles ou confidentielles. Les comptes et messages de la BETA seront conservés à la fin de la période de test.
- **Installation hors des boutiques** : l'APK Android n'est pas publié sur le Play Store et les applications Windows et macOS ne sont pas signées. Les avertissements Play Protect, SmartScreen et macOS décrits plus haut sont donc attendus ; n'installez que le fichier téléchargé depuis https://chatvardage.xyz.
- **Notifications Android** : autorisez les notifications système pour être averti même lorsque l'application est fermée. Les pastilles de non-lus restent visibles dans l'application.
- **Connexion Internet requise** : il n'y a pas de mode hors ligne ; sans réseau, l'application affiche « Impossible de joindre le serveur ».
- **Mises à jour manuelles** : il faut retélécharger la nouvelle version depuis le site.
- **Plateformes** : iOS n'est pas encore disponible (« Bientôt disponible »).
- **Brouillons** : un message commencé mais non envoyé est conservé tant que l'application reste ouverte, pas après sa fermeture.
- **Limites d'usage** : envoyer trop de messages trop vite affiche « Vous envoyez des messages trop rapidement » ; patientez un instant. Une session reste active tant que vous ne vous déconnectez pas.
- **Supprimer son compte** : possible depuis les **Paramètres** de l'application (« Supprimer mon compte »).

## Questions fréquentes

**« Le site chatvardage.xyz ne s'ouvre pas sur mon Wi-Fi (école, travail) »** : certains réseaux filtrent les sites récents ou non classés. Signes possibles : page d'avertissement d'un filtre (par exemple `safebrowse.io`) ou erreur `ERR_SSL_PROTOCOL_ERROR`. Essayez avec les **données mobiles**, ou demandez à l'administrateur du réseau d'autoriser `chatvardage.xyz` et `api.chatvardage.xyz`. L'application elle-même peut aussi être bloquée sur ces réseaux.

**« Ce site est inaccessible » (`DNS_PROBE_FINISHED_NXDOMAIN`)** : vérifiez l'orthographe. L'adresse est `https://chatvardage.xyz`, avec un **t** (comme « chat »).

**« Impossible de joindre le serveur »** : vérifiez votre connexion Internet (Wi-Fi ou données mobiles), puis réessayez. Si le message persiste, signalez-le.

**« L'installation est bloquée sur Android »** : autorisez l'installation depuis votre navigateur (étape 4 de l'installation Android).

**« Windows ne me laisse pas lancer l'installateur »** : cliquez sur **Informations complémentaires** puis **Exécuter quand même** (étape 4 de l'installation Windows).

**« Je n'ai pas reçu de notification »** : vérifiez l'autorisation dans les paramètres de l'application et du téléphone ; sur Android, les notifications système doivent être autorisées (voir les limites).

**« J'ai oublié mon mot de passe »** : touchez **Mot de passe oublié** à l'écran de connexion et suivez le lien reçu par courriel. S'il ne vous parvient pas après quelques minutes, écrivez à [chatvardage@outlook.com](mailto:chatvardage@outlook.com), sans jamais transmettre votre mot de passe.

**« Comment savoir quelle version j'ai ? »** :

- **Android** : **Paramètres > Applications > Chatvardage** ; la version est en bas de la page.
- **Windows** : **Paramètres > Applications > Applications installées**, ligne ChatVardage.
- **macOS** : dans **Applications**, clic droit sur ChatVardage, **Lire les informations**.
- **Linux** : la version figure dans le nom du fichier `.AppImage`.

Comparez-la avec la version affichée sur la carte de votre plateforme sur https://chatvardage.xyz. Si le site affiche une version plus récente, [mettez à jour](#mettre-à-jour-chatvardage).
