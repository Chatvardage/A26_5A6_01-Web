import { useReleases } from '../hooks/useReleases';
import { isDemoMode } from '../lib/demo';
import { PLATFORM_LABELS } from '../lib/format';
import { Footer } from './Footer';
import { Header } from './Header';
import { InstallSteps } from './InstallSteps';
import { DemoBanner } from './DemoBanner';

const sections = [
  ['installation', 'Installer et mettre à jour'],
  ['compte', 'Créer un compte'],
  ['messages', 'Échanger des messages'],
  ['autorisations', 'Autorisations et rôles'],
  ['assistant', 'Connecter un assistant IA'],
  ['limites', 'Avant de commencer'],
  ['questions', 'Questions fréquentes'],
  ['contact', 'Signaler un problème'],
] as const;

export function BetaGuide() {
  const state = useReleases();
  return (
    <>
      {isDemoMode() && <DemoBanner />}
      <a className="skip-link" href="#contenu">
        Aller au contenu
      </a>
      <Header />
      <main id="contenu" className="guide">
        <header className="hero">
          <h1>Guide d’utilisation</h1>
          <p className="hero__lead">
            De l’installation au premier message, tout pour utiliser Chatvardage sur votre téléphone
            ou votre ordinateur.
          </p>
          <a className="button" href="/telechargement/#telechargements">
            Télécharger Chatvardage
          </a>
        </header>
        <nav className="guide__contents" aria-label="Sommaire du guide">
          {sections.map(([id, label]) => (
            <a key={id} href={`#${id}`}>
              {label}
            </a>
          ))}
        </nav>
        <section id="installation" className="guide__section" aria-labelledby="titre-installation">
          <h2 id="titre-installation">Installer et mettre à jour</h2>
          <p>
            Choisissez votre plateforme sur la page de téléchargement. La carte indique la version,
            l’architecture, la taille et l’empreinte SHA-256 du fichier. Aucun serveur à démarrer,
            aucun code à télécharger.
          </p>
          {state.status === 'loading' && <p role="status">Chargement des versions…</p>}
          {state.status === 'error' && (
            <p role="alert">
              Les versions sont momentanément inaccessibles. Réessayez depuis la page de
              téléchargement.
            </p>
          )}
          {state.status === 'ready' && (
            <div className="guide__platforms">
              {state.manifest.releases.map((release) => (
                <article
                  className="card"
                  key={release.platform}
                  aria-label={`Installation ${PLATFORM_LABELS[release.platform]}`}
                >
                  <h3>{PLATFORM_LABELS[release.platform]}</h3>
                  <p>
                    {release.status === 'available'
                      ? `Version ${release.version}`
                      : 'Bientôt disponible'}
                  </p>
                  <InstallSteps release={release} />
                </article>
              ))}
            </div>
          )}
          <p>
            Pour mettre à jour, installez le nouveau fichier par-dessus l’ancienne version, sans
            désinstaller. Sur macOS, remplacez l’application dans Applications ; sur Linux,
            remplacez l’AppImage. Vos comptes et messages restent sur le serveur. Désinstaller
            l’application efface votre session locale : il faudra vous reconnecter.
          </p>
        </section>
        <section id="compte" className="guide__section" aria-labelledby="titre-compte">
          <h2 id="titre-compte">Créer un compte et se connecter</h2>
          <ol>
            <li>Ouvrez Chatvardage, puis choisissez « Créer un compte » ou « S’inscrire ».</li>
            <li>
              Entrez un pseudo de 3 à 20 caractères (lettres, chiffres, tiret ou soulignement),
              votre courriel et un mot de passe de 8 à 128 caractères, avec des lettres et au moins
              un chiffre ou un symbole. Confirmez le mot de passe.
            </li>
            <li>
              Inscrivez-vous, ouvrez le lien de confirmation reçu par courriel, puis connectez-vous
              avec votre identifiant et votre mot de passe. Aucune invitation n’est nécessaire pour
              créer un compte.
            </li>
          </ol>
          <p>
            Le même compte fonctionne sur téléphone et ordinateur. Les Paramètres permettent de
            modifier votre alias, votre photo et votre mot de passe, de vous déconnecter ou de
            supprimer votre compte.
          </p>
          <p>
            Si votre session expire, reconnectez-vous. Après trop de tentatives de connexion,
            attendez quelques instants avant de réessayer.
          </p>
        </section>
        <section id="messages" className="guide__section" aria-labelledby="titre-messages">
          <h2 id="titre-messages">Échanger des messages</h2>
          <h3>Serveurs et salons</h3>
          <p>
            Un serveur regroupe des personnes et contient des salons. Dans « Serveurs », découvrez
            les serveurs publics ou créez le vôtre. Un serveur privé se rejoint sur invitation :
            acceptez-la depuis vos invitations en attente.
          </p>
          <p>
            Dans le serveur Chatvardage, « #annonces » est réservé aux publications de l’équipe. «
            #général » est ouvert à tous.
          </p>
          <h3>Messages privés et recherche</h3>
          <p>
            Dans « Messages », choisissez « Nouveau message privé », cherchez un pseudo avec au
            moins deux caractères, puis sélectionnez votre interlocuteur. L’onglet Recherche vous
            aide à retrouver un message.
          </p>
          <p>
            Ouvrez un salon ou une conversation, saisissez votre texte et envoyez-le. Les messages
            arrivent en temps réel et peuvent contenir jusqu’à 4 000 caractères. Sur téléphone,
            appuyez longtemps sur l’un de vos messages pour le modifier ou le supprimer pour tout le
            monde.
          </p>
          <h3>Répondre à un message</h3>
          <p>
            Sur ordinateur, survolez le message puis cliquez sur « Répondre » : l’aperçu de la
            réponse apparaît au-dessus de la zone de saisie, et la croix l’annule sans effacer votre
            texte. Sur téléphone, glissez le message d’une autre personne vers la droite (le vôtre
            vers la gauche), ou choisissez « Répondre » dans le menu d’appui long.
          </p>
          <p>
            Votre message affiche l’auteur et un extrait du message d’origine. Si ce dernier est
            supprimé, la réponse l’indique sans en montrer le contenu.
          </p>
          <h3>Réagir avec un emoji</h3>
          <p>
            Une personne a une seule réaction par message : en choisir une autre remplace la
            précédente, et rechoisir la même la retire. Sur ordinateur, double-cliquez un message
            pour ajouter ou retirer ❤️, ou ouvrez le sélecteur d’emojis depuis la barre d’actions du
            message. Sur téléphone, appuyez deux fois sur un message pour ❤️, ou appuyez longtemps
            pour choisir un emoji dans la barre ou dans le sélecteur complet.
          </p>
          <p>
            Les réactions s’affichent sous le message avec leur compteur. Touchez-les pour ouvrir le
            panneau « Réactions » : il liste les personnes et permet de retirer la vôtre.
          </p>
        </section>
        <section
          id="autorisations"
          className="guide__section"
          aria-labelledby="titre-autorisations"
        >
          <h2 id="titre-autorisations">Autorisations et rôles</h2>
          <p>
            Autorisez les notifications si vous souhaitez recevoir des alertes. Vérifiez aussi les
            réglages de notifications de votre appareil et son mode « Ne pas déranger ». Les
            pastilles de messages non lus restent visibles dans l’application.
          </p>
          <p>
            Chatvardage ne demande pas d’accès à votre micro, à votre caméra ni à votre position. La
            galerie est utilisée seulement lorsque vous choisissez une photo de profil.
          </p>
          <p>
            Chaque serveur a ses propres rôles, comme sur Discord. Les personnes qui en ont la
            permission créent des rôles avec un nom, une couleur et des permissions, puis les
            donnent aux membres. Les permissions de plusieurs rôles s’additionnent, et on ne gère
            que les rôles placés sous le sien.
          </p>
          <dl className="guide__roles">
            <div>
              <dt>@everyone</dt>
              <dd>
                Lire et écrire, modifier ou supprimer ses propres messages, quitter le serveur.
              </dd>
            </div>
            <div>
              <dt>Modérateur</dt>
              <dd>
                Créé avec chaque serveur : gérer les salons, inviter, expulser ou bannir un membre
                de rang inférieur et supprimer les messages d’autres personnes.
              </dd>
            </div>
            <div>
              <dt>Rôles créés</dt>
              <dd>Les permissions choisies par la personne qui les crée.</dd>
            </div>
            <div>
              <dt>Propriétaire</dt>
              <dd>
                Toutes les permissions ; garde toujours le rôle Modérateur. Vous obtenez ce rôle en
                créant un serveur.
              </dd>
            </div>
            <div>
              <dt>Administrateur</dt>
              <dd>Membre de l’équipe responsable de Chatvardage.</dd>
            </div>
          </dl>
        </section>
        <section id="assistant" className="guide__section" aria-labelledby="titre-assistant">
          <h2 id="titre-assistant">Connecter un assistant IA</h2>
          <p>
            Sur ordinateur, un assistant IA (Claude Desktop, Claude Code, Cursor, VS Code ou tout
            client MCP) peut consulter et gérer les rôles de vos serveurs en votre nom.
            L’application installée contient tout ce qu’il faut : rien d’autre à télécharger.
          </p>
          <ol>
            <li>
              Ouvrez votre profil, section <strong>Assistant IA</strong>, entrez votre mot de passe
              et choisissez <strong>Connecter un assistant</strong>.
            </li>
            <li>
              Pour Claude Desktop, choisissez <strong>Ajouter à Claude Desktop</strong>, puis
              relancez Claude Desktop.
            </li>
            <li>
              Pour un autre assistant, choisissez <strong>Copier la configuration</strong> et
              collez-la dans ses serveurs MCP, puis redémarrez cet assistant pour qu’il charge
              Chatvardage.
            </li>
          </ol>
          <p>
            L’assistant agit avec vos permissions, jamais plus.{' '}
            <strong>Déconnecter l’assistant</strong> ferme sa session à tout moment.
          </p>
        </section>
        <section id="limites" className="guide__section" aria-labelledby="titre-limites">
          <h2 id="titre-limites">Avant de commencer</h2>
          <ul>
            <li>
              L’application est en test : des bogues et des lenteurs sont possibles. N’y partagez
              pas d’informations sensibles ou confidentielles.
            </li>
            <li>
              Une connexion Internet est nécessaire. Les brouillons restent en mémoire tant que
              l’application est ouverte.
            </li>
            <li>
              Sur Android, les notifications exigent que l’application soit ouverte ou active en
              arrière-plan ; il n’y a pas de notification quand elle est fermée.
            </li>
            <li>
              Les mises à jour sont manuelles. Android est distribué par APK, hors du Play Store ;
              les builds desktop ne sont pas signés.
            </li>
            <li>Aucune application iOS installable n’est distribuée pour le moment.</li>
          </ul>
        </section>
        <section id="questions" className="guide__section" aria-labelledby="titre-questions">
          <h2 id="titre-questions">Questions fréquentes</h2>
          <details className="guide__question">
            <summary>Le site ou l’application ne fonctionne pas sur mon Wi-Fi</summary>
            <p>
              Certains réseaux d’école ou de travail filtrent les domaines récents. Essayez les
              données mobiles. Si cela fonctionne, demandez à l’administrateur réseau d’autoriser
              chatvardage.xyz et api.chatvardage.xyz. Vérifiez aussi l’orthographe : « chatvardage »
              commence par « chat ».
            </p>
          </details>
          <details className="guide__question">
            <summary>« Impossible de joindre le serveur »</summary>
            <p>
              Vérifiez votre connexion et réessayez. Si le problème persiste, écrivez-nous en
              précisant la date et l’heure. Si vous envoyez trop de messages rapidement, patientez
              avant de recommencer.
            </p>
          </details>
          <details className="guide__question">
            <summary>J’ai oublié mon mot de passe</summary>
            <p>
              Touchez « Mot de passe oublié » à l’écran de connexion et suivez le lien reçu par
              courriel. S’il ne vous parvient pas après quelques minutes, écrivez-nous à{' '}
              <a href="mailto:chatvardage@outlook.com">chatvardage@outlook.com</a>. Ne nous envoyez
              jamais votre mot de passe.
            </p>
          </details>
          <details className="guide__question">
            <summary>Comment connaître ma version ?</summary>
            <p>
              Sur Android : Paramètres de l’appareil → Applications → Chatvardage. Sur Windows :
              Paramètres → Applications installées. Sur macOS : Applications → Chatvardage → Lire
              les informations. Sur Linux, consultez le nom de l’AppImage. Comparez cette version
              avec celle de votre carte de téléchargement.
            </p>
          </details>
        </section>
        <section
          id="contact"
          className="guide__section guide__contact"
          aria-labelledby="titre-contact"
        >
          <h2 id="titre-contact">Un problème ? Contactez-nous.</h2>
          <p>
            Écrivez à <a href="mailto:chatvardage@outlook.com">chatvardage@outlook.com</a>. Indiquez
            ce que vous vouliez faire, ce qui s’est passé, la date et l’heure, votre appareil et la
            version de Chatvardage.
          </p>
          <p>
            Ajoutez les étapes pour reproduire le problème et, si possible, une capture en masquant
            les informations privées. Ne transmettez jamais votre mot de passe.
          </p>
        </section>
      </main>
      <Footer updatedAt={state.status === 'ready' ? state.manifest.updatedAt : undefined} />
    </>
  );
}
