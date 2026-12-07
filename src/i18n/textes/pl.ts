import type { Textes } from '../types';

const pl: Textes = {
  pages: {
    titreTelechargement: 'Pobierz Chatvardage',
    descriptionTelechargement:
      'Pobierz najnowszą wersję Chatvardage na systemy Android, Windows, macOS i Linux.',
    titreGuide: 'Przewodnik użytkownika — Chatvardage',
    descriptionGuide:
      'Jak zainstalować Chatvardage, utworzyć konto, wymieniać wiadomości i skontaktować się z zespołem.',
  },
  commun: {
    allerAuContenu: 'Przejdź do treści',
    navigation: 'Nawigacja główna',
    ouvrirNavigateur: 'Otwórz w przeglądarce',
    telechargements: 'Pobieranie',
    guide: 'Przewodnik użytkownika',
    langue: 'Język',
    demo: 'Tryb demo (tylko podczas programowania): wersje, rozmiary i skróty są fikcyjne. Przyciski pobierania niczego nie pobierają.',
  },
  pied: {
    probleme: 'Masz problem z Chatvardage? Napisz do nas na {courriel}.',
    consulterGuide: 'Zobacz przewodnik użytkownika',
    miseAJour: 'Lista wersji zaktualizowana {date}.',
  },
  accueil: {
    titre: 'Chatvardage — czat, który jest zawsze z tobą',
    chapeau: 'Pobierz najnowszą wersję Chatvardage dopasowaną do twojego urządzenia.',
    versionDetectee: 'Wersja {version}, wykryta dla twojego urządzenia.',
    bientot: 'Ta wersja pojawi się wkrótce.',
    indisponible:
      'Chatvardage nie jest jeszcze dostępny dla systemu {plateforme}. Pozostałe platformy znajdziesz poniżej.',
    points: [
      'Kanały, rozmowy głosowe i wideo oraz szyfrowane wiadomości prywatne do czatowania w zespole.',
      'To samo na komputerze, na telefonie i w przeglądarce, w 15 językach.',
      'Dwadzieścia siedem palet kolorów, jasnych lub ciemnych, albo twoje własne kolory.',
    ],
  },
  liste: {
    chargement: 'Wczytywanie wersji…',
    erreur: 'Nie udało się wczytać listy wersji. Odśwież stronę lub spróbuj ponownie później.',
    aucune: 'Obecnie nie ma dostępnych wersji.',
  },
  carte: {
    recommande: 'Zalecane dla twojego urządzenia',
    version: 'Wersja',
    publiee: 'Data publikacji',
    architecture: 'Architektura',
    taille: 'Rozmiar',
    versionMinimale: 'Minimalna wersja',
    empreinte: 'Skrót SHA-256:',
    instructions: 'Instrukcja instalacji',
    aSavoir: 'Warto wiedzieć',
  },
  boutons: {
    telecharger: 'Pobierz Chatvardage {version} dla systemu {plateforme}',
    telechargerVersion: 'Pobierz wersję {version}',
    pourPlateforme: '{action} dla systemu {plateforme}',
    bientotSur: 'Wkrótce dla systemu {plateforme}',
  },
  installation: {
    'Télécharger le fichier APK depuis cette page.': 'Pobierz plik APK z tej strony.',
    'Ouvrir le fichier téléchargé. Si Android le demande, autoriser l’installation depuis des sources inconnues pour ton navigateur (Paramètres > Applications > Accès spécial > Installer des applications inconnues).':
      'Otwórz pobrany plik. Jeśli Android o to poprosi, zezwól przeglądarce na instalowanie aplikacji z nieznanych źródeł (Ustawienia > Aplikacje > Specjalny dostęp aplikacji > Instalowanie nieznanych aplikacji).',
    'Si Play Protect affiche un avertissement, choisir « Plus de détails » puis « Installer quand même ».':
      'Jeśli Play Protect wyświetli ostrzeżenie, wybierz „Więcej szczegółów”, a potem „Zainstaluj mimo to”.',
    'Confirmer l’installation, puis ouvrir Chatvardage et se connecter.':
      'Potwierdź instalację, a następnie otwórz Chatvardage i zaloguj się.',
    'Cet APK est distribué hors du Play Store : Play Protect peut afficher un avertissement lors de l’installation.':
      'Ten plik APK jest rozpowszechniany poza Play Store: Play Protect może wyświetlić ostrzeżenie podczas instalacji.',
    'Les mises à jour ne sont pas automatiques : revenir sur cette page pour obtenir une nouvelle version.':
      'Aktualizacje nie są automatyczne: wróć na tę stronę, aby pobrać nową wersję.',
    'Télécharger l’installateur (.exe).': 'Pobierz instalator (.exe).',
    'Double-cliquer sur le fichier et suivre l’assistant d’installation.':
      'Kliknij dwukrotnie plik i postępuj zgodnie z instrukcjami kreatora instalacji.',
    'Lancer Chatvardage depuis le menu Démarrer.': 'Uruchom Chatvardage z menu Start.',
    'Si l’installateur n’est pas signé, Windows SmartScreen peut afficher « Windows a protégé votre ordinateur » : cliquer sur « Informations complémentaires » puis « Exécuter quand même ».':
      'Jeśli instalator nie jest podpisany, Windows SmartScreen może wyświetlić komunikat „System Windows ochronił ten komputer”: kliknij „Więcej informacji”, a potem „Uruchom mimo to”.',
    'Télécharger l’image disque (.dmg).': 'Pobierz obraz dysku (.dmg).',
    'Ouvrir le fichier et glisser Chatvardage dans le dossier Applications.':
      'Otwórz plik i przeciągnij Chatvardage do folderu Aplikacje.',
    'Lancer Chatvardage depuis le dossier Applications.':
      'Uruchom Chatvardage z folderu Aplikacje.',
    'Si l’application n’est pas notarisée, Gatekeeper bloque le premier lancement : faire un clic droit sur l’application, choisir « Ouvrir », puis confirmer « Ouvrir ». Autre option : Réglages Système > Confidentialité et sécurité > « Ouvrir quand même ».':
      'Jeśli aplikacja nie jest notaryzowana, Gatekeeper blokuje pierwsze uruchomienie: kliknij aplikację prawym przyciskiem myszy, wybierz „Otwórz”, a następnie potwierdź przyciskiem „Otwórz”. Inna możliwość: Ustawienia systemowe > Prywatność i ochrona > „Otwórz mimo to”.',
    'Cette build arm64 exige un Mac Apple Silicon (puce M). Aucune build pour Mac Intel n’est distribuée.':
      'Ta wersja arm64 wymaga komputera Mac z Apple Silicon (układ M). Wersja dla komputerów Mac z procesorem Intel nie jest rozpowszechniana.',
    'Télécharger le fichier AppImage.': 'Pobierz plik AppImage.',
    'Le rendre exécutable : chmod +x Chatvardage-*.AppImage':
      'Nadaj mu uprawnienia do wykonywania: chmod +x Chatvardage-*.AppImage',
    'Le lancer : ./Chatvardage-*.AppImage': 'Uruchom go: ./Chatvardage-*.AppImage',
    'Certaines distributions exigent FUSE pour exécuter un AppImage (paquet libfuse2 sur Ubuntu 22.04 et plus récent).':
      'Niektóre dystrybucje wymagają FUSE do uruchomienia pliku AppImage (pakiet libfuse2 w Ubuntu 22.04 i nowszych).',
    'Chatvardage ne s’installe pas directement depuis un fichier sur iPhone et iPad : il faudra passer par l’App Store ou par TestFlight.':
      'Na urządzeniach iPhone i iPad Chatvardage nie da się zainstalować bezpośrednio z pliku: trzeba będzie skorzystać z App Store lub TestFlight.',
    'Pour TestFlight : installer l’app TestFlight depuis l’App Store.':
      'W przypadku TestFlight: zainstaluj aplikację TestFlight z App Store.',
    'Ouvrir ensuite le lien d’invitation Chatvardage sur ton appareil, puis toucher « Accepter » et « Installer » dans TestFlight.':
      'Następnie otwórz na swoim urządzeniu link z zaproszeniem do Chatvardage i stuknij „Akceptuj” oraz „Zainstaluj” w TestFlight.',
    'Aucune version iOS n’est publiée pour le moment.':
      'Obecnie nie opublikowano żadnej wersji na iOS.',
    'Une version de test TestFlight expire après 90 jours : il faudra la mettre à jour depuis TestFlight.':
      'Wersja testowa w TestFlight wygasa po 90 dniach: trzeba będzie ją zaktualizować w TestFlight.',
    'Vérifier l’architecture (Apple Silicon ou Intel) indiquée sur la carte avant de télécharger.':
      'Przed pobraniem sprawdź architekturę (Apple Silicon lub Intel) podaną na karcie.',
  },
  guide: {
    titre: 'Przewodnik użytkownika',
    chapeau:
      'Od instalacji po pierwszą wiadomość: wszystko, czego potrzebujesz, aby korzystać z Chatvardage na telefonie, na komputerze lub w przeglądarce.',
    bouton: 'Pobierz Chatvardage',
    sommaire: 'Spis treści przewodnika',
    carte: 'Instalacja – {plateforme}',
    version: 'Wersja {version}',
    bientot: 'Wkrótce dostępne',
    erreur: 'Wersje są chwilowo niedostępne. Spróbuj ponownie na stronie pobierania.',
    sections: [
      {
        id: 'installation',
        sommaire: 'Instalacja i aktualizacja',
        titre: 'Instalacja i aktualizacja',
        blocs: [
          {
            type: 'p',
            texte:
              'Wybierz swoją platformę na stronie pobierania. Karta pokazuje wersję, architekturę, rozmiar i skrót SHA-256 pliku. Możesz też otworzyć Chatvardage w przeglądarce, bez instalowania czegokolwiek.',
          },
          { type: 'versions' },
          {
            type: 'p',
            texte:
              'Aby zaktualizować aplikację, zainstaluj nowy plik na poprzednią wersję, bez jej odinstalowywania. W systemie macOS zastąp aplikację w folderze Aplikacje, a w systemie Linux zastąp plik AppImage. Twoje konta i wiadomości pozostają na serwerze. Odinstalowanie aplikacji usuwa lokalną sesję: trzeba będzie zalogować się ponownie.',
          },
        ],
      },
      {
        id: 'compte',
        sommaire: 'Utwórz konto',
        titre: 'Tworzenie konta i logowanie',
        blocs: [
          {
            type: 'ol',
            items: [
              'Otwórz Chatvardage i wybierz „Utwórz konto”.',
              'Wpisz nazwę użytkownika o długości od 3 do 20 znaków (litery, cyfry, łącznik lub podkreślenie), swój e-mail i hasło o długości od 8 do 128 znaków, zawierające litery oraz co najmniej jedną cyfrę lub symbol. Potwierdź hasło.',
              'Zarejestruj się, otwórz link potwierdzający z e-maila, a następnie zaloguj się nazwą użytkownika lub e-mailem i hasłem. Do utworzenia konta nie potrzebujesz zaproszenia.',
            ],
          },
          {
            type: 'p',
            texte:
              'To samo konto działa na telefonie, na komputerze i w przeglądarce. W profilu możesz zmienić pseudonim, zdjęcie, hasło, język (15 języków) i wygląd, wylogować się lub usunąć konto.',
          },
          {
            type: 'p',
            texte:
              'Jeśli sesja wygaśnie, zaloguj się ponownie. Po zbyt wielu próbach logowania odczekaj chwilę, zanim spróbujesz znowu.',
          },
        ],
      },
      {
        id: 'messages',
        sommaire: 'Wymiana wiadomości',
        titre: 'Wymiana wiadomości',
        blocs: [
          { type: 'h3', texte: 'Serwery i kanały' },
          {
            type: 'p',
            texte:
              'Serwer skupia ludzi i zawiera kanały tekstowe oraz głosowe. Odkrywaj serwery publiczne lub utwórz własny. Do serwera prywatnego dołączasz na zaproszenie: zaakceptuj je na liście oczekujących zaproszeń.',
          },
          {
            type: 'p',
            texte:
              'Na serwerze Chatvardage kanał „#ogłoszenia” jest zarezerwowany dla ogłoszeń zespołu. „#ogólny” jest otwarty dla wszystkich.',
          },
          { type: 'h3', texte: 'Wiadomości prywatne, grupy i wyszukiwanie' },
          {
            type: 'p',
            texte:
              'Wybierz „Nowa wiadomość prywatna”, wyszukaj nazwę użytkownika, wpisując co najmniej dwa znaki, i wybierz rozmówcę albo utwórz grupę prywatną. Kłódka obok pola wpisywania szyfruje wiadomość end-to-end: odczytać ją mogą tylko urządzenia uczestników. Wyszukiwarka znajdzie wiadomość we wszystkich twoich kanałach i rozmowach.',
          },
          {
            type: 'p',
            texte:
              'Otwórz kanał lub rozmowę, wpisz tekst i wyślij go. Wiadomości docierają w czasie rzeczywistym i mogą mieć do 4000 znaków. Na telefonie przytrzymaj jedną ze swoich wiadomości, aby ją edytować lub usunąć dla wszystkich.',
          },
          { type: 'h3', texte: 'Wiadomości głosowe i rozmowy' },
          {
            type: 'p',
            texte:
              'Mikrofon w polu wpisywania nagrywa wiadomość głosową trwającą maksymalnie 30 sekund. „Transkrybuj” zamienia ją na tekst; w przypadku zaszyfrowanej wiadomości głosowej Chatvardage najpierw prosi o zgodę, ponieważ nagranie jest wtedy wysyłane na serwer.',
          },
          {
            type: 'p',
            texte:
              'Kanał głosowy obsługuje szyfrowane end-to-end rozmowy audio i wideo, z udostępnianiem ekranu na komputerze i w aplikacji na Androida oraz filtrami kamery.',
          },
          { type: 'h3', texte: 'Motyw rozmowy' },
          {
            type: 'p',
            texte:
              'W wiadomości prywatnej lub w grupie przycisk „Motyw rozmowy” w nagłówku pozwala wybrać paletę, własne kolory albo zdjęcie w tle. W „Kadrowaniu zdjęcia” przeciągasz zdjęcie na miejsce i powiększasz je kółkiem myszy na komputerze albo dwoma palcami na telefonie; „Wyśrodkuj” przywraca je na środek. Gdy jest zdjęcie, karta „Przezroczysty” pokazuje je bez kolorowej nakładki. Ten motyw widzą wszyscy członkowie i zmienia się u nich na bieżąco; „Domyślny (motyw aplikacji)” usuwa wszystko: kolory, zdjęcie i kadrowanie.',
          },
          { type: 'h3', texte: 'Odpowiadanie na wiadomość' },
          {
            type: 'p',
            texte:
              'Na komputerze najedź kursorem na wiadomość i kliknij „Odpowiedz”: podgląd odpowiedzi pojawi się nad polem wpisywania, a krzyżyk ją anuluje bez usuwania twojego tekstu. Na telefonie przesuń wiadomość innej osoby w prawo (swoją w lewo) albo wybierz „Odpowiedz” w menu, które pojawia się po przytrzymaniu wiadomości.',
          },
          {
            type: 'p',
            texte:
              'Twoja wiadomość pokazuje autora i fragment oryginalnej wiadomości. Jeśli oryginał zostanie usunięty, odpowiedź o tym informuje, nie pokazując jego treści.',
          },
          { type: 'h3', texte: 'Reagowanie emoji' },
          {
            type: 'p',
            texte:
              'Każda osoba może dodać do wiadomości jedną reakcję: wybranie innej zastępuje poprzednią, a ponowne wybranie tej samej ją usuwa. Na komputerze kliknij dwukrotnie wiadomość, aby dodać lub usunąć ❤️, albo otwórz selektor emoji z paska akcji wiadomości. Na telefonie stuknij dwukrotnie wiadomość, aby dodać ❤️, albo przytrzymaj ją, aby wybrać emoji z paska lub z pełnego selektora.',
          },
          {
            type: 'p',
            texte:
              'Reakcje wyświetlają się pod wiadomością wraz z licznikiem. Stuknij je, aby otworzyć panel „Reakcje”: pokazuje on listę osób i pozwala usunąć twoją reakcję.',
          },
        ],
      },
      {
        id: 'autorisations',
        sommaire: 'Zgody i role',
        titre: 'Zgody i role',
        blocs: [
          {
            type: 'p',
            texte:
              'Zezwól na powiadomienia, jeśli chcesz otrzymywać alerty. Sprawdź też ustawienia powiadomień na urządzeniu i tryb „Nie przeszkadzać”. Znaczniki nieprzeczytanych wiadomości pozostają widoczne w aplikacji.',
          },
          {
            type: 'p',
            texte:
              'Chatvardage prosi o dostęp do mikrofonu (do wiadomości głosowych i rozmów) oraz do kamery (do wideo) tylko wtedy, gdy z nich korzystasz. Nigdy nie prosi o twoją lokalizację. Galeria jest używana tylko wtedy, gdy wybierasz zdjęcie.',
          },
          {
            type: 'p',
            texte:
              'Każdy serwer ma własne role, podobnie jak w aplikacji Discord. Osoby z odpowiednim uprawnieniem tworzą role z nazwą, kolorem i uprawnieniami, a następnie przydzielają je członkom. Uprawnienia z kilku ról się sumują, a zarządzać można tylko rolami umieszczonymi niżej niż własna.',
          },
          {
            type: 'roles',
            items: [
              {
                terme: '@everyone',
                definition:
                  'Czytanie i pisanie, edytowanie lub usuwanie własnych wiadomości, opuszczenie serwera.',
              },
              {
                terme: 'Moderator',
                definition:
                  'Tworzony wraz z każdym serwerem: zarządzanie kanałami, zapraszanie, wyrzucanie lub banowanie członków niższej rangi i usuwanie wiadomości innych osób.',
              },
              {
                terme: 'Utworzone role',
                definition: 'Uprawnienia wybrane przez osobę, która je tworzy.',
              },
              {
                terme: 'Właściciel',
                definition:
                  'Wszystkie uprawnienia; zawsze zachowuje rolę Moderator. Otrzymujesz tę rolę, tworząc serwer.',
              },
              {
                terme: 'Administrator',
                definition: 'Członek zespołu odpowiedzialnego za Chatvardage.',
              },
            ],
          },
        ],
      },
      {
        id: 'assistant',
        sommaire: 'Połącz asystenta AI',
        titre: 'Połącz asystenta AI',
        blocs: [
          {
            type: 'p',
            texte:
              'Na komputerze asystent AI (Claude Desktop, Claude Code, Cursor, VS Code lub dowolny klient MCP) może przeglądać role na twoich serwerach i zarządzać nimi w twoim imieniu. Zainstalowana aplikacja zawiera wszystko, czego potrzeba: nie musisz niczego więcej pobierać.',
          },
          {
            type: 'ol',
            items: [
              'Otwórz swój profil, sekcję **Asystent AI**, wpisz hasło i wybierz **Połącz asystenta**.',
              'W przypadku Claude Desktop wybierz **Dodaj do Claude Desktop**, a następnie uruchom ponownie Claude Desktop.',
              'W przypadku innego asystenta wybierz **Kopiuj konfigurację**, wklej ją do jego serwerów MCP, a następnie uruchom go ponownie, aby wczytał Chatvardage.',
            ],
          },
          {
            type: 'p',
            texte:
              'Asystent działa z twoimi uprawnieniami, nigdy większymi. **Odłącz asystenta** w każdej chwili kończy jego sesję.',
          },
        ],
      },
      {
        id: 'limites',
        sommaire: 'Zanim zaczniesz',
        titre: 'Zanim zaczniesz',
        blocs: [
          {
            type: 'ul',
            items: [
              'Aplikacja jest w fazie testów: mogą występować błędy i spowolnienia. Nie udostępniaj w niej informacji wrażliwych ani poufnych.',
              'Wymagane jest połączenie z internetem. Wersje robocze są przechowywane, dopóki aplikacja jest otwarta.',
              'W systemie Android zezwól na powiadomienia systemowe, aby otrzymywać je także wtedy, gdy aplikacja jest zamknięta.',
              'Aktualizacje są ręczne. Aplikacja na system Android jest rozpowszechniana jako plik APK, poza Play Store; wersje na komputer nie są podpisane.',
              'Obecnie nie jest rozpowszechniana żadna instalowalna aplikacja na iOS.',
            ],
          },
        ],
      },
      {
        id: 'questions',
        sommaire: 'Najczęstsze pytania',
        titre: 'Najczęstsze pytania',
        blocs: [
          {
            type: 'faq',
            items: [
              {
                question: 'Strona lub aplikacja nie działa w mojej sieci Wi-Fi',
                reponse:
                  'Niektóre sieci szkolne lub firmowe filtrują nowe domeny. Spróbuj użyć danych komórkowych. Jeśli to zadziała, poproś administratora sieci o odblokowanie chatvardage.xyz i api.chatvardage.xyz. Sprawdź też pisownię: „chatvardage” zaczyna się od „chat”.',
              },
              {
                question: '„Nie można teraz połączyć się z serwerem”',
                reponse:
                  'Sprawdź połączenie i spróbuj ponownie. Jeśli problem nie ustępuje, napisz do nas, podając datę i godzinę. Jeśli wysyłasz zbyt wiele wiadomości w krótkim czasie, odczekaj chwilę, zanim spróbujesz ponownie.',
              },
              {
                question: 'Nie pamiętam hasła',
                reponse:
                  'Stuknij „Nie pamiętasz hasła?” na ekranie logowania i otwórz link z e-maila. Jeśli wiadomość nie dotrze w ciągu kilku minut, napisz do nas na chatvardage@outlook.com. Nigdy nie wysyłaj nam swojego hasła.',
              },
              {
                question: 'Jak sprawdzić, którą wersję mam?',
                reponse:
                  'W systemie Android: Ustawienia urządzenia → Aplikacje → Chatvardage. W systemie Windows: Ustawienia → Zainstalowane aplikacje. W systemie macOS: Aplikacje → Chatvardage → Pokaż informacje. W systemie Linux sprawdź nazwę pliku AppImage. Porównaj tę wersję z wersją na karcie pobierania.',
              },
            ],
          },
        ],
      },
      {
        id: 'contact',
        sommaire: 'Zgłoś problem',
        titre: 'Masz problem? Skontaktuj się z nami.',
        blocs: [
          {
            type: 'p',
            texte:
              'Napisz na chatvardage@outlook.com. Opisz, co próbujesz zrobić i co się stało, oraz podaj datę i godzinę, swoje urządzenie i wersję Chatvardage.',
          },
          {
            type: 'p',
            texte:
              'Dodaj kroki pozwalające odtworzyć problem i, jeśli to możliwe, zrzut ekranu z zasłoniętymi danymi prywatnymi. Nigdy nie przekazuj swojego hasła.',
          },
        ],
      },
    ],
  },
};

export default pl;
