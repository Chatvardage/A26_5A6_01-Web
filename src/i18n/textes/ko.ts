import type { Textes } from '../types';

const ko: Textes = {
  pages: {
    titreTelechargement: 'Chatvardage 다운로드',
    descriptionTelechargement:
      'Android, Windows, macOS, Linux용 Chatvardage 최신 버전을 다운로드하세요.',
    titreGuide: '사용 가이드 — Chatvardage',
    descriptionGuide: 'Chatvardage 설치, 계정 만들기, 메시지 주고받기, 팀에 문의하기.',
  },
  commun: {
    allerAuContenu: '본문으로 건너뛰기',
    navigation: '주 탐색',
    ouvrirNavigateur: '브라우저에서 열기',
    telechargements: '다운로드',
    guide: '사용 가이드',
    langue: '언어',
    demo: '데모 모드(개발 전용): 버전, 크기, 해시값은 가상의 값이에요. 다운로드 버튼을 눌러도 아무것도 다운로드되지 않아요.',
  },
  pied: {
    probleme: 'Chatvardage에 문제가 있나요? {courriel}(으)로 연락해 주세요.',
    consulterGuide: '사용 가이드 보기',
    miseAJour: '버전 목록 업데이트: {date}',
  },
  accueil: {
    titre: 'Chatvardage, 어디서나 함께하는 채팅',
    chapeau: '내 기기에 맞는 Chatvardage 최신 버전을 다운로드하세요.',
    versionDetectee: '버전 {version}, 내 기기에 맞게 자동으로 감지했어요.',
    bientot: '이 버전은 곧 출시돼요.',
    indisponible:
      'Chatvardage는 아직 {plateforme}에서 사용할 수 없어요. 다른 플랫폼은 아래에서 확인하세요.',
    points: [
      '채널, 음성·영상 통화, 암호화된 개인 메시지로 팀과 함께 채팅하세요.',
      '컴퓨터, 휴대폰, 브라우저 어디서나 똑같은 경험을 15개 언어로 누릴 수 있어요.',
      '라이트·다크 모드의 27가지 팔레트, 또는 나만의 색상을 사용할 수 있어요.',
    ],
  },
  liste: {
    chargement: '버전을 불러오는 중…',
    erreur: '버전 목록을 불러올 수 없어요. 페이지를 새로 고치거나 나중에 다시 시도하세요.',
    aucune: '지금은 사용할 수 있는 버전이 없어요.',
  },
  carte: {
    recommande: '내 기기에 추천',
    version: '버전',
    publiee: '출시일',
    architecture: '아키텍처',
    taille: '크기',
    versionMinimale: '최소 OS 버전',
    empreinte: 'SHA-256 해시값:',
    instructions: '설치 방법',
    aSavoir: '알아 두세요',
  },
  boutons: {
    telecharger: '{plateforme}용 Chatvardage {version} 다운로드',
    telechargerVersion: '버전 {version} 다운로드',
    pourPlateforme: '{plateforme}용 {action}',
    bientotSur: '{plateforme}용 곧 출시',
  },
  installation: {
    'Télécharger le fichier APK depuis cette page.': '이 페이지에서 APK 파일을 다운로드하세요.',
    'Ouvrir le fichier téléchargé. Si Android le demande, autoriser l’installation depuis des sources inconnues pour ton navigateur (Paramètres > Applications > Accès spécial > Installer des applications inconnues).':
      '다운로드한 파일을 여세요. Android에서 요청하면 사용 중인 브라우저에서 출처를 알 수 없는 앱을 설치할 수 있도록 허용하세요(설정 > 애플리케이션 > 특별한 접근 > 출처를 알 수 없는 앱 설치).',
    'Si Play Protect affiche un avertissement, choisir « Plus de détails » puis « Installer quand même ».':
      'Play Protect 경고가 표시되면 ‘세부정보 더보기’를 누른 다음 ‘무시하고 설치하기’를 누르세요.',
    'Confirmer l’installation, puis ouvrir Chatvardage et se connecter.':
      '설치를 확인한 다음 Chatvardage를 열고 로그인하세요.',
    'Cet APK est distribué hors du Play Store : Play Protect peut afficher un avertissement lors de l’installation.':
      '이 APK는 Play Store 밖에서 배포되므로 설치할 때 Play Protect 경고가 표시될 수 있어요.',
    'Les mises à jour ne sont pas automatiques : revenir sur cette page pour obtenir une nouvelle version.':
      '업데이트는 자동으로 되지 않아요. 새 버전은 이 페이지에서 받으세요.',
    'Télécharger l’installateur (.exe).': '설치 프로그램(.exe)을 다운로드하세요.',
    'Double-cliquer sur le fichier et suivre l’assistant d’installation.':
      '파일을 더블클릭하고 설치 마법사의 안내를 따르세요.',
    'Lancer Chatvardage depuis le menu Démarrer.': '시작 메뉴에서 Chatvardage를 실행하세요.',
    'Si l’installateur n’est pas signé, Windows SmartScreen peut afficher « Windows a protégé votre ordinateur » : cliquer sur « Informations complémentaires » puis « Exécuter quand même ».':
      '설치 프로그램에 서명이 없으면 Windows SmartScreen에 ‘Windows의 PC 보호’가 표시될 수 있어요. 이때는 ‘추가 정보’를 클릭한 다음 ‘실행’을 클릭하세요.',
    'Télécharger l’image disque (.dmg).': '디스크 이미지(.dmg)를 다운로드하세요.',
    'Ouvrir le fichier et glisser Chatvardage dans le dossier Applications.':
      '파일을 열고 Chatvardage를 ‘응용 프로그램’ 폴더로 드래그하세요.',
    'Lancer Chatvardage depuis le dossier Applications.':
      '‘응용 프로그램’ 폴더에서 Chatvardage를 실행하세요.',
    'Si l’application n’est pas notarisée, Gatekeeper bloque le premier lancement : faire un clic droit sur l’application, choisir « Ouvrir », puis confirmer « Ouvrir ». Autre option : Réglages Système > Confidentialité et sécurité > « Ouvrir quand même ».':
      '앱이 공증되지 않았다면 Gatekeeper가 처음 실행을 차단해요. 앱을 오른쪽 클릭하고 ‘열기’를 선택한 다음, 다시 ‘열기’를 눌러 확인하세요. 또는 시스템 설정 > 개인정보 보호 및 보안 > ‘그래도 열기’를 사용할 수도 있어요.',
    'Cette build arm64 exige un Mac Apple Silicon (puce M). Aucune build pour Mac Intel n’est distribuée.':
      '이 arm64 빌드는 Apple Silicon(M 시리즈 칩)을 탑재한 Mac이 필요해요. Intel 기반 Mac용 빌드는 배포하지 않아요.',
    'Télécharger le fichier AppImage.': 'AppImage 파일을 다운로드하세요.',
    'Le rendre exécutable : chmod +x Chatvardage-*.AppImage':
      '실행 권한을 부여하세요: chmod +x Chatvardage-*.AppImage',
    'Le lancer : ./Chatvardage-*.AppImage': '실행하세요: ./Chatvardage-*.AppImage',
    'Certaines distributions exigent FUSE pour exécuter un AppImage (paquet libfuse2 sur Ubuntu 22.04 et plus récent).':
      '일부 배포판에서는 AppImage를 실행하려면 FUSE가 필요해요(Ubuntu 22.04 이상에서는 libfuse2 패키지).',
    'Chatvardage ne s’installe pas directement depuis un fichier sur iPhone et iPad : il faudra passer par l’App Store ou par TestFlight.':
      'iPhone과 iPad에서는 파일로 Chatvardage를 바로 설치할 수 없어요. App Store나 TestFlight를 통해 설치해야 해요.',
    'Pour TestFlight : installer l’app TestFlight depuis l’App Store.':
      'TestFlight를 사용하려면: App Store에서 TestFlight 앱을 설치하세요.',
    'Ouvrir ensuite le lien d’invitation Chatvardage sur ton appareil, puis toucher « Accepter » et « Installer » dans TestFlight.':
      '그런 다음 기기에서 Chatvardage 초대 링크를 열고, TestFlight에서 ‘수락’과 ‘설치’를 탭하세요.',
    'Aucune version iOS n’est publiée pour le moment.': '아직 출시된 iOS 버전은 없어요.',
    'Une version de test TestFlight expire après 90 jours : il faudra la mettre à jour depuis TestFlight.':
      'TestFlight 테스트 버전은 90일이 지나면 만료돼요. 그때는 TestFlight에서 업데이트해야 해요.',
    'Vérifier l’architecture (Apple Silicon ou Intel) indiquée sur la carte avant de télécharger.':
      '다운로드하기 전에 카드에 표시된 아키텍처(Apple Silicon 또는 Intel)를 확인하세요.',
  },
  guide: {
    titre: '사용 가이드',
    chapeau:
      '설치부터 첫 메시지까지, 휴대폰, 컴퓨터, 브라우저에서 Chatvardage를 사용하는 데 필요한 모든 것을 알려 드려요.',
    bouton: 'Chatvardage 다운로드',
    sommaire: '가이드 목차',
    carte: '{plateforme} 설치',
    version: '버전 {version}',
    bientot: '곧 출시',
    erreur: '지금은 버전 정보를 불러올 수 없어요. 다운로드 페이지에서 다시 시도하세요.',
    sections: [
      {
        id: 'installation',
        sommaire: '설치 및 업데이트',
        titre: '설치 및 업데이트',
        blocs: [
          {
            type: 'p',
            texte:
              '다운로드 페이지에서 사용 중인 플랫폼을 선택하세요. 카드에 파일의 버전, 아키텍처, 크기, SHA-256 해시값이 표시돼요. 아무것도 설치하지 않고 브라우저에서 Chatvardage를 열 수도 있어요.',
          },
          { type: 'versions' },
          {
            type: 'p',
            texte:
              '업데이트하려면 삭제하지 않고 기존 버전 위에 새 파일을 설치하세요. macOS에서는 ‘응용 프로그램’ 폴더의 앱을, Linux에서는 AppImage를 교체하세요. 계정과 메시지는 서버에 그대로 남아 있어요. 앱을 삭제하면 기기에 저장된 세션이 지워지므로 다시 로그인해야 해요.',
          },
        ],
      },
      {
        id: 'compte',
        sommaire: '계정 만들기',
        titre: '계정 만들기 및 로그인',
        blocs: [
          {
            type: 'ol',
            items: [
              'Chatvardage를 열고 ‘계정 만들기’ 또는 ‘가입하기’를 선택하세요.',
              '3~20자의 사용자 이름(영문, 숫자, 하이픈 또는 밑줄), 이메일, 8~128자의 비밀번호를 입력하세요. 비밀번호에는 영문과 함께 숫자나 기호가 하나 이상 있어야 해요. 비밀번호를 한 번 더 입력해 확인하세요.',
              '가입한 다음 이메일로 받은 확인 링크를 열고, 사용자 이름(또는 이메일)과 비밀번호로 로그인하세요. 계정을 만들 때 초대는 필요 없어요.',
            ],
          },
          {
            type: 'p',
            texte:
              '같은 계정을 휴대폰, 컴퓨터, 브라우저에서 모두 사용할 수 있어요. 프로필에서 닉네임, 사진, 비밀번호, 언어(15개 언어), 화면 스타일을 바꾸거나 로그아웃하고 계정을 삭제할 수 있어요.',
          },
          {
            type: 'p',
            texte:
              '세션이 만료되면 다시 로그인하세요. 로그인을 너무 여러 번 시도했다면 잠시 기다렸다가 다시 시도하세요.',
          },
        ],
      },
      {
        id: 'messages',
        sommaire: '메시지 주고받기',
        titre: '메시지 주고받기',
        blocs: [
          { type: 'h3', texte: '서버와 채널' },
          {
            type: 'p',
            texte:
              '서버는 사람들이 모이는 곳으로, 텍스트 채널과 음성 채널이 있어요. 공개 서버를 둘러보거나 나만의 서버를 만들 수 있어요. 비공개 서버는 초대를 받아야 참여할 수 있어요. 대기 중인 초대에서 수락하세요.',
          },
          {
            type: 'p',
            texte:
              'Chatvardage 서버에서 ‘#공지’는 팀 공지 전용이고, ‘#일반’은 누구나 참여할 수 있어요.',
          },
          { type: 'h3', texte: '개인 메시지, 그룹, 검색' },
          {
            type: 'p',
            texte:
              '‘새 개인 메시지’를 선택하고 두 글자 이상으로 사용자 이름을 검색한 다음 대화 상대를 선택하거나, 비공개 그룹을 만드세요. 입력란 옆의 자물쇠를 사용하면 메시지가 종단 간 암호화되어 참여자의 기기에서만 읽을 수 있어요. 검색으로 모든 채널과 대화에서 메시지를 찾을 수 있어요.',
          },
          {
            type: 'p',
            texte:
              '채널이나 대화를 열고 내용을 입력해 보내세요. 메시지는 실시간으로 전달되며 최대 4,000자까지 쓸 수 있어요. 휴대폰에서는 내 메시지를 길게 누르면 수정하거나 모든 사람에게서 삭제할 수 있어요.',
          },
          { type: 'h3', texte: '음성 메시지와 통화' },
          {
            type: 'p',
            texte:
              '입력란의 마이크로 최대 30초까지 음성 메시지를 녹음할 수 있어요. ‘텍스트 변환’을 누르면 텍스트로 바뀌어요. 암호화된 음성 메시지라면 오디오가 서버로 전송되므로 Chatvardage가 먼저 동의를 구해요.',
          },
          {
            type: 'p',
            texte:
              '음성 채널에서는 종단 간 암호화된 음성·영상 통화를 할 수 있고, 컴퓨터와 Android 앱에서는 화면 공유도 가능하며 카메라 필터도 쓸 수 있어요.',
          },
          { type: 'h3', texte: '대화 테마' },
          {
            type: 'p',
            texte:
              '개인 메시지나 그룹에서 상단의 ‘대화 테마’ 버튼으로 팔레트, 사용자 지정 색상, 배경 사진을 고를 수 있어요. ‘사진 구도’에서 사진을 끌어 위치를 정하고, 컴퓨터에서는 휠로, 휴대폰에서는 두 손가락으로 확대해요. ‘가운데로’를 누르면 가운데로 돌아가요. 사진이 있으면 ‘투명’ 카드로 색상 덮개 없이 보여 줄 수 있어요. 모든 멤버에게 이 테마가 보이고 바로 바뀌어요. ‘기본값 (앱 테마)’를 고르면 색상, 사진, 구도가 모두 해제돼요.',
          },
          { type: 'h3', texte: '메시지에 답장하기' },
          {
            type: 'p',
            texte:
              '컴퓨터에서는 메시지 위에 마우스를 올리고 ‘답장’을 클릭하세요. 입력란 위에 답장 미리보기가 나타나고, X 버튼을 누르면 입력한 내용은 지우지 않고 답장만 취소돼요. 휴대폰에서는 다른 사람의 메시지는 오른쪽으로(내 메시지는 왼쪽으로) 밀거나, 길게 누른 메뉴에서 ‘답장’을 선택하세요.',
          },
          {
            type: 'p',
            texte:
              '답장에는 원래 메시지의 작성자와 일부 내용이 표시돼요. 원래 메시지가 삭제되면 그 사실만 표시되고 내용은 보이지 않아요.',
          },
          { type: 'h3', texte: '이모지로 반응하기' },
          {
            type: 'p',
            texte:
              '한 사람은 메시지 하나에 반응을 하나만 남길 수 있어요. 다른 이모지를 고르면 이전 반응이 바뀌고, 같은 이모지를 다시 고르면 반응이 취소돼요. 컴퓨터에서는 메시지를 더블클릭해 ❤️를 추가하거나 취소할 수 있고, 메시지 동작 표시줄에서 이모지 선택기를 열 수도 있어요. 휴대폰에서는 메시지를 두 번 탭하면 ❤️가 추가되고, 길게 누르면 표시줄이나 전체 이모지 선택기에서 이모지를 고를 수 있어요.',
          },
          {
            type: 'p',
            texte:
              '반응은 메시지 아래에 개수와 함께 표시돼요. 반응을 탭하면 ‘반응’ 패널이 열리고, 반응한 사람 목록을 보거나 내 반응을 취소할 수 있어요.',
          },
        ],
      },
      {
        id: 'autorisations',
        sommaire: '권한과 역할',
        titre: '권한과 역할',
        blocs: [
          {
            type: 'p',
            texte:
              '알림을 받으려면 알림을 허용하세요. 기기의 알림 설정과 ‘방해 금지’ 모드도 확인하세요. 읽지 않은 메시지 배지는 앱 안에서 계속 표시돼요.',
          },
          {
            type: 'p',
            texte:
              'Chatvardage는 음성 메시지와 통화를 위한 마이크, 영상을 위한 카메라 접근 권한을 해당 기능을 사용할 때만 요청해요. 위치 정보는 절대 요청하지 않아요. 갤러리는 사진을 고를 때만 사용해요.',
          },
          {
            type: 'p',
            texte:
              'Discord처럼 서버마다 고유한 역할이 있어요. 권한이 있는 사람은 이름, 색상, 권한을 정해 역할을 만들고 멤버에게 부여할 수 있어요. 여러 역할의 권한은 합쳐지며, 자기 역할보다 아래에 있는 역할만 관리할 수 있어요.',
          },
          {
            type: 'roles',
            items: [
              {
                terme: '@everyone',
                definition: '메시지 읽기와 쓰기, 내 메시지 수정 및 삭제, 서버 나가기.',
              },
              {
                terme: '운영자',
                definition:
                  '서버를 만들 때 함께 생성돼요. 채널 관리, 초대, 자기보다 낮은 멤버 추방 또는 차단, 다른 사람의 메시지 삭제를 할 수 있어요.',
              },
              {
                terme: '직접 만든 역할',
                definition: '역할을 만든 사람이 고른 권한을 가져요.',
              },
              {
                terme: '소유자',
                definition:
                  '모든 권한을 가지며 운영자 역할을 항상 유지해요. 서버를 만들면 이 역할을 받아요.',
              },
              {
                terme: '관리자',
                definition: 'Chatvardage를 운영하는 팀의 구성원이에요.',
              },
            ],
          },
        ],
      },
      {
        id: 'assistant',
        sommaire: 'AI 어시스턴트 연결',
        titre: 'AI 어시스턴트 연결하기',
        blocs: [
          {
            type: 'p',
            texte:
              '컴퓨터에서는 AI 어시스턴트(Claude Desktop, Claude Code, Cursor, VS Code 또는 모든 MCP 클라이언트)가 나를 대신해 서버의 역할을 확인하고 관리할 수 있어요. 설치한 앱에 필요한 것이 모두 들어 있어서 따로 다운로드할 것은 없어요.',
          },
          {
            type: 'ol',
            items: [
              '프로필의 **AI 어시스턴트** 섹션을 열고 비밀번호를 입력한 다음 **어시스턴트 연결**을 선택하세요.',
              'Claude Desktop을 쓴다면 **Claude Desktop에 추가**를 선택한 다음 Claude Desktop을 다시 시작하세요.',
              '다른 어시스턴트를 쓴다면 **설정 복사**를 선택해 해당 어시스턴트의 MCP 서버 설정에 붙여 넣은 다음, Chatvardage를 불러오도록 어시스턴트를 다시 시작하세요.',
            ],
          },
          {
            type: 'p',
            texte:
              '어시스턴트는 내 권한 안에서만 동작해요. **어시스턴트 연결 해제**를 누르면 언제든지 세션을 끝낼 수 있어요.',
          },
        ],
      },
      {
        id: 'limites',
        sommaire: '시작하기 전에',
        titre: '시작하기 전에',
        blocs: [
          {
            type: 'ul',
            items: [
              '앱은 테스트 중이라 버그가 있거나 느려질 수 있어요. 민감하거나 기밀인 정보는 공유하지 마세요.',
              '인터넷 연결이 필요해요. 임시 저장한 글은 앱이 열려 있는 동안만 유지돼요.',
              'Android에서는 앱이 닫혀 있어도 알림을 받을 수 있도록 시스템 알림을 허용하세요.',
              '업데이트는 직접 해야 해요. Android 버전은 Play Store가 아닌 APK로 배포되고, 데스크톱 빌드에는 서명이 없어요.',
              '아직 설치할 수 있는 iOS 앱은 배포하지 않아요.',
            ],
          },
        ],
      },
      {
        id: 'questions',
        sommaire: '자주 묻는 질문',
        titre: '자주 묻는 질문',
        blocs: [
          {
            type: 'faq',
            items: [
              {
                question: 'Wi-Fi에서 사이트나 앱이 작동하지 않아요',
                reponse:
                  '일부 학교나 회사 네트워크는 새로 등록된 도메인을 차단해요. 모바일 데이터로 시도해 보세요. 모바일 데이터에서 잘 된다면 네트워크 관리자에게 chatvardage.xyz와 api.chatvardage.xyz를 허용해 달라고 요청하세요. 철자도 확인하세요. ‘chatvardage’는 ‘chat’으로 시작해요.',
              },
              {
                question: '‘서버에 연결할 수 없음’이 표시돼요',
                reponse:
                  '인터넷 연결을 확인하고 다시 시도하세요. 문제가 계속되면 날짜와 시간을 적어 연락해 주세요. 짧은 시간에 메시지를 너무 많이 보냈다면 잠시 기다렸다가 다시 보내세요.',
              },
              {
                question: '비밀번호를 잊어버렸어요',
                reponse:
                  '로그인 화면에서 ‘비밀번호를 잊었나요?’를 누르고 이메일로 받은 링크를 따라가세요. 몇 분이 지나도 이메일이 오지 않으면 chatvardage@outlook.com으로 연락해 주세요. 비밀번호는 절대 보내지 마세요.',
              },
              {
                question: '내 버전은 어떻게 확인하나요?',
                reponse:
                  'Android: 기기의 설정 → 애플리케이션 → Chatvardage. Windows: 설정 → 설치된 앱. macOS: 응용 프로그램 → Chatvardage → 정보 가져오기. Linux에서는 AppImage 파일 이름을 확인하세요. 이 버전을 다운로드 카드에 표시된 버전과 비교해 보세요.',
              },
            ],
          },
        ],
      },
      {
        id: 'contact',
        sommaire: '문제 신고',
        titre: '문제가 있나요? 연락해 주세요.',
        blocs: [
          {
            type: 'p',
            texte:
              'chatvardage@outlook.com으로 연락해 주세요. 무엇을 하려고 했는지, 어떤 일이 일어났는지, 날짜와 시간, 사용 중인 기기, Chatvardage 버전을 알려 주세요.',
          },
          {
            type: 'p',
            texte:
              '문제를 재현하는 단계와, 가능하다면 개인 정보를 가린 스크린샷도 함께 보내 주세요. 비밀번호는 절대 보내지 마세요.',
          },
        ],
      },
    ],
  },
};

export default ko;
