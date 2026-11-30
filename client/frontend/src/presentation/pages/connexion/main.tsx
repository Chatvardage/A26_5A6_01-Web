import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import ReactDOM from 'react-dom/client';
import '@fontsource/nunito-sans/latin-400.css';
import '@fontsource/nunito-sans/latin-600.css';
import '@fontsource/nunito-sans/latin-700.css';
import '@fontsource/baloo-2/latin-600.css';
import '@fontsource/baloo-2/latin-700.css';
import '@fontsource/baloo-2/latin-800.css';
import '../css/polices.css';
import './connexion.css';
import '../javascript/erreurs-page.js';
import { LoginPage, type GatewaySession } from './LoginPage';
import { InscriptionPage, type GatewayInscription } from './InscriptionPage';
import { PseudoChoicePage } from './PseudoChoicePage';
import { MotPasseOubliePage } from './MotPasseOubliePage';
import { LANGUE_PAR_DEFAUT } from '../../../i18n/i18n-web';
import { genererPseudoParDefaut } from '../../../domain/entities/Utilisateur';
import { initialiserThemeConnexion } from './theme-connexion';

function nettoyerPrefixeIpc(err: unknown): string {
  if (!(err instanceof Error)) return '';
  return err.message.replace(
    /^Error invoking remote method '[^']+': (?:Error: )?/,
    ''
  );
}

type Vue = 'connexion' | 'inscription' | 'choix-pseudo' | 'mot-passe-oublie';

function App() {
  const [vue, setVue] = useState<Vue>('connexion');
  const [langue, setLangue] = useState<string>(LANGUE_PAR_DEFAUT);
  const [pseudoInitial, setPseudoInitial] = useState<string>('');
  const [verificationSessionEnCours, setVerificationSessionEnCours] =
    useState(true);
  const [messageRetour, setMessageRetour] = useState<string | null>(null);
  const vueAffichee = useRef(vue);

  useEffect(() => {
    if (vueAffichee.current === vue) return;
    vueAffichee.current = vue;
    document.querySelector<HTMLInputElement>('.login-card input')?.focus();
  }, [vue]);

  useEffect(() => {
    let annule = false;
    window.electronAPI
      .restaurerSession()
      .then((session) => {
        if (annule) return;
        if (!session) {
          void window.electronAPI
            .obtenirMotifRetourConnexion()
            .then((motif) => {
              if (!annule && motif === 'session-expiree') {
                setMessageRetour('auth.sessionExpired');
              }
              if (!annule && motif === 'compte-suspendu') {
                setMessageRetour('errors.ERR_COMPTE_SUSPENDU');
              }
              if (!annule && motif === 'compte-supprime') {
                setMessageRetour('auth.accountDeleted');
              }
            })
            .catch(() => {});
        }
        if (session) {
          void window.electronAPI.allerAuTableauDeBord();
        } else {
          setVerificationSessionEnCours(false);
        }
      })
      .catch(() => {
        if (!annule) setVerificationSessionEnCours(false);
      });
    return () => {
      annule = true;
    };
  }, []);

  useEffect(() => {
    window.electronAPI
      .obtenirLangue()
      .then((langueResolue) => {
        setLangue(langueResolue);
        document.documentElement.lang = langueResolue;
      })
      .catch(() => {});
  }, []);

  const changerLangue = useCallback((nouvelleLangue: string) => {
    window.electronAPI
      .definirLangue(nouvelleLangue)
      .then((langueConfirmee) => {
        setLangue(langueConfirmee);
        document.documentElement.lang = langueConfirmee;
      })
      .catch(() => {});
  }, []);

  const gatewaySession: GatewaySession = useMemo(
    () => ({
      authentifier: async ({ identifiant, motDePasse }) => {
        try {
          return await window.electronAPI.authentifierSession(
            identifiant,
            motDePasse
          );
        } catch (err) {
          throw new Error(nettoyerPrefixeIpc(err));
        }
      },
    }),
    []
  );

  const gatewayInscription: GatewayInscription = useMemo(
    () => ({
      inscrire: async ({ courriel, motDePasse }) => {
        try {
          return await window.electronAPI.inscriptionSession(
            courriel,
            motDePasse,
            genererPseudoParDefaut(courriel)
          );
        } catch (err) {
          throw new Error(nettoyerPrefixeIpc(err));
        }
      },
    }),
    []
  );

  if (verificationSessionEnCours) {
    return null;
  }

  if (vue === 'choix-pseudo') {
    return (
      <PseudoChoicePage
        pseudoInitial={pseudoInitial}
        langue={langue}
        changerLangue={changerLangue}
        onTermine={() => {
          void window.electronAPI.allerAuTableauDeBord();
        }}
      />
    );
  }

  if (vue === 'inscription') {
    return (
      <InscriptionPage
        gateway={gatewayInscription}
        langue={langue}
        changerLangue={changerLangue}
        onSessionEtablie={(resultat) => {
          setPseudoInitial(resultat.utilisateur.pseudo);
          setVue('choix-pseudo');
        }}
        allerAConnexion={() => setVue('connexion')}
        renvoyerVerification={window.electronAPI.renvoyerVerification}
      />
    );
  }

  if (vue === 'mot-passe-oublie') {
    return (
      <MotPasseOubliePage
        demander={window.electronAPI.demanderReinitialisation}
        langue={langue}
        changerLangue={changerLangue}
        allerAConnexion={() => setVue('connexion')}
      />
    );
  }

  const baseLoginProps = {
    gateway: gatewaySession,
    langue,
    changerLangue,
    messageRetour,
    allerAInscription: () => setVue('inscription'),
    allerAMotPasseOublie: () => setVue('mot-passe-oublie'),
    renvoyerVerification: window.electronAPI.renvoyerVerification,
  };

  return <LoginPage {...baseLoginProps} />;
}

const rootEl = document.getElementById('root');
if (!rootEl) throw new Error('Élément #root introuvable dans index.html');

void initialiserThemeConnexion(
  window.electronAPI,
  window.localStorage,
  document.documentElement
).finally(() => {
  ReactDOM.createRoot(rootEl).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
});
