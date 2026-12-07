import type { Textes } from '../types';

const zh: Textes = {
  pages: {
    titreTelechargement: '下载 Chatvardage',
    descriptionTelechargement: '下载适用于 Android、Windows、macOS 和 Linux 的最新版 Chatvardage。',
    titreGuide: '使用指南 — Chatvardage',
    descriptionGuide: '安装 Chatvardage、创建账号、收发消息以及联系团队。',
  },
  commun: {
    allerAuContenu: '跳到主要内容',
    navigation: '主导航',
    ouvrirNavigateur: '在浏览器中打开',
    telechargements: '下载',
    guide: '使用指南',
    langue: '语言',
    demo: '演示模式（仅限开发）：版本、大小和校验值均为虚构。下载按钮不会下载任何内容。',
  },
  pied: {
    probleme: 'Chatvardage 遇到问题？请发邮件至 {courriel}。',
    consulterGuide: '查看使用指南',
    miseAJour: '版本列表更新于 {date}。',
  },
  accueil: {
    titre: 'Chatvardage，随时随地畅聊',
    chapeau: '下载适合你设备的最新版 Chatvardage。',
    versionDetectee: '版本 {version}，已根据你的设备自动识别。',
    bientot: '此版本即将推出。',
    indisponible: 'Chatvardage 暂不支持 {plateforme}。其他平台列在下方。',
    points: [
      '频道、语音和视频通话，以及端到端加密的私信，方便团队畅聊。',
      '在电脑、手机和浏览器上体验一致，支持 15 种语言。',
      '27 套配色，可选浅色或深色，也可以使用你自己的颜色。',
    ],
  },
  liste: {
    chargement: '正在加载版本…',
    erreur: '无法加载版本列表。请刷新页面或稍后再试。',
    aucune: '目前暂无可用版本。',
  },
  carte: {
    recommande: '推荐用于你的设备',
    version: '版本',
    publiee: '发布日期',
    architecture: '架构',
    taille: '大小',
    versionMinimale: '最低系统版本',
    empreinte: 'SHA-256 校验值：',
    instructions: '安装说明',
    aSavoir: '注意事项',
  },
  boutons: {
    telecharger: '下载适用于 {plateforme} 的 Chatvardage {version}',
    telechargerVersion: '下载版本 {version}',
    pourPlateforme: '{action}，适用于 {plateforme}',
    bientotSur: '即将登陆 {plateforme}',
  },
  installation: {
    'Télécharger le fichier APK depuis cette page.': '从本页面下载 APK 文件。',
    'Ouvrir le fichier téléchargé. Si Android le demande, autoriser l’installation depuis des sources inconnues pour ton navigateur (Paramètres > Applications > Accès spécial > Installer des applications inconnues).':
      '打开下载的文件。如果 Android 提示，请允许你的浏览器安装未知来源的应用（设置 > 应用 > 特殊应用权限 > 安装未知应用）。',
    'Si Play Protect affiche un avertissement, choisir « Plus de détails » puis « Installer quand même ».':
      '如果 Play Protect 显示警告，请点按“更多详情”，然后点按“仍然安装”。',
    'Confirmer l’installation, puis ouvrir Chatvardage et se connecter.':
      '确认安装，然后打开 Chatvardage 并登录。',
    'Cet APK est distribué hors du Play Store : Play Protect peut afficher un avertissement lors de l’installation.':
      '此 APK 不通过 Play Store 分发：安装时 Play Protect 可能会显示警告。',
    'Les mises à jour ne sont pas automatiques : revenir sur cette page pour obtenir une nouvelle version.':
      '应用不会自动更新：请回到本页面获取新版本。',
    'Télécharger l’installateur (.exe).': '下载安装程序（.exe）。',
    'Double-cliquer sur le fichier et suivre l’assistant d’installation.':
      '双击该文件，然后按照安装向导操作。',
    'Lancer Chatvardage depuis le menu Démarrer.': '从“开始”菜单启动 Chatvardage。',
    'Si l’installateur n’est pas signé, Windows SmartScreen peut afficher « Windows a protégé votre ordinateur » : cliquer sur « Informations complémentaires » puis « Exécuter quand même ».':
      '如果安装程序未签名，Windows SmartScreen 可能会显示“Windows 已保护你的电脑”：请点击“更多信息”，然后点击“仍要运行”。',
    'Télécharger l’image disque (.dmg).': '下载磁盘映像（.dmg）。',
    'Ouvrir le fichier et glisser Chatvardage dans le dossier Applications.':
      '打开该文件，将 Chatvardage 拖到“应用程序”文件夹中。',
    'Lancer Chatvardage depuis le dossier Applications.': '从“应用程序”文件夹启动 Chatvardage。',
    'Si l’application n’est pas notarisée, Gatekeeper bloque le premier lancement : faire un clic droit sur l’application, choisir « Ouvrir », puis confirmer « Ouvrir ». Autre option : Réglages Système > Confidentialité et sécurité > « Ouvrir quand même ».':
      '如果应用未经公证，Gatekeeper 会阻止首次启动：请右键点按该应用，选择“打开”，然后再次点按“打开”确认。也可以前往“系统设置” > “隐私与安全性” > “仍要打开”。',
    'Cette build arm64 exige un Mac Apple Silicon (puce M). Aucune build pour Mac Intel n’est distribuée.':
      '此 arm64 版本需要搭载 Apple Silicon（M 系列芯片）的 Mac。目前不提供适用于 Intel 芯片 Mac 的版本。',
    'Télécharger le fichier AppImage.': '下载 AppImage 文件。',
    'Le rendre exécutable : chmod +x Chatvardage-*.AppImage':
      '赋予其可执行权限：chmod +x Chatvardage-*.AppImage',
    'Le lancer : ./Chatvardage-*.AppImage': '运行：./Chatvardage-*.AppImage',
    'Certaines distributions exigent FUSE pour exécuter un AppImage (paquet libfuse2 sur Ubuntu 22.04 et plus récent).':
      '某些发行版需要 FUSE 才能运行 AppImage（在 Ubuntu 22.04 及更高版本上为 libfuse2 软件包）。',
    'Chatvardage ne s’installe pas directement depuis un fichier sur iPhone et iPad : il faudra passer par l’App Store ou par TestFlight.':
      '在 iPhone 和 iPad 上无法直接通过文件安装 Chatvardage：需要通过 App Store 或 TestFlight 安装。',
    'Pour TestFlight : installer l’app TestFlight depuis l’App Store.':
      '使用 TestFlight：先从 App Store 安装 TestFlight 应用。',
    'Ouvrir ensuite le lien d’invitation Chatvardage sur ton appareil, puis toucher « Accepter » et « Installer » dans TestFlight.':
      '然后在你的设备上打开 Chatvardage 邀请链接，并在 TestFlight 中轻点“接受”和“安装”。',
    'Aucune version iOS n’est publiée pour le moment.': '目前尚未发布 iOS 版本。',
    'Une version de test TestFlight expire après 90 jours : il faudra la mettre à jour depuis TestFlight.':
      'TestFlight 测试版会在 90 天后过期：届时需要在 TestFlight 中更新。',
    'Vérifier l’architecture (Apple Silicon ou Intel) indiquée sur la carte avant de télécharger.':
      '下载前，请核对卡片上标明的架构（Apple Silicon 或 Intel）。',
  },
  guide: {
    titre: '使用指南',
    chapeau: '从安装到发送第一条消息，在手机、电脑或浏览器上使用 Chatvardage 所需的一切都在这里。',
    bouton: '下载 Chatvardage',
    sommaire: '指南目录',
    carte: '{plateforme} 安装',
    version: '版本 {version}',
    bientot: '即将推出',
    erreur: '版本信息暂时无法获取。请从下载页面重试。',
    sections: [
      {
        id: 'installation',
        sommaire: '安装与更新',
        titre: '安装与更新',
        blocs: [
          {
            type: 'p',
            texte:
              '在下载页面选择你的平台。卡片上会显示文件的版本、架构、大小和 SHA-256 校验值。你也可以不安装任何东西，直接在浏览器中打开 Chatvardage。',
          },
          { type: 'versions' },
          {
            type: 'p',
            texte:
              '更新时，直接在旧版本上安装新文件即可，无需卸载。在 macOS 上，替换“应用程序”文件夹中的应用；在 Linux 上，替换 AppImage 文件。你的账号和消息保存在服务器上。卸载应用会清除本地会话：之后需要重新登录。',
          },
        ],
      },
      {
        id: 'compte',
        sommaire: '创建账号',
        titre: '创建账号并登录',
        blocs: [
          {
            type: 'ol',
            items: [
              '打开 Chatvardage，然后选择“创建账号”或“注册”。',
              '输入 3 到 20 个字符的用户名（字母、数字、连字符或下划线）、你的邮箱，以及 8 到 128 个字符的密码，密码须包含字母，并至少包含一个数字或符号。再次输入密码进行确认。',
              '完成注册后，打开邮件中收到的确认链接，然后使用你的用户名（或邮箱）和密码登录。创建账号无需邀请。',
            ],
          },
          {
            type: 'p',
            texte:
              '同一个账号可以在手机、电脑和浏览器上使用。在“个人资料”中，你可以修改昵称、头像、密码、语言（15 种语言）和外观，也可以退出登录或删除账号。',
          },
          {
            type: 'p',
            texte: '如果会话过期，请重新登录。登录尝试次数过多时，请稍等片刻再试。',
          },
        ],
      },
      {
        id: 'messages',
        sommaire: '收发消息',
        titre: '收发消息',
        blocs: [
          { type: 'h3', texte: '服务器和频道' },
          {
            type: 'p',
            texte:
              '服务器把一群人聚在一起，包含文字频道和语音频道。你可以浏览公开服务器，也可以创建自己的服务器。私密服务器需要邀请才能加入：在待处理的邀请中接受即可。',
          },
          {
            type: 'p',
            texte: '在 Chatvardage 服务器中，“#公告”仅供团队发布公告，“#综合”对所有人开放。',
          },
          { type: 'h3', texte: '私信、群组和搜索' },
          {
            type: 'p',
            texte:
              '选择“新私信”，输入至少两个字符搜索用户名，然后选择要聊天的人，或者创建一个私密群组。输入框旁的锁形图标会对消息进行端到端加密：只有参与者的设备才能读取。搜索功能可以在你所有的频道和对话中查找消息。',
          },
          {
            type: 'p',
            texte:
              '打开一个频道或对话，输入文字并发送。消息实时送达，每条最多 4,000 个字符。在手机上，长按你自己的消息即可编辑，或为所有人删除。',
          },
          { type: 'h3', texte: '语音消息和通话' },
          {
            type: 'p',
            texte:
              '点按输入框中的麦克风，可录制最长 30 秒的语音消息。“转写”会把它转换成文字；对于加密的语音消息，Chatvardage 会先征求你的同意，因为此时音频会被发送到服务器。',
          },
          {
            type: 'p',
            texte:
              '语音频道支持端到端加密的语音和视频通话，在电脑和 Android 应用上可以共享屏幕，还可以为摄像头添加滤镜。',
          },
          { type: 'h3', texte: '对话主题' },
          {
            type: 'p',
            texte:
              '在私信或群组中，点按顶部的“对话主题”按钮，可以选择配色、自定义颜色或背景照片。在“照片取景”中，拖动照片调整位置，在电脑上用滚轮、在手机上用双指缩放；点“居中”可恢复到中间。设置照片后，“透明”卡片会让照片不带颜色遮罩地显示。所有成员都会看到这个主题，并实时同步；选择“默认（应用主题）”会移除全部：颜色、照片和取景。',
          },
          { type: 'h3', texte: '回复消息' },
          {
            type: 'p',
            texte:
              '在电脑上，将鼠标悬停在消息上，然后点击“回复”：回复预览会显示在输入框上方，点击叉号可以取消回复，而不会清除你输入的文字。在手机上，将他人的消息向右滑动（自己的消息向左滑动），或在长按菜单中选择“回复”。',
          },
          {
            type: 'p',
            texte:
              '你的消息会显示原消息的作者和摘录。如果原消息已被删除，回复中会注明这一点，但不显示其内容。',
          },
          { type: 'h3', texte: '用表情回应' },
          {
            type: 'p',
            texte:
              '每人对每条消息只能有一个回应：选择另一个表情会替换之前的回应，再次选择同一个表情则会取消。在电脑上，双击消息可以添加或取消 ❤️，也可以从消息的操作栏打开表情选择器。在手机上，双击消息即可添加 ❤️，或长按消息，从表情栏或完整的表情选择器中选择。',
          },
          {
            type: 'p',
            texte:
              '表情回应显示在消息下方，并附有计数。点按它们可打开“表情回应”面板：其中列出了做出回应的人，你也可以在这里取消自己的回应。',
          },
        ],
      },
      {
        id: 'autorisations',
        sommaire: '权限和角色',
        titre: '权限和角色',
        blocs: [
          {
            type: 'p',
            texte:
              '如果你想接收提醒，请允许通知。同时请检查设备的通知设置和“勿扰”模式。未读消息的标记会一直显示在应用中。',
          },
          {
            type: 'p',
            texte:
              'Chatvardage 只会在你使用相关功能时请求权限：语音消息和通话需要麦克风，视频需要摄像头。它从不请求你的位置信息。只有在你选择照片时才会访问相册。',
          },
          {
            type: 'p',
            texte:
              '每个服务器都有自己的角色，和 Discord 一样。拥有相应权限的人可以创建带有名称、颜色和权限的角色，再分配给成员。多个角色的权限会叠加，而且每个人只能管理排在自己角色之下的角色。',
          },
          {
            type: 'roles',
            items: [
              {
                terme: '@everyone',
                definition: '阅读和发送消息、编辑或删除自己的消息、退出服务器。',
              },
              {
                terme: '版主',
                definition:
                  '每个服务器创建时自动生成：管理频道、邀请成员、踢出或封禁级别较低的成员，以及删除他人的消息。',
              },
              {
                terme: '自定义角色',
                definition: '拥有创建者为其选择的权限。',
              },
              {
                terme: '所有者',
                definition: '拥有所有权限，并始终保留版主角色。创建服务器后，你就会获得这个角色。',
              },
              {
                terme: '管理员',
                definition: '负责 Chatvardage 的团队成员。',
              },
            ],
          },
        ],
      },
      {
        id: 'assistant',
        sommaire: '连接 AI 助手',
        titre: '连接 AI 助手',
        blocs: [
          {
            type: 'p',
            texte:
              '在电脑上，AI 助手（Claude Desktop、Claude Code、Cursor、VS Code 或任何 MCP 客户端）可以代表你查看和管理服务器中的角色。已安装的应用包含所需的一切：无需再下载其他内容。',
          },
          {
            type: 'ol',
            items: [
              '打开你的个人资料，进入 **AI 助手** 部分，输入密码，然后选择 **连接助手**。',
              '如果使用 Claude Desktop，选择 **添加到 Claude Desktop**，然后重新启动 Claude Desktop。',
              '如果使用其他助手，选择 **复制配置**，将其粘贴到该助手的 MCP 服务器设置中，然后重新启动该助手，让它加载 Chatvardage。',
            ],
          },
          {
            type: 'p',
            texte: '助手只能以你的权限行事，绝不会超出。你随时可以通过 **断开助手** 结束它的会话。',
          },
        ],
      },
      {
        id: 'limites',
        sommaire: '开始之前',
        titre: '开始之前',
        blocs: [
          {
            type: 'ul',
            items: [
              '应用仍处于测试阶段：可能会出现错误或运行缓慢。请勿在其中分享敏感或机密信息。',
              '需要连接互联网。草稿只会在应用打开期间保留。',
              '在 Android 上，请允许系统通知，这样即使应用已关闭也能收到提醒。',
              '更新需要手动进行。Android 版以 APK 形式在 Play Store 之外分发；桌面版未经签名。',
              '目前尚未提供可安装的 iOS 应用。',
            ],
          },
        ],
      },
      {
        id: 'questions',
        sommaire: '常见问题',
        titre: '常见问题',
        blocs: [
          {
            type: 'faq',
            items: [
              {
                question: '网站或应用在我的 Wi-Fi 上无法使用',
                reponse:
                  '一些学校或公司网络会屏蔽新注册的域名。请尝试使用移动数据。如果可以正常使用，请让网络管理员放行 chatvardage.xyz 和 api.chatvardage.xyz。另外请检查拼写：“chatvardage”以“chat”开头。',
              },
              {
                question: '“无法连接到服务器”',
                reponse:
                  '请检查网络连接后重试。如果问题仍然存在，请写信给我们，并注明日期和时间。如果你在短时间内发送了太多消息，请稍候再试。',
              },
              {
                question: '我忘记了密码',
                reponse:
                  '在登录界面点按“忘记密码？”，然后打开邮件中收到的链接。如果几分钟后仍未收到邮件，请写信至 chatvardage@outlook.com。请勿把你的密码发给我们。',
              },
              {
                question: '如何查看我的版本？',
                reponse:
                  'Android：设备的“设置”→“应用”→ Chatvardage。Windows：“设置”→“应用”→“已安装的应用”。macOS：“应用程序”→ Chatvardage →“显示简介”。Linux：查看 AppImage 的文件名。然后将该版本与下载卡片上的版本进行比较。',
              },
            ],
          },
        ],
      },
      {
        id: 'contact',
        sommaire: '报告问题',
        titre: '遇到问题？联系我们。',
        blocs: [
          {
            type: 'p',
            texte:
              '请写信至 chatvardage@outlook.com。说明你想做什么、发生了什么、日期和时间、你的设备以及 Chatvardage 的版本。',
          },
          {
            type: 'p',
            texte:
              '请附上重现问题的步骤，如有可能，再附上一张截图（请遮盖私人信息）。切勿发送你的密码。',
          },
        ],
      },
    ],
  },
};

export default zh;
