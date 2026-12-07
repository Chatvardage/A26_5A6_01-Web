import type { Textes } from '../types';

const it: Textes = {
  pages: {
    titreTelechargement: 'Scarica Chatvardage',
    descriptionTelechargement:
      'Scarica l’ultima versione di Chatvardage per Android, Windows, macOS e Linux.',
    titreGuide: 'Guida all’uso — Chatvardage',
    descriptionGuide:
      'Installare Chatvardage, creare un account, scambiare messaggi e contattare il team.',
  },
  commun: {
    allerAuContenu: 'Vai al contenuto',
    navigation: 'Navigazione principale',
    ouvrirNavigateur: 'Apri nel browser',
    telechargements: 'Download',
    guide: 'Guida all’uso',
    langue: 'Lingua',
    demo: 'Modalità demo (solo sviluppo): versioni, dimensioni e impronte fittizie. I pulsanti di download non scaricano nulla.',
  },
  pied: {
    probleme: 'Un problema con Chatvardage? Scrivici a {courriel}.',
    consulterGuide: 'Consulta la guida all’uso',
    miseAJour: 'Elenco delle versioni aggiornato il {date}.',
  },
  accueil: {
    titre: 'Chatvardage, la chat che ti segue ovunque',
    chapeau: 'Scarica l’ultima versione di Chatvardage adatta al tuo dispositivo.',
    versionDetectee: 'Versione {version}, rilevata per il tuo dispositivo.',
    bientot: 'Questa versione arriverà presto.',
    indisponible:
      'Chatvardage non è ancora disponibile su {plateforme}. Le altre piattaforme sono elencate qui sotto.',
    points: [
      'Canali, chiamate vocali e video e messaggi privati cifrati per chattare in gruppo.',
      'La stessa esperienza su computer, su smartphone e nel browser, in 15 lingue.',
      'Ventisette palette, chiare o scure, o i tuoi colori personali.',
    ],
  },
  liste: {
    chargement: 'Caricamento delle versioni…',
    erreur: 'Impossibile caricare l’elenco delle versioni. Ricarica la pagina o riprova più tardi.',
    aucune: 'Nessuna versione disponibile al momento.',
  },
  carte: {
    recommande: 'Consigliato per il tuo dispositivo',
    version: 'Versione',
    publiee: 'Pubblicata il',
    architecture: 'Architettura',
    taille: 'Dimensione',
    versionMinimale: 'Versione minima',
    empreinte: 'Impronta SHA-256:',
    instructions: 'Istruzioni di installazione',
    aSavoir: 'Da sapere',
  },
  boutons: {
    telecharger: 'Scarica Chatvardage {version} per {plateforme}',
    telechargerVersion: 'Scarica la versione {version}',
    pourPlateforme: '{action} per {plateforme}',
    bientotSur: 'Presto disponibile su {plateforme}',
  },
  installation: {
    'Télécharger le fichier APK depuis cette page.': 'Scarica il file APK da questa pagina.',
    'Ouvrir le fichier téléchargé. Si Android le demande, autoriser l’installation depuis des sources inconnues pour ton navigateur (Paramètres > Applications > Accès spécial > Installer des applications inconnues).':
      'Apri il file scaricato. Se Android lo chiede, consenti al tuo browser di installare app da origini sconosciute (Impostazioni > App > Accesso speciale per le app > Installa app sconosciute).',
    'Si Play Protect affiche un avertissement, choisir « Plus de détails » puis « Installer quand même ».':
      'Se Play Protect mostra un avviso, scegli «Più dettagli» e poi «Installa comunque».',
    'Confirmer l’installation, puis ouvrir Chatvardage et se connecter.':
      'Conferma l’installazione, poi apri Chatvardage e accedi.',
    'Cet APK est distribué hors du Play Store : Play Protect peut afficher un avertissement lors de l’installation.':
      'Questo APK è distribuito al di fuori del Play Store: Play Protect potrebbe mostrare un avviso durante l’installazione.',
    'Les mises à jour ne sont pas automatiques : revenir sur cette page pour obtenir une nouvelle version.':
      'Gli aggiornamenti non sono automatici: torna su questa pagina per ottenere una nuova versione.',
    'Télécharger l’installateur (.exe).': 'Scarica il programma di installazione (.exe).',
    'Double-cliquer sur le fichier et suivre l’assistant d’installation.':
      'Fai doppio clic sul file e segui la procedura guidata di installazione.',
    'Lancer Chatvardage depuis le menu Démarrer.': 'Avvia Chatvardage dal menu Start.',
    'Si l’installateur n’est pas signé, Windows SmartScreen peut afficher « Windows a protégé votre ordinateur » : cliquer sur « Informations complémentaires » puis « Exécuter quand même ».':
      'Se il programma di installazione non è firmato, Windows SmartScreen potrebbe mostrare «Windows ha protetto il PC»: fai clic su «Ulteriori informazioni» e poi su «Esegui comunque».',
    'Télécharger l’image disque (.dmg).': 'Scarica l’immagine disco (.dmg).',
    'Ouvrir le fichier et glisser Chatvardage dans le dossier Applications.':
      'Apri il file e trascina Chatvardage nella cartella Applicazioni.',
    'Lancer Chatvardage depuis le dossier Applications.':
      'Avvia Chatvardage dalla cartella Applicazioni.',
    'Si l’application n’est pas notarisée, Gatekeeper bloque le premier lancement : faire un clic droit sur l’application, choisir « Ouvrir », puis confirmer « Ouvrir ». Autre option : Réglages Système > Confidentialité et sécurité > « Ouvrir quand même ».':
      'Se l’app non è autenticata, Gatekeeper ne blocca il primo avvio: fai clic con il tasto destro sull’app, scegli «Apri» e conferma con «Apri». In alternativa: Impostazioni di Sistema > Privacy e sicurezza > «Apri comunque».',
    'Cette build arm64 exige un Mac Apple Silicon (puce M). Aucune build pour Mac Intel n’est distribuée.':
      'Questa build arm64 richiede un Mac con Apple Silicon (chip M). Non viene distribuita alcuna build per Mac Intel.',
    'Télécharger le fichier AppImage.': 'Scarica il file AppImage.',
    'Le rendre exécutable : chmod +x Chatvardage-*.AppImage':
      'Rendilo eseguibile: chmod +x Chatvardage-*.AppImage',
    'Le lancer : ./Chatvardage-*.AppImage': 'Avvialo: ./Chatvardage-*.AppImage',
    'Certaines distributions exigent FUSE pour exécuter un AppImage (paquet libfuse2 sur Ubuntu 22.04 et plus récent).':
      'Alcune distribuzioni richiedono FUSE per eseguire un AppImage (pacchetto libfuse2 su Ubuntu 22.04 e successive).',
    'Chatvardage ne s’installe pas directement depuis un fichier sur iPhone et iPad : il faudra passer par l’App Store ou par TestFlight.':
      'Chatvardage non si installa direttamente da un file su iPhone e iPad: bisognerà passare dall’App Store o da TestFlight.',
    'Pour TestFlight : installer l’app TestFlight depuis l’App Store.':
      'Per TestFlight: installa l’app TestFlight dall’App Store.',
    'Ouvrir ensuite le lien d’invitation Chatvardage sur ton appareil, puis toucher « Accepter » et « Installer » dans TestFlight.':
      'Poi apri il link di invito di Chatvardage sul tuo dispositivo e tocca «Accetta» e «Installa» in TestFlight.',
    'Aucune version iOS n’est publiée pour le moment.':
      'Per il momento non è stata pubblicata alcuna versione iOS.',
    'Une version de test TestFlight expire après 90 jours : il faudra la mettre à jour depuis TestFlight.':
      'Una versione di prova TestFlight scade dopo 90 giorni: dovrai aggiornarla da TestFlight.',
    'Vérifier l’architecture (Apple Silicon ou Intel) indiquée sur la carte avant de télécharger.':
      'Verifica l’architettura (Apple Silicon o Intel) indicata nella scheda prima di scaricare.',
  },
  guide: {
    titre: 'Guida all’uso',
    chapeau:
      'Dall’installazione al primo messaggio, tutto quello che serve per usare Chatvardage sullo smartphone, sul computer o nel browser.',
    bouton: 'Scarica Chatvardage',
    sommaire: 'Indice della guida',
    carte: 'Installazione su {plateforme}',
    version: 'Versione {version}',
    bientot: 'Presto disponibile',
    erreur: 'Le versioni non sono momentaneamente raggiungibili. Riprova dalla pagina di download.',
    sections: [
      {
        id: 'installation',
        sommaire: 'Installare e aggiornare',
        titre: 'Installare e aggiornare',
        blocs: [
          {
            type: 'p',
            texte:
              'Scegli la tua piattaforma nella pagina di download. La scheda indica la versione, l’architettura, la dimensione e l’impronta SHA-256 del file. Senza installare nulla, puoi anche aprire Chatvardage nel browser.',
          },
          { type: 'versions' },
          {
            type: 'p',
            texte:
              'Per aggiornare, installa il nuovo file sopra la versione precedente, senza disinstallarla. Su macOS, sostituisci l’app in Applicazioni; su Linux, sostituisci l’AppImage. I tuoi account e messaggi restano sul server. Disinstallare l’app cancella la sessione locale: dovrai accedere di nuovo.',
          },
        ],
      },
      {
        id: 'compte',
        sommaire: 'Creare un account',
        titre: 'Creare un account e accedere',
        blocs: [
          {
            type: 'ol',
            items: [
              'Apri Chatvardage, poi scegli «Crea un account» o «Registrati».',
              'Inserisci un nome utente da 3 a 20 caratteri (lettere, numeri, trattino o trattino basso), la tua email e una password da 8 a 128 caratteri, con lettere e almeno un numero o un simbolo. Conferma la password.',
              'Registrati, apri il link di conferma ricevuto via email, poi accedi con il tuo nome utente e la tua password. Non serve alcun invito per creare un account.',
            ],
          },
          {
            type: 'p',
            texte:
              'Lo stesso account funziona su smartphone, su computer e nel browser. Dal profilo puoi modificare il soprannome, la foto, la password, la lingua (15 lingue) e l’aspetto, uscire dall’account o eliminarlo.',
          },
          {
            type: 'p',
            texte:
              'Se la sessione scade, accedi di nuovo. Dopo troppi tentativi di accesso, attendi qualche istante prima di riprovare.',
          },
        ],
      },
      {
        id: 'messages',
        sommaire: 'Scambiare messaggi',
        titre: 'Scambiare messaggi',
        blocs: [
          { type: 'h3', texte: 'Server e canali' },
          {
            type: 'p',
            texte:
              'Un server riunisce persone e contiene canali testuali e vocali. Scopri i server pubblici o crea il tuo. In un server privato si entra su invito: accettalo dai tuoi inviti in sospeso.',
          },
          {
            type: 'p',
            texte:
              'Nel server Chatvardage, «#annunci» è riservato alle comunicazioni del team. «#generale» è aperto a tutti.',
          },
          { type: 'h3', texte: 'Messaggi privati, gruppi e ricerca' },
          {
            type: 'p',
            texte:
              'Scegli «Nuovo messaggio privato», cerca un nome utente con almeno due caratteri, poi seleziona la persona con cui vuoi parlare, oppure crea un gruppo privato. Il lucchetto accanto al campo di testo cifra il messaggio end-to-end: solo i dispositivi dei partecipanti possono leggerlo. La ricerca trova un messaggio in tutti i tuoi canali e conversazioni.',
          },
          {
            type: 'p',
            texte:
              'Apri un canale o una conversazione, scrivi il testo e invialo. I messaggi arrivano in tempo reale e possono contenere fino a 4000 caratteri. Sullo smartphone, tieni premuto uno dei tuoi messaggi per modificarlo o eliminarlo per tutti.',
          },
          { type: 'h3', texte: 'Messaggi vocali e chiamate' },
          {
            type: 'p',
            texte:
              'Il microfono del campo di testo registra un messaggio vocale di 30 secondi al massimo. «Trascrivi» lo converte in testo; per un vocale cifrato, Chatvardage ti chiede prima il consenso, perché in quel caso l’audio viene inviato al server.',
          },
          {
            type: 'p',
            texte:
              'Un canale vocale ospita chiamate audio e video cifrate end-to-end, con condivisione dello schermo su computer e nell’app Android, e filtri per la fotocamera.',
          },
          { type: 'h3', texte: 'Tema della conversazione' },
          {
            type: 'p',
            texte:
              'In un messaggio privato o in un gruppo, il pulsante «Tema della conversazione» nell’intestazione sceglie una tavolozza, colori personalizzati o una foto di sfondo. In «Inquadratura della foto» si trascina la foto per posizionarla e si ingrandisce con la rotellina sul computer o pizzicando sul telefono; «Centra» la riporta al centro. Con una foto, la scheda «Trasparente» la mostra senza velo di colore. Tutti i membri vedono questo tema, che cambia in tempo reale anche per loro; «Predefinito (tema dell’app)» rimuove tutto: colori, foto e inquadratura.',
          },
          { type: 'h3', texte: 'Rispondere a un messaggio' },
          {
            type: 'p',
            texte:
              'Su computer, passa il mouse sul messaggio, poi fai clic su «Rispondi»: l’anteprima della risposta compare sopra il campo di testo, e la X la annulla senza cancellare il tuo testo. Sullo smartphone, scorri il messaggio di un’altra persona verso destra (il tuo verso sinistra), oppure scegli «Rispondi» nel menu che si apre tenendo premuto.',
          },
          {
            type: 'p',
            texte:
              'Il tuo messaggio mostra l’autore e un estratto del messaggio originale. Se quest’ultimo viene eliminato, la risposta lo segnala senza mostrarne il contenuto.',
          },
          { type: 'h3', texte: 'Reagire con un’emoji' },
          {
            type: 'p',
            texte:
              'Ogni persona ha una sola reazione per messaggio: sceglierne un’altra sostituisce la precedente, e scegliere di nuovo la stessa la rimuove. Su computer, fai doppio clic su un messaggio per aggiungere o rimuovere ❤️, oppure apri il selettore di emoji dalla barra delle azioni del messaggio. Sullo smartphone, tocca due volte un messaggio per ❤️, oppure tieni premuto per scegliere un’emoji nella barra o nel selettore completo.',
          },
          {
            type: 'p',
            texte:
              'Le reazioni compaiono sotto il messaggio con il relativo contatore. Toccale per aprire il pannello «Reazioni»: mostra chi ha reagito e ti permette di rimuovere la tua.',
          },
        ],
      },
      {
        id: 'autorisations',
        sommaire: 'Autorizzazioni e ruoli',
        titre: 'Autorizzazioni e ruoli',
        blocs: [
          {
            type: 'p',
            texte:
              'Consenti le notifiche se vuoi ricevere avvisi. Controlla anche le impostazioni delle notifiche del tuo dispositivo e la modalità «Non disturbare». I badge dei messaggi non letti restano visibili nell’app.',
          },
          {
            type: 'p',
            texte:
              'Chatvardage chiede l’accesso al microfono per i messaggi vocali e le chiamate, e alla fotocamera per il video, solo quando li usi. Non chiede mai la tua posizione. La galleria viene usata solo quando scegli una foto.',
          },
          {
            type: 'p',
            texte:
              'Ogni server ha i propri ruoli, come su Discord. Le persone che ne hanno il permesso creano ruoli con un nome, un colore e dei permessi, poi li assegnano ai membri. I permessi di più ruoli si sommano, e si possono gestire solo i ruoli posizionati sotto il proprio.',
          },
          {
            type: 'roles',
            items: [
              {
                terme: '@everyone',
                definition:
                  'Leggere e scrivere, modificare o eliminare i propri messaggi, lasciare il server.',
              },
              {
                terme: 'Moderatore',
                definition:
                  'Creato con ogni server: gestire i canali, invitare, espellere o bannare un membro di grado inferiore ed eliminare i messaggi di altre persone.',
              },
              {
                terme: 'Ruoli creati',
                definition: 'I permessi scelti dalla persona che li crea.',
              },
              {
                terme: 'Proprietario',
                definition:
                  'Tutti i permessi; mantiene sempre il ruolo Moderatore. Ottieni questo ruolo creando un server.',
              },
              {
                terme: 'Amministratore',
                definition: 'Membro del team responsabile di Chatvardage.',
              },
            ],
          },
        ],
      },
      {
        id: 'assistant',
        sommaire: 'Collegare un assistente IA',
        titre: 'Collegare un assistente IA',
        blocs: [
          {
            type: 'p',
            texte:
              'Su computer, un assistente IA (Claude Desktop, Claude Code, Cursor, VS Code o qualsiasi client MCP) può consultare e gestire i ruoli dei tuoi server per conto tuo. L’app installata contiene tutto il necessario: non c’è nient’altro da scaricare.',
          },
          {
            type: 'ol',
            items: [
              'Apri il tuo profilo, sezione **Assistente IA**, inserisci la password e scegli **Collega un assistente**.',
              'Per Claude Desktop, scegli **Aggiungi a Claude Desktop**, poi riavvia Claude Desktop.',
              'Per un altro assistente, scegli **Copia la configurazione** e incollala tra i suoi server MCP, poi riavvia l’assistente perché carichi Chatvardage.',
            ],
          },
          {
            type: 'p',
            texte:
              'L’assistente agisce con i tuoi permessi, mai di più. **Scollega l’assistente** chiude la sua sessione in qualsiasi momento.',
          },
        ],
      },
      {
        id: 'limites',
        sommaire: 'Prima di iniziare',
        titre: 'Prima di iniziare',
        blocs: [
          {
            type: 'ul',
            items: [
              'L’app è in fase di test: sono possibili bug e rallentamenti. Non condividere informazioni sensibili o riservate.',
              'È necessaria una connessione a Internet. Le bozze restano in memoria finché l’app è aperta.',
              'Su Android, consenti le notifiche di sistema per ricevere avvisi anche quando l’app è chiusa.',
              'Gli aggiornamenti sono manuali. Android è distribuito tramite APK, al di fuori del Play Store; le build desktop non sono firmate.',
              'Per il momento non viene distribuita alcuna app iOS installabile.',
            ],
          },
        ],
      },
      {
        id: 'questions',
        sommaire: 'Domande frequenti',
        titre: 'Domande frequenti',
        blocs: [
          {
            type: 'faq',
            items: [
              {
                question: 'Il sito o l’app non funziona con il mio Wi-Fi',
                reponse:
                  'Alcune reti scolastiche o aziendali filtrano i domini recenti. Prova con i dati mobili. Se funziona, chiedi all’amministratore di rete di autorizzare chatvardage.xyz e api.chatvardage.xyz. Controlla anche l’ortografia: «chatvardage» inizia con «chat».',
              },
              {
                question: '«Impossibile raggiungere il server»',
                reponse:
                  'Controlla la connessione e riprova. Se il problema persiste, scrivici indicando la data e l’ora. Se invii troppi messaggi in poco tempo, attendi un po’ prima di riprovare.',
              },
              {
                question: 'Ho dimenticato la password',
                reponse:
                  'Tocca «Password dimenticata?» nella schermata di accesso e segui il link ricevuto via email. Se non arriva entro qualche minuto, scrivici a chatvardage@outlook.com. Non inviarci mai la tua password.',
              },
              {
                question: 'Come faccio a sapere quale versione ho?',
                reponse:
                  'Su Android: Impostazioni del dispositivo → App → Chatvardage. Su Windows: Impostazioni → App installate. Su macOS: Applicazioni → Chatvardage → Ottieni informazioni. Su Linux, guarda il nome dell’AppImage. Confronta questa versione con quella della tua scheda di download.',
              },
            ],
          },
        ],
      },
      {
        id: 'contact',
        sommaire: 'Segnalare un problema',
        titre: 'Un problema? Contattaci.',
        blocs: [
          {
            type: 'p',
            texte:
              'Scrivi a chatvardage@outlook.com. Indica cosa volevi fare, cosa è successo, la data e l’ora, il tuo dispositivo e la versione di Chatvardage.',
          },
          {
            type: 'p',
            texte:
              'Aggiungi i passaggi per riprodurre il problema e, se possibile, uno screenshot in cui le informazioni private sono nascoste. Non inviare mai la tua password.',
          },
        ],
      },
    ],
  },
};

export default it;
