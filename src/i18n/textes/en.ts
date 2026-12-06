import type { Textes } from '../types';

const en: Textes = {
  pages: {
    titreTelechargement: 'Download Chatvardage',
    descriptionTelechargement:
      'Download the latest version of Chatvardage for Android, Windows, macOS and Linux.',
    titreGuide: 'User guide — Chatvardage',
    descriptionGuide:
      'Install Chatvardage, create an account, exchange messages and contact the team.',
  },
  commun: {
    allerAuContenu: 'Skip to content',
    navigation: 'Main navigation',
    ouvrirNavigateur: 'Open in the browser',
    telechargements: 'Downloads',
    guide: 'User guide',
    langue: 'Language',
    demo: 'Demo mode (development only): versions, sizes and checksums are fake. The download buttons do not download anything.',
  },
  pied: {
    probleme: 'A problem with Chatvardage? Write to us at {courriel}.',
    consulterGuide: 'Read the user guide',
    miseAJour: 'Release list updated on {date}.',
  },
  accueil: {
    titre: 'Chatvardage, the chat that follows you everywhere',
    chapeau: 'Download the latest version of Chatvardage for your device.',
    versionDetectee: 'Version {version}, detected for your device.',
    bientot: 'This version is coming soon.',
    indisponible:
      'Chatvardage is not available on {plateforme} yet. The other platforms are listed below.',
    points: [
      'Channels, voice and video calls, and encrypted direct messages for chatting as a team.',
      'The same experience on desktop, on your phone and in the browser, in 15 languages.',
      'Twenty-seven palettes, light or dark, or your own colors.',
    ],
  },
  liste: {
    chargement: 'Loading versions…',
    erreur: 'Could not load the list of versions. Reload the page or try again later.',
    aucune: 'No version is available at the moment.',
  },
  carte: {
    recommande: 'Recommended for your device',
    version: 'Version',
    publiee: 'Released on',
    architecture: 'Architecture',
    taille: 'Size',
    versionMinimale: 'Minimum version',
    empreinte: 'SHA-256 checksum:',
    instructions: 'Installation instructions',
    aSavoir: 'Good to know',
  },
  boutons: {
    telecharger: 'Download Chatvardage {version} for {plateforme}',
    telechargerVersion: 'Download version {version}',
    pourPlateforme: '{action} for {plateforme}',
    bientotSur: 'Coming soon to {plateforme}',
  },
  installation: {
    'Télécharger le fichier APK depuis cette page.': 'Download the APK file from this page.',
    'Ouvrir le fichier téléchargé. Si Android le demande, autoriser l’installation depuis des sources inconnues pour ton navigateur (Paramètres > Applications > Accès spécial > Installer des applications inconnues).':
      'Open the downloaded file. If Android asks, allow your browser to install apps from unknown sources (Settings > Apps > Special app access > Install unknown apps).',
    'Si Play Protect affiche un avertissement, choisir « Plus de détails » puis « Installer quand même ».':
      'If Play Protect shows a warning, choose “More details”, then “Install anyway”.',
    'Confirmer l’installation, puis ouvrir Chatvardage et se connecter.':
      'Confirm the installation, then open Chatvardage and sign in.',
    'Cet APK est distribué hors du Play Store : Play Protect peut afficher un avertissement lors de l’installation.':
      'This APK is distributed outside the Play Store: Play Protect may show a warning during installation.',
    'Les mises à jour ne sont pas automatiques : revenir sur cette page pour obtenir une nouvelle version.':
      'Updates are not automatic: come back to this page to get a new version.',
    'Télécharger l’installateur (.exe).': 'Download the installer (.exe).',
    'Double-cliquer sur le fichier et suivre l’assistant d’installation.':
      'Double-click the file and follow the setup wizard.',
    'Lancer Chatvardage depuis le menu Démarrer.': 'Launch Chatvardage from the Start menu.',
    'Si l’installateur n’est pas signé, Windows SmartScreen peut afficher « Windows a protégé votre ordinateur » : cliquer sur « Informations complémentaires » puis « Exécuter quand même ».':
      'If the installer is not signed, Windows SmartScreen may show “Windows protected your PC”: click “More info”, then “Run anyway”.',
    'Télécharger l’image disque (.dmg).': 'Download the disk image (.dmg).',
    'Ouvrir le fichier et glisser Chatvardage dans le dossier Applications.':
      'Open the file and drag Chatvardage into the Applications folder.',
    'Lancer Chatvardage depuis le dossier Applications.':
      'Launch Chatvardage from the Applications folder.',
    'Si l’application n’est pas notarisée, Gatekeeper bloque le premier lancement : faire un clic droit sur l’application, choisir « Ouvrir », puis confirmer « Ouvrir ». Autre option : Réglages Système > Confidentialité et sécurité > « Ouvrir quand même ».':
      'If the app is not notarized, Gatekeeper blocks the first launch: right-click the app, choose “Open”, then confirm with “Open”. Another option: System Settings > Privacy & Security > “Open Anyway”.',
    'Cette build arm64 exige un Mac Apple Silicon (puce M). Aucune build pour Mac Intel n’est distribuée.':
      'This arm64 build requires an Apple Silicon Mac (M-series chip). No build for Intel Macs is distributed.',
    'Télécharger le fichier AppImage.': 'Download the AppImage file.',
    'Le rendre exécutable : chmod +x Chatvardage-*.AppImage':
      'Make it executable: chmod +x Chatvardage-*.AppImage',
    'Le lancer : ./Chatvardage-*.AppImage': 'Run it: ./Chatvardage-*.AppImage',
    'Certaines distributions exigent FUSE pour exécuter un AppImage (paquet libfuse2 sur Ubuntu 22.04 et plus récent).':
      'Some distributions require FUSE to run an AppImage (libfuse2 package on Ubuntu 22.04 and later).',
    'Chatvardage ne s’installe pas directement depuis un fichier sur iPhone et iPad : il faudra passer par l’App Store ou par TestFlight.':
      'Chatvardage cannot be installed directly from a file on iPhone and iPad: it will go through the App Store or TestFlight.',
    'Pour TestFlight : installer l’app TestFlight depuis l’App Store.':
      'For TestFlight: install the TestFlight app from the App Store.',
    'Ouvrir ensuite le lien d’invitation Chatvardage sur ton appareil, puis toucher « Accepter » et « Installer » dans TestFlight.':
      'Then open the Chatvardage invitation link on your device, and tap “Accept” and “Install” in TestFlight.',
    'Aucune version iOS n’est publiée pour le moment.': 'No iOS version has been released yet.',
    'Une version de test TestFlight expire après 90 jours : il faudra la mettre à jour depuis TestFlight.':
      'A TestFlight test build expires after 90 days: you will need to update it from TestFlight.',
    'Vérifier l’architecture (Apple Silicon ou Intel) indiquée sur la carte avant de télécharger.':
      'Check the architecture (Apple Silicon or Intel) shown on the card before downloading.',
  },
  guide: {
    titre: 'User guide',
    chapeau:
      'From installation to your first message, everything you need to use Chatvardage on your phone, your computer or in the browser.',
    bouton: 'Download Chatvardage',
    sommaire: 'Guide contents',
    carte: '{plateforme} installation',
    version: 'Version {version}',
    bientot: 'Coming soon',
    erreur: 'Versions are temporarily unavailable. Try again from the download page.',
    sections: [
      {
        id: 'installation',
        sommaire: 'Install and update',
        titre: 'Install and update',
        blocs: [
          {
            type: 'p',
            texte:
              'Choose your platform on the download page. The card shows the version, architecture, size and SHA-256 checksum of the file. Without installing anything, you can also open Chatvardage in the browser.',
          },
          { type: 'versions' },
          {
            type: 'p',
            texte:
              'To update, install the new file over the old version, without uninstalling. On macOS, replace the app in Applications; on Linux, replace the AppImage. Your accounts and messages stay on the server. Uninstalling the app erases your local session: you will need to sign in again.',
          },
        ],
      },
      {
        id: 'compte',
        sommaire: 'Create an account',
        titre: 'Create an account and sign in',
        blocs: [
          {
            type: 'ol',
            items: [
              'Open Chatvardage, then choose “Create an account” or “Sign up”.',
              'Enter a username of 3 to 20 characters (letters, numbers, hyphen or underscore), your email and a password of 8 to 128 characters, with letters and at least one number or symbol. Confirm the password.',
              'Sign up, open the confirmation link sent to your email, then sign in with your username and password. No invitation is needed to create an account.',
            ],
          },
          {
            type: 'p',
            texte:
              'The same account works on your phone, on your computer and in the browser. Your profile lets you change your alias, photo, password, language (15 languages) and appearance, log out or delete your account.',
          },
          {
            type: 'p',
            texte:
              'If your session expires, sign in again. After too many sign-in attempts, wait a few moments before trying again.',
          },
        ],
      },
      {
        id: 'messages',
        sommaire: 'Exchange messages',
        titre: 'Exchange messages',
        blocs: [
          { type: 'h3', texte: 'Servers and channels' },
          {
            type: 'p',
            texte:
              'A server brings people together and contains text and voice channels. Discover public servers or create your own. You join a private server by invitation: accept it from your pending invitations.',
          },
          {
            type: 'p',
            texte:
              'In the Chatvardage server, “#announcements” is reserved for posts from the team. “#general” is open to everyone.',
          },
          { type: 'h3', texte: 'Direct messages, groups and search' },
          {
            type: 'p',
            texte:
              'Choose “New direct message”, search for a username with at least two characters, then select the person you want to talk to, or create a private group. The padlock next to the message box encrypts the message end to end: only the participants’ devices can read it. Search finds a message across all your channels and conversations.',
          },
          {
            type: 'p',
            texte:
              'Open a channel or a conversation, type your text and send it. Messages arrive in real time and can contain up to 4,000 characters. On your phone, long-press one of your messages to edit it or delete it for everyone.',
          },
          { type: 'h3', texte: 'Voice messages and calls' },
          {
            type: 'p',
            texte:
              'The microphone in the message box records a voice message of up to 30 seconds. “Transcribe” turns it into text; for an encrypted voice message, Chatvardage asks for your consent first, because the audio is then sent to the server.',
          },
          {
            type: 'p',
            texte:
              'A voice channel hosts end-to-end encrypted audio and video calls, with screen sharing on desktop and in the Android app, and camera filters.',
          },
          { type: 'h3', texte: 'Conversation theme' },
          {
            type: 'p',
            texte:
              'In a direct message or a group, the “Conversation theme” button in the header picks a palette, custom colors or a background photo. In “Photo framing”, drag the photo to place it and zoom with the mouse wheel on a computer or by pinching on a phone; “Re-center” puts it back in the middle. With a photo, the “Transparent” card shows it without a color overlay. Every member sees this theme, and it updates live for them; “Default (app theme)” removes everything: colors, photo and framing.',
          },
          { type: 'h3', texte: 'Reply to a message' },
          {
            type: 'p',
            texte:
              'On desktop, hover over the message, then click “Reply”: a preview of the reply appears above the message box, and the cross cancels it without erasing your text. On your phone, swipe someone else’s message to the right (your own to the left), or choose “Reply” in the long-press menu.',
          },
          {
            type: 'p',
            texte:
              'Your message shows the author and an excerpt of the original message. If the original is deleted, the reply says so without showing its content.',
          },
          { type: 'h3', texte: 'React with an emoji' },
          {
            type: 'p',
            texte:
              'Each person has a single reaction per message: choosing another one replaces the previous one, and choosing the same one again removes it. On desktop, double-click a message to add or remove ❤️, or open the emoji picker from the message’s action bar. On your phone, double-tap a message for ❤️, or long-press to choose an emoji from the bar or from the full picker.',
          },
          {
            type: 'p',
            texte:
              'Reactions appear under the message with their count. Tap them to open the “Reactions” panel: it lists who reacted and lets you remove yours.',
          },
        ],
      },
      {
        id: 'autorisations',
        sommaire: 'Permissions and roles',
        titre: 'Permissions and roles',
        blocs: [
          {
            type: 'p',
            texte:
              'Allow notifications if you want to receive alerts. Also check your device’s notification settings and its “Do Not Disturb” mode. Unread message badges stay visible in the app.',
          },
          {
            type: 'p',
            texte:
              'Chatvardage asks for access to the microphone for voice messages and calls, and to the camera for video, only when you use them. It never asks for your location. The photo gallery is used only when you choose a photo.',
          },
          {
            type: 'p',
            texte:
              'Each server has its own roles, as on Discord. People with the permission create roles with a name, a color and permissions, then give them to members. Permissions from several roles add up, and you can only manage roles placed below your own.',
          },
          {
            type: 'roles',
            items: [
              {
                terme: '@everyone',
                definition: 'Read and write, edit or delete their own messages, leave the server.',
              },
              {
                terme: 'Moderator',
                definition:
                  'Created with every server: manage channels, invite, kick or ban a lower-ranked member and delete other people’s messages.',
              },
              {
                terme: 'Custom roles',
                definition: 'The permissions chosen by the person who creates them.',
              },
              {
                terme: 'Owner',
                definition:
                  'All permissions; always keeps the Moderator role. You get this role by creating a server.',
              },
              {
                terme: 'Administrator',
                definition: 'Member of the team responsible for Chatvardage.',
              },
            ],
          },
        ],
      },
      {
        id: 'assistant',
        sommaire: 'Connect an AI assistant',
        titre: 'Connect an AI assistant',
        blocs: [
          {
            type: 'p',
            texte:
              'On desktop, an AI assistant (Claude Desktop, Claude Code, Cursor, VS Code or any MCP client) can view and manage the roles of your servers on your behalf. The installed app includes everything it needs: nothing else to download.',
          },
          {
            type: 'ol',
            items: [
              'Open your profile, **AI assistant** section, enter your password and choose **Connect an assistant**.',
              'For Claude Desktop, choose **Add to Claude Desktop**, then restart Claude Desktop.',
              'For another assistant, choose **Copy the configuration** and paste it into its MCP servers, then restart that assistant so it loads Chatvardage.',
            ],
          },
          {
            type: 'p',
            texte:
              'The assistant acts with your permissions, never more. **Disconnect the assistant** ends its session at any time.',
          },
        ],
      },
      {
        id: 'limites',
        sommaire: 'Before you start',
        titre: 'Before you start',
        blocs: [
          {
            type: 'ul',
            items: [
              'The app is in testing: bugs and slowdowns are possible. Do not share sensitive or confidential information in it.',
              'An Internet connection is required. Drafts are kept in memory as long as the app is open.',
              'On Android, allow system notifications to be alerted even when the app is closed.',
              'Updates are manual. Android is distributed as an APK, outside the Play Store; desktop builds are not signed.',
              'No installable iOS app is distributed for the moment.',
            ],
          },
        ],
      },
      {
        id: 'questions',
        sommaire: 'Frequently asked questions',
        titre: 'Frequently asked questions',
        blocs: [
          {
            type: 'faq',
            items: [
              {
                question: 'The site or the app does not work on my Wi-Fi',
                reponse:
                  'Some school or work networks filter recently registered domains. Try mobile data. If that works, ask the network administrator to allow chatvardage.xyz and api.chatvardage.xyz. Also check the spelling: “chatvardage” starts with “chat”.',
              },
              {
                question: '“Couldn’t reach the server”',
                reponse:
                  'Check your connection and try again. If the problem persists, write to us with the date and time. If you send too many messages quickly, wait a moment before trying again.',
              },
              {
                question: 'I forgot my password',
                reponse:
                  'Tap “Forgot password?” on the sign-in screen and follow the link sent to your email. If it does not arrive within a few minutes, write to us at chatvardage@outlook.com. Never send us your password.',
              },
              {
                question: 'How do I find my version?',
                reponse:
                  'On Android: device Settings → Apps → Chatvardage. On Windows: Settings → Apps → Installed apps. On macOS: Applications → Chatvardage → Get Info. On Linux, check the name of the AppImage. Compare this version with the one on your download card.',
              },
            ],
          },
        ],
      },
      {
        id: 'contact',
        sommaire: 'Report a problem',
        titre: 'A problem? Contact us.',
        blocs: [
          {
            type: 'p',
            texte:
              'Write to chatvardage@outlook.com. Tell us what you were trying to do, what happened, the date and time, your device and your version of Chatvardage.',
          },
          {
            type: 'p',
            texte:
              'Add the steps to reproduce the problem and, if possible, a screenshot with private information hidden. Never send your password.',
          },
        ],
      },
    ],
  },
};

export default en;
