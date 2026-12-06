import type { Textes } from '../types';

const vi: Textes = {
  pages: {
    titreTelechargement: 'Tải Chatvardage',
    descriptionTelechargement:
      'Tải phiên bản Chatvardage mới nhất cho Android, Windows, macOS và Linux.',
    titreGuide: 'Hướng dẫn sử dụng — Chatvardage',
    descriptionGuide:
      'Cài đặt Chatvardage, tạo tài khoản, nhắn tin và liên hệ với nhóm phát triển.',
  },
  commun: {
    allerAuContenu: 'Chuyển đến nội dung',
    navigation: 'Điều hướng chính',
    ouvrirNavigateur: 'Mở trong trình duyệt',
    telechargements: 'Tải xuống',
    guide: 'Hướng dẫn sử dụng',
    langue: 'Ngôn ngữ',
    demo: 'Chế độ demo (chỉ dành cho phát triển): phiên bản, dung lượng và mã băm đều là giả. Các nút tải xuống không tải gì cả.',
  },
  pied: {
    probleme: 'Gặp sự cố với Chatvardage? Hãy viết cho chúng tôi tại {courriel}.',
    consulterGuide: 'Xem hướng dẫn sử dụng',
    miseAJour: 'Danh sách phiên bản được cập nhật ngày {date}.',
  },
  accueil: {
    titre: 'Chatvardage, trò chuyện cùng bạn ở mọi nơi',
    chapeau: 'Tải phiên bản Chatvardage mới nhất phù hợp với thiết bị của bạn.',
    versionDetectee: 'Phiên bản {version}, được chọn cho thiết bị của bạn.',
    bientot: 'Phiên bản này sắp ra mắt.',
    indisponible: 'Chatvardage chưa có trên {plateforme}. Các nền tảng khác được liệt kê bên dưới.',
    points: [
      'Kênh, cuộc gọi thoại và video, cùng tin nhắn riêng được mã hóa để trò chuyện theo nhóm.',
      'Trải nghiệm như nhau trên máy tính, điện thoại và trình duyệt, với 15 ngôn ngữ.',
      'Hai mươi bảy bảng màu, sáng hoặc tối, hoặc màu do bạn tự chọn.',
    ],
  },
  liste: {
    chargement: 'Đang tải các phiên bản…',
    erreur: 'Không thể tải danh sách phiên bản. Hãy tải lại trang hoặc thử lại sau.',
    aucune: 'Hiện chưa có phiên bản nào.',
  },
  carte: {
    recommande: 'Đề xuất cho thiết bị của bạn',
    version: 'Phiên bản',
    publiee: 'Phát hành ngày',
    architecture: 'Kiến trúc',
    taille: 'Dung lượng',
    versionMinimale: 'Phiên bản tối thiểu',
    empreinte: 'Mã băm SHA-256:',
    instructions: 'Hướng dẫn cài đặt',
    aSavoir: 'Cần biết',
  },
  boutons: {
    telecharger: 'Tải Chatvardage {version} cho {plateforme}',
    telechargerVersion: 'Tải phiên bản {version}',
    pourPlateforme: '{action} cho {plateforme}',
    bientotSur: 'Sắp có trên {plateforme}',
  },
  installation: {
    'Télécharger le fichier APK depuis cette page.': 'Tải tệp APK từ trang này.',
    'Ouvrir le fichier téléchargé. Si Android le demande, autoriser l’installation depuis des sources inconnues pour ton navigateur (Paramètres > Applications > Accès spécial > Installer des applications inconnues).':
      'Mở tệp đã tải. Nếu Android yêu cầu, hãy cho phép trình duyệt của bạn cài đặt từ nguồn không xác định (Cài đặt > Ứng dụng > Quyền truy cập đặc biệt > Cài đặt ứng dụng không rõ nguồn gốc).',
    'Si Play Protect affiche un avertissement, choisir « Plus de détails » puis « Installer quand même ».':
      'Nếu Play Protect hiện cảnh báo, hãy chọn “Thông tin chi tiết khác” rồi “Vẫn cài đặt”.',
    'Confirmer l’installation, puis ouvrir Chatvardage et se connecter.':
      'Xác nhận cài đặt, rồi mở Chatvardage và đăng nhập.',
    'Cet APK est distribué hors du Play Store : Play Protect peut afficher un avertissement lors de l’installation.':
      'APK này được phát hành ngoài Play Store: Play Protect có thể hiện cảnh báo khi cài đặt.',
    'Les mises à jour ne sont pas automatiques : revenir sur cette page pour obtenir une nouvelle version.':
      'Ứng dụng không tự động cập nhật: hãy quay lại trang này để tải phiên bản mới.',
    'Télécharger l’installateur (.exe).': 'Tải trình cài đặt (.exe).',
    'Double-cliquer sur le fichier et suivre l’assistant d’installation.':
      'Nhấp đúp vào tệp và làm theo trình hướng dẫn cài đặt.',
    'Lancer Chatvardage depuis le menu Démarrer.': 'Mở Chatvardage từ menu Start.',
    'Si l’installateur n’est pas signé, Windows SmartScreen peut afficher « Windows a protégé votre ordinateur » : cliquer sur « Informations complémentaires » puis « Exécuter quand même ».':
      'Nếu trình cài đặt chưa được ký, Windows SmartScreen có thể hiện “Windows đã bảo vệ PC của bạn”: nhấp vào “Thêm thông tin” rồi “Vẫn chạy”.',
    'Télécharger l’image disque (.dmg).': 'Tải tệp ảnh đĩa (.dmg).',
    'Ouvrir le fichier et glisser Chatvardage dans le dossier Applications.':
      'Mở tệp và kéo Chatvardage vào thư mục Ứng dụng.',
    'Lancer Chatvardage depuis le dossier Applications.': 'Mở Chatvardage từ thư mục Ứng dụng.',
    'Si l’application n’est pas notarisée, Gatekeeper bloque le premier lancement : faire un clic droit sur l’application, choisir « Ouvrir », puis confirmer « Ouvrir ». Autre option : Réglages Système > Confidentialité et sécurité > « Ouvrir quand même ».':
      'Nếu ứng dụng chưa được công chứng, Gatekeeper sẽ chặn lần mở đầu tiên: nhấp chuột phải vào ứng dụng, chọn “Mở”, rồi xác nhận “Mở”. Cách khác: Cài đặt hệ thống > Quyền riêng tư & Bảo mật > “Vẫn mở”.',
    'Cette build arm64 exige un Mac Apple Silicon (puce M). Aucune build pour Mac Intel n’est distribuée.':
      'Bản dựng arm64 này yêu cầu máy Mac dùng Apple Silicon (chip M). Không có bản dựng nào cho máy Mac dùng chip Intel.',
    'Télécharger le fichier AppImage.': 'Tải tệp AppImage.',
    'Le rendre exécutable : chmod +x Chatvardage-*.AppImage':
      'Cấp quyền thực thi cho tệp: chmod +x Chatvardage-*.AppImage',
    'Le lancer : ./Chatvardage-*.AppImage': 'Chạy tệp: ./Chatvardage-*.AppImage',
    'Certaines distributions exigent FUSE pour exécuter un AppImage (paquet libfuse2 sur Ubuntu 22.04 et plus récent).':
      'Một số bản phân phối cần FUSE để chạy AppImage (gói libfuse2 trên Ubuntu 22.04 trở lên).',
    'Chatvardage ne s’installe pas directement depuis un fichier sur iPhone et iPad : il faudra passer par l’App Store ou par TestFlight.':
      'Trên iPhone và iPad, không thể cài Chatvardage trực tiếp từ tệp: bạn sẽ cần dùng App Store hoặc TestFlight.',
    'Pour TestFlight : installer l’app TestFlight depuis l’App Store.':
      'Với TestFlight: cài ứng dụng TestFlight từ App Store.',
    'Ouvrir ensuite le lien d’invitation Chatvardage sur ton appareil, puis toucher « Accepter » et « Installer » dans TestFlight.':
      'Sau đó mở liên kết mời tham gia Chatvardage trên thiết bị của bạn, rồi chạm vào “Chấp nhận” và “Cài đặt” trong TestFlight.',
    'Aucune version iOS n’est publiée pour le moment.': 'Hiện chưa phát hành phiên bản iOS nào.',
    'Une version de test TestFlight expire après 90 jours : il faudra la mettre à jour depuis TestFlight.':
      'Bản thử nghiệm TestFlight hết hạn sau 90 ngày: bạn sẽ cần cập nhật bản này qua TestFlight.',
    'Vérifier l’architecture (Apple Silicon ou Intel) indiquée sur la carte avant de télécharger.':
      'Kiểm tra kiến trúc (Apple Silicon hoặc Intel) ghi trên thẻ trước khi tải.',
  },
  guide: {
    titre: 'Hướng dẫn sử dụng',
    chapeau:
      'Từ cài đặt đến tin nhắn đầu tiên, mọi điều bạn cần để dùng Chatvardage trên điện thoại, máy tính hoặc trong trình duyệt.',
    bouton: 'Tải Chatvardage',
    sommaire: 'Mục lục hướng dẫn',
    carte: 'Cài đặt trên {plateforme}',
    version: 'Phiên bản {version}',
    bientot: 'Sắp ra mắt',
    erreur: 'Tạm thời không truy cập được các phiên bản. Hãy thử lại từ trang tải xuống.',
    sections: [
      {
        id: 'installation',
        sommaire: 'Cài đặt và cập nhật',
        titre: 'Cài đặt và cập nhật',
        blocs: [
          {
            type: 'p',
            texte:
              'Chọn nền tảng của bạn trên trang tải xuống. Thẻ hiển thị phiên bản, kiến trúc, dung lượng và mã băm SHA-256 của tệp. Nếu không muốn cài gì, bạn cũng có thể mở Chatvardage trong trình duyệt.',
          },
          { type: 'versions' },
          {
            type: 'p',
            texte:
              'Để cập nhật, hãy cài tệp mới đè lên phiên bản cũ mà không cần gỡ cài đặt. Trên macOS, thay ứng dụng trong thư mục Ứng dụng; trên Linux, thay tệp AppImage. Tài khoản và tin nhắn của bạn vẫn nằm trên máy chủ. Gỡ cài đặt ứng dụng sẽ xóa phiên đăng nhập trên máy: bạn sẽ phải đăng nhập lại.',
          },
        ],
      },
      {
        id: 'compte',
        sommaire: 'Tạo tài khoản',
        titre: 'Tạo tài khoản và đăng nhập',
        blocs: [
          {
            type: 'ol',
            items: [
              'Mở Chatvardage, rồi chọn “Tạo tài khoản”.',
              'Nhập tên người dùng dài từ 3 đến 20 ký tự (chữ cái, chữ số, dấu gạch ngang hoặc gạch dưới), email của bạn và mật khẩu dài từ 8 đến 128 ký tự, gồm chữ cái và ít nhất một chữ số hoặc ký hiệu. Xác nhận mật khẩu.',
              'Đăng ký, mở liên kết xác nhận được gửi qua email, rồi đăng nhập bằng tên đăng nhập và mật khẩu của bạn. Bạn không cần lời mời để tạo tài khoản.',
            ],
          },
          {
            type: 'p',
            texte:
              'Cùng một tài khoản dùng được trên điện thoại, máy tính và trình duyệt. Trong hồ sơ, bạn có thể đổi biệt danh, ảnh, mật khẩu, ngôn ngữ (15 ngôn ngữ) và giao diện, đăng xuất hoặc xóa tài khoản.',
          },
          {
            type: 'p',
            texte:
              'Nếu phiên đăng nhập hết hạn, hãy đăng nhập lại. Sau quá nhiều lần đăng nhập thất bại, hãy đợi một lát rồi thử lại.',
          },
        ],
      },
      {
        id: 'messages',
        sommaire: 'Nhắn tin',
        titre: 'Nhắn tin',
        blocs: [
          { type: 'h3', texte: 'Máy chủ và kênh' },
          {
            type: 'p',
            texte:
              'Một máy chủ tập hợp mọi người và chứa các kênh văn bản và kênh thoại. Hãy khám phá các máy chủ công khai hoặc tạo máy chủ của riêng bạn. Máy chủ riêng tư chỉ tham gia được qua lời mời: hãy chấp nhận lời mời trong danh sách lời mời đang chờ.',
          },
          {
            type: 'p',
            texte:
              'Trong máy chủ Chatvardage, “#thông-báo” dành riêng cho các thông báo của nhóm phát triển. “#chung” mở cho tất cả mọi người.',
          },
          { type: 'h3', texte: 'Tin nhắn riêng, nhóm và tìm kiếm' },
          {
            type: 'p',
            texte:
              'Chọn “Tin nhắn riêng mới”, tìm tên người dùng bằng ít nhất hai ký tự, rồi chọn người bạn muốn trò chuyện, hoặc tạo một nhóm riêng. Biểu tượng ổ khóa cạnh ô nhập tin nhắn sẽ mã hóa đầu cuối tin nhắn: chỉ thiết bị của những người tham gia mới đọc được. Tìm kiếm giúp bạn tìm tin nhắn trong tất cả các kênh và cuộc trò chuyện.',
          },
          {
            type: 'p',
            texte:
              'Mở một kênh hoặc cuộc trò chuyện, nhập nội dung rồi gửi đi. Tin nhắn đến theo thời gian thực và có thể dài tới 4.000 ký tự. Trên điện thoại, nhấn giữ một tin nhắn của bạn để sửa hoặc xóa với mọi người.',
          },
          { type: 'h3', texte: 'Tin nhắn thoại và cuộc gọi' },
          {
            type: 'p',
            texte:
              'Nút micro trong ô nhập tin nhắn ghi một tin nhắn thoại dài tối đa 30 giây. “Chuyển thành văn bản” sẽ chuyển nó thành chữ; với tin nhắn thoại được mã hóa, Chatvardage sẽ hỏi ý kiến bạn trước, vì khi đó âm thanh được gửi lên máy chủ.',
          },
          {
            type: 'p',
            texte:
              'Kênh thoại hỗ trợ cuộc gọi âm thanh và video được mã hóa đầu cuối, với tính năng chia sẻ màn hình trên máy tính và ứng dụng Android, cùng bộ lọc cho camera.',
          },
          { type: 'h3', texte: 'Giao diện cuộc trò chuyện' },
          {
            type: 'p',
            texte:
              'Trong tin nhắn riêng hoặc nhóm, nút “Giao diện cuộc trò chuyện” ở đầu trang cho phép chọn bảng màu, màu tùy chỉnh hoặc ảnh nền. Trong “Khung ảnh”, kéo ảnh để đặt vị trí, phóng to bằng con lăn chuột trên máy tính hoặc chụm hai ngón tay trên điện thoại; “Căn giữa” đưa ảnh về giữa. Khi có ảnh, thẻ “Trong suốt” hiển thị ảnh mà không phủ lớp màu. Mọi thành viên đều thấy giao diện này và nó thay đổi ngay với họ; “Mặc định (giao diện của ứng dụng)” gỡ tất cả: màu, ảnh và khung ảnh.',
          },
          { type: 'h3', texte: 'Trả lời tin nhắn' },
          {
            type: 'p',
            texte:
              'Trên máy tính, di chuột lên tin nhắn rồi nhấp vào “Trả lời”: bản xem trước câu trả lời hiện phía trên ô nhập, và dấu X sẽ hủy nó mà không xóa nội dung bạn đã viết. Trên điện thoại, vuốt tin nhắn của người khác sang phải (tin nhắn của bạn sang trái), hoặc chọn “Trả lời” trong menu nhấn giữ.',
          },
          {
            type: 'p',
            texte:
              'Tin nhắn của bạn hiển thị tác giả và một đoạn trích của tin nhắn gốc. Nếu tin nhắn gốc bị xóa, câu trả lời sẽ cho biết điều đó mà không hiển thị nội dung.',
          },
          { type: 'h3', texte: 'Thả biểu cảm bằng emoji' },
          {
            type: 'p',
            texte:
              'Mỗi người chỉ có một biểu cảm cho mỗi tin nhắn: chọn biểu cảm khác sẽ thay thế biểu cảm trước, còn chọn lại đúng biểu cảm đó sẽ gỡ nó. Trên máy tính, nhấp đúp vào tin nhắn để thêm hoặc gỡ ❤️, hoặc mở bảng chọn emoji từ thanh thao tác của tin nhắn. Trên điện thoại, chạm hai lần vào tin nhắn để thả ❤️, hoặc nhấn giữ để chọn emoji trên thanh hoặc trong bảng chọn đầy đủ.',
          },
          {
            type: 'p',
            texte:
              'Biểu cảm hiển thị bên dưới tin nhắn kèm số lượng. Chạm vào để mở bảng “Biểu cảm”: bảng này liệt kê những người đã thả và cho phép bạn gỡ biểu cảm của mình.',
          },
        ],
      },
      {
        id: 'autorisations',
        sommaire: 'Quyền và vai trò',
        titre: 'Quyền và vai trò',
        blocs: [
          {
            type: 'p',
            texte:
              'Hãy cho phép thông báo nếu bạn muốn nhận cảnh báo. Đồng thời kiểm tra cài đặt thông báo của thiết bị và chế độ “Không làm phiền”. Huy hiệu tin nhắn chưa đọc vẫn luôn hiển thị trong ứng dụng.',
          },
          {
            type: 'p',
            texte:
              'Chatvardage xin quyền dùng micro cho tin nhắn thoại và cuộc gọi, và camera cho video, chỉ khi bạn dùng đến. Ứng dụng không bao giờ hỏi vị trí của bạn. Thư viện ảnh chỉ được dùng khi bạn chọn một bức ảnh.',
          },
          {
            type: 'p',
            texte:
              'Mỗi máy chủ có các vai trò riêng, giống như trên Discord. Những người có quyền sẽ tạo vai trò với tên, màu và các quyền, rồi gán cho thành viên. Quyền của nhiều vai trò được cộng dồn, và bạn chỉ quản lý được các vai trò xếp dưới vai trò của mình.',
          },
          {
            type: 'roles',
            items: [
              {
                terme: '@everyone',
                definition: 'Đọc và viết, sửa hoặc xóa tin nhắn của chính mình, rời máy chủ.',
              },
              {
                terme: 'Người kiểm duyệt',
                definition:
                  'Được tạo cùng mỗi máy chủ: quản lý kênh, mời, đuổi hoặc cấm thành viên có thứ hạng thấp hơn và xóa tin nhắn của người khác.',
              },
              {
                terme: 'Vai trò tự tạo',
                definition: 'Các quyền do người tạo vai trò lựa chọn.',
              },
              {
                terme: 'Chủ sở hữu',
                definition:
                  'Mọi quyền; luôn giữ vai trò Người kiểm duyệt. Bạn nhận vai trò này khi tạo máy chủ.',
              },
              {
                terme: 'Quản trị viên',
                definition: 'Thành viên của nhóm phụ trách Chatvardage.',
              },
            ],
          },
        ],
      },
      {
        id: 'assistant',
        sommaire: 'Kết nối trợ lý AI',
        titre: 'Kết nối trợ lý AI',
        blocs: [
          {
            type: 'p',
            texte:
              'Trên máy tính, một trợ lý AI (Claude Desktop, Claude Code, Cursor, VS Code hoặc bất kỳ ứng dụng khách MCP nào) có thể xem và quản lý vai trò trên các máy chủ của bạn thay cho bạn. Ứng dụng đã cài có sẵn mọi thứ cần thiết: không cần tải thêm gì.',
          },
          {
            type: 'ol',
            items: [
              'Mở hồ sơ của bạn, đến mục **Trợ lý AI**, nhập mật khẩu và chọn **Kết nối trợ lý**.',
              'Với Claude Desktop, chọn **Thêm vào Claude Desktop**, rồi khởi động lại Claude Desktop.',
              'Với trợ lý khác, chọn **Sao chép cấu hình** và dán vào phần máy chủ MCP của trợ lý đó, rồi khởi động lại trợ lý để nó tải Chatvardage.',
            ],
          },
          {
            type: 'p',
            texte:
              'Trợ lý hoạt động với đúng các quyền của bạn, không bao giờ hơn. **Ngắt kết nối trợ lý** sẽ đóng phiên của nó bất cứ lúc nào.',
          },
        ],
      },
      {
        id: 'limites',
        sommaire: 'Trước khi bắt đầu',
        titre: 'Trước khi bắt đầu',
        blocs: [
          {
            type: 'ul',
            items: [
              'Ứng dụng đang trong giai đoạn thử nghiệm: có thể có lỗi và chậm. Đừng chia sẻ thông tin nhạy cảm hoặc bí mật trong ứng dụng.',
              'Cần có kết nối Internet. Bản nháp được giữ trong bộ nhớ khi ứng dụng còn mở.',
              'Trên Android, hãy cho phép thông báo hệ thống để nhận cảnh báo ngay cả khi ứng dụng đã đóng.',
              'Việc cập nhật được thực hiện thủ công. Bản Android được phát hành dưới dạng APK, ngoài Play Store; các bản dựng cho máy tính chưa được ký.',
              'Hiện chưa có ứng dụng iOS nào để cài đặt.',
            ],
          },
        ],
      },
      {
        id: 'questions',
        sommaire: 'Câu hỏi thường gặp',
        titre: 'Câu hỏi thường gặp',
        blocs: [
          {
            type: 'faq',
            items: [
              {
                question: 'Trang web hoặc ứng dụng không hoạt động trên Wi-Fi của tôi',
                reponse:
                  'Một số mạng trường học hoặc nơi làm việc chặn các tên miền mới. Hãy thử dùng dữ liệu di động. Nếu cách đó hoạt động, hãy nhờ quản trị viên mạng cho phép chatvardage.xyz và api.chatvardage.xyz. Bạn cũng nên kiểm tra chính tả: “chatvardage” bắt đầu bằng “chat”.',
              },
              {
                question: '“Không kết nối được máy chủ”',
                reponse:
                  'Kiểm tra kết nối của bạn rồi thử lại. Nếu vẫn gặp sự cố, hãy viết cho chúng tôi và ghi rõ ngày giờ. Nếu bạn gửi quá nhiều tin nhắn liên tiếp, hãy chờ một lát trước khi gửi tiếp.',
              },
              {
                question: 'Tôi quên mật khẩu',
                reponse:
                  'Chạm vào “Quên mật khẩu?” trên màn hình đăng nhập và làm theo liên kết được gửi qua email. Nếu sau vài phút vẫn chưa nhận được, hãy viết cho chúng tôi tại chatvardage@outlook.com. Đừng bao giờ gửi mật khẩu của bạn cho chúng tôi.',
              },
              {
                question: 'Làm sao biết tôi đang dùng phiên bản nào?',
                reponse:
                  'Trên Android: Cài đặt của thiết bị → Ứng dụng → Chatvardage. Trên Windows: Cài đặt → Ứng dụng đã cài đặt. Trên macOS: Ứng dụng → Chatvardage → Lấy thông tin. Trên Linux, xem tên tệp AppImage. So sánh phiên bản này với phiên bản trên thẻ tải xuống.',
              },
            ],
          },
        ],
      },
      {
        id: 'contact',
        sommaire: 'Báo cáo sự cố',
        titre: 'Gặp sự cố? Hãy liên hệ với chúng tôi.',
        blocs: [
          {
            type: 'p',
            texte:
              'Viết cho chúng tôi tại chatvardage@outlook.com. Hãy cho biết bạn định làm gì, điều gì đã xảy ra, ngày giờ, thiết bị của bạn và phiên bản Chatvardage.',
          },
          {
            type: 'p',
            texte:
              'Thêm các bước để tái hiện sự cố và, nếu có thể, một ảnh chụp màn hình đã che thông tin riêng tư. Đừng bao giờ gửi mật khẩu của bạn.',
          },
        ],
      },
    ],
  },
};

export default vi;
