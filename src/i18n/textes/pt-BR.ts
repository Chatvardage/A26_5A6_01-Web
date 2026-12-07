import type { Textes } from '../types';

const ptBR: Textes = {
  pages: {
    titreTelechargement: 'Baixar o Chatvardage',
    descriptionTelechargement:
      'Baixe a versão mais recente do Chatvardage para Android, Windows, macOS e Linux.',
    titreGuide: 'Guia de uso — Chatvardage',
    descriptionGuide:
      'Instalar o Chatvardage, criar uma conta, trocar mensagens e falar com a equipe.',
  },
  commun: {
    allerAuContenu: 'Ir para o conteúdo',
    navigation: 'Navegação principal',
    ouvrirNavigateur: 'Abrir no navegador',
    telechargements: 'Downloads',
    guide: 'Guia de uso',
    langue: 'Idioma',
    demo: 'Modo de demonstração (somente desenvolvimento): versões, tamanhos e hashes fictícios. Os botões de download não baixam nada.',
  },
  pied: {
    probleme: 'Algum problema com o Chatvardage? Escreva para {courriel}.',
    consulterGuide: 'Consultar o guia de uso',
    miseAJour: 'Lista de versões atualizada em {date}.',
  },
  accueil: {
    titre: 'Chatvardage, o bate-papo que acompanha você em todo lugar',
    chapeau: 'Baixe a versão mais recente do Chatvardage para o seu dispositivo.',
    versionDetectee: 'Versão {version}, detectada para o seu dispositivo.',
    bientot: 'Esta versão chega em breve.',
    indisponible:
      'O Chatvardage ainda não está disponível para {plateforme}. As outras plataformas estão listadas abaixo.',
    points: [
      'Canais, chamadas de voz e vídeo e mensagens privadas criptografadas para conversar em equipe.',
      'A mesma experiência no computador, no celular e no navegador, em 15 idiomas.',
      'Vinte e sete paletas, no modo claro ou escuro, ou com as suas próprias cores.',
    ],
  },
  liste: {
    chargement: 'Carregando as versões…',
    erreur:
      'Não foi possível carregar a lista de versões. Recarregue a página ou tente de novo mais tarde.',
    aucune: 'Nenhuma versão disponível no momento.',
  },
  carte: {
    recommande: 'Recomendado para o seu dispositivo',
    version: 'Versão',
    publiee: 'Publicada em',
    architecture: 'Arquitetura',
    taille: 'Tamanho',
    versionMinimale: 'Versão mínima',
    empreinte: 'Hash SHA-256:',
    instructions: 'Instruções de instalação',
    aSavoir: 'Bom saber',
  },
  boutons: {
    telecharger: 'Baixar o Chatvardage {version} para {plateforme}',
    telechargerVersion: 'Baixar a versão {version}',
    pourPlateforme: '{action} para {plateforme}',
    bientotSur: 'Em breve para {plateforme}',
  },
  installation: {
    'Télécharger le fichier APK depuis cette page.': 'Baixe o arquivo APK nesta página.',
    'Ouvrir le fichier téléchargé. Si Android le demande, autoriser l’installation depuis des sources inconnues pour ton navigateur (Paramètres > Applications > Accès spécial > Installer des applications inconnues).':
      'Abra o arquivo baixado. Se o Android pedir, permita que o seu navegador instale apps de fontes desconhecidas (Configurações > Apps > Acesso especial a apps > Instalar apps desconhecidos).',
    'Si Play Protect affiche un avertissement, choisir « Plus de détails » puis « Installer quand même ».':
      'Se o Play Protect mostrar um aviso, escolha “Mais detalhes” e depois “Instalar mesmo assim”.',
    'Confirmer l’installation, puis ouvrir Chatvardage et se connecter.':
      'Confirme a instalação, abra o Chatvardage e entre na sua conta.',
    'Cet APK est distribué hors du Play Store : Play Protect peut afficher un avertissement lors de l’installation.':
      'Este APK é distribuído fora da Play Store: o Play Protect pode mostrar um aviso durante a instalação.',
    'Les mises à jour ne sont pas automatiques : revenir sur cette page pour obtenir une nouvelle version.':
      'As atualizações não são automáticas: volte a esta página para obter uma nova versão.',
    'Télécharger l’installateur (.exe).': 'Baixe o instalador (.exe).',
    'Double-cliquer sur le fichier et suivre l’assistant d’installation.':
      'Clique duas vezes no arquivo e siga o assistente de instalação.',
    'Lancer Chatvardage depuis le menu Démarrer.': 'Abra o Chatvardage pelo menu Iniciar.',
    'Si l’installateur n’est pas signé, Windows SmartScreen peut afficher « Windows a protégé votre ordinateur » : cliquer sur « Informations complémentaires » puis « Exécuter quand même ».':
      'Se o instalador não for assinado, o Windows SmartScreen pode mostrar “O Windows protegeu o computador”: clique em “Mais informações” e depois em “Executar assim mesmo”.',
    'Télécharger l’image disque (.dmg).': 'Baixe a imagem de disco (.dmg).',
    'Ouvrir le fichier et glisser Chatvardage dans le dossier Applications.':
      'Abra o arquivo e arraste o Chatvardage para a pasta Aplicativos.',
    'Lancer Chatvardage depuis le dossier Applications.':
      'Abra o Chatvardage pela pasta Aplicativos.',
    'Si l’application n’est pas notarisée, Gatekeeper bloque le premier lancement : faire un clic droit sur l’application, choisir « Ouvrir », puis confirmer « Ouvrir ». Autre option : Réglages Système > Confidentialité et sécurité > « Ouvrir quand même ».':
      'Se o app não for notarizado, o Gatekeeper bloqueia a primeira abertura: clique com o botão direito no app, escolha “Abrir” e confirme em “Abrir”. Outra opção: Ajustes do Sistema > Privacidade e Segurança > “Abrir Mesmo Assim”.',
    'Cette build arm64 exige un Mac Apple Silicon (puce M). Aucune build pour Mac Intel n’est distribuée.':
      'Esta build arm64 exige um Mac com Apple Silicon (chip M). Nenhuma build para Mac Intel é distribuída.',
    'Télécharger le fichier AppImage.': 'Baixe o arquivo AppImage.',
    'Le rendre exécutable : chmod +x Chatvardage-*.AppImage':
      'Torne-o executável: chmod +x Chatvardage-*.AppImage',
    'Le lancer : ./Chatvardage-*.AppImage': 'Execute-o: ./Chatvardage-*.AppImage',
    'Certaines distributions exigent FUSE pour exécuter un AppImage (paquet libfuse2 sur Ubuntu 22.04 et plus récent).':
      'Algumas distribuições exigem FUSE para executar um AppImage (pacote libfuse2 no Ubuntu 22.04 ou mais recente).',
    'Chatvardage ne s’installe pas directement depuis un fichier sur iPhone et iPad : il faudra passer par l’App Store ou par TestFlight.':
      'O Chatvardage não pode ser instalado diretamente a partir de um arquivo no iPhone e no iPad: será preciso usar a App Store ou o TestFlight.',
    'Pour TestFlight : installer l’app TestFlight depuis l’App Store.':
      'Para o TestFlight: instale o app TestFlight pela App Store.',
    'Ouvrir ensuite le lien d’invitation Chatvardage sur ton appareil, puis toucher « Accepter » et « Installer » dans TestFlight.':
      'Depois abra o link de convite do Chatvardage no seu dispositivo e toque em “Aceitar” e “Instalar” no TestFlight.',
    'Aucune version iOS n’est publiée pour le moment.':
      'Nenhuma versão para iOS foi publicada até o momento.',
    'Une version de test TestFlight expire après 90 jours : il faudra la mettre à jour depuis TestFlight.':
      'Uma versão de teste do TestFlight expira após 90 dias: será preciso atualizá-la pelo TestFlight.',
    'Vérifier l’architecture (Apple Silicon ou Intel) indiquée sur la carte avant de télécharger.':
      'Verifique a arquitetura (Apple Silicon ou Intel) indicada no cartão antes de baixar.',
  },
  guide: {
    titre: 'Guia de uso',
    chapeau:
      'Da instalação à primeira mensagem, tudo para usar o Chatvardage no celular, no computador ou no navegador.',
    bouton: 'Baixar o Chatvardage',
    sommaire: 'Sumário do guia',
    carte: 'Instalação para {plateforme}',
    version: 'Versão {version}',
    bientot: 'Em breve',
    erreur:
      'As versões estão temporariamente indisponíveis. Tente de novo pela página de download.',
    sections: [
      {
        id: 'installation',
        sommaire: 'Instalar e atualizar',
        titre: 'Instalar e atualizar',
        blocs: [
          {
            type: 'p',
            texte:
              'Escolha sua plataforma na página de download. O cartão mostra a versão, a arquitetura, o tamanho e o hash SHA-256 do arquivo. Sem instalar nada, você também pode abrir o Chatvardage no navegador.',
          },
          { type: 'versions' },
          {
            type: 'p',
            texte:
              'Para atualizar, instale o novo arquivo por cima da versão anterior, sem desinstalar. No macOS, substitua o app em Aplicativos; no Linux, substitua o AppImage. Suas contas e mensagens ficam no servidor. Desinstalar o app apaga sua sessão local: será preciso entrar de novo.',
          },
        ],
      },
      {
        id: 'compte',
        sommaire: 'Criar uma conta',
        titre: 'Criar uma conta e entrar',
        blocs: [
          {
            type: 'ol',
            items: [
              'Abra o Chatvardage e escolha “Criar uma conta” ou “Cadastrar-se”.',
              'Digite um nome de usuário de 3 a 20 caracteres (letras, números, hífen ou sublinhado), seu e-mail e uma senha de 8 a 128 caracteres, com letras e pelo menos um número ou símbolo. Confirme a senha.',
              'Cadastre-se, abra o link de confirmação recebido por e-mail e entre com seu nome de usuário e sua senha. Não é preciso convite para criar uma conta.',
            ],
          },
          {
            type: 'p',
            texte:
              'A mesma conta funciona no celular, no computador e no navegador. No perfil, você pode alterar seu apelido, sua foto, sua senha, o idioma (15 idiomas) e a aparência, sair da conta ou excluí-la.',
          },
          {
            type: 'p',
            texte:
              'Se sua sessão expirar, entre de novo. Depois de muitas tentativas de login, aguarde alguns instantes antes de tentar novamente.',
          },
        ],
      },
      {
        id: 'messages',
        sommaire: 'Trocar mensagens',
        titre: 'Trocar mensagens',
        blocs: [
          { type: 'h3', texte: 'Servidores e canais' },
          {
            type: 'p',
            texte:
              'Um servidor reúne pessoas e contém canais de texto e de voz. Descubra os servidores públicos ou crie o seu. Para entrar em um servidor privado, é preciso um convite: aceite-o nos seus convites pendentes.',
          },
          {
            type: 'p',
            texte:
              'No servidor Chatvardage, “#avisos” é reservado às publicações da equipe. “#geral” é aberto a todos.',
          },
          { type: 'h3', texte: 'Mensagens privadas, grupos e busca' },
          {
            type: 'p',
            texte:
              'Escolha “Nova mensagem privada”, procure um nome de usuário com pelo menos dois caracteres e selecione a pessoa com quem quer conversar, ou crie um grupo privado. O cadeado ao lado do campo de texto criptografa a mensagem de ponta a ponta: só os dispositivos dos participantes podem lê-la. A busca encontra uma mensagem em todos os seus canais e conversas.',
          },
          {
            type: 'p',
            texte:
              'Abra um canal ou uma conversa, digite seu texto e envie. As mensagens chegam em tempo real e podem ter até 4.000 caracteres. No celular, toque e segure uma das suas mensagens para editá-la ou apagá-la para todos.',
          },
          { type: 'h3', texte: 'Mensagens de voz e chamadas' },
          {
            type: 'p',
            texte:
              'O microfone do campo de texto grava uma mensagem de voz de até 30 segundos. “Transcrever” a converte em texto; no caso de uma mensagem de voz criptografada, o Chatvardage pede antes a sua permissão, porque o áudio é então enviado ao servidor.',
          },
          {
            type: 'p',
            texte:
              'Um canal de voz recebe chamadas de áudio e vídeo criptografadas de ponta a ponta, com compartilhamento de tela no computador e no app Android, e filtros para a câmera.',
          },
          { type: 'h3', texte: 'Tema da conversa' },
          {
            type: 'p',
            texte:
              'Em uma mensagem privada ou em um grupo, o botão “Tema da conversa” do cabeçalho escolhe uma paleta, cores personalizadas ou uma foto de fundo. Em “Enquadramento da foto”, arraste a foto para posicioná-la e amplie com a roda do mouse no computador ou com o gesto de pinça no celular; “Centralizar” a coloca de volta no centro. Com uma foto, o cartão “Transparente” a mostra sem véu de cor. Todos os membros veem esse tema, que muda ao vivo para eles; “Padrão (tema do app)” remove tudo: cores, foto e enquadramento.',
          },
          { type: 'h3', texte: 'Responder a uma mensagem' },
          {
            type: 'p',
            texte:
              'No computador, passe o mouse sobre a mensagem e clique em “Responder”: a prévia da resposta aparece acima do campo de texto, e o X a cancela sem apagar seu texto. No celular, deslize a mensagem de outra pessoa para a direita (a sua para a esquerda) ou escolha “Responder” no menu que aparece ao tocar e segurar.',
          },
          {
            type: 'p',
            texte:
              'Sua mensagem mostra o autor e um trecho da mensagem original. Se a original for apagada, a resposta indica isso sem mostrar o conteúdo.',
          },
          { type: 'h3', texte: 'Reagir com um emoji' },
          {
            type: 'p',
            texte:
              'Cada pessoa tem uma única reação por mensagem: escolher outra substitui a anterior, e escolher a mesma de novo a remove. No computador, clique duas vezes em uma mensagem para adicionar ou remover ❤️, ou abra o seletor de emojis pela barra de ações da mensagem. No celular, toque duas vezes em uma mensagem para ❤️, ou toque e segure para escolher um emoji na barra ou no seletor completo.',
          },
          {
            type: 'p',
            texte:
              'As reações aparecem abaixo da mensagem com a contagem. Toque nelas para abrir o painel “Reações”: ele mostra quem reagiu e permite remover a sua.',
          },
        ],
      },
      {
        id: 'autorisations',
        sommaire: 'Permissões e cargos',
        titre: 'Permissões e cargos',
        blocs: [
          {
            type: 'p',
            texte:
              'Permita as notificações se quiser receber alertas. Verifique também as configurações de notificação do seu dispositivo e o modo “Não perturbe”. Os indicadores de mensagens não lidas continuam visíveis no app.',
          },
          {
            type: 'p',
            texte:
              'O Chatvardage pede acesso ao microfone para mensagens de voz e chamadas, e à câmera para vídeo, apenas quando você usa esses recursos. Ele nunca pede sua localização. A galeria só é usada quando você escolhe uma foto.',
          },
          {
            type: 'p',
            texte:
              'Cada servidor tem seus próprios cargos, como no Discord. As pessoas com permissão criam cargos com nome, cor e permissões e os atribuem aos membros. As permissões de vários cargos se somam, e só é possível gerenciar os cargos abaixo do seu.',
          },
          {
            type: 'roles',
            items: [
              {
                terme: '@everyone',
                definition:
                  'Ler e escrever, editar ou apagar as próprias mensagens, sair do servidor.',
              },
              {
                terme: 'Moderador',
                definition:
                  'Criado com cada servidor: gerenciar os canais, convidar, expulsar ou banir um membro de cargo inferior e apagar mensagens de outras pessoas.',
              },
              {
                terme: 'Cargos criados',
                definition: 'As permissões escolhidas por quem os cria.',
              },
              {
                terme: 'Dono',
                definition:
                  'Todas as permissões; sempre mantém o cargo de Moderador. Você recebe este cargo ao criar um servidor.',
              },
              {
                terme: 'Administrador',
                definition: 'Membro da equipe responsável pelo Chatvardage.',
              },
            ],
          },
        ],
      },
      {
        id: 'assistant',
        sommaire: 'Conectar um assistente de IA',
        titre: 'Conectar um assistente de IA',
        blocs: [
          {
            type: 'p',
            texte:
              'No computador, um assistente de IA (Claude Desktop, Claude Code, Cursor, VS Code ou qualquer cliente MCP) pode consultar e gerenciar os cargos dos seus servidores em seu nome. O app instalado já traz tudo o que é necessário: não é preciso baixar mais nada.',
          },
          {
            type: 'ol',
            items: [
              'Abra seu perfil, seção **Assistente de IA**, digite sua senha e escolha **Conectar um assistente**.',
              'Para o Claude Desktop, escolha **Adicionar ao Claude Desktop** e reinicie o Claude Desktop.',
              'Para outro assistente, escolha **Copiar a configuração** e cole-a nos servidores MCP dele; depois reinicie esse assistente para que ele carregue o Chatvardage.',
            ],
          },
          {
            type: 'p',
            texte:
              'O assistente age com as suas permissões, nunca mais do que isso. **Desconectar o assistente** encerra a sessão dele a qualquer momento.',
          },
        ],
      },
      {
        id: 'limites',
        sommaire: 'Antes de começar',
        titre: 'Antes de começar',
        blocs: [
          {
            type: 'ul',
            items: [
              'O app está em fase de testes: podem ocorrer bugs e lentidão. Não compartilhe informações sensíveis ou confidenciais nele.',
              'É necessária uma conexão com a internet. Os rascunhos ficam na memória enquanto o app estiver aberto.',
              'No Android, permita as notificações do sistema para ser avisado mesmo com o app fechado.',
              'As atualizações são manuais. O Android é distribuído por APK, fora da Play Store; as builds para desktop não são assinadas.',
              'Nenhum app instalável para iOS é distribuído no momento.',
            ],
          },
        ],
      },
      {
        id: 'questions',
        sommaire: 'Perguntas frequentes',
        titre: 'Perguntas frequentes',
        blocs: [
          {
            type: 'faq',
            items: [
              {
                question: 'O site ou o app não funciona no meu Wi-Fi',
                reponse:
                  'Algumas redes de escolas ou empresas bloqueiam domínios recentes. Tente usar os dados móveis. Se funcionar, peça ao administrador da rede para liberar chatvardage.xyz e api.chatvardage.xyz. Confira também a grafia: “chatvardage” começa com “chat”.',
              },
              {
                question: '“Não foi possível falar com o servidor”',
                reponse:
                  'Verifique sua conexão e tente de novo. Se o problema continuar, escreva para nós informando a data e a hora. Se você enviar muitas mensagens em pouco tempo, aguarde antes de tentar novamente.',
              },
              {
                question: 'Esqueci minha senha',
                reponse:
                  'Toque em “Esqueceu a senha?” na tela de login e siga o link recebido por e-mail. Se ele não chegar em alguns minutos, escreva para chatvardage@outlook.com. Nunca nos envie sua senha.',
              },
              {
                question: 'Como saber qual é a minha versão?',
                reponse:
                  'No Android: Configurações do dispositivo → Apps → Chatvardage. No Windows: Configurações → Aplicativos instalados. No macOS: Aplicativos → Chatvardage → Obter Informações. No Linux, veja o nome do AppImage. Compare essa versão com a do seu cartão de download.',
              },
            ],
          },
        ],
      },
      {
        id: 'contact',
        sommaire: 'Relatar um problema',
        titre: 'Algum problema? Fale com a gente.',
        blocs: [
          {
            type: 'p',
            texte:
              'Escreva para chatvardage@outlook.com. Conte o que você queria fazer, o que aconteceu, a data e a hora, seu dispositivo e a versão do Chatvardage.',
          },
          {
            type: 'p',
            texte:
              'Inclua os passos para reproduzir o problema e, se possível, uma captura de tela com as informações privadas ocultas. Nunca envie sua senha.',
          },
        ],
      },
    ],
  },
};

export default ptBR;
