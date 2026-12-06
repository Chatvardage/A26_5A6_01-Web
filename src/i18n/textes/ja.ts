import type { Textes } from '../types';

const ja: Textes = {
  pages: {
    titreTelechargement: 'Chatvardage をダウンロード',
    descriptionTelechargement:
      'Android、Windows、macOS、Linux 向けの最新版 Chatvardage をダウンロードできます。',
    titreGuide: '使い方ガイド — Chatvardage',
    descriptionGuide:
      'Chatvardage のインストール、アカウントの作成、メッセージのやり取り、チームへの問い合わせ方法。',
  },
  commun: {
    allerAuContenu: '本文へスキップ',
    navigation: 'メインナビゲーション',
    ouvrirNavigateur: 'ブラウザーで開く',
    telechargements: 'ダウンロード',
    guide: '使い方ガイド',
    langue: '言語',
    demo: 'デモモード（開発専用）：バージョン、サイズ、ハッシュ値は架空のものです。ダウンロードボタンを押しても何もダウンロードされません。',
  },
  pied: {
    probleme: 'Chatvardage で問題が発生しましたか？ {courriel} までご連絡ください。',
    consulterGuide: '使い方ガイドを見る',
    miseAJour: 'バージョン一覧の更新日：{date}',
  },
  accueil: {
    titre: 'Chatvardage、どこにいてもつながるチャット',
    chapeau: 'お使いの端末に合った最新版の Chatvardage をダウンロードしてください。',
    versionDetectee: 'バージョン {version}（お使いの端末に合わせて自動検出）',
    bientot: 'このバージョンはまもなく公開されます。',
    indisponible:
      'Chatvardage は {plateforme} にはまだ対応していません。その他のプラットフォームは下に一覧表示されています。',
    points: [
      'チャンネル、音声・ビデオ通話、暗号化されたダイレクトメッセージで、チームでのチャットがはかどります。',
      'パソコンでも、スマートフォンでも、ブラウザーでも同じ使い心地。15 言語に対応しています。',
      'ライト・ダークの 27 種類のカラーパレットに加え、自分好みの色も使えます。',
    ],
  },
  liste: {
    chargement: 'バージョンを読み込み中…',
    erreur:
      'バージョン一覧を読み込めませんでした。ページを再読み込みするか、しばらくしてから再度お試しください。',
    aucune: '現在、利用できるバージョンはありません。',
  },
  carte: {
    recommande: 'お使いの端末におすすめ',
    version: 'バージョン',
    publiee: '公開日',
    architecture: 'アーキテクチャ',
    taille: 'サイズ',
    versionMinimale: '必要な OS バージョン',
    empreinte: 'SHA-256 ハッシュ値：',
    instructions: 'インストール手順',
    aSavoir: '注意事項',
  },
  boutons: {
    telecharger: '{plateforme} 版 Chatvardage {version} をダウンロード',
    telechargerVersion: 'バージョン {version} をダウンロード',
    pourPlateforme: '{plateforme} 版：{action}',
    bientotSur: '{plateforme} 版は近日公開',
  },
  installation: {
    'Télécharger le fichier APK depuis cette page.':
      'このページから APK ファイルをダウンロードします。',
    'Ouvrir le fichier téléchargé. Si Android le demande, autoriser l’installation depuis des sources inconnues pour ton navigateur (Paramètres > Applications > Accès spécial > Installer des applications inconnues).':
      'ダウンロードしたファイルを開きます。Android に求められた場合は、お使いのブラウザーに提供元不明のアプリのインストールを許可してください（設定 > アプリ > 特別なアプリアクセス > 不明なアプリのインストール）。',
    'Si Play Protect affiche un avertissement, choisir « Plus de détails » puis « Installer quand même ».':
      'Play Protect の警告が表示された場合は、「詳細」をタップしてから「このままインストール」をタップします。',
    'Confirmer l’installation, puis ouvrir Chatvardage et se connecter.':
      'インストールを確定したら、Chatvardage を開いてログインします。',
    'Cet APK est distribué hors du Play Store : Play Protect peut afficher un avertissement lors de l’installation.':
      'この APK は Play Store 以外で配布されているため、インストール時に Play Protect が警告を表示することがあります。',
    'Les mises à jour ne sont pas automatiques : revenir sur cette page pour obtenir une nouvelle version.':
      'アップデートは自動では行われません。新しいバージョンは、このページから入手してください。',
    'Télécharger l’installateur (.exe).': 'インストーラー（.exe）をダウンロードします。',
    'Double-cliquer sur le fichier et suivre l’assistant d’installation.':
      'ファイルをダブルクリックし、インストールウィザードの指示に従います。',
    'Lancer Chatvardage depuis le menu Démarrer.':
      'スタートメニューから Chatvardage を起動します。',
    'Si l’installateur n’est pas signé, Windows SmartScreen peut afficher « Windows a protégé votre ordinateur » : cliquer sur « Informations complémentaires » puis « Exécuter quand même ».':
      'インストーラーが署名されていない場合、Windows SmartScreen に「Windows によって PC が保護されました」と表示されることがあります。その場合は「詳細情報」をクリックしてから「実行」をクリックします。',
    'Télécharger l’image disque (.dmg).': 'ディスクイメージ（.dmg）をダウンロードします。',
    'Ouvrir le fichier et glisser Chatvardage dans le dossier Applications.':
      'ファイルを開き、Chatvardage を「アプリケーション」フォルダにドラッグします。',
    'Lancer Chatvardage depuis le dossier Applications.':
      '「アプリケーション」フォルダから Chatvardage を起動します。',
    'Si l’application n’est pas notarisée, Gatekeeper bloque le premier lancement : faire un clic droit sur l’application, choisir « Ouvrir », puis confirmer « Ouvrir ». Autre option : Réglages Système > Confidentialité et sécurité > « Ouvrir quand même ».':
      'アプリが公証されていない場合、初回起動時に Gatekeeper によってブロックされます。アプリを右クリックして「開く」を選び、もう一度「開く」をクリックして確定してください。または、システム設定 >「プライバシーとセキュリティ」>「このまま開く」からも開けます。',
    'Cette build arm64 exige un Mac Apple Silicon (puce M). Aucune build pour Mac Intel n’est distribuée.':
      'この arm64 ビルドには Apple Silicon（M シリーズチップ）搭載の Mac が必要です。Intel 搭載 Mac 向けのビルドは配布していません。',
    'Télécharger le fichier AppImage.': 'AppImage ファイルをダウンロードします。',
    'Le rendre exécutable : chmod +x Chatvardage-*.AppImage':
      '実行権限を付与します：chmod +x Chatvardage-*.AppImage',
    'Le lancer : ./Chatvardage-*.AppImage': '起動します：./Chatvardage-*.AppImage',
    'Certaines distributions exigent FUSE pour exécuter un AppImage (paquet libfuse2 sur Ubuntu 22.04 et plus récent).':
      '一部のディストリビューションでは、AppImage の実行に FUSE が必要です（Ubuntu 22.04 以降では libfuse2 パッケージ）。',
    'Chatvardage ne s’installe pas directement depuis un fichier sur iPhone et iPad : il faudra passer par l’App Store ou par TestFlight.':
      'iPhone や iPad では、ファイルから直接 Chatvardage をインストールすることはできません。App Store または TestFlight を利用する必要があります。',
    'Pour TestFlight : installer l’app TestFlight depuis l’App Store.':
      'TestFlight を使う場合：App Store から TestFlight アプリをインストールします。',
    'Ouvrir ensuite le lien d’invitation Chatvardage sur ton appareil, puis toucher « Accepter » et « Installer » dans TestFlight.':
      '次に、お使いの端末で Chatvardage の招待リンクを開き、TestFlight で「受け入れる」、続いて「インストール」をタップします。',
    'Aucune version iOS n’est publiée pour le moment.': '現在、iOS 版は公開されていません。',
    'Une version de test TestFlight expire après 90 jours : il faudra la mettre à jour depuis TestFlight.':
      'TestFlight のテスト版は 90 日で期限切れになります。その際は TestFlight からアップデートしてください。',
    'Vérifier l’architecture (Apple Silicon ou Intel) indiquée sur la carte avant de télécharger.':
      'ダウンロードする前に、カードに記載されたアーキテクチャ（Apple Silicon または Intel）を確認してください。',
  },
  guide: {
    titre: '使い方ガイド',
    chapeau:
      'インストールから最初のメッセージまで、スマートフォン、パソコン、ブラウザーで Chatvardage を使うために必要なことをまとめました。',
    bouton: 'Chatvardage をダウンロード',
    sommaire: 'ガイドの目次',
    carte: '{plateforme} へのインストール',
    version: 'バージョン {version}',
    bientot: '近日公開',
    erreur: 'バージョン情報を一時的に取得できません。ダウンロードページから再度お試しください。',
    sections: [
      {
        id: 'installation',
        sommaire: 'インストールとアップデート',
        titre: 'インストールとアップデート',
        blocs: [
          {
            type: 'p',
            texte:
              'ダウンロードページでお使いのプラットフォームを選んでください。カードには、ファイルのバージョン、アーキテクチャ、サイズ、SHA-256 ハッシュ値が表示されます。何もインストールせずに、ブラウザーで Chatvardage を開くこともできます。',
          },
          { type: 'versions' },
          {
            type: 'p',
            texte:
              'アップデートするには、アンインストールせずに、古いバージョンの上から新しいファイルをインストールします。macOS では「アプリケーション」フォルダ内のアプリを置き換え、Linux では AppImage を置き換えてください。アカウントとメッセージはサーバーに保存されています。アプリをアンインストールすると端末上のセッションが消去されるため、再度ログインが必要になります。',
          },
        ],
      },
      {
        id: 'compte',
        sommaire: 'アカウントを作成',
        titre: 'アカウントの作成とログイン',
        blocs: [
          {
            type: 'ol',
            items: [
              'Chatvardage を開き、「アカウントを作成」または「新規登録」を選びます。',
              '3〜20 文字のユーザー名（英字、数字、ハイフン、アンダースコア）、メールアドレス、8〜128 文字のパスワードを入力します。パスワードには英字と、1 つ以上の数字または記号を含めてください。確認のため、パスワードをもう一度入力します。',
              '登録したら、メールで届いた確認リンクを開き、ユーザー名（またはメールアドレス）とパスワードでログインします。アカウントの作成に招待は必要ありません。',
            ],
          },
          {
            type: 'p',
            texte:
              '同じアカウントをスマートフォン、パソコン、ブラウザーで使えます。プロフィールでは、ニックネーム、写真、パスワード、言語（15 言語）、外観を変更したり、ログアウトやアカウントの削除を行ったりできます。',
          },
          {
            type: 'p',
            texte:
              'セッションの有効期限が切れた場合は、もう一度ログインしてください。ログインの試行回数が多すぎる場合は、少し待ってから再度お試しください。',
          },
        ],
      },
      {
        id: 'messages',
        sommaire: 'メッセージのやり取り',
        titre: 'メッセージのやり取り',
        blocs: [
          { type: 'h3', texte: 'サーバーとチャンネル' },
          {
            type: 'p',
            texte:
              'サーバーは人が集まる場所で、テキストチャンネルとボイスチャンネルがあります。公開サーバーを探すことも、自分のサーバーを作ることもできます。非公開サーバーには招待を受けて参加します。保留中の招待から承諾してください。',
          },
          {
            type: 'p',
            texte:
              'Chatvardage サーバーでは、「#お知らせ」はチームからのお知らせ専用です。「#雑談」はどなたでも参加できます。',
          },
          { type: 'h3', texte: 'ダイレクトメッセージ、グループ、検索' },
          {
            type: 'p',
            texte:
              '「新しいダイレクトメッセージ」を選び、2 文字以上でユーザー名を検索して相手を選ぶか、非公開グループを作成します。入力欄の横にある鍵のアイコンを使うと、メッセージがエンドツーエンドで暗号化され、参加者の端末でしか読めなくなります。検索を使えば、すべてのチャンネルと会話からメッセージを探せます。',
          },
          {
            type: 'p',
            texte:
              'チャンネルや会話を開き、テキストを入力して送信します。メッセージはリアルタイムで届き、最大 4,000 文字まで入力できます。スマートフォンでは、自分のメッセージを長押しすると、編集したり全員に対して削除したりできます。',
          },
          { type: 'h3', texte: 'ボイスメッセージと通話' },
          {
            type: 'p',
            texte:
              '入力欄のマイクで、最長 30 秒のボイスメッセージを録音できます。「文字起こし」を使うとテキストに変換されます。暗号化されたボイスメッセージの場合は、音声がサーバーに送信されるため、Chatvardage は事前に同意を求めます。',
          },
          {
            type: 'p',
            texte:
              'ボイスチャンネルでは、エンドツーエンドで暗号化された音声通話とビデオ通話ができます。パソコンと Android アプリでは画面共有も使え、カメラにはフィルターをかけられます。',
          },
          { type: 'h3', texte: '会話のテーマ' },
          {
            type: 'p',
            texte:
              'ダイレクトメッセージやグループでは、ヘッダーの「会話のテーマ」ボタンからパレット、カスタムカラー、背景写真を選べます。「写真のトリミング」では写真をドラッグして位置を決め、パソコンではホイール、スマートフォンではピンチで拡大します。「中央に戻す」で中央に戻ります。写真がある場合、「透明」カードを選ぶと色のベールなしで表示されます。このテーマはメンバー全員に表示され、すぐに反映されます。「デフォルト（アプリのテーマ）」を選ぶと、色・写真・トリミングがすべて解除されます。',
          },
          { type: 'h3', texte: 'メッセージに返信' },
          {
            type: 'p',
            texte:
              'パソコンでは、メッセージにマウスポインターを合わせて「返信」をクリックします。入力欄の上に返信のプレビューが表示され、×ボタンを押すと、入力中のテキストを消さずに返信を取り消せます。スマートフォンでは、他の人のメッセージを右に（自分のメッセージは左に）スワイプするか、長押しメニューから「返信」を選びます。',
          },
          {
            type: 'p',
            texte:
              '返信には、元のメッセージの送信者と抜粋が表示されます。元のメッセージが削除された場合は、その旨が表示され、内容は表示されません。',
          },
          { type: 'h3', texte: '絵文字でリアクション' },
          {
            type: 'p',
            texte:
              'リアクションは 1 つのメッセージにつき 1 人 1 つまでです。別の絵文字を選ぶと前のリアクションが置き換わり、同じ絵文字をもう一度選ぶと取り消されます。パソコンでは、メッセージをダブルクリックすると ❤️ を付けたり外したりでき、メッセージのアクションバーから絵文字ピッカーを開くこともできます。スマートフォンでは、メッセージをダブルタップすると ❤️ が付き、長押しするとバーや絵文字ピッカーから絵文字を選べます。',
          },
          {
            type: 'p',
            texte:
              'リアクションはメッセージの下に件数とともに表示されます。タップすると「リアクション」パネルが開き、リアクションした人の一覧が表示されます。自分のリアクションもここで取り消せます。',
          },
        ],
      },
      {
        id: 'autorisations',
        sommaire: '権限とロール',
        titre: '権限とロール',
        blocs: [
          {
            type: 'p',
            texte:
              '通知を受け取りたい場合は、通知を許可してください。端末の通知設定や「おやすみモード」も確認してください。未読メッセージのバッジはアプリ内に表示され続けます。',
          },
          {
            type: 'p',
            texte:
              'Chatvardage がマイク（ボイスメッセージと通話用）やカメラ（ビデオ用）へのアクセスを求めるのは、それらを使うときだけです。位置情報を求めることはありません。写真ライブラリは、写真を選ぶときにだけ使用します。',
          },
          {
            type: 'p',
            texte:
              'Discord と同じように、各サーバーには独自のロールがあります。権限を持つ人は、名前、色、権限を設定したロールを作成し、メンバーに割り当てられます。複数のロールの権限は合算され、管理できるのは自分のロールより下にあるロールだけです。',
          },
          {
            type: 'roles',
            items: [
              {
                terme: '@everyone',
                definition:
                  'メッセージの閲覧と投稿、自分のメッセージの編集と削除、サーバーからの退出。',
              },
              {
                terme: 'モデレーター',
                definition:
                  'サーバーごとに自動で作成されます。チャンネルの管理、招待、下位のメンバーのキックや BAN、他の人のメッセージの削除ができます。',
              },
              {
                terme: '作成したロール',
                definition: '作成した人が選んだ権限を持ちます。',
              },
              {
                terme: 'オーナー',
                definition:
                  'すべての権限を持ち、常にモデレーターのロールも持ちます。サーバーを作成すると、このロールが付与されます。',
              },
              {
                terme: '管理者',
                definition: 'Chatvardage の運営チームのメンバーです。',
              },
            ],
          },
        ],
      },
      {
        id: 'assistant',
        sommaire: 'AI アシスタントを接続',
        titre: 'AI アシスタントを接続',
        blocs: [
          {
            type: 'p',
            texte:
              'パソコンでは、AI アシスタント（Claude Desktop、Claude Code、Cursor、VS Code、または任意の MCP クライアント）が、あなたに代わってサーバーのロールを確認・管理できます。必要なものはインストール済みのアプリにすべて含まれているので、追加でダウンロードするものはありません。',
          },
          {
            type: 'ol',
            items: [
              'プロフィールの **AI アシスタント** セクションを開き、パスワードを入力して **アシスタントを接続** を選びます。',
              'Claude Desktop の場合は、**Claude Desktop に追加** を選び、Claude Desktop を再起動します。',
              'その他のアシスタントの場合は、**設定をコピー** を選んでアシスタントの MCP サーバー設定に貼り付け、Chatvardage を読み込ませるためにアシスタントを再起動します。',
            ],
          },
          {
            type: 'p',
            texte:
              'アシスタントは、あなたの権限の範囲内でのみ動作します。**アシスタントを切断** を使えば、いつでもセッションを終了できます。',
          },
        ],
      },
      {
        id: 'limites',
        sommaire: 'はじめる前に',
        titre: 'はじめる前に',
        blocs: [
          {
            type: 'ul',
            items: [
              'アプリはテスト段階のため、不具合や動作の遅れが発生する可能性があります。機密情報や個人情報は共有しないでください。',
              'インターネット接続が必要です。下書きはアプリを開いている間だけ保持されます。',
              'Android では、アプリを閉じていても通知を受け取れるよう、システム通知を許可してください。',
              'アップデートは手動で行います。Android 版は Play Store を通さず APK で配布しており、デスクトップ版のビルドには署名がありません。',
              '現在、インストール可能な iOS アプリは配布していません。',
            ],
          },
        ],
      },
      {
        id: 'questions',
        sommaire: 'よくある質問',
        titre: 'よくある質問',
        blocs: [
          {
            type: 'faq',
            items: [
              {
                question: 'Wi-Fi 接続時にサイトやアプリが使えない',
                reponse:
                  '学校や職場のネットワークでは、新しいドメインがブロックされていることがあります。モバイルデータ通信で試してみてください。それで使える場合は、ネットワーク管理者に chatvardage.xyz と api.chatvardage.xyz を許可するよう依頼してください。また、つづりも確認してください。「chatvardage」は「chat」で始まります。',
              },
              {
                question: '「サーバーに接続できません」と表示される',
                reponse:
                  '接続を確認してから、もう一度お試しください。問題が解決しない場合は、日時を添えてご連絡ください。短時間にメッセージを送りすぎた場合は、しばらく待ってから再度お試しください。',
              },
              {
                question: 'パスワードを忘れた',
                reponse:
                  'ログイン画面で「パスワードをお忘れですか？」をタップし、メールで届いたリンクを開いてください。数分たってもメールが届かない場合は、chatvardage@outlook.com までご連絡ください。パスワードは絶対に送らないでください。',
              },
              {
                question: 'バージョンを確認するには？',
                reponse:
                  'Android：端末の「設定」→「アプリ」→ Chatvardage。Windows：「設定」→「インストールされているアプリ」。macOS：「アプリケーション」→ Chatvardage →「情報を見る」。Linux：AppImage のファイル名を確認してください。このバージョンを、ダウンロードカードに表示されているバージョンと比べてください。',
              },
            ],
          },
        ],
      },
      {
        id: 'contact',
        sommaire: '問題を報告',
        titre: '問題が発生しましたか？ お問い合わせください。',
        blocs: [
          {
            type: 'p',
            texte:
              'chatvardage@outlook.com までご連絡ください。何をしようとしたか、何が起きたか、日時、お使いの端末、Chatvardage のバージョンをお知らせください。',
          },
          {
            type: 'p',
            texte:
              '問題を再現する手順と、可能であれば個人情報を隠したスクリーンショットも添えてください。パスワードは絶対に送らないでください。',
          },
        ],
      },
    ],
  },
};

export default ja;
