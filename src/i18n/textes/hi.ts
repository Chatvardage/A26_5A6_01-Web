import type { Textes } from '../types';

const hi: Textes = {
  pages: {
    titreTelechargement: 'Chatvardage डाउनलोड करें',
    descriptionTelechargement:
      'Android, Windows, macOS और Linux के लिए Chatvardage का नया वर्शन डाउनलोड करो।',
    titreGuide: 'इस्तेमाल की गाइड — Chatvardage',
    descriptionGuide: 'Chatvardage इंस्टॉल करना, खाता बनाना, संदेश भेजना और टीम से संपर्क करना।',
  },
  commun: {
    allerAuContenu: 'सामग्री पर जाएँ',
    navigation: 'मुख्य नेविगेशन',
    ouvrirNavigateur: 'ब्राउज़र में खोलें',
    telechargements: 'डाउनलोड',
    guide: 'इस्तेमाल की गाइड',
    langue: 'भाषा',
    demo: 'डेमो मोड (सिर्फ़ डेवलपमेंट के लिए): वर्शन, साइज़ और हैश नकली हैं। डाउनलोड बटन कुछ भी डाउनलोड नहीं करते।',
  },
  pied: {
    probleme: 'Chatvardage में कोई दिक्कत? हमें {courriel} पर लिखो।',
    consulterGuide: 'इस्तेमाल की गाइड देखें',
    miseAJour: 'वर्शन की सूची {date} को अपडेट की गई।',
  },
  accueil: {
    titre: 'Chatvardage, चैट जो हर जगह तुम्हारे साथ चलती है',
    chapeau: 'अपने डिवाइस के लिए Chatvardage का नया वर्शन डाउनलोड करो।',
    versionDetectee: 'वर्शन {version}, तुम्हारे डिवाइस के लिए चुना गया।',
    bientot: 'यह वर्शन जल्द आ रहा है।',
    indisponible: 'Chatvardage अभी {plateforme} पर उपलब्ध नहीं है। बाकी प्लैटफ़ॉर्म नीचे दिए गए हैं।',
    points: [
      'टीम में चैट करने के लिए चैनल, वॉइस और वीडियो कॉल, और एन्क्रिप्टेड निजी संदेश।',
      'कंप्यूटर, फ़ोन और ब्राउज़र पर एक जैसा अनुभव, 15 भाषाओं में।',
      'सत्ताईस रंग-पैलेट, हल्के या गहरे, या तुम्हारे अपने रंग।',
    ],
  },
  liste: {
    chargement: 'वर्शन लोड हो रहे हैं…',
    erreur: 'वर्शन की सूची लोड नहीं हो सकी। पेज रीलोड करो या बाद में फिर कोशिश करो।',
    aucune: 'अभी कोई वर्शन उपलब्ध नहीं है।',
  },
  carte: {
    recommande: 'तुम्हारे डिवाइस के लिए सुझाया गया',
    version: 'वर्शन',
    publiee: 'जारी होने की तारीख',
    architecture: 'आर्किटेक्चर',
    taille: 'साइज़',
    versionMinimale: 'कम से कम वर्शन',
    empreinte: 'SHA-256 हैश:',
    instructions: 'इंस्टॉल करने के निर्देश',
    aSavoir: 'ध्यान दें',
  },
  boutons: {
    telecharger: '{plateforme} के लिए Chatvardage {version} डाउनलोड करें',
    telechargerVersion: 'वर्शन {version} डाउनलोड करें',
    pourPlateforme: '{plateforme} के लिए {action}',
    bientotSur: '{plateforme} पर जल्द उपलब्ध',
  },
  installation: {
    'Télécharger le fichier APK depuis cette page.': 'इस पेज से APK फ़ाइल डाउनलोड करो।',
    'Ouvrir le fichier téléchargé. Si Android le demande, autoriser l’installation depuis des sources inconnues pour ton navigateur (Paramètres > Applications > Accès spécial > Installer des applications inconnues).':
      'डाउनलोड की गई फ़ाइल खोलो। अगर Android पूछे, तो अपने ब्राउज़र को अनजान स्रोतों से इंस्टॉल करने की अनुमति दो (सेटिंग > ऐप्लिकेशन > खास ऐक्सेस > अनजान ऐप्लिकेशन इंस्टॉल करें)।',
    'Si Play Protect affiche un avertissement, choisir « Plus de détails » puis « Installer quand même ».':
      'अगर Play Protect कोई चेतावनी दिखाए, तो “ज़्यादा जानकारी” और फिर “फिर भी इंस्टॉल करें” चुनो।',
    'Confirmer l’installation, puis ouvrir Chatvardage et se connecter.':
      'इंस्टॉल करने की पुष्टि करो, फिर Chatvardage खोलकर लॉग इन करो।',
    'Cet APK est distribué hors du Play Store : Play Protect peut afficher un avertissement lors de l’installation.':
      'यह APK Play Store से बाहर दिया जाता है: इंस्टॉल करते समय Play Protect चेतावनी दिखा सकता है।',
    'Les mises à jour ne sont pas automatiques : revenir sur cette page pour obtenir une nouvelle version.':
      'अपडेट अपने आप नहीं होते: नया वर्शन पाने के लिए इस पेज पर वापस आओ।',
    'Télécharger l’installateur (.exe).': 'इंस्टॉलर (.exe) डाउनलोड करो।',
    'Double-cliquer sur le fichier et suivre l’assistant d’installation.':
      'फ़ाइल पर डबल-क्लिक करो और इंस्टॉलेशन विज़ार्ड के निर्देशों का पालन करो।',
    'Lancer Chatvardage depuis le menu Démarrer.': 'स्टार्ट मेन्यू से Chatvardage शुरू करो।',
    'Si l’installateur n’est pas signé, Windows SmartScreen peut afficher « Windows a protégé votre ordinateur » : cliquer sur « Informations complémentaires » puis « Exécuter quand même ».':
      'अगर इंस्टॉलर साइन नहीं किया गया है, तो Windows SmartScreen “Windows ने आपके PC की सुरक्षा की” दिखा सकता है: “अधिक जानकारी” पर क्लिक करो, फिर “फिर भी चलाएँ” पर।',
    'Télécharger l’image disque (.dmg).': 'डिस्क इमेज (.dmg) डाउनलोड करो।',
    'Ouvrir le fichier et glisser Chatvardage dans le dossier Applications.':
      'फ़ाइल खोलो और Chatvardage को Applications फ़ोल्डर में खींचकर छोड़ दो।',
    'Lancer Chatvardage depuis le dossier Applications.':
      'Applications फ़ोल्डर से Chatvardage शुरू करो।',
    'Si l’application n’est pas notarisée, Gatekeeper bloque le premier lancement : faire un clic droit sur l’application, choisir « Ouvrir », puis confirmer « Ouvrir ». Autre option : Réglages Système > Confidentialité et sécurité > « Ouvrir quand même ».':
      'अगर ऐप नोटराइज़ नहीं किया गया है, तो Gatekeeper पहली बार खुलने से रोकता है: ऐप पर राइट-क्लिक करो, “खोलें” चुनो, फिर “खोलें” से पुष्टि करो। दूसरा तरीका: सिस्टम सेटिंग्ज़ > गोपनीयता और सुरक्षा > “फिर भी खोलें”।',
    'Cette build arm64 exige un Mac Apple Silicon (puce M). Aucune build pour Mac Intel n’est distribuée.':
      'यह arm64 बिल्ड Apple Silicon (M चिप) वाला Mac माँगता है। Intel Mac के लिए कोई बिल्ड नहीं दिया जाता।',
    'Télécharger le fichier AppImage.': 'AppImage फ़ाइल डाउनलोड करो।',
    'Le rendre exécutable : chmod +x Chatvardage-*.AppImage':
      'इसे चलाने लायक बनाओ: chmod +x Chatvardage-*.AppImage',
    'Le lancer : ./Chatvardage-*.AppImage': 'इसे चलाओ: ./Chatvardage-*.AppImage',
    'Certaines distributions exigent FUSE pour exécuter un AppImage (paquet libfuse2 sur Ubuntu 22.04 et plus récent).':
      'कुछ डिस्ट्रीब्यूशन में AppImage चलाने के लिए FUSE ज़रूरी है (Ubuntu 22.04 और उसके बाद के वर्शन पर libfuse2 पैकेज)।',
    'Chatvardage ne s’installe pas directement depuis un fichier sur iPhone et iPad : il faudra passer par l’App Store ou par TestFlight.':
      'iPhone और iPad पर Chatvardage किसी फ़ाइल से सीधे इंस्टॉल नहीं होता: इसके लिए App Store या TestFlight से होकर जाना होगा।',
    'Pour TestFlight : installer l’app TestFlight depuis l’App Store.':
      'TestFlight के लिए: App Store से TestFlight ऐप इंस्टॉल करो।',
    'Ouvrir ensuite le lien d’invitation Chatvardage sur ton appareil, puis toucher « Accepter » et « Installer » dans TestFlight.':
      'फिर अपने डिवाइस पर Chatvardage का न्योता लिंक खोलो, और TestFlight में “स्वीकार करें” और “इंस्टॉल करें” पर टैप करो।',
    'Aucune version iOS n’est publiée pour le moment.': 'अभी कोई iOS वर्शन जारी नहीं किया गया है।',
    'Une version de test TestFlight expire après 90 jours : il faudra la mettre à jour depuis TestFlight.':
      'TestFlight का टेस्ट वर्शन 90 दिनों बाद खत्म हो जाता है: इसे TestFlight से अपडेट करना होगा।',
    'Vérifier l’architecture (Apple Silicon ou Intel) indiquée sur la carte avant de télécharger.':
      'डाउनलोड करने से पहले कार्ड पर दिया गया आर्किटेक्चर (Apple Silicon या Intel) जाँच लो।',
  },
  guide: {
    titre: 'इस्तेमाल की गाइड',
    chapeau:
      'इंस्टॉल करने से लेकर पहले संदेश तक, अपने फ़ोन, कंप्यूटर या ब्राउज़र में Chatvardage इस्तेमाल करने के लिए सब कुछ।',
    bouton: 'Chatvardage डाउनलोड करें',
    sommaire: 'गाइड की सूची',
    carte: '{plateforme} पर इंस्टॉल करना',
    version: 'वर्शन {version}',
    bientot: 'जल्द उपलब्ध',
    erreur: 'वर्शन अभी उपलब्ध नहीं हैं। डाउनलोड पेज से फिर कोशिश करो।',
    sections: [
      {
        id: 'installation',
        sommaire: 'इंस्टॉल और अपडेट करना',
        titre: 'इंस्टॉल और अपडेट करना',
        blocs: [
          {
            type: 'p',
            texte:
              'डाउनलोड पेज पर अपना प्लैटफ़ॉर्म चुनो। कार्ड पर फ़ाइल का वर्शन, आर्किटेक्चर, साइज़ और SHA-256 हैश दिखता है। कुछ भी इंस्टॉल किए बिना तुम Chatvardage को ब्राउज़र में भी खोल सकते हो।',
          },
          { type: 'versions' },
          {
            type: 'p',
            texte:
              'अपडेट करने के लिए, पुराना वर्शन अनइंस्टॉल किए बिना नई फ़ाइल उसके ऊपर इंस्टॉल करो। macOS पर Applications फ़ोल्डर में ऐप बदल दो; Linux पर AppImage बदल दो। तुम्हारे खाते और संदेश सर्वर पर रहते हैं। ऐप अनइंस्टॉल करने से तुम्हारा लोकल सेशन मिट जाता है: फिर से लॉग इन करना होगा।',
          },
        ],
      },
      {
        id: 'compte',
        sommaire: 'खाता बनाएँ',
        titre: 'खाता बनाना और लॉग इन करना',
        blocs: [
          {
            type: 'ol',
            items: [
              'Chatvardage खोलो, फिर “खाता बनाएँ” या “खाता बनाओ” चुनो।',
              '3 से 20 अक्षरों का यूज़रनेम (अक्षर, अंक, हाइफ़न या अंडरस्कोर), अपना ईमेल और 8 से 128 अक्षरों का पासवर्ड डालो, जिसमें अक्षर और कम से कम एक अंक या चिह्न हो। पासवर्ड की पुष्टि करो।',
              'साइन अप करो, ईमेल में आया पुष्टि का लिंक खोलो, फिर अपने यूज़रनेम और पासवर्ड से लॉग इन करो। खाता बनाने के लिए किसी न्योते की ज़रूरत नहीं है।',
            ],
          },
          {
            type: 'p',
            texte:
              'एक ही खाता फ़ोन, कंप्यूटर और ब्राउज़र पर चलता है। प्रोफ़ाइल में तुम अपना उपनाम, फ़ोटो, पासवर्ड, भाषा (15 भाषाएँ) और थीम बदल सकते हो, लॉग आउट कर सकते हो या अपना खाता मिटा सकते हो।',
          },
          {
            type: 'p',
            texte:
              'अगर तुम्हारा सेशन खत्म हो जाए, तो फिर से लॉग इन करो। लॉग इन की बहुत ज़्यादा कोशिशों के बाद, दोबारा कोशिश करने से पहले थोड़ा इंतज़ार करो।',
          },
        ],
      },
      {
        id: 'messages',
        sommaire: 'संदेश भेजना',
        titre: 'संदेश भेजना',
        blocs: [
          { type: 'h3', texte: 'सर्वर और चैनल' },
          {
            type: 'p',
            texte:
              'सर्वर लोगों को एक साथ लाता है और उसमें टेक्स्ट और वॉइस चैनल होते हैं। सार्वजनिक सर्वर खोजो या अपना सर्वर बनाओ। निजी सर्वर में न्योते से जुड़ा जाता है: बाकी न्योतों में से उसे स्वीकार करो।',
          },
          {
            type: 'p',
            texte:
              'Chatvardage सर्वर में “#घोषणाएँ” सिर्फ़ टीम की घोषणाओं के लिए है। “#सामान्य” सबके लिए खुला है।',
          },
          { type: 'h3', texte: 'निजी संदेश, ग्रुप और खोज' },
          {
            type: 'p',
            texte:
              '“नया निजी संदेश” चुनो, कम से कम दो अक्षर लिखकर यूज़रनेम खोजो, फिर जिससे बात करनी है उसे चुनो, या एक निजी ग्रुप बनाओ। लिखने की जगह के पास वाला ताला संदेश को एंड-टू-एंड एन्क्रिप्ट करता है: सिर्फ़ बातचीत में शामिल लोगों के डिवाइस उसे पढ़ सकते हैं। खोज तुम्हारे सभी चैनलों और बातचीतों में संदेश ढूँढ़ती है।',
          },
          {
            type: 'p',
            texte:
              'कोई चैनल या बातचीत खोलो, अपना टेक्स्ट लिखो और भेज दो। संदेश तुरंत पहुँचते हैं और उनमें 4,000 अक्षर तक हो सकते हैं। फ़ोन पर, अपने किसी संदेश को बदलने या सबके लिए मिटाने के लिए उसे देर तक दबाओ।',
          },
          { type: 'h3', texte: 'वॉइस संदेश और कॉल' },
          {
            type: 'p',
            texte:
              'लिखने की जगह का माइक ज़्यादा से ज़्यादा 30 सेकंड का वॉइस संदेश रिकॉर्ड करता है। “लिप्यंतरण करें” उसे टेक्स्ट में बदल देता है; एन्क्रिप्टेड वॉइस संदेश के लिए Chatvardage पहले तुम्हारी अनुमति माँगता है, क्योंकि तब ऑडियो सर्वर पर भेजा जाता है।',
          },
          {
            type: 'p',
            texte:
              'वॉइस चैनल में एंड-टू-एंड एन्क्रिप्टेड ऑडियो और वीडियो कॉल होती हैं, कंप्यूटर और Android ऐप पर स्क्रीन शेयर और कैमरे के फ़िल्टर के साथ।',
          },
          { type: 'h3', texte: 'बातचीत की थीम' },
          {
            type: 'p',
            texte:
              'निजी संदेश या ग्रुप में, ऊपर के “बातचीत की थीम” बटन से कोई पैलेट, अपने रंग या पृष्ठभूमि फ़ोटो चुनो। “फ़ोटो की फ़्रेमिंग” में फ़ोटो को खींचकर जगह पर रखो और कंप्यूटर पर माउस व्हील से या फ़ोन पर दो उँगलियों से ज़ूम करो; “बीच में लाओ” से वह फिर बीच में आ जाती है। फ़ोटो होने पर “पारदर्शी” कार्ड उसे बिना रंग की परत के दिखाता है। यह थीम सभी सदस्यों को दिखती है और उनके यहाँ तुरंत बदलती है; “डिफ़ॉल्ट (ऐप की थीम)” सब कुछ हटा देता है: रंग, फ़ोटो और फ़्रेमिंग।',
          },
          { type: 'h3', texte: 'किसी संदेश का जवाब देना' },
          {
            type: 'p',
            texte:
              'कंप्यूटर पर, संदेश पर माउस ले जाओ और “जवाब दें” पर क्लिक करो: जवाब की झलक लिखने की जगह के ऊपर दिखती है, और क्रॉस का निशान तुम्हारा टेक्स्ट मिटाए बिना उसे रद्द कर देता है। फ़ोन पर, किसी और का संदेश दाईं ओर (अपना बाईं ओर) स्वाइप करो, या देर तक दबाने वाले मेन्यू में “जवाब दें” चुनो।',
          },
          {
            type: 'p',
            texte:
              'तुम्हारे संदेश में मूल संदेश का लेखक और उसका एक हिस्सा दिखता है। अगर मूल संदेश मिटा दिया गया हो, तो जवाब में यह बताया जाता है, पर उसकी सामग्री नहीं दिखाई जाती।',
          },
          { type: 'h3', texte: 'इमोजी से प्रतिक्रिया देना' },
          {
            type: 'p',
            texte:
              'हर व्यक्ति एक संदेश पर एक ही प्रतिक्रिया दे सकता है: दूसरी चुनने पर पिछली बदल जाती है, और वही दोबारा चुनने पर हट जाती है। कंप्यूटर पर, ❤️ जोड़ने या हटाने के लिए संदेश पर डबल-क्लिक करो, या संदेश की ऐक्शन बार से इमोजी चुनने वाला खोलो। फ़ोन पर, ❤️ के लिए संदेश पर दो बार टैप करो, या बार में या पूरी सूची से इमोजी चुनने के लिए देर तक दबाओ।',
          },
          {
            type: 'p',
            texte:
              'प्रतिक्रियाएँ संदेश के नीचे गिनती के साथ दिखती हैं। “प्रतिक्रियाएँ” पैनल खोलने के लिए उन्हें टैप करो: उसमें लोगों की सूची होती है और तुम अपनी प्रतिक्रिया हटा सकते हो।',
          },
        ],
      },
      {
        id: 'autorisations',
        sommaire: 'अनुमतियाँ और भूमिकाएँ',
        titre: 'अनुमतियाँ और भूमिकाएँ',
        blocs: [
          {
            type: 'p',
            texte:
              'अगर तुम अलर्ट पाना चाहते हो तो सूचनाओं की अनुमति दो। अपने डिवाइस की सूचना सेटिंग और उसका “परेशान न करें” मोड भी जाँच लो। न पढ़े गए संदेशों के बैज ऐप में दिखते रहते हैं।',
          },
          {
            type: 'p',
            texte:
              'Chatvardage वॉइस संदेशों और कॉल के लिए माइक, और वीडियो के लिए कैमरे की अनुमति माँगता है, सिर्फ़ तब जब तुम उनका इस्तेमाल करते हो। यह तुम्हारी लोकेशन कभी नहीं माँगता। गैलरी का इस्तेमाल सिर्फ़ तब होता है जब तुम कोई फ़ोटो चुनते हो।',
          },
          {
            type: 'p',
            texte:
              'हर सर्वर की अपनी भूमिकाएँ होती हैं, Discord की तरह। जिन लोगों के पास अनुमति है, वे नाम, रंग और अनुमतियों के साथ भूमिकाएँ बनाते हैं और सदस्यों को देते हैं। कई भूमिकाओं की अनुमतियाँ जुड़ जाती हैं, और तुम सिर्फ़ अपनी भूमिका से नीचे की भूमिकाएँ संभाल सकते हो।',
          },
          {
            type: 'roles',
            items: [
              {
                terme: '@everyone',
                definition: 'पढ़ना और लिखना, अपने संदेश बदलना या मिटाना, सर्वर छोड़ना।',
              },
              {
                terme: 'मॉडरेटर',
                definition:
                  'हर सर्वर के साथ बनती है: चैनल संभालना, न्योता देना, नीचे के रैंक वाले सदस्य को निकालना या प्रतिबंधित करना, और दूसरों के संदेश मिटाना।',
              },
              {
                terme: 'बनाई गई भूमिकाएँ',
                definition: 'भूमिका बनाने वाले व्यक्ति की चुनी हुई अनुमतियाँ।',
              },
              {
                terme: 'मालिक',
                definition:
                  'सभी अनुमतियाँ; मॉडरेटर की भूमिका हमेशा रहती है। सर्वर बनाने पर तुम्हें यह भूमिका मिलती है।',
              },
              {
                terme: 'एडमिन',
                definition: 'Chatvardage के लिए ज़िम्मेदार टीम का सदस्य।',
              },
            ],
          },
        ],
      },
      {
        id: 'assistant',
        sommaire: 'AI सहायक जोड़ें',
        titre: 'AI सहायक जोड़ना',
        blocs: [
          {
            type: 'p',
            texte:
              'कंप्यूटर पर, एक AI सहायक (Claude Desktop, Claude Code, Cursor, VS Code या कोई भी MCP क्लाइंट) तुम्हारी ओर से तुम्हारे सर्वरों की भूमिकाएँ देख और संभाल सकता है। इंस्टॉल किए गए ऐप में ज़रूरत की हर चीज़ है: और कुछ डाउनलोड करने की ज़रूरत नहीं।',
          },
          {
            type: 'ol',
            items: [
              'अपनी प्रोफ़ाइल खोलो, **AI सहायक** सेक्शन में अपना पासवर्ड डालो और **सहायक जोड़ें** चुनो।',
              'Claude Desktop के लिए **Claude Desktop में जोड़ें** चुनो, फिर Claude Desktop दोबारा शुरू करो।',
              'किसी दूसरे सहायक के लिए **सेटिंग कॉपी करें** चुनो और उसे उसके MCP सर्वरों में पेस्ट करो, फिर उस सहायक को दोबारा शुरू करो ताकि वह Chatvardage लोड कर ले।',
            ],
          },
          {
            type: 'p',
            texte:
              'सहायक तुम्हारी अनुमतियों के साथ काम करता है, उससे ज़्यादा कभी नहीं। **सहायक हटाएँ** किसी भी समय उसका सेशन बंद कर देता है।',
          },
        ],
      },
      {
        id: 'limites',
        sommaire: 'शुरू करने से पहले',
        titre: 'शुरू करने से पहले',
        blocs: [
          {
            type: 'ul',
            items: [
              'ऐप अभी टेस्टिंग में है: बग और धीमापन हो सकता है। इसमें कोई संवेदनशील या गोपनीय जानकारी शेयर मत करो।',
              'इंटरनेट कनेक्शन ज़रूरी है। ड्राफ़्ट तब तक याद रहते हैं जब तक ऐप खुला है।',
              'Android पर, ऐप बंद होने पर भी सूचना पाने के लिए सिस्टम सूचनाओं की अनुमति दो।',
              'अपडेट अपने आप नहीं होते। Android ऐप Play Store से बाहर, APK के रूप में दिया जाता है; डेस्कटॉप बिल्ड साइन नहीं किए गए हैं।',
              'अभी कोई इंस्टॉल करने लायक iOS ऐप उपलब्ध नहीं है।',
            ],
          },
        ],
      },
      {
        id: 'questions',
        sommaire: 'अक्सर पूछे जाने वाले सवाल',
        titre: 'अक्सर पूछे जाने वाले सवाल',
        blocs: [
          {
            type: 'faq',
            items: [
              {
                question: 'साइट या ऐप मेरे Wi-Fi पर नहीं चल रहा',
                reponse:
                  'कुछ स्कूल या दफ़्तर के नेटवर्क नए डोमेन को ब्लॉक करते हैं। मोबाइल डेटा से कोशिश करो। अगर उससे चल जाए, तो नेटवर्क एडमिन से chatvardage.xyz और api.chatvardage.xyz को अनुमति देने के लिए कहो। स्पेलिंग भी जाँच लो: “chatvardage” की शुरुआत “chat” से होती है।',
              },
              {
                question: '“सर्वर तक पहुँच नहीं”',
                reponse:
                  'अपना कनेक्शन जाँचो और फिर कोशिश करो। अगर दिक्कत बनी रहे, तो तारीख और समय बताते हुए हमें लिखो। अगर तुम बहुत जल्दी-जल्दी बहुत सारे संदेश भेजते हो, तो दोबारा भेजने से पहले थोड़ा रुको।',
              },
              {
                question: 'पासवर्ड याद नहीं आ रहा',
                reponse:
                  'लॉग इन स्क्रीन पर “पासवर्ड भूल गए?” पर टैप करो और ईमेल में आए लिंक पर जाओ। अगर कुछ मिनट बाद भी ईमेल न आए, तो हमें chatvardage@outlook.com पर लिखो। हमें अपना पासवर्ड कभी मत भेजो।',
              },
              {
                question: 'मेरा वर्शन कैसे पता करूँ?',
                reponse:
                  'Android पर: डिवाइस की सेटिंग → ऐप्लिकेशन → Chatvardage। Windows पर: सेटिंग्स → इंस्टॉल किए गए ऐप्स। macOS पर: Applications → Chatvardage → जानकारी देखें। Linux पर AppImage का नाम देखो। इस वर्शन की तुलना अपने डाउनलोड कार्ड पर दिए वर्शन से करो।',
              },
            ],
          },
        ],
      },
      {
        id: 'contact',
        sommaire: 'समस्या बताएँ',
        titre: 'कोई दिक्कत? हमसे संपर्क करो।',
        blocs: [
          {
            type: 'p',
            texte:
              'chatvardage@outlook.com पर लिखो। बताओ कि तुम क्या करना चाहते थे, क्या हुआ, तारीख और समय, तुम्हारा डिवाइस और Chatvardage का वर्शन।',
          },
          {
            type: 'p',
            texte:
              'समस्या दोबारा पैदा करने के स्टेप जोड़ो और, हो सके तो, निजी जानकारी छिपाकर एक स्क्रीनशॉट भी। अपना पासवर्ड कभी किसी को मत भेजो।',
          },
        ],
      },
    ],
  },
};

export default hi;
