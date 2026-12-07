import type { Textes } from '../types';

const es: Textes = {
  pages: {
    titreTelechargement: 'Descargar Chatvardage',
    descriptionTelechargement:
      'Descarga la última versión de Chatvardage para Android, Windows, macOS y Linux.',
    titreGuide: 'Guía de uso — Chatvardage',
    descriptionGuide:
      'Instalar Chatvardage, crear una cuenta, intercambiar mensajes y contactar con el equipo.',
  },
  commun: {
    allerAuContenu: 'Ir al contenido',
    navigation: 'Navegación principal',
    ouvrirNavigateur: 'Abrir en el navegador',
    telechargements: 'Descargas',
    guide: 'Guía de uso',
    langue: 'Idioma',
    demo: 'Modo demo (solo desarrollo): versiones, tamaños y huellas ficticios. Los botones de descarga no descargan nada.',
  },
  pied: {
    probleme: '¿Algún problema con Chatvardage? Escríbenos a {courriel}.',
    consulterGuide: 'Consultar la guía de uso',
    miseAJour: 'Lista de versiones actualizada el {date}.',
  },
  accueil: {
    titre: 'Chatvardage, el chat que te acompaña a todas partes',
    chapeau: 'Descarga la última versión de Chatvardage adaptada a tu dispositivo.',
    versionDetectee: 'Versión {version}, detectada para tu dispositivo.',
    bientot: 'Esta versión llegará pronto.',
    indisponible:
      'Chatvardage aún no está disponible en {plateforme}. Las demás plataformas aparecen a continuación.',
    points: [
      'Canales, llamadas de voz y vídeo y mensajes privados cifrados para chatear en equipo.',
      'La misma experiencia en el ordenador, en el móvil y en el navegador, en 15 idiomas.',
      'Veintisiete paletas, en claro o en oscuro, o tus propios colores.',
    ],
  },
  liste: {
    chargement: 'Cargando las versiones…',
    erreur:
      'No se puede cargar la lista de versiones. Recarga la página o vuelve a intentarlo más tarde.',
    aucune: 'No hay ninguna versión disponible por ahora.',
  },
  carte: {
    recommande: 'Recomendado para tu dispositivo',
    version: 'Versión',
    publiee: 'Publicada el',
    architecture: 'Arquitectura',
    taille: 'Tamaño',
    versionMinimale: 'Versión mínima',
    empreinte: 'Huella SHA-256:',
    instructions: 'Instrucciones de instalación',
    aSavoir: 'Para tener en cuenta',
  },
  boutons: {
    telecharger: 'Descargar Chatvardage {version} para {plateforme}',
    telechargerVersion: 'Descargar la versión {version}',
    pourPlateforme: '{action} para {plateforme}',
    bientotSur: 'Pronto disponible en {plateforme}',
  },
  installation: {
    'Télécharger le fichier APK depuis cette page.': 'Descarga el archivo APK desde esta página.',
    'Ouvrir le fichier téléchargé. Si Android le demande, autoriser l’installation depuis des sources inconnues pour ton navigateur (Paramètres > Applications > Accès spécial > Installer des applications inconnues).':
      'Abre el archivo descargado. Si Android lo pide, permite que tu navegador instale aplicaciones de fuentes desconocidas (Ajustes > Aplicaciones > Acceso especial de aplicaciones > Instalar aplicaciones desconocidas).',
    'Si Play Protect affiche un avertissement, choisir « Plus de détails » puis « Installer quand même ».':
      'Si Play Protect muestra una advertencia, elige «Más detalles» y luego «Instalar de todas formas».',
    'Confirmer l’installation, puis ouvrir Chatvardage et se connecter.':
      'Confirma la instalación, abre Chatvardage e inicia sesión.',
    'Cet APK est distribué hors du Play Store : Play Protect peut afficher un avertissement lors de l’installation.':
      'Este APK se distribuye fuera de Play Store: Play Protect puede mostrar una advertencia durante la instalación.',
    'Les mises à jour ne sont pas automatiques : revenir sur cette page pour obtenir une nouvelle version.':
      'Las actualizaciones no son automáticas: vuelve a esta página para obtener una nueva versión.',
    'Télécharger l’installateur (.exe).': 'Descarga el instalador (.exe).',
    'Double-cliquer sur le fichier et suivre l’assistant d’installation.':
      'Haz doble clic en el archivo y sigue el asistente de instalación.',
    'Lancer Chatvardage depuis le menu Démarrer.': 'Abre Chatvardage desde el menú Inicio.',
    'Si l’installateur n’est pas signé, Windows SmartScreen peut afficher « Windows a protégé votre ordinateur » : cliquer sur « Informations complémentaires » puis « Exécuter quand même ».':
      'Si el instalador no está firmado, Windows SmartScreen puede mostrar «Windows protegió su PC»: haz clic en «Más información» y luego en «Ejecutar de todas formas».',
    'Télécharger l’image disque (.dmg).': 'Descarga la imagen de disco (.dmg).',
    'Ouvrir le fichier et glisser Chatvardage dans le dossier Applications.':
      'Abre el archivo y arrastra Chatvardage a la carpeta Aplicaciones.',
    'Lancer Chatvardage depuis le dossier Applications.':
      'Abre Chatvardage desde la carpeta Aplicaciones.',
    'Si l’application n’est pas notarisée, Gatekeeper bloque le premier lancement : faire un clic droit sur l’application, choisir « Ouvrir », puis confirmer « Ouvrir ». Autre option : Réglages Système > Confidentialité et sécurité > « Ouvrir quand même ».':
      'Si la aplicación no está notarizada, Gatekeeper bloquea la primera apertura: haz clic derecho en la aplicación, elige «Abrir» y confirma con «Abrir». Otra opción: Ajustes del Sistema > Privacidad y seguridad > «Abrir igualmente».',
    'Cette build arm64 exige un Mac Apple Silicon (puce M). Aucune build pour Mac Intel n’est distribuée.':
      'Esta build arm64 requiere un Mac con Apple Silicon (chip M). No se distribuye ninguna build para Mac con Intel.',
    'Télécharger le fichier AppImage.': 'Descarga el archivo AppImage.',
    'Le rendre exécutable : chmod +x Chatvardage-*.AppImage':
      'Hazlo ejecutable: chmod +x Chatvardage-*.AppImage',
    'Le lancer : ./Chatvardage-*.AppImage': 'Ejecútalo: ./Chatvardage-*.AppImage',
    'Certaines distributions exigent FUSE pour exécuter un AppImage (paquet libfuse2 sur Ubuntu 22.04 et plus récent).':
      'Algunas distribuciones necesitan FUSE para ejecutar un AppImage (paquete libfuse2 en Ubuntu 22.04 y posteriores).',
    'Chatvardage ne s’installe pas directement depuis un fichier sur iPhone et iPad : il faudra passer par l’App Store ou par TestFlight.':
      'Chatvardage no se instala directamente desde un archivo en iPhone y iPad: habrá que pasar por el App Store o por TestFlight.',
    'Pour TestFlight : installer l’app TestFlight depuis l’App Store.':
      'Para TestFlight: instala la app TestFlight desde el App Store.',
    'Ouvrir ensuite le lien d’invitation Chatvardage sur ton appareil, puis toucher « Accepter » et « Installer » dans TestFlight.':
      'Después abre el enlace de invitación de Chatvardage en tu dispositivo y toca «Aceptar» e «Instalar» en TestFlight.',
    'Aucune version iOS n’est publiée pour le moment.':
      'Por ahora no se ha publicado ninguna versión para iOS.',
    'Une version de test TestFlight expire après 90 jours : il faudra la mettre à jour depuis TestFlight.':
      'Una versión de prueba de TestFlight caduca a los 90 días: tendrás que actualizarla desde TestFlight.',
    'Vérifier l’architecture (Apple Silicon ou Intel) indiquée sur la carte avant de télécharger.':
      'Comprueba la arquitectura (Apple Silicon o Intel) indicada en la tarjeta antes de descargar.',
  },
  guide: {
    titre: 'Guía de uso',
    chapeau:
      'Desde la instalación hasta el primer mensaje, todo lo necesario para usar Chatvardage en tu móvil, tu ordenador o en el navegador.',
    bouton: 'Descargar Chatvardage',
    sommaire: 'Índice de la guía',
    carte: 'Instalación en {plateforme}',
    version: 'Versión {version}',
    bientot: 'Pronto disponible',
    erreur:
      'Las versiones no están disponibles en este momento. Vuelve a intentarlo desde la página de descarga.',
    sections: [
      {
        id: 'installation',
        sommaire: 'Instalar y actualizar',
        titre: 'Instalar y actualizar',
        blocs: [
          {
            type: 'p',
            texte:
              'Elige tu plataforma en la página de descarga. La tarjeta indica la versión, la arquitectura, el tamaño y la huella SHA-256 del archivo. Sin instalar nada, también puedes abrir Chatvardage en el navegador.',
          },
          { type: 'versions' },
          {
            type: 'p',
            texte:
              'Para actualizar, instala el nuevo archivo encima de la versión anterior, sin desinstalarla. En macOS, sustituye la aplicación en Aplicaciones; en Linux, sustituye el AppImage. Tus cuentas y mensajes se quedan en el servidor. Desinstalar la aplicación borra tu sesión local: tendrás que volver a iniciar sesión.',
          },
        ],
      },
      {
        id: 'compte',
        sommaire: 'Crear una cuenta',
        titre: 'Crear una cuenta e iniciar sesión',
        blocs: [
          {
            type: 'ol',
            items: [
              'Abre Chatvardage y elige «Crear una cuenta» o «Registrarse».',
              'Escribe un nombre de usuario de 3 a 20 caracteres (letras, números, guion o guion bajo), tu correo y una contraseña de 8 a 128 caracteres, con letras y al menos un número o un símbolo. Confirma la contraseña.',
              'Regístrate, abre el enlace de confirmación que recibirás por correo e inicia sesión con tu usuario y tu contraseña. No hace falta ninguna invitación para crear una cuenta.',
            ],
          },
          {
            type: 'p',
            texte:
              'La misma cuenta funciona en el móvil, en el ordenador y en el navegador. Desde el perfil puedes cambiar tu apodo, tu foto, tu contraseña, el idioma (15 idiomas) y la apariencia, cerrar sesión o eliminar tu cuenta.',
          },
          {
            type: 'p',
            texte:
              'Si tu sesión caduca, vuelve a iniciar sesión. Tras demasiados intentos de inicio de sesión, espera unos instantes antes de volver a intentarlo.',
          },
        ],
      },
      {
        id: 'messages',
        sommaire: 'Intercambiar mensajes',
        titre: 'Intercambiar mensajes',
        blocs: [
          { type: 'h3', texte: 'Servidores y canales' },
          {
            type: 'p',
            texte:
              'Un servidor reúne a personas y contiene canales de texto y de voz. Descubre los servidores públicos o crea el tuyo. A un servidor privado se entra por invitación: acéptala desde tus invitaciones pendientes.',
          },
          {
            type: 'p',
            texte:
              'En el servidor Chatvardage, «#anuncios» está reservado a las publicaciones del equipo. «#general» está abierto a todos.',
          },
          { type: 'h3', texte: 'Mensajes privados, grupos y búsqueda' },
          {
            type: 'p',
            texte:
              'Elige «Nuevo mensaje privado», busca un nombre de usuario con al menos dos caracteres y selecciona a tu interlocutor, o crea un grupo privado. El candado junto al campo de texto cifra el mensaje de extremo a extremo: solo los dispositivos de los participantes pueden leerlo. La búsqueda encuentra un mensaje en todos tus canales y conversaciones.',
          },
          {
            type: 'p',
            texte:
              'Abre un canal o una conversación, escribe tu texto y envíalo. Los mensajes llegan en tiempo real y pueden tener hasta 4000 caracteres. En el móvil, mantén pulsado uno de tus mensajes para editarlo o eliminarlo para todos.',
          },
          { type: 'h3', texte: 'Mensajes de voz y llamadas' },
          {
            type: 'p',
            texte:
              'El micrófono del campo de texto graba un mensaje de voz de 30 segundos como máximo. «Transcribir» lo convierte en texto; si el mensaje de voz está cifrado, Chatvardage te pide primero tu consentimiento, porque el audio se envía entonces al servidor.',
          },
          {
            type: 'p',
            texte:
              'Un canal de voz acoge llamadas de audio y vídeo cifradas de extremo a extremo, con pantalla compartida en el ordenador y en la aplicación de Android, y filtros para la cámara.',
          },
          { type: 'h3', texte: 'Tema de la conversación' },
          {
            type: 'p',
            texte:
              'En un mensaje privado o un grupo, el botón «Tema de la conversación» del encabezado elige una paleta, colores personalizados o una foto de fondo. En «Encuadre de la foto», se arrastra la foto para colocarla y se amplía con la rueda del ratón en el ordenador o pellizcando en el teléfono; «Centrar» la vuelve a poner en el centro. Con una foto, la tarjeta «Transparente» la muestra sin velo de color. Todos los miembros ven este tema, que cambia en directo para ellos; «Predeterminado (tema de la app)» lo quita todo: colores, foto y encuadre.',
          },
          { type: 'h3', texte: 'Responder a un mensaje' },
          {
            type: 'p',
            texte:
              'En el ordenador, pasa el cursor sobre el mensaje y haz clic en «Responder»: la vista previa de la respuesta aparece encima del campo de texto, y la cruz la cancela sin borrar tu texto. En el móvil, desliza el mensaje de otra persona hacia la derecha (el tuyo hacia la izquierda) o elige «Responder» en el menú que aparece al mantenerlo pulsado.',
          },
          {
            type: 'p',
            texte:
              'Tu mensaje muestra el autor y un fragmento del mensaje original. Si este se elimina, la respuesta lo indica sin mostrar su contenido.',
          },
          { type: 'h3', texte: 'Reaccionar con un emoji' },
          {
            type: 'p',
            texte:
              'Cada persona tiene una sola reacción por mensaje: elegir otra sustituye a la anterior, y volver a elegir la misma la quita. En el ordenador, haz doble clic en un mensaje para añadir o quitar ❤️, o abre el selector de emojis desde la barra de acciones del mensaje. En el móvil, toca dos veces un mensaje para ❤️, o mantenlo pulsado para elegir un emoji en la barra o en el selector completo.',
          },
          {
            type: 'p',
            texte:
              'Las reacciones aparecen debajo del mensaje con su contador. Tócalas para abrir el panel «Reacciones»: muestra quién ha reaccionado y te permite quitar la tuya.',
          },
        ],
      },
      {
        id: 'autorisations',
        sommaire: 'Permisos y roles',
        titre: 'Permisos y roles',
        blocs: [
          {
            type: 'p',
            texte:
              'Permite las notificaciones si quieres recibir avisos. Revisa también los ajustes de notificaciones de tu dispositivo y su modo «No molestar». Los indicadores de mensajes no leídos siguen visibles en la aplicación.',
          },
          {
            type: 'p',
            texte:
              'Chatvardage pide acceso al micrófono para los mensajes de voz y las llamadas, y a la cámara para el vídeo, solo cuando los usas. Nunca pide tu ubicación. La galería solo se usa cuando eliges una foto.',
          },
          {
            type: 'p',
            texte:
              'Cada servidor tiene sus propios roles, como en Discord. Las personas que tienen permiso crean roles con un nombre, un color y permisos, y luego se los asignan a los miembros. Los permisos de varios roles se suman, y solo se pueden gestionar los roles situados por debajo del propio.',
          },
          {
            type: 'roles',
            items: [
              {
                terme: '@everyone',
                definition:
                  'Leer y escribir, editar o eliminar sus propios mensajes, salir del servidor.',
              },
              {
                terme: 'Moderador',
                definition:
                  'Se crea con cada servidor: gestionar los canales, invitar, expulsar o vetar a un miembro de rango inferior y eliminar los mensajes de otras personas.',
              },
              {
                terme: 'Roles creados',
                definition: 'Los permisos que elige la persona que los crea.',
              },
              {
                terme: 'Propietario',
                definition:
                  'Todos los permisos; siempre conserva el rol Moderador. Obtienes este rol al crear un servidor.',
              },
              {
                terme: 'Administrador',
                definition: 'Miembro del equipo responsable de Chatvardage.',
              },
            ],
          },
        ],
      },
      {
        id: 'assistant',
        sommaire: 'Conectar un asistente de IA',
        titre: 'Conectar un asistente de IA',
        blocs: [
          {
            type: 'p',
            texte:
              'En el ordenador, un asistente de IA (Claude Desktop, Claude Code, Cursor, VS Code o cualquier cliente MCP) puede consultar y gestionar los roles de tus servidores en tu nombre. La aplicación instalada incluye todo lo necesario: no hay que descargar nada más.',
          },
          {
            type: 'ol',
            items: [
              'Abre tu perfil, sección **Asistente de IA**, escribe tu contraseña y elige **Conectar un asistente**.',
              'Para Claude Desktop, elige **Añadir a Claude Desktop** y reinicia Claude Desktop.',
              'Para otro asistente, elige **Copiar la configuración** y pégala en sus servidores MCP; después reinicia ese asistente para que cargue Chatvardage.',
            ],
          },
          {
            type: 'p',
            texte:
              'El asistente actúa con tus permisos, nunca más. **Desconectar el asistente** cierra su sesión en cualquier momento.',
          },
        ],
      },
      {
        id: 'limites',
        sommaire: 'Antes de empezar',
        titre: 'Antes de empezar',
        blocs: [
          {
            type: 'ul',
            items: [
              'La aplicación está en pruebas: puede haber errores y lentitud. No compartas en ella información sensible o confidencial.',
              'Se necesita conexión a Internet. Los borradores se conservan en memoria mientras la aplicación está abierta.',
              'En Android, permite las notificaciones del sistema para recibir avisos incluso con la aplicación cerrada.',
              'Las actualizaciones son manuales. Android se distribuye como APK, fuera de Play Store; las builds de escritorio no están firmadas.',
              'Por ahora no se distribuye ninguna aplicación instalable para iOS.',
            ],
          },
        ],
      },
      {
        id: 'questions',
        sommaire: 'Preguntas frecuentes',
        titre: 'Preguntas frecuentes',
        blocs: [
          {
            type: 'faq',
            items: [
              {
                question: 'El sitio o la aplicación no funciona en mi wifi',
                reponse:
                  'Algunas redes de centros educativos o de empresas filtran los dominios recientes. Prueba con los datos móviles. Si así funciona, pide al administrador de la red que autorice chatvardage.xyz y api.chatvardage.xyz. Comprueba también la ortografía: «chatvardage» empieza por «chat».',
              },
              {
                question: '«No se puede contactar con el servidor»',
                reponse:
                  'Comprueba tu conexión y vuelve a intentarlo. Si el problema continúa, escríbenos indicando la fecha y la hora. Si envías demasiados mensajes seguidos, espera un poco antes de volver a intentarlo.',
              },
              {
                question: 'He olvidado mi contraseña',
                reponse:
                  'Toca «¿Olvidaste tu contraseña?» en la pantalla de inicio de sesión y sigue el enlace que recibirás por correo. Si no te llega en unos minutos, escríbenos a chatvardage@outlook.com. Nunca nos envíes tu contraseña.',
              },
              {
                question: '¿Cómo sé qué versión tengo?',
                reponse:
                  'En Android: Ajustes del dispositivo → Aplicaciones → Chatvardage. En Windows: Configuración → Aplicaciones instaladas. En macOS: Aplicaciones → Chatvardage → Obtener información. En Linux, mira el nombre del AppImage. Compara esa versión con la de tu tarjeta de descarga.',
              },
            ],
          },
        ],
      },
      {
        id: 'contact',
        sommaire: 'Informar de un problema',
        titre: '¿Algún problema? Contáctanos.',
        blocs: [
          {
            type: 'p',
            texte:
              'Escribe a chatvardage@outlook.com. Indica qué querías hacer, qué ha pasado, la fecha y la hora, tu dispositivo y la versión de Chatvardage.',
          },
          {
            type: 'p',
            texte:
              'Añade los pasos para reproducir el problema y, si es posible, una captura de pantalla con la información privada oculta. Nunca envíes tu contraseña.',
          },
        ],
      },
    ],
  },
};

export default es;
