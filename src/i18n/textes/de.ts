import type { Textes } from '../types';

const de: Textes = {
  pages: {
    titreTelechargement: 'Chatvardage herunterladen',
    descriptionTelechargement:
      'Lade die neueste Version von Chatvardage für Android, Windows, macOS und Linux herunter.',
    titreGuide: 'Benutzerhandbuch — Chatvardage',
    descriptionGuide:
      'Chatvardage installieren, ein Konto erstellen, Nachrichten austauschen und das Team kontaktieren.',
  },
  commun: {
    allerAuContenu: 'Zum Inhalt springen',
    navigation: 'Hauptnavigation',
    ouvrirNavigateur: 'Im Browser öffnen',
    telechargements: 'Downloads',
    guide: 'Benutzerhandbuch',
    langue: 'Sprache',
    demo: 'Demomodus (nur in der Entwicklung): Versionen, Größen und Prüfsummen sind fiktiv. Die Download-Schaltflächen laden nichts herunter.',
  },
  pied: {
    probleme: 'Ein Problem mit Chatvardage? Schreib uns an {courriel}.',
    consulterGuide: 'Benutzerhandbuch ansehen',
    miseAJour: 'Versionsliste aktualisiert am {date}.',
  },
  accueil: {
    titre: 'Chatvardage – der Chat, der dich überallhin begleitet',
    chapeau: 'Lade die neueste Version von Chatvardage für dein Gerät herunter.',
    versionDetectee: 'Version {version}, für dein Gerät erkannt.',
    bientot: 'Diese Version kommt bald.',
    indisponible:
      'Chatvardage ist für {plateforme} noch nicht verfügbar. Die anderen Plattformen findest du unten.',
    points: [
      'Kanäle, Sprach- und Videoanrufe sowie verschlüsselte Direktnachrichten zum Chatten im Team.',
      'Das gleiche Erlebnis am Computer, auf dem Handy und im Browser, in 15 Sprachen.',
      'Siebenundzwanzig Farbpaletten, hell oder dunkel, oder deine eigenen Farben.',
    ],
  },
  liste: {
    chargement: 'Versionen werden geladen…',
    erreur:
      'Die Versionsliste konnte nicht geladen werden. Lade die Seite neu oder versuch es später noch einmal.',
    aucune: 'Derzeit ist keine Version verfügbar.',
  },
  carte: {
    recommande: 'Empfohlen für dein Gerät',
    version: 'Version',
    publiee: 'Veröffentlicht am',
    architecture: 'Architektur',
    taille: 'Größe',
    versionMinimale: 'Mindestversion',
    empreinte: 'SHA-256-Prüfsumme:',
    instructions: 'Installationsanleitung',
    aSavoir: 'Gut zu wissen',
  },
  boutons: {
    telecharger: 'Chatvardage {version} für {plateforme} herunterladen',
    telechargerVersion: 'Version {version} herunterladen',
    pourPlateforme: '{plateforme}: {action}',
    bientotSur: 'Bald verfügbar für {plateforme}',
  },
  installation: {
    'Télécharger le fichier APK depuis cette page.':
      'Lade die APK-Datei von dieser Seite herunter.',
    'Ouvrir le fichier téléchargé. Si Android le demande, autoriser l’installation depuis des sources inconnues pour ton navigateur (Paramètres > Applications > Accès spécial > Installer des applications inconnues).':
      'Öffne die heruntergeladene Datei. Wenn Android danach fragt, erlaube deinem Browser die Installation aus unbekannten Quellen (Einstellungen > Apps > Spezieller App-Zugriff > Unbekannte Apps installieren).',
    'Si Play Protect affiche un avertissement, choisir « Plus de détails » puis « Installer quand même ».':
      'Wenn Play Protect eine Warnung anzeigt, wähle „Weitere Details“ und dann „Trotzdem installieren“.',
    'Confirmer l’installation, puis ouvrir Chatvardage et se connecter.':
      'Bestätige die Installation, öffne dann Chatvardage und melde dich an.',
    'Cet APK est distribué hors du Play Store : Play Protect peut afficher un avertissement lors de l’installation.':
      'Diese APK wird außerhalb des Play Store verteilt: Play Protect kann bei der Installation eine Warnung anzeigen.',
    'Les mises à jour ne sont pas automatiques : revenir sur cette page pour obtenir une nouvelle version.':
      'Updates erfolgen nicht automatisch: Komm auf diese Seite zurück, um eine neue Version zu erhalten.',
    'Télécharger l’installateur (.exe).': 'Lade das Installationsprogramm (.exe) herunter.',
    'Double-cliquer sur le fichier et suivre l’assistant d’installation.':
      'Doppelklicke auf die Datei und folge dem Installationsassistenten.',
    'Lancer Chatvardage depuis le menu Démarrer.': 'Starte Chatvardage über das Startmenü.',
    'Si l’installateur n’est pas signé, Windows SmartScreen peut afficher « Windows a protégé votre ordinateur » : cliquer sur « Informations complémentaires » puis « Exécuter quand même ».':
      'Wenn das Installationsprogramm nicht signiert ist, zeigt Windows SmartScreen möglicherweise „Der Computer wurde durch Windows geschützt“ an: Klicke auf „Weitere Informationen“ und dann auf „Trotzdem ausführen“.',
    'Télécharger l’image disque (.dmg).': 'Lade das Festplattenimage (.dmg) herunter.',
    'Ouvrir le fichier et glisser Chatvardage dans le dossier Applications.':
      'Öffne die Datei und ziehe Chatvardage in den Ordner „Programme“.',
    'Lancer Chatvardage depuis le dossier Applications.':
      'Starte Chatvardage aus dem Ordner „Programme“.',
    'Si l’application n’est pas notarisée, Gatekeeper bloque le premier lancement : faire un clic droit sur l’application, choisir « Ouvrir », puis confirmer « Ouvrir ». Autre option : Réglages Système > Confidentialité et sécurité > « Ouvrir quand même ».':
      'Wenn die App nicht notarisiert ist, blockiert Gatekeeper den ersten Start: Klicke mit der rechten Maustaste auf die App, wähle „Öffnen“ und bestätige mit „Öffnen“. Alternativ: Systemeinstellungen > Datenschutz & Sicherheit > „Dennoch öffnen“.',
    'Cette build arm64 exige un Mac Apple Silicon (puce M). Aucune build pour Mac Intel n’est distribuée.':
      'Dieser arm64-Build erfordert einen Mac mit Apple Silicon (M-Chip). Für Intel-Macs wird kein Build angeboten.',
    'Télécharger le fichier AppImage.': 'Lade die AppImage-Datei herunter.',
    'Le rendre exécutable : chmod +x Chatvardage-*.AppImage':
      'Mach sie ausführbar: chmod +x Chatvardage-*.AppImage',
    'Le lancer : ./Chatvardage-*.AppImage': 'Starte sie: ./Chatvardage-*.AppImage',
    'Certaines distributions exigent FUSE pour exécuter un AppImage (paquet libfuse2 sur Ubuntu 22.04 et plus récent).':
      'Manche Distributionen benötigen FUSE, um ein AppImage auszuführen (Paket libfuse2 unter Ubuntu 22.04 und neuer).',
    'Chatvardage ne s’installe pas directement depuis un fichier sur iPhone et iPad : il faudra passer par l’App Store ou par TestFlight.':
      'Chatvardage lässt sich auf iPhone und iPad nicht direkt aus einer Datei installieren: Die Installation erfolgt über den App Store oder über TestFlight.',
    'Pour TestFlight : installer l’app TestFlight depuis l’App Store.':
      'Für TestFlight: Installiere die TestFlight-App aus dem App Store.',
    'Ouvrir ensuite le lien d’invitation Chatvardage sur ton appareil, puis toucher « Accepter » et « Installer » dans TestFlight.':
      'Öffne dann den Chatvardage-Einladungslink auf deinem Gerät und tippe in TestFlight auf „Akzeptieren“ und „Installieren“.',
    'Aucune version iOS n’est publiée pour le moment.':
      'Derzeit ist keine iOS-Version veröffentlicht.',
    'Une version de test TestFlight expire après 90 jours : il faudra la mettre à jour depuis TestFlight.':
      'Eine TestFlight-Testversion läuft nach 90 Tagen ab: Du musst sie dann über TestFlight aktualisieren.',
    'Vérifier l’architecture (Apple Silicon ou Intel) indiquée sur la carte avant de télécharger.':
      'Prüfe vor dem Herunterladen die auf der Karte angegebene Architektur (Apple Silicon oder Intel).',
  },
  guide: {
    titre: 'Benutzerhandbuch',
    chapeau:
      'Von der Installation bis zur ersten Nachricht: alles, um Chatvardage auf dem Handy, am Computer oder im Browser zu nutzen.',
    bouton: 'Chatvardage herunterladen',
    sommaire: 'Inhalt des Handbuchs',
    carte: 'Installation unter {plateforme}',
    version: 'Version {version}',
    bientot: 'Bald verfügbar',
    erreur:
      'Die Versionen sind vorübergehend nicht erreichbar. Versuch es über die Download-Seite erneut.',
    sections: [
      {
        id: 'installation',
        sommaire: 'Installieren und aktualisieren',
        titre: 'Installieren und aktualisieren',
        blocs: [
          {
            type: 'p',
            texte:
              'Wähle deine Plattform auf der Download-Seite. Die Karte zeigt Version, Architektur, Größe und SHA-256-Prüfsumme der Datei. Ohne etwas zu installieren, kannst du Chatvardage auch im Browser öffnen.',
          },
          { type: 'versions' },
          {
            type: 'p',
            texte:
              'Zum Aktualisieren installierst du die neue Datei einfach über die alte Version, ohne sie zu deinstallieren. Unter macOS ersetzt du die App im Ordner „Programme“, unter Linux das AppImage. Deine Konten und Nachrichten bleiben auf dem Server. Wenn du die App deinstallierst, wird deine lokale Sitzung gelöscht: Du musst dich dann erneut anmelden.',
          },
        ],
      },
      {
        id: 'compte',
        sommaire: 'Konto erstellen',
        titre: 'Konto erstellen und anmelden',
        blocs: [
          {
            type: 'ol',
            items: [
              'Öffne Chatvardage und wähle „Konto erstellen“.',
              'Gib einen Benutzernamen mit 3 bis 20 Zeichen (Buchstaben, Ziffern, Bindestrich oder Unterstrich), deine E-Mail-Adresse und ein Passwort mit 8 bis 128 Zeichen ein, das Buchstaben und mindestens eine Ziffer oder ein Sonderzeichen enthält. Bestätige das Passwort.',
              'Tippe auf „Konto anlegen“, öffne den Bestätigungslink aus der E-Mail und melde dich dann mit deinem Benutzernamen oder deiner E-Mail und deinem Passwort an. Für ein Konto brauchst du keine Einladung.',
            ],
          },
          {
            type: 'p',
            texte:
              'Dasselbe Konto funktioniert auf dem Handy, am Computer und im Browser. Im Profil kannst du deinen Spitznamen, dein Foto, dein Passwort, die Sprache (15 Sprachen) und das Erscheinungsbild ändern, dich abmelden oder dein Konto löschen.',
          },
          {
            type: 'p',
            texte:
              'Wenn deine Sitzung abläuft, melde dich erneut an. Nach zu vielen Anmeldeversuchen warte einen Moment, bevor du es noch einmal versuchst.',
          },
        ],
      },
      {
        id: 'messages',
        sommaire: 'Nachrichten austauschen',
        titre: 'Nachrichten austauschen',
        blocs: [
          { type: 'h3', texte: 'Server und Kanäle' },
          {
            type: 'p',
            texte:
              'Ein Server bringt Menschen zusammen und enthält Text- und Sprachkanäle. Entdecke öffentliche Server oder erstelle deinen eigenen. Einem privaten Server trittst du per Einladung bei: Nimm sie in deinen offenen Einladungen an.',
          },
          {
            type: 'p',
            texte:
              'Auf dem Server Chatvardage ist „#ankündigungen“ den Beiträgen des Teams vorbehalten. „#allgemein“ steht allen offen.',
          },
          { type: 'h3', texte: 'Direktnachrichten, Gruppen und Suche' },
          {
            type: 'p',
            texte:
              'Wähle „Neue Direktnachricht“, suche mit mindestens zwei Zeichen nach einem Benutzernamen und wähle dann die Person aus, mit der du schreiben möchtest, oder erstelle eine private Gruppe. Das Schloss neben dem Eingabefeld verschlüsselt die Nachricht Ende-zu-Ende: Nur die Geräte der Teilnehmenden können sie lesen. Die Suche findet eine Nachricht in all deinen Kanälen und Unterhaltungen.',
          },
          {
            type: 'p',
            texte:
              'Öffne einen Kanal oder eine Unterhaltung, gib deinen Text ein und sende ihn. Nachrichten kommen in Echtzeit an und können bis zu 4.000 Zeichen lang sein. Auf dem Handy hältst du eine deiner Nachrichten gedrückt, um sie zu bearbeiten oder für alle zu löschen.',
          },
          { type: 'h3', texte: 'Sprachnachrichten und Anrufe' },
          {
            type: 'p',
            texte:
              'Mit dem Mikrofon im Eingabefeld nimmst du eine Sprachnachricht von höchstens 30 Sekunden auf. „Transkribieren“ wandelt sie in Text um; bei einer verschlüsselten Sprachnachricht fragt Chatvardage vorher nach deiner Zustimmung, da die Aufnahme dann an den Server gesendet wird.',
          },
          {
            type: 'p',
            texte:
              'In einem Sprachkanal führst du Ende-zu-Ende-verschlüsselte Audio- und Videoanrufe, mit Bildschirmfreigabe am Computer und in der Android-App sowie Kamerafiltern.',
          },
          { type: 'h3', texte: 'Design der Unterhaltung' },
          {
            type: 'p',
            texte:
              'In einer Direktnachricht oder Gruppe wählst du mit der Schaltfläche „Design der Unterhaltung“ in der Kopfzeile eine Palette, eigene Farben oder ein Hintergrundfoto. Unter „Bildausschnitt“ ziehst du das Foto an die gewünschte Stelle und zoomst am Computer mit dem Mausrad oder am Handy mit zwei Fingern; „Zentrieren“ setzt es wieder in die Mitte. Mit einem Foto zeigt die Karte „Transparent“ es ohne Farbschleier. Alle Mitglieder sehen dieses Design, und es ändert sich bei ihnen sofort; „Standard (Design der App)“ entfernt alles: Farben, Foto und Bildausschnitt.',
          },
          { type: 'h3', texte: 'Auf eine Nachricht antworten' },
          {
            type: 'p',
            texte:
              'Am Computer fährst du mit der Maus über die Nachricht und klickst auf „Antworten“: Die Vorschau der Antwort erscheint über dem Eingabefeld, und das Kreuz bricht sie ab, ohne deinen Text zu löschen. Auf dem Handy wischst du die Nachricht einer anderen Person nach rechts (deine eigene nach links) oder wählst „Antworten“ im Menü, das beim langen Drücken erscheint.',
          },
          {
            type: 'p',
            texte:
              'Deine Nachricht zeigt den Absender und einen Auszug der ursprünglichen Nachricht. Wird diese gelöscht, weist die Antwort darauf hin, ohne ihren Inhalt anzuzeigen.',
          },
          { type: 'h3', texte: 'Mit einem Emoji reagieren' },
          {
            type: 'p',
            texte:
              'Jede Person hat eine Reaktion pro Nachricht: Wählst du eine andere, ersetzt sie die vorherige, und wählst du dieselbe noch einmal, wird sie entfernt. Am Computer doppelklickst du auf eine Nachricht, um ❤️ hinzuzufügen oder zu entfernen, oder öffnest die Emoji-Auswahl über die Aktionsleiste der Nachricht. Auf dem Handy tippst du zweimal auf eine Nachricht für ❤️ oder hältst sie gedrückt, um ein Emoji aus der Leiste oder der vollständigen Auswahl zu wählen.',
          },
          {
            type: 'p',
            texte:
              'Reaktionen erscheinen mit ihrer Anzahl unter der Nachricht. Tippe darauf, um das Feld „Reaktionen“ zu öffnen: Es listet die Personen auf und lässt dich deine eigene Reaktion entfernen.',
          },
        ],
      },
      {
        id: 'autorisations',
        sommaire: 'Berechtigungen und Rollen',
        titre: 'Berechtigungen und Rollen',
        blocs: [
          {
            type: 'p',
            texte:
              'Erlaube Benachrichtigungen, wenn du Hinweise erhalten möchtest. Prüfe auch die Benachrichtigungseinstellungen deines Geräts und den Modus „Nicht stören“. Die Markierungen für ungelesene Nachrichten bleiben in der App sichtbar.',
          },
          {
            type: 'p',
            texte:
              'Chatvardage fragt nur dann nach Zugriff auf das Mikrofon (für Sprachnachrichten und Anrufe) und auf die Kamera (für Video), wenn du sie verwendest. Nach deinem Standort fragt die App nie. Die Galerie wird nur verwendet, wenn du ein Foto auswählst.',
          },
          {
            type: 'p',
            texte:
              'Jeder Server hat eigene Rollen, wie bei Discord. Wer die Berechtigung dazu hat, erstellt Rollen mit Namen, Farbe und Berechtigungen und vergibt sie an Mitglieder. Die Berechtigungen mehrerer Rollen addieren sich, und du kannst nur Rollen verwalten, die unter deiner eigenen stehen.',
          },
          {
            type: 'roles',
            items: [
              {
                terme: '@everyone',
                definition:
                  'Lesen und schreiben, eigene Nachrichten bearbeiten oder löschen, den Server verlassen.',
              },
              {
                terme: 'Moderator',
                definition:
                  'Wird mit jedem Server erstellt: Kanäle verwalten, einladen, rangniedrigere Mitglieder entfernen oder sperren und Nachrichten anderer Personen löschen.',
              },
              {
                terme: 'Erstellte Rollen',
                definition: 'Die Berechtigungen, die die erstellende Person auswählt.',
              },
              {
                terme: 'Eigentümer',
                definition:
                  'Alle Berechtigungen; behält immer die Rolle Moderator. Du erhältst diese Rolle, wenn du einen Server erstellst.',
              },
              {
                terme: 'Administrator',
                definition: 'Mitglied des Teams, das Chatvardage betreut.',
              },
            ],
          },
        ],
      },
      {
        id: 'assistant',
        sommaire: 'KI-Assistenten verbinden',
        titre: 'KI-Assistenten verbinden',
        blocs: [
          {
            type: 'p',
            texte:
              'Am Computer kann ein KI-Assistent (Claude Desktop, Claude Code, Cursor, VS Code oder jeder MCP-Client) die Rollen deiner Server in deinem Namen ansehen und verwalten. Die installierte App enthält alles Nötige: Du musst nichts weiter herunterladen.',
          },
          {
            type: 'ol',
            items: [
              'Öffne in deinem Profil den Bereich **KI-Assistent**, gib dein Passwort ein und wähle **Assistenten verbinden**.',
              'Für Claude Desktop wählst du **Zu Claude Desktop hinzufügen** und startest Claude Desktop dann neu.',
              'Für einen anderen Assistenten wählst du **Konfiguration kopieren**, fügst sie bei seinen MCP-Servern ein und startest den Assistenten neu, damit er Chatvardage lädt.',
            ],
          },
          {
            type: 'p',
            texte:
              'Der Assistent handelt mit deinen Berechtigungen, nie mit mehr. **Assistenten trennen** beendet seine Sitzung jederzeit.',
          },
        ],
      },
      {
        id: 'limites',
        sommaire: 'Bevor du loslegst',
        titre: 'Bevor du loslegst',
        blocs: [
          {
            type: 'ul',
            items: [
              'Die App befindet sich in der Testphase: Fehler und Verzögerungen sind möglich. Teile dort keine sensiblen oder vertraulichen Informationen.',
              'Eine Internetverbindung ist erforderlich. Entwürfe bleiben erhalten, solange die App geöffnet ist.',
              'Erlaube unter Android die Systembenachrichtigungen, damit du auch bei geschlossener App benachrichtigt wirst.',
              'Updates erfolgen manuell. Android wird als APK außerhalb des Play Store verteilt; die Desktop-Builds sind nicht signiert.',
              'Derzeit wird keine installierbare iOS-App angeboten.',
            ],
          },
        ],
      },
      {
        id: 'questions',
        sommaire: 'Häufige Fragen',
        titre: 'Häufige Fragen',
        blocs: [
          {
            type: 'faq',
            items: [
              {
                question: 'Die Website oder die App funktioniert in meinem WLAN nicht',
                reponse:
                  'Manche Schul- oder Firmennetzwerke filtern neue Domains. Probier es mit mobilen Daten. Wenn es damit funktioniert, bitte den Netzwerkadministrator, chatvardage.xyz und api.chatvardage.xyz freizugeben. Prüfe auch die Schreibweise: „chatvardage“ beginnt mit „chat“.',
              },
              {
                question: '„Der Server ist gerade nicht erreichbar“',
                reponse:
                  'Prüfe deine Verbindung und versuch es erneut. Wenn das Problem bestehen bleibt, schreib uns und gib Datum und Uhrzeit an. Wenn du sehr schnell viele Nachrichten sendest, warte kurz, bevor du weitermachst.',
              },
              {
                question: 'Ich habe mein Passwort vergessen',
                reponse:
                  'Tippe auf dem Anmeldebildschirm auf „Passwort vergessen?“ und folge dem Link aus der E-Mail. Wenn sie nach einigen Minuten nicht angekommen ist, schreib uns an chatvardage@outlook.com. Schick uns niemals dein Passwort.',
              },
              {
                question: 'Wie finde ich meine Version heraus?',
                reponse:
                  'Unter Android: Geräteeinstellungen → Apps → Chatvardage. Unter Windows: Einstellungen → Installierte Apps. Unter macOS: Programme → Chatvardage → Informationen. Unter Linux steht sie im Namen des AppImage. Vergleiche diese Version mit der auf deiner Download-Karte.',
              },
            ],
          },
        ],
      },
      {
        id: 'contact',
        sommaire: 'Problem melden',
        titre: 'Ein Problem? Schreib uns.',
        blocs: [
          {
            type: 'p',
            texte:
              'Schreib an chatvardage@outlook.com. Gib an, was du tun wolltest, was passiert ist, Datum und Uhrzeit, dein Gerät und die Chatvardage-Version.',
          },
          {
            type: 'p',
            texte:
              'Füge die Schritte hinzu, mit denen sich das Problem nachstellen lässt, und wenn möglich einen Screenshot, auf dem private Informationen unkenntlich gemacht sind. Gib niemals dein Passwort weiter.',
          },
        ],
      },
    ],
  },
};

export default de;
