import type { Textes } from '../types';

const nl: Textes = {
  pages: {
    titreTelechargement: 'Chatvardage downloaden',
    descriptionTelechargement:
      'Download de nieuwste versie van Chatvardage voor Android, Windows, macOS en Linux.',
    titreGuide: 'Gebruikershandleiding — Chatvardage',
    descriptionGuide:
      'Chatvardage installeren, een account aanmaken, berichten uitwisselen en contact opnemen met het team.',
  },
  commun: {
    allerAuContenu: 'Naar de inhoud',
    navigation: 'Hoofdnavigatie',
    ouvrirNavigateur: 'Openen in de browser',
    telechargements: 'Downloads',
    guide: 'Gebruikershandleiding',
    langue: 'Taal',
    demo: 'Demomodus (alleen tijdens ontwikkeling): versies, groottes en hashes zijn fictief. De downloadknoppen downloaden niets.',
  },
  pied: {
    probleme: 'Een probleem met Chatvardage? Mail ons op {courriel}.',
    consulterGuide: 'Gebruikershandleiding bekijken',
    miseAJour: 'Versielijst bijgewerkt op {date}.',
  },
  accueil: {
    titre: 'Chatvardage, de chat die overal met je meegaat',
    chapeau: 'Download de nieuwste versie van Chatvardage voor jouw apparaat.',
    versionDetectee: 'Versie {version}, gedetecteerd voor jouw apparaat.',
    bientot: 'Deze versie komt binnenkort.',
    indisponible:
      'Chatvardage is nog niet beschikbaar voor {plateforme}. De andere platforms staan hieronder.',
    points: [
      'Kanalen, spraak- en videogesprekken en versleutelde privéberichten om samen te chatten.',
      'Dezelfde ervaring op de computer, op je telefoon en in de browser, in 15 talen.',
      'Zevenentwintig kleurenpaletten, licht of donker, of je eigen kleuren.',
    ],
  },
  liste: {
    chargement: 'Versies laden…',
    erreur:
      'De versielijst kan niet worden geladen. Vernieuw de pagina of probeer het later opnieuw.',
    aucune: 'Er is op dit moment geen versie beschikbaar.',
  },
  carte: {
    recommande: 'Aanbevolen voor jouw apparaat',
    version: 'Versie',
    publiee: 'Gepubliceerd op',
    architecture: 'Architectuur',
    taille: 'Grootte',
    versionMinimale: 'Minimale versie',
    empreinte: 'SHA-256-hash:',
    instructions: 'Installatie-instructies',
    aSavoir: 'Goed om te weten',
  },
  boutons: {
    telecharger: 'Chatvardage {version} downloaden voor {plateforme}',
    telechargerVersion: 'Versie {version} downloaden',
    pourPlateforme: '{action} voor {plateforme}',
    bientotSur: 'Binnenkort beschikbaar voor {plateforme}',
  },
  installation: {
    'Télécharger le fichier APK depuis cette page.': 'Download het APK-bestand via deze pagina.',
    'Ouvrir le fichier téléchargé. Si Android le demande, autoriser l’installation depuis des sources inconnues pour ton navigateur (Paramètres > Applications > Accès spécial > Installer des applications inconnues).':
      'Open het gedownloade bestand. Als Android erom vraagt, sta dan installatie uit onbekende bronnen toe voor je browser (Instellingen > Apps > Speciale app-toegang > Onbekende apps installeren).',
    'Si Play Protect affiche un avertissement, choisir « Plus de détails » puis « Installer quand même ».':
      'Als Play Protect een waarschuwing toont, kies dan “Meer details” en daarna “Toch installeren”.',
    'Confirmer l’installation, puis ouvrir Chatvardage et se connecter.':
      'Bevestig de installatie, open daarna Chatvardage en log in.',
    'Cet APK est distribué hors du Play Store : Play Protect peut afficher un avertissement lors de l’installation.':
      'Deze APK wordt buiten de Play Store verspreid: Play Protect kan tijdens de installatie een waarschuwing tonen.',
    'Les mises à jour ne sont pas automatiques : revenir sur cette page pour obtenir une nouvelle version.':
      'Updates gaan niet automatisch: kom terug naar deze pagina voor een nieuwe versie.',
    'Télécharger l’installateur (.exe).': 'Download het installatieprogramma (.exe).',
    'Double-cliquer sur le fichier et suivre l’assistant d’installation.':
      'Dubbelklik op het bestand en volg de installatiewizard.',
    'Lancer Chatvardage depuis le menu Démarrer.': 'Start Chatvardage via het menu Start.',
    'Si l’installateur n’est pas signé, Windows SmartScreen peut afficher « Windows a protégé votre ordinateur » : cliquer sur « Informations complémentaires » puis « Exécuter quand même ».':
      'Als het installatieprogramma niet ondertekend is, kan Windows SmartScreen “Uw pc is door Windows beveiligd” tonen: klik op “Meer informatie” en daarna op “Toch uitvoeren”.',
    'Télécharger l’image disque (.dmg).': 'Download de schijfkopie (.dmg).',
    'Ouvrir le fichier et glisser Chatvardage dans le dossier Applications.':
      'Open het bestand en sleep Chatvardage naar de map Programma’s.',
    'Lancer Chatvardage depuis le dossier Applications.':
      'Start Chatvardage vanuit de map Programma’s.',
    'Si l’application n’est pas notarisée, Gatekeeper bloque le premier lancement : faire un clic droit sur l’application, choisir « Ouvrir », puis confirmer « Ouvrir ». Autre option : Réglages Système > Confidentialité et sécurité > « Ouvrir quand même ».':
      'Als de app niet genotariseerd is, blokkeert Gatekeeper de eerste start: klik met de rechtermuisknop op de app, kies “Open” en bevestig met “Open”. Andere mogelijkheid: Systeeminstellingen > Privacy en beveiliging > “Open toch”.',
    'Cette build arm64 exige un Mac Apple Silicon (puce M). Aucune build pour Mac Intel n’est distribuée.':
      'Deze arm64-build vereist een Mac met Apple Silicon (M-chip). Er wordt geen build voor Intel-Macs verspreid.',
    'Télécharger le fichier AppImage.': 'Download het AppImage-bestand.',
    'Le rendre exécutable : chmod +x Chatvardage-*.AppImage':
      'Maak het uitvoerbaar: chmod +x Chatvardage-*.AppImage',
    'Le lancer : ./Chatvardage-*.AppImage': 'Start het: ./Chatvardage-*.AppImage',
    'Certaines distributions exigent FUSE pour exécuter un AppImage (paquet libfuse2 sur Ubuntu 22.04 et plus récent).':
      'Sommige distributies hebben FUSE nodig om een AppImage uit te voeren (pakket libfuse2 op Ubuntu 22.04 en nieuwer).',
    'Chatvardage ne s’installe pas directement depuis un fichier sur iPhone et iPad : il faudra passer par l’App Store ou par TestFlight.':
      'Chatvardage kan op iPhone en iPad niet rechtstreeks vanuit een bestand worden geïnstalleerd: dat gaat via de App Store of via TestFlight.',
    'Pour TestFlight : installer l’app TestFlight depuis l’App Store.':
      'Voor TestFlight: installeer de TestFlight-app uit de App Store.',
    'Ouvrir ensuite le lien d’invitation Chatvardage sur ton appareil, puis toucher « Accepter » et « Installer » dans TestFlight.':
      'Open daarna de Chatvardage-uitnodigingslink op je apparaat en tik in TestFlight op “Accepteer” en “Installeer”.',
    'Aucune version iOS n’est publiée pour le moment.':
      'Er is op dit moment geen iOS-versie gepubliceerd.',
    'Une version de test TestFlight expire après 90 jours : il faudra la mettre à jour depuis TestFlight.':
      'Een TestFlight-testversie verloopt na 90 dagen: je moet hem dan bijwerken via TestFlight.',
    'Vérifier l’architecture (Apple Silicon ou Intel) indiquée sur la carte avant de télécharger.':
      'Controleer vóór het downloaden de architectuur (Apple Silicon of Intel) die op de kaart staat.',
  },
  guide: {
    titre: 'Gebruikershandleiding',
    chapeau:
      'Van de installatie tot je eerste bericht: alles om Chatvardage te gebruiken op je telefoon, je computer of in de browser.',
    bouton: 'Chatvardage downloaden',
    sommaire: 'Inhoud van de handleiding',
    carte: 'Installatie op {plateforme}',
    version: 'Versie {version}',
    bientot: 'Binnenkort beschikbaar',
    erreur: 'De versies zijn tijdelijk niet bereikbaar. Probeer het opnieuw via de downloadpagina.',
    sections: [
      {
        id: 'installation',
        sommaire: 'Installeren en bijwerken',
        titre: 'Installeren en bijwerken',
        blocs: [
          {
            type: 'p',
            texte:
              'Kies je platform op de downloadpagina. De kaart toont de versie, de architectuur, de grootte en de SHA-256-hash van het bestand. Zonder iets te installeren kun je Chatvardage ook in de browser openen.',
          },
          { type: 'versions' },
          {
            type: 'p',
            texte:
              'Om bij te werken installeer je het nieuwe bestand over de oude versie heen, zonder die eerst te verwijderen. Op macOS vervang je de app in de map Programma’s; op Linux vervang je de AppImage. Je accounts en berichten blijven op de server. Als je de app verwijdert, wordt je lokale sessie gewist: je moet dan opnieuw inloggen.',
          },
        ],
      },
      {
        id: 'compte',
        sommaire: 'Account aanmaken',
        titre: 'Account aanmaken en inloggen',
        blocs: [
          {
            type: 'ol',
            items: [
              'Open Chatvardage en kies “Account aanmaken”.',
              'Vul een gebruikersnaam van 3 tot 20 tekens in (letters, cijfers, koppelteken of underscore), je e-mailadres en een wachtwoord van 8 tot 128 tekens, met letters en minstens één cijfer of symbool. Bevestig het wachtwoord.',
              'Kies “Account maken”, open de bevestigingslink die je per e-mail ontvangt en log daarna in met je gebruikersnaam of e-mailadres en je wachtwoord. Je hebt geen uitnodiging nodig om een account aan te maken.',
            ],
          },
          {
            type: 'p',
            texte:
              'Hetzelfde account werkt op je telefoon, op de computer en in de browser. In je profiel kun je je bijnaam, foto, wachtwoord, taal (15 talen) en weergave wijzigen, uitloggen of je account verwijderen.',
          },
          {
            type: 'p',
            texte:
              'Is je sessie verlopen? Log dan opnieuw in. Na te veel inlogpogingen wacht je even voordat je het opnieuw probeert.',
          },
        ],
      },
      {
        id: 'messages',
        sommaire: 'Berichten uitwisselen',
        titre: 'Berichten uitwisselen',
        blocs: [
          { type: 'h3', texte: 'Servers en kanalen' },
          {
            type: 'p',
            texte:
              'Een server brengt mensen samen en bevat tekst- en spraakkanalen. Ontdek openbare servers of maak je eigen server. Bij een privéserver word je lid via een uitnodiging: accepteer die bij je openstaande uitnodigingen.',
          },
          {
            type: 'p',
            texte:
              'Op de server Chatvardage is “#aankondigingen” voorbehouden aan berichten van het team. “#algemeen” staat open voor iedereen.',
          },
          { type: 'h3', texte: 'Privéberichten, groepen en zoeken' },
          {
            type: 'p',
            texte:
              'Kies “Nieuw privébericht”, zoek een gebruikersnaam met minstens twee tekens en selecteer je gesprekspartner, of maak een privégroep. Het hangslot naast het invoerveld versleutelt het bericht end-to-end: alleen de apparaten van de deelnemers kunnen het lezen. Met zoeken vind je een bericht terug in al je kanalen en gesprekken.',
          },
          {
            type: 'p',
            texte:
              'Open een kanaal of gesprek, typ je tekst en verstuur hem. Berichten komen in realtime binnen en kunnen tot 4.000 tekens bevatten. Op je telefoon houd je een van je berichten ingedrukt om het te bewerken of voor iedereen te verwijderen.',
          },
          { type: 'h3', texte: 'Spraakberichten en gesprekken' },
          {
            type: 'p',
            texte:
              'Met de microfoon in het invoerveld neem je een spraakbericht van maximaal 30 seconden op. “Transcriberen” zet het om in tekst; bij een versleuteld spraakbericht vraagt Chatvardage eerst je toestemming, omdat de audio dan naar de server wordt gestuurd.',
          },
          {
            type: 'p',
            texte:
              'In een spraakkanaal voer je end-to-end versleutelde audio- en videogesprekken, met scherm delen op de computer en in de Android-app, en camerafilters.',
          },
          { type: 'h3', texte: 'Thema van het gesprek' },
          {
            type: 'p',
            texte:
              'In een privébericht of groep kies je met de knop “Thema van het gesprek” bovenaan een palet, eigen kleuren of een achtergrondfoto. Bij “Uitsnede van de foto” sleep je de foto op zijn plek en zoom je met het scrollwiel op de computer of door te knijpen op de telefoon; “Centreren” zet hem terug in het midden. Met een foto toont de kaart “Transparant” hem zonder kleurwaas. Alle leden zien dit thema en het verandert bij hen meteen mee; “Standaard (thema van de app)” haalt alles weg: kleuren, foto en uitsnede.',
          },
          { type: 'h3', texte: 'Een bericht beantwoorden' },
          {
            type: 'p',
            texte:
              'Op de computer beweeg je de muis over het bericht en klik je op “Beantwoorden”: een voorbeeld van het antwoord verschijnt boven het invoerveld, en met het kruisje annuleer je het zonder je tekst te wissen. Op je telefoon veeg je het bericht van iemand anders naar rechts (je eigen bericht naar links), of kies je “Beantwoorden” in het menu dat verschijnt als je het bericht ingedrukt houdt.',
          },
          {
            type: 'p',
            texte:
              'Je bericht toont de afzender en een fragment van het oorspronkelijke bericht. Als dat bericht wordt verwijderd, geeft het antwoord dat aan zonder de inhoud te tonen.',
          },
          { type: 'h3', texte: 'Reageren met een emoji' },
          {
            type: 'p',
            texte:
              'Iedereen heeft één reactie per bericht: kies je een andere, dan vervangt die de vorige, en kies je dezelfde opnieuw, dan verdwijnt hij. Op de computer dubbelklik je op een bericht om ❤️ toe te voegen of weg te halen, of open je de emojikiezer via de actiebalk van het bericht. Op je telefoon tik je twee keer op een bericht voor ❤️, of houd je het ingedrukt om een emoji te kiezen in de balk of in de volledige kiezer.',
          },
          {
            type: 'p',
            texte:
              'Reacties verschijnen onder het bericht met hun aantal. Tik erop om het paneel “Reacties” te openen: daar zie je wie er gereageerd heeft en kun je je eigen reactie weghalen.',
          },
        ],
      },
      {
        id: 'autorisations',
        sommaire: 'Toestemmingen en rollen',
        titre: 'Toestemmingen en rollen',
        blocs: [
          {
            type: 'p',
            texte:
              'Sta meldingen toe als je op de hoogte wilt blijven. Controleer ook de meldingsinstellingen van je apparaat en de modus “Niet storen”. De badges voor ongelezen berichten blijven zichtbaar in de app.',
          },
          {
            type: 'p',
            texte:
              'Chatvardage vraagt alleen toegang tot de microfoon (voor spraakberichten en gesprekken) en tot de camera (voor video) wanneer je ze gebruikt. Er wordt nooit om je locatie gevraagd. De galerij wordt alleen gebruikt als je een foto kiest.',
          },
          {
            type: 'p',
            texte:
              'Elke server heeft eigen rollen, net als op Discord. Wie daarvoor het recht heeft, maakt rollen met een naam, een kleur en rechten, en geeft ze aan leden. De rechten van meerdere rollen tellen bij elkaar op, en je kunt alleen rollen beheren die onder je eigen rol staan.',
          },
          {
            type: 'roles',
            items: [
              {
                terme: '@everyone',
                definition:
                  'Lezen en schrijven, eigen berichten bewerken of verwijderen, de server verlaten.',
              },
              {
                terme: 'Moderator',
                definition:
                  'Wordt bij elke server aangemaakt: kanalen beheren, uitnodigen, een lid met een lagere rang verwijderen of verbannen en berichten van anderen verwijderen.',
              },
              {
                terme: 'Aangemaakte rollen',
                definition: 'De rechten die de maker van de rol kiest.',
              },
              {
                terme: 'Eigenaar',
                definition:
                  'Alle rechten; houdt altijd de rol Moderator. Je krijgt deze rol als je een server aanmaakt.',
              },
              {
                terme: 'Beheerder',
                definition: 'Lid van het team dat verantwoordelijk is voor Chatvardage.',
              },
            ],
          },
        ],
      },
      {
        id: 'assistant',
        sommaire: 'AI-assistent verbinden',
        titre: 'AI-assistent verbinden',
        blocs: [
          {
            type: 'p',
            texte:
              'Op de computer kan een AI-assistent (Claude Desktop, Claude Code, Cursor, VS Code of elke MCP-client) namens jou de rollen van je servers bekijken en beheren. De geïnstalleerde app bevat alles wat nodig is: je hoeft niets anders te downloaden.',
          },
          {
            type: 'ol',
            items: [
              'Open je profiel, onderdeel **AI-assistent**, voer je wachtwoord in en kies **Assistent verbinden**.',
              'Voor Claude Desktop kies je **Toevoegen aan Claude Desktop** en start je Claude Desktop opnieuw.',
              'Voor een andere assistent kies je **Configuratie kopiëren**, plak je die bij de MCP-servers van de assistent en start je de assistent opnieuw, zodat hij Chatvardage laadt.',
            ],
          },
          {
            type: 'p',
            texte:
              'De assistent handelt met jouw rechten, nooit meer. **Assistent ontkoppelen** beëindigt zijn sessie op elk moment.',
          },
        ],
      },
      {
        id: 'limites',
        sommaire: 'Voordat je begint',
        titre: 'Voordat je begint',
        blocs: [
          {
            type: 'ul',
            items: [
              'De app is in de testfase: bugs en vertragingen zijn mogelijk. Deel er geen gevoelige of vertrouwelijke informatie.',
              'Een internetverbinding is vereist. Concepten blijven bewaard zolang de app open is.',
              'Sta op Android systeemmeldingen toe, zodat je ook een melding krijgt als de app gesloten is.',
              'Updates gaan handmatig. Android wordt als APK verspreid, buiten de Play Store; de desktopbuilds zijn niet ondertekend.',
              'Er wordt op dit moment geen installeerbare iOS-app verspreid.',
            ],
          },
        ],
      },
      {
        id: 'questions',
        sommaire: 'Veelgestelde vragen',
        titre: 'Veelgestelde vragen',
        blocs: [
          {
            type: 'faq',
            items: [
              {
                question: 'De website of de app werkt niet op mijn wifi',
                reponse:
                  'Sommige school- of bedrijfsnetwerken filteren recente domeinen. Probeer het met mobiele data. Werkt het dan wel, vraag de netwerkbeheerder dan om chatvardage.xyz en api.chatvardage.xyz toe te staan. Controleer ook de spelling: “chatvardage” begint met “chat”.',
              },
              {
                question: '“De server is nu niet bereikbaar”',
                reponse:
                  'Controleer je verbinding en probeer het opnieuw. Blijft het probleem bestaan, mail ons dan met de datum en het tijdstip. Als je snel veel berichten verstuurt, wacht dan even voordat je verdergaat.',
              },
              {
                question: 'Ik ben mijn wachtwoord vergeten',
                reponse:
                  'Tik op “Wachtwoord vergeten?” op het inlogscherm en volg de link die je per e-mail ontvangt. Komt die na een paar minuten niet aan, mail ons dan op chatvardage@outlook.com. Stuur ons nooit je wachtwoord.',
              },
              {
                question: 'Hoe weet ik welke versie ik heb?',
                reponse:
                  'Op Android: Instellingen van het apparaat → Apps → Chatvardage. Op Windows: Instellingen → Geïnstalleerde apps. Op macOS: Programma’s → Chatvardage → Toon info. Op Linux zie je de versie in de naam van de AppImage. Vergelijk die versie met die op je downloadkaart.',
              },
            ],
          },
        ],
      },
      {
        id: 'contact',
        sommaire: 'Probleem melden',
        titre: 'Een probleem? Neem contact op.',
        blocs: [
          {
            type: 'p',
            texte:
              'Mail naar chatvardage@outlook.com. Vermeld wat je wilde doen, wat er gebeurde, de datum en het tijdstip, je apparaat en de versie van Chatvardage.',
          },
          {
            type: 'p',
            texte:
              'Voeg de stappen toe om het probleem te reproduceren en, als het kan, een screenshot waarop privégegevens zijn afgeschermd. Geef nooit je wachtwoord door.',
          },
        ],
      },
    ],
  },
};

export default nl;
