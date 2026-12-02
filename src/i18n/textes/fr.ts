import type { Textes } from '../types';

const fr: Textes = {
  pages: {
    titreTelechargement: 'Télécharger Chatvardage',
    descriptionTelechargement:
      'Téléchargez la dernière version de Chatvardage pour Android, Windows, macOS et Linux.',
    titreGuide: 'Guide d’utilisation — Chatvardage',
    descriptionGuide:
      'Installer Chatvardage, créer un compte, échanger des messages et contacter l’équipe.',
  },
  commun: {
    allerAuContenu: 'Aller au contenu',
    navigation: 'Navigation principale',
    ouvrirNavigateur: 'Ouvrir dans le navigateur',
    telechargements: 'Téléchargements',
    guide: 'Guide d’utilisation',
    langue: 'Langue',
    demo: 'Mode démo (développement seulement) : versions, tailles et empreintes fictives. Les boutons de téléchargement ne téléchargent rien.',
  },
  pied: {
    probleme: 'Un problème avec Chatvardage ? Écrivez-nous à {courriel}.',
    consulterGuide: 'Consulter le guide d’utilisation',
    miseAJour: 'Liste des versions mise à jour le {date}.',
  },
  accueil: {
    titre: 'Chatvardage, le clavardage qui vous suit partout',
    chapeau: 'Téléchargez la dernière version de Chatvardage adaptée à votre appareil.',
    versionDetectee: 'Version {version}, détectée pour votre appareil.',
    bientot: 'Cette version arrive bientôt.',
    indisponible:
      'Chatvardage n’est pas encore disponible sur {plateforme}. Les autres plateformes sont listées ci-dessous.',
    points: [
      'Des salons, des appels vocaux et vidéo et des messages privés chiffrés pour clavarder en équipe.',
      'La même expérience sur ordinateur, sur téléphone et dans le navigateur, en 15 langues.',
      'Vingt-sept palettes, en clair ou en sombre, ou vos propres couleurs.',
    ],
  },
  liste: {
    chargement: 'Chargement des versions…',
    erreur:
      'Impossible de charger la liste des versions. Rechargez la page ou réessayez plus tard.',
    aucune: 'Aucune version n’est disponible pour le moment.',
  },
  carte: {
    recommande: 'Recommandé pour votre appareil',
    version: 'Version',
    publiee: 'Publiée le',
    architecture: 'Architecture',
    taille: 'Taille',
    versionMinimale: 'Version minimale',
    empreinte: 'Empreinte SHA-256 :',
    instructions: 'Instructions d’installation',
    aSavoir: 'À savoir',
  },
  boutons: {
    telecharger: 'Télécharger Chatvardage {version} pour {plateforme}',
    telechargerVersion: 'Télécharger la version {version}',
    pourPlateforme: '{action} pour {plateforme}',
    bientotSur: 'Bientôt disponible sur {plateforme}',
  },
  installation: {},
  guide: {
    titre: 'Guide d’utilisation',
    chapeau:
      'De l’installation au premier message, tout pour utiliser Chatvardage sur votre téléphone, votre ordinateur ou dans le navigateur.',
    bouton: 'Télécharger Chatvardage',
    sommaire: 'Sommaire du guide',
    carte: 'Installation {plateforme}',
    version: 'Version {version}',
    bientot: 'Bientôt disponible',
    erreur:
      'Les versions sont momentanément inaccessibles. Réessayez depuis la page de téléchargement.',
    sections: [
      {
        id: 'installation',
        sommaire: 'Installer et mettre à jour',
        titre: 'Installer et mettre à jour',
        blocs: [
          {
            type: 'p',
            texte:
              'Choisissez votre plateforme sur la page de téléchargement. La carte indique la version, l’architecture, la taille et l’empreinte SHA-256 du fichier. Sans rien installer, vous pouvez aussi ouvrir Chatvardage dans le navigateur.',
          },
          { type: 'versions' },
          {
            type: 'p',
            texte:
              'Pour mettre à jour, installez le nouveau fichier par-dessus l’ancienne version, sans désinstaller. Sur macOS, remplacez l’application dans Applications ; sur Linux, remplacez l’AppImage. Vos comptes et messages restent sur le serveur. Désinstaller l’application efface votre session locale : il faudra vous reconnecter.',
          },
        ],
      },
      {
        id: 'compte',
        sommaire: 'Créer un compte',
        titre: 'Créer un compte et se connecter',
        blocs: [
          {
            type: 'ol',
            items: [
              'Ouvrez Chatvardage, puis choisissez « Créer un compte » ou « S’inscrire ».',
              'Entrez un pseudo de 3 à 20 caractères (lettres, chiffres, tiret ou soulignement), votre courriel et un mot de passe de 8 à 128 caractères, avec des lettres et au moins un chiffre ou un symbole. Confirmez le mot de passe.',
              'Inscrivez-vous, ouvrez le lien de confirmation reçu par courriel, puis connectez-vous avec votre identifiant et votre mot de passe. Aucune invitation n’est nécessaire pour créer un compte.',
            ],
          },
          {
            type: 'p',
            texte:
              'Le même compte fonctionne sur téléphone, sur ordinateur et dans le navigateur. Le profil permet de modifier votre alias, votre photo, votre mot de passe, la langue (15 langues) et l’apparence, de vous déconnecter ou de supprimer votre compte.',
          },
          {
            type: 'p',
            texte:
              'Si votre session expire, reconnectez-vous. Après trop de tentatives de connexion, attendez quelques instants avant de réessayer.',
          },
        ],
      },
      {
        id: 'messages',
        sommaire: 'Échanger des messages',
        titre: 'Échanger des messages',
        blocs: [
          { type: 'h3', texte: 'Serveurs et salons' },
          {
            type: 'p',
            texte:
              'Un serveur regroupe des personnes et contient des salons textuels et vocaux. Découvrez les serveurs publics ou créez le vôtre. Un serveur privé se rejoint sur invitation : acceptez-la depuis vos invitations en attente.',
          },
          {
            type: 'p',
            texte:
              'Dans le serveur Chatvardage, « #annonces » est réservé aux publications de l’équipe. « #général » est ouvert à tous.',
          },
          { type: 'h3', texte: 'Messages privés, groupes et recherche' },
          {
            type: 'p',
            texte:
              'Choisissez « Nouveau message privé », cherchez un pseudo avec au moins deux caractères, puis sélectionnez votre interlocuteur, ou créez un groupe privé. Le cadenas à côté de la zone de saisie chiffre le message de bout en bout : seuls les appareils des participants peuvent le lire. La recherche retrouve un message dans tous vos salons et conversations.',
          },
          {
            type: 'p',
            texte:
              'Ouvrez un salon ou une conversation, saisissez votre texte et envoyez-le. Les messages arrivent en temps réel et peuvent contenir jusqu’à 4 000 caractères. Sur téléphone, appuyez longtemps sur l’un de vos messages pour le modifier ou le supprimer pour tout le monde.',
          },
          { type: 'h3', texte: 'Messages vocaux et appels' },
          {
            type: 'p',
            texte:
              'Le micro de la zone de saisie enregistre un message vocal de 30 secondes au plus. « Transcrire » le convertit en texte ; pour un vocal chiffré, Chatvardage demande d’abord votre accord, car l’audio est alors envoyé au serveur.',
          },
          {
            type: 'p',
            texte:
              'Un salon vocal accueille des appels audio et vidéo chiffrés de bout en bout, avec partage d’écran sur ordinateur et des filtres pour la caméra.',
          },
          { type: 'h3', texte: 'Thème d’une conversation' },
          {
            type: 'p',
            texte:
              'Dans un message privé ou un groupe, le bouton « Thème de la conversation » de l’en-tête choisit une palette, des couleurs personnalisées ou une photo de fond. Dans « Cadrage de la photo », on glisse la photo pour la placer et on zoome à la molette sur ordinateur ou en pinçant sur téléphone ; « Recentrer » la remet au centre. Avec une photo, la carte « Transparent » l’affiche sans voile de couleur. Tous les membres voient ce thème, qui change en direct chez eux ; « Par défaut (thème de l’app) » retire tout : couleurs, photo et cadrage.',
          },
          { type: 'h3', texte: 'Répondre à un message' },
          {
            type: 'p',
            texte:
              'Sur ordinateur, survolez le message puis cliquez sur « Répondre » : l’aperçu de la réponse apparaît au-dessus de la zone de saisie, et la croix l’annule sans effacer votre texte. Sur téléphone, glissez le message d’une autre personne vers la droite (le vôtre vers la gauche), ou choisissez « Répondre » dans le menu d’appui long.',
          },
          {
            type: 'p',
            texte:
              'Votre message affiche l’auteur et un extrait du message d’origine. Si ce dernier est supprimé, la réponse l’indique sans en montrer le contenu.',
          },
          { type: 'h3', texte: 'Réagir avec un emoji' },
          {
            type: 'p',
            texte:
              'Une personne a une seule réaction par message : en choisir une autre remplace la précédente, et rechoisir la même la retire. Sur ordinateur, double-cliquez un message pour ajouter ou retirer ❤️, ou ouvrez le sélecteur d’emojis depuis la barre d’actions du message. Sur téléphone, appuyez deux fois sur un message pour ❤️, ou appuyez longtemps pour choisir un emoji dans la barre ou dans le sélecteur complet.',
          },
          {
            type: 'p',
            texte:
              'Les réactions s’affichent sous le message avec leur compteur. Touchez-les pour ouvrir le panneau « Réactions » : il liste les personnes et permet de retirer la vôtre.',
          },
        ],
      },
      {
        id: 'autorisations',
        sommaire: 'Autorisations et rôles',
        titre: 'Autorisations et rôles',
        blocs: [
          {
            type: 'p',
            texte:
              'Autorisez les notifications si vous souhaitez recevoir des alertes. Vérifiez aussi les réglages de notifications de votre appareil et son mode « Ne pas déranger ». Les pastilles de messages non lus restent visibles dans l’application.',
          },
          {
            type: 'p',
            texte:
              'Chatvardage demande l’accès au micro pour les messages vocaux et les appels, et à la caméra pour la vidéo, seulement quand vous les utilisez. Il ne demande jamais votre position. La galerie est utilisée seulement lorsque vous choisissez une photo.',
          },
          {
            type: 'p',
            texte:
              'Chaque serveur a ses propres rôles, comme sur Discord. Les personnes qui en ont la permission créent des rôles avec un nom, une couleur et des permissions, puis les donnent aux membres. Les permissions de plusieurs rôles s’additionnent, et on ne gère que les rôles placés sous le sien.',
          },
          {
            type: 'roles',
            items: [
              {
                terme: '@everyone',
                definition:
                  'Lire et écrire, modifier ou supprimer ses propres messages, quitter le serveur.',
              },
              {
                terme: 'Modérateur',
                definition:
                  'Créé avec chaque serveur : gérer les salons, inviter, expulser ou bannir un membre de rang inférieur et supprimer les messages d’autres personnes.',
              },
              {
                terme: 'Rôles créés',
                definition: 'Les permissions choisies par la personne qui les crée.',
              },
              {
                terme: 'Propriétaire',
                definition:
                  'Toutes les permissions ; garde toujours le rôle Modérateur. Vous obtenez ce rôle en créant un serveur.',
              },
              {
                terme: 'Administrateur',
                definition: 'Membre de l’équipe responsable de Chatvardage.',
              },
            ],
          },
        ],
      },
      {
        id: 'assistant',
        sommaire: 'Connecter un assistant IA',
        titre: 'Connecter un assistant IA',
        blocs: [
          {
            type: 'p',
            texte:
              'Sur ordinateur, un assistant IA (Claude Desktop, Claude Code, Cursor, VS Code ou tout client MCP) peut consulter et gérer les rôles de vos serveurs en votre nom. L’application installée contient tout ce qu’il faut : rien d’autre à télécharger.',
          },
          {
            type: 'ol',
            items: [
              'Ouvrez votre profil, section **Assistant IA**, entrez votre mot de passe et choisissez **Connecter un assistant**.',
              'Pour Claude Desktop, choisissez **Ajouter à Claude Desktop**, puis relancez Claude Desktop.',
              'Pour un autre assistant, choisissez **Copier la configuration** et collez-la dans ses serveurs MCP, puis redémarrez cet assistant pour qu’il charge Chatvardage.',
            ],
          },
          {
            type: 'p',
            texte:
              'L’assistant agit avec vos permissions, jamais plus. **Déconnecter l’assistant** ferme sa session à tout moment.',
          },
        ],
      },
      {
        id: 'limites',
        sommaire: 'Avant de commencer',
        titre: 'Avant de commencer',
        blocs: [
          {
            type: 'ul',
            items: [
              'L’application est en test : des bogues et des lenteurs sont possibles. N’y partagez pas d’informations sensibles ou confidentielles.',
              'Une connexion Internet est nécessaire. Les brouillons restent en mémoire tant que l’application est ouverte.',
              'Sur Android, autorisez les notifications système pour être averti même lorsque l’application est fermée.',
              'Les mises à jour sont manuelles. Android est distribué par APK, hors du Play Store ; les builds desktop ne sont pas signés.',
              'Aucune application iOS installable n’est distribuée pour le moment.',
            ],
          },
        ],
      },
      {
        id: 'questions',
        sommaire: 'Questions fréquentes',
        titre: 'Questions fréquentes',
        blocs: [
          {
            type: 'faq',
            items: [
              {
                question: 'Le site ou l’application ne fonctionne pas sur mon Wi-Fi',
                reponse:
                  'Certains réseaux d’école ou de travail filtrent les domaines récents. Essayez les données mobiles. Si cela fonctionne, demandez à l’administrateur réseau d’autoriser chatvardage.xyz et api.chatvardage.xyz. Vérifiez aussi l’orthographe : « chatvardage » commence par « chat ».',
              },
              {
                question: '« Impossible de joindre le serveur »',
                reponse:
                  'Vérifiez votre connexion et réessayez. Si le problème persiste, écrivez-nous en précisant la date et l’heure. Si vous envoyez trop de messages rapidement, patientez avant de recommencer.',
              },
              {
                question: 'J’ai oublié mon mot de passe',
                reponse:
                  'Touchez « Mot de passe oublié » à l’écran de connexion et suivez le lien reçu par courriel. S’il ne vous parvient pas après quelques minutes, écrivez-nous à chatvardage@outlook.com. Ne nous envoyez jamais votre mot de passe.',
              },
              {
                question: 'Comment connaître ma version ?',
                reponse:
                  'Sur Android : Paramètres de l’appareil → Applications → Chatvardage. Sur Windows : Paramètres → Applications installées. Sur macOS : Applications → Chatvardage → Lire les informations. Sur Linux, consultez le nom de l’AppImage. Comparez cette version avec celle de votre carte de téléchargement.',
              },
            ],
          },
        ],
      },
      {
        id: 'contact',
        sommaire: 'Signaler un problème',
        titre: 'Un problème ? Contactez-nous.',
        blocs: [
          {
            type: 'p',
            texte:
              'Écrivez à chatvardage@outlook.com. Indiquez ce que vous vouliez faire, ce qui s’est passé, la date et l’heure, votre appareil et la version de Chatvardage.',
          },
          {
            type: 'p',
            texte:
              'Ajoutez les étapes pour reproduire le problème et, si possible, une capture en masquant les informations privées. Ne transmettez jamais votre mot de passe.',
          },
        ],
      },
    ],
  },
};

export default fr;
