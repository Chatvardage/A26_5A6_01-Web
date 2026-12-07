import type { Textes } from '../types';

const tr: Textes = {
  pages: {
    titreTelechargement: "Chatvardage'ı indir",
    descriptionTelechargement:
      "Android, Windows, macOS ve Linux için Chatvardage'ın en son sürümünü indir.",
    titreGuide: 'Kullanım kılavuzu — Chatvardage',
    descriptionGuide: "Chatvardage'ı kur, hesap oluştur, mesajlaş ve ekiple iletişime geç.",
  },
  commun: {
    allerAuContenu: 'İçeriğe geç',
    navigation: 'Ana gezinme',
    ouvrirNavigateur: 'Tarayıcıda aç',
    telechargements: 'İndirmeler',
    guide: 'Kullanım kılavuzu',
    langue: 'Dil',
    demo: 'Demo modu (yalnızca geliştirme): sürümler, boyutlar ve özet değerleri gerçek değildir. İndirme düğmeleri hiçbir şey indirmez.',
  },
  pied: {
    probleme: 'Chatvardage ile ilgili bir sorun mu var? Bize yaz: {courriel}.',
    consulterGuide: 'Kullanım kılavuzuna göz at',
    miseAJour: 'Sürüm listesinin güncellenme tarihi: {date}.',
  },
  accueil: {
    titre: 'Chatvardage: her yerde yanında olan sohbet',
    chapeau: 'Cihazına uygun en son Chatvardage sürümünü indir.',
    versionDetectee: 'Sürüm {version}, cihazın için algılandı.',
    bientot: 'Bu sürüm yakında geliyor.',
    indisponible:
      'Chatvardage henüz {plateforme} için kullanılamıyor. Diğer platformlar aşağıda listelenmiştir.',
    points: [
      'Ekipçe sohbet etmek için kanallar, sesli ve görüntülü aramalar ve şifreli özel mesajlar.',
      'Bilgisayarda, telefonda ve tarayıcıda aynı deneyim, 15 dilde.',
      'Açık ya da koyu yirmi yedi renk paleti veya kendi renklerin.',
    ],
  },
  liste: {
    chargement: 'Sürümler yükleniyor…',
    erreur: 'Sürüm listesi yüklenemedi. Sayfayı yenile veya daha sonra tekrar dene.',
    aucune: 'Şu an kullanılabilir bir sürüm yok.',
  },
  carte: {
    recommande: 'Cihazın için önerilir',
    version: 'Sürüm',
    publiee: 'Yayın tarihi',
    architecture: 'Mimari',
    taille: 'Boyut',
    versionMinimale: 'Minimum sürüm',
    empreinte: 'SHA-256 özeti:',
    instructions: 'Kurulum talimatları',
    aSavoir: 'Bilmen gerekenler',
  },
  boutons: {
    telecharger: '{plateforme} için Chatvardage {version} sürümünü indir',
    telechargerVersion: '{version} sürümünü indir',
    pourPlateforme: '{plateforme} için {action}',
    bientotSur: '{plateforme} için yakında',
  },
  installation: {
    'Télécharger le fichier APK depuis cette page.': 'APK dosyasını bu sayfadan indir.',
    'Ouvrir le fichier téléchargé. Si Android le demande, autoriser l’installation depuis des sources inconnues pour ton navigateur (Paramètres > Applications > Accès spécial > Installer des applications inconnues).':
      'İndirilen dosyayı aç. Android isterse tarayıcın için bilinmeyen kaynaklardan yüklemeye izin ver (Ayarlar > Uygulamalar > Özel uygulama erişimi > Bilinmeyen uygulamaları yükle).',
    'Si Play Protect affiche un avertissement, choisir « Plus de détails » puis « Installer quand même ».':
      'Play Protect bir uyarı gösterirse önce “Diğer ayrıntılar”, ardından “Yine de yükle” seçeneğine dokun.',
    'Confirmer l’installation, puis ouvrir Chatvardage et se connecter.':
      "Yüklemeyi onayla, ardından Chatvardage'ı aç ve giriş yap.",
    'Cet APK est distribué hors du Play Store : Play Protect peut afficher un avertissement lors de l’installation.':
      'Bu APK, Play Store dışında dağıtılır: Play Protect yükleme sırasında bir uyarı gösterebilir.',
    'Les mises à jour ne sont pas automatiques : revenir sur cette page pour obtenir une nouvelle version.':
      'Güncellemeler otomatik değildir: yeni bir sürüm almak için bu sayfaya geri dön.',
    'Télécharger l’installateur (.exe).': 'Yükleyiciyi (.exe) indir.',
    'Double-cliquer sur le fichier et suivre l’assistant d’installation.':
      'Dosyaya çift tıkla ve kurulum sihirbazındaki adımları izle.',
    'Lancer Chatvardage depuis le menu Démarrer.': "Chatvardage'ı Başlat menüsünden çalıştır.",
    'Si l’installateur n’est pas signé, Windows SmartScreen peut afficher « Windows a protégé votre ordinateur » : cliquer sur « Informations complémentaires » puis « Exécuter quand même ».':
      'Yükleyici imzalı değilse Windows SmartScreen “Windows bilgisayarınızı korudu” uyarısını gösterebilir: önce “Ek bilgi”, ardından “Yine de çalıştır” seçeneğine tıkla.',
    'Télécharger l’image disque (.dmg).': 'Disk görüntüsünü (.dmg) indir.',
    'Ouvrir le fichier et glisser Chatvardage dans le dossier Applications.':
      "Dosyayı aç ve Chatvardage'ı Uygulamalar klasörüne sürükle.",
    'Lancer Chatvardage depuis le dossier Applications.':
      "Chatvardage'ı Uygulamalar klasöründen başlat.",
    'Si l’application n’est pas notarisée, Gatekeeper bloque le premier lancement : faire un clic droit sur l’application, choisir « Ouvrir », puis confirmer « Ouvrir ». Autre option : Réglages Système > Confidentialité et sécurité > « Ouvrir quand même ».':
      'Uygulama noter onaylı değilse Gatekeeper ilk açılışı engeller: uygulamaya sağ tıkla, “Aç” seçeneğini seç, ardından “Aç” ile onayla. Diğer seçenek: Sistem Ayarları > Gizlilik ve Güvenlik > “Yine de Aç”.',
    'Cette build arm64 exige un Mac Apple Silicon (puce M). Aucune build pour Mac Intel n’est distribuée.':
      "Bu arm64 sürümü, Apple Silicon (M çip) bir Mac gerektirir. Intel işlemcili Mac'ler için bir sürüm dağıtılmıyor.",
    'Télécharger le fichier AppImage.': 'AppImage dosyasını indir.',
    'Le rendre exécutable : chmod +x Chatvardage-*.AppImage':
      'Dosyayı çalıştırılabilir yap: chmod +x Chatvardage-*.AppImage',
    'Le lancer : ./Chatvardage-*.AppImage': 'Dosyayı çalıştır: ./Chatvardage-*.AppImage',
    'Certaines distributions exigent FUSE pour exécuter un AppImage (paquet libfuse2 sur Ubuntu 22.04 et plus récent).':
      'Bazı dağıtımlar, AppImage dosyalarını çalıştırmak için FUSE gerektirir (Ubuntu 22.04 ve sonrasında libfuse2 paketi).',
    'Chatvardage ne s’installe pas directement depuis un fichier sur iPhone et iPad : il faudra passer par l’App Store ou par TestFlight.':
      'Chatvardage, iPhone ve iPad cihazlara doğrudan bir dosyadan yüklenemez: App Store veya TestFlight üzerinden yüklemen gerekecek.',
    'Pour TestFlight : installer l’app TestFlight depuis l’App Store.':
      "TestFlight için: TestFlight uygulamasını App Store'dan yükle.",
    'Ouvrir ensuite le lien d’invitation Chatvardage sur ton appareil, puis toucher « Accepter » et « Installer » dans TestFlight.':
      "Ardından Chatvardage davet bağlantısını cihazında aç ve TestFlight'ta önce “Kabul Et”, sonra “Yükle” düğmesine dokun.",
    'Aucune version iOS n’est publiée pour le moment.': 'Şu an yayımlanmış bir iOS sürümü yok.',
    'Une version de test TestFlight expire après 90 jours : il faudra la mettre à jour depuis TestFlight.':
      'Bir TestFlight test sürümünün süresi 90 gün sonra dolar: sürümü TestFlight üzerinden güncellemen gerekecek.',
    'Vérifier l’architecture (Apple Silicon ou Intel) indiquée sur la carte avant de télécharger.':
      'İndirmeden önce kartta belirtilen mimariyi (Apple Silicon veya Intel) kontrol et.',
  },
  guide: {
    titre: 'Kullanım kılavuzu',
    chapeau:
      "Kurulumdan ilk mesaja kadar, Chatvardage'ı telefonunda, bilgisayarında veya tarayıcıda kullanmak için gereken her şey.",
    bouton: "Chatvardage'ı indir",
    sommaire: 'Kılavuzun içindekiler',
    carte: '{plateforme} kurulumu',
    version: 'Sürüm {version}',
    bientot: 'Yakında',
    erreur: 'Sürümlere şu an ulaşılamıyor. İndirme sayfasından tekrar dene.',
    sections: [
      {
        id: 'installation',
        sommaire: 'Kurulum ve güncelleme',
        titre: 'Kurulum ve güncelleme',
        blocs: [
          {
            type: 'p',
            texte:
              "İndirme sayfasında platformunu seç. Kartta dosyanın sürümü, mimarisi, boyutu ve SHA-256 özeti yer alır. Hiçbir şey kurmadan Chatvardage'ı tarayıcıda da açabilirsin.",
          },
          { type: 'versions' },
          {
            type: 'p',
            texte:
              "Güncellemek için yeni dosyayı, eski sürümü kaldırmadan onun üzerine kur. macOS'ta Uygulamalar klasöründeki uygulamayı, Linux'ta ise AppImage dosyasını değiştir. Hesapların ve mesajların sunucuda kalır. Uygulamayı kaldırmak yerel oturumunu siler: tekrar giriş yapman gerekir.",
          },
        ],
      },
      {
        id: 'compte',
        sommaire: 'Hesap oluştur',
        titre: 'Hesap oluşturma ve giriş yapma',
        blocs: [
          {
            type: 'ol',
            items: [
              "Chatvardage'ı aç ve “Hesap oluştur” seçeneğine dokun.",
              '3 ile 20 karakter arasında bir kullanıcı adı (harf, rakam, kısa çizgi veya alt çizgi), e-posta adresini ve harflerin yanı sıra en az bir rakam ya da sembol içeren, 8 ile 128 karakter arasında bir şifre gir. Şifreyi onayla.',
              '“Hesabı oluştur” düğmesine dokunarak kaydol, e-postayla gelen onay bağlantısını aç, ardından kullanıcı adın veya e-postan ve şifrenle giriş yap. Hesap oluşturmak için davet gerekmez.',
            ],
          },
          {
            type: 'p',
            texte:
              'Aynı hesap telefonda, bilgisayarda ve tarayıcıda çalışır. Profilinden takma adını, fotoğrafını, şifreni, dili (15 dil) ve görünümü değiştirebilir, çıkış yapabilir veya hesabını silebilirsin.',
          },
          {
            type: 'p',
            texte:
              'Oturumunun süresi dolarsa tekrar giriş yap. Çok fazla giriş denemesinden sonra tekrar denemeden önce biraz bekle.',
          },
        ],
      },
      {
        id: 'messages',
        sommaire: 'Mesajlaşma',
        titre: 'Mesajlaşma',
        blocs: [
          { type: 'h3', texte: 'Sunucular ve kanallar' },
          {
            type: 'p',
            texte:
              'Bir sunucu insanları bir araya getirir ve metin ile sesli kanallar içerir. Herkese açık sunucuları keşfet veya kendi sunucunu oluştur. Özel bir sunucuya davetle katılınır: daveti bekleyen davetlerinden kabul et.',
          },
          {
            type: 'p',
            texte:
              'Chatvardage sunucusunda “#duyurular” ekibin duyurularına ayrılmıştır. “#genel” herkese açıktır.',
          },
          { type: 'h3', texte: 'Özel mesajlar, gruplar ve arama' },
          {
            type: 'p',
            texte:
              '“Yeni özel mesaj” seçeneğine dokun, en az iki karakterle bir kullanıcı adı ara ve konuşacağın kişiyi seç ya da özel bir grup oluştur. Yazma alanının yanındaki kilit, mesajı uçtan uca şifreler: yalnızca katılımcıların cihazları onu okuyabilir. Arama, bir mesajı tüm kanallarında ve sohbetlerinde bulur.',
          },
          {
            type: 'p',
            texte:
              'Bir kanal veya sohbet aç, metnini yaz ve gönder. Mesajlar anında iletilir ve en fazla 4.000 karakter içerebilir. Telefonda mesajlarından birini düzenlemek veya herkes için silmek için üzerine uzun bas.',
          },
          { type: 'h3', texte: 'Sesli mesajlar ve aramalar' },
          {
            type: 'p',
            texte:
              'Yazma alanındaki mikrofon en fazla 30 saniyelik bir sesli mesaj kaydeder. “Yazıya dök” onu metne dönüştürür; şifreli bir sesli mesajda ses bu durumda sunucuya gönderileceği için Chatvardage önce iznini ister.',
          },
          {
            type: 'p',
            texte:
              'Sesli kanalda uçtan uca şifreli sesli ve görüntülü aramalar yapılır; bilgisayarda ve Android uygulamasında ekran paylaşımı ile kamera filtreleri de kullanılabilir.',
          },
          { type: 'h3', texte: 'Sohbet teması' },
          {
            type: 'p',
            texte:
              'Özel mesajda veya grupta, başlıktaki “Sohbet teması” düğmesiyle bir palet, özel renkler ya da arka plan fotoğrafı seçebilirsin. “Fotoğraf kadrajı” bölümünde fotoğrafı sürükleyerek yerleştirir, bilgisayarda fare tekerleğiyle, telefonda iki parmakla yakınlaştırırsın; “Ortala” onu yeniden ortaya alır. Fotoğraf varken “Şeffaf” kartı onu renk perdesi olmadan gösterir. Bu temayı tüm üyeler görür ve onlarda da anında değişir; “Varsayılan (uygulama teması)” her şeyi kaldırır: renkler, fotoğraf ve kadraj.',
          },
          { type: 'h3', texte: 'Bir mesajı yanıtlama' },
          {
            type: 'p',
            texte:
              'Bilgisayarda imleci mesajın üzerine getir ve “Yanıtla” düğmesine tıkla: yanıtın önizlemesi yazma alanının üstünde görünür; çarpı işareti metnini silmeden yanıtı iptal eder. Telefonda başka birinin mesajını sağa (kendi mesajını sola) kaydır veya uzun basınca açılan menüden “Yanıtla” seçeneğini seç.',
          },
          {
            type: 'p',
            texte:
              'Mesajında, asıl mesajın yazarı ve bir alıntısı görünür. Asıl mesaj silinirse yanıt, içeriğini göstermeden bunu belirtir.',
          },
          { type: 'h3', texte: 'Emoji ile tepki verme' },
          {
            type: 'p',
            texte:
              'Her kişi bir mesaja yalnızca bir tepki verebilir: başka bir tepki seçmek öncekinin yerini alır, aynısını yeniden seçmek onu kaldırır. Bilgisayarda ❤️ eklemek veya kaldırmak için mesaja çift tıkla ya da mesajın işlem çubuğundan emoji seçiciyi aç. Telefonda ❤️ için mesaja iki kez dokun veya çubuktan ya da tam emoji seçiciden bir emoji seçmek için uzun bas.',
          },
          {
            type: 'p',
            texte:
              'Tepkiler, sayılarıyla birlikte mesajın altında görünür. “Tepkiler” panelini açmak için onlara dokun: panel tepki verenleri listeler ve kendi tepkini kaldırmanı sağlar.',
          },
        ],
      },
      {
        id: 'autorisations',
        sommaire: 'İzinler ve roller',
        titre: 'İzinler ve roller',
        blocs: [
          {
            type: 'p',
            texte:
              'Uyarı almak istiyorsan bildirimlere izin ver. Cihazının bildirim ayarlarını ve “Rahatsız Etmeyin” modunu da kontrol et. Okunmamış mesaj rozetleri uygulamada görünmeye devam eder.',
          },
          {
            type: 'p',
            texte:
              'Chatvardage mikrofon erişimini sesli mesajlar ve aramalar için, kamera erişimini görüntü için yalnızca bunları kullandığında ister. Konumunu asla istemez. Galeri yalnızca bir fotoğraf seçtiğinde kullanılır.',
          },
          {
            type: 'p',
            texte:
              "Discord'da olduğu gibi her sunucunun kendi rolleri vardır. Yetkisi olan kişiler ad, renk ve izinlerle roller oluşturur ve bunları üyelere verir. Birden fazla rolün izinleri toplanır ve yalnızca kendi rolünün altındaki rolleri yönetebilirsin.",
          },
          {
            type: 'roles',
            items: [
              {
                terme: '@everyone',
                definition:
                  'Okumak ve yazmak, kendi mesajlarını düzenlemek veya silmek, sunucudan ayrılmak.',
              },
              {
                terme: 'Moderatör',
                definition:
                  'Her sunucuyla birlikte oluşturulur: kanalları yönetmek, davet etmek, daha alt rütbedeki bir üyeyi atmak veya yasaklamak ve başkalarının mesajlarını silmek.',
              },
              {
                terme: 'Oluşturulan roller',
                definition: 'Rolü oluşturan kişinin seçtiği izinler.',
              },
              {
                terme: 'Sahip',
                definition:
                  'Tüm izinler; Moderatör rolünü her zaman korur. Bir sunucu oluşturduğunda bu rolü alırsın.',
              },
              {
                terme: 'Yönetici',
                definition: "Chatvardage'dan sorumlu ekibin üyesi.",
              },
            ],
          },
        ],
      },
      {
        id: 'assistant',
        sommaire: 'Yapay zekâ asistanı bağla',
        titre: 'Yapay zekâ asistanı bağla',
        blocs: [
          {
            type: 'p',
            texte:
              'Bilgisayarda bir yapay zekâ asistanı (Claude Desktop, Claude Code, Cursor, VS Code veya herhangi bir MCP istemcisi) senin adına sunucularının rollerini görüntüleyip yönetebilir. Kurulu uygulama gereken her şeyi içerir: başka bir şey indirmene gerek yok.',
          },
          {
            type: 'ol',
            items: [
              'Profilini aç, **Yapay zekâ asistanı** bölümünde şifreni gir ve **Asistan bağla** seçeneğini seç.',
              "Claude Desktop için **Claude Desktop'a ekle** seçeneğini seç, ardından Claude Desktop'ı yeniden başlat.",
              "Başka bir asistan için **Yapılandırmayı kopyala** seçeneğini seç, yapılandırmayı asistanın MCP sunucularına yapıştır, ardından Chatvardage'ı yüklemesi için asistanı yeniden başlat.",
            ],
          },
          {
            type: 'p',
            texte:
              'Asistan senin izinlerinle hareket eder, asla daha fazlasıyla değil. **Asistanın bağlantısını kes** oturumunu istediğin an kapatır.',
          },
        ],
      },
      {
        id: 'limites',
        sommaire: 'Başlamadan önce',
        titre: 'Başlamadan önce',
        blocs: [
          {
            type: 'ul',
            items: [
              'Uygulama test aşamasında: hatalar ve yavaşlıklar olabilir. Uygulamada hassas veya gizli bilgiler paylaşma.',
              'İnternet bağlantısı gerekir. Taslaklar, uygulama açık olduğu sürece hafızada kalır.',
              "Android'de, uygulama kapalıyken de bildirim almak için sistem bildirimlerine izin ver.",
              'Güncellemeler elle yapılır. Android sürümü Play Store dışında APK olarak dağıtılır; masaüstü sürümleri imzalı değildir.',
              'Şu an kurulabilir bir iOS uygulaması dağıtılmıyor.',
            ],
          },
        ],
      },
      {
        id: 'questions',
        sommaire: 'Sık sorulan sorular',
        titre: 'Sık sorulan sorular',
        blocs: [
          {
            type: 'faq',
            items: [
              {
                question: 'Site veya uygulama Wi-Fi ağımda çalışmıyor',
                reponse:
                  'Bazı okul veya iş ağları yeni alan adlarını filtreler. Mobil veriyi dene. Bu şekilde çalışıyorsa ağ yöneticisinden chatvardage.xyz ve api.chatvardage.xyz adreslerine izin vermesini iste. Yazımı da kontrol et: “chatvardage”, “chat” ile başlar.',
              },
              {
                question: '“Şu an sunucuya ulaşılamıyor”',
                reponse:
                  'Bağlantını kontrol et ve tekrar dene. Sorun devam ederse tarih ve saati belirterek bize yaz. Çok hızlı çok fazla mesaj gönderirsen tekrar denemeden önce biraz bekle.',
              },
              {
                question: 'Şifremi unuttum',
                reponse:
                  'Giriş ekranında “Şifreni mi unuttun?” seçeneğine dokun ve e-postayla gelen bağlantıyı izle. Birkaç dakika içinde ulaşmazsa chatvardage@outlook.com adresine yaz. Şifreni bize asla gönderme.',
              },
              {
                question: 'Sürümümü nasıl öğrenirim?',
                reponse:
                  "Android'de: Cihaz ayarları → Uygulamalar → Chatvardage. Windows'ta: Ayarlar → Yüklü uygulamalar. macOS'ta: Uygulamalar → Chatvardage → Bilgi Al. Linux'ta AppImage dosyasının adına bak. Bu sürümü indirme kartındaki sürümle karşılaştır.",
              },
            ],
          },
        ],
      },
      {
        id: 'contact',
        sommaire: 'Sorun bildir',
        titre: 'Bir sorun mu var? Bize ulaş.',
        blocs: [
          {
            type: 'p',
            texte:
              'chatvardage@outlook.com adresine yaz. Ne yapmak istediğini, ne olduğunu, tarih ve saati, cihazını ve Chatvardage sürümünü belirt.',
          },
          {
            type: 'p',
            texte:
              'Sorunu yeniden oluşturma adımlarını ve mümkünse özel bilgilerin gizlendiği bir ekran görüntüsünü ekle. Şifreni asla kimseyle paylaşma.',
          },
        ],
      },
    ],
  },
};

export default tr;
