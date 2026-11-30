import { useCallback, useRef, useState, type FormEvent } from 'react';
import mascotLogo from '../../../../assets/icon.png';
import type { AuthGateway } from '../../../infrastructure/gateways/AuthGateway';
import { t, LANGUES_SUPPORTEES } from '../../../i18n/i18n-web';

export type GatewaySession = Pick<AuthGateway, 'authentifier'>;

type LoginPageProps = {
  gateway: GatewaySession;
  langue: string;
  changerLangue: (langue: string) => void;
  onSessionEtablie?: () => void;
  allerAInscription: () => void;
  allerAMotPasseOublie?: () => void;
  messageRetour?: string | null;
  renvoyerVerification?: (courriel: string) => Promise<void>;
};

interface ErreurSoumission {
  cle: string;
}

function traduireErreurSoumission(
  langue: string,
  erreur: ErreurSoumission
): string {
  if (erreur.cle.startsWith('auth.')) {
    return t(langue, erreur.cle);
  }
  const cleTraduction = `errors.${erreur.cle}`;
  const brutTraduit = t(langue, cleTraduction);
  return brutTraduit === cleTraduction
    ? t(langue, 'errors.generic')
    : brutTraduit;
}

export function LoginPage({
  gateway,
  langue,
  changerLangue,
  onSessionEtablie,
  allerAInscription,
  allerAMotPasseOublie,
  messageRetour = null,
  renvoyerVerification,
}: LoginPageProps) {
  const [lienRenvoye, setLienRenvoye] = useState(false);
  const [identifiantRefuse, setIdentifiantRefuse] = useState('');
  const [identifiant, setIdentifiant] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [erreurSoumission, setErreurSoumission] =
    useState<ErreurSoumission | null>(null);
  const [enCours, setEnCours] = useState(false);

  const identifiantRef = useRef<HTMLInputElement>(null);
  const motDePasseRef = useRef<HTMLInputElement>(null);

  const handleSubmit = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();

      const identifiantSaisi = identifiant.trim();
      if (!identifiantSaisi) {
        setErreurSoumission({ cle: 'auth.identifierRequired' });
        identifiantRef.current?.focus();
        return;
      }
      if (!motDePasse) {
        setErreurSoumission({ cle: 'auth.passwordMissing' });
        motDePasseRef.current?.focus();
        return;
      }

      setEnCours(true);
      setErreurSoumission(null);
      setLienRenvoye(false);
      try {
        await gateway.authentifier({
          identifiant: identifiantSaisi,
          motDePasse,
        });

        if (onSessionEtablie) {
          onSessionEtablie();
        } else {
          await window.electronAPI.allerAuTableauDeBord();
        }
      } catch (err) {
        const cle =
          err instanceof Error
            ? err.message
            : typeof err === 'string' && err.length > 0
              ? err
              : 'generic';
        setErreurSoumission({ cle });
        setIdentifiantRefuse(identifiantSaisi);
        setEnCours(false);
        identifiantRef.current?.focus();
      }
    },
    [identifiant, motDePasse, gateway, onSessionEtablie]
  );

  return (
    <div className="screen-login">
      <div
        className="language-switch"
        role="group"
        aria-label={t(langue, 'auth.languageLabel')}
      >
        {LANGUES_SUPPORTEES.map((code) => (
          <button
            key={code}
            type="button"
            className={`lang-btn ${code === langue ? 'active' : ''}`}
            onClick={() => changerLangue(code)}
            aria-pressed={code === langue}
          >
            {code.toUpperCase()}
          </button>
        ))}
      </div>

      <div className="login-brand">Chatvardage</div>
      <form className="login-card" onSubmit={handleSubmit} noValidate>
        <img
          className="login-mascot"
          src={mascotLogo}
          alt=""
          aria-hidden="true"
        />

        <label htmlFor="identifiant-input">
          {t(langue, 'auth.fieldLabel')}
        </label>
        <input
          id="identifiant-input"
          aria-describedby={erreurSoumission ? 'connexion-erreur' : undefined}
          name="identifiant"
          type="text"
          autoComplete="username"
          placeholder={t(langue, 'auth.usernamePlaceholder')}
          maxLength={254}
          value={identifiant}
          onChange={(event) => setIdentifiant(event.target.value)}
          ref={identifiantRef}
        />

        <label htmlFor="mot-de-passe-input">
          {t(langue, 'auth.passwordLabel')}
        </label>
        <input
          id="mot-de-passe-input"
          aria-describedby={erreurSoumission ? 'connexion-erreur' : undefined}
          name="motDePasse"
          type="password"
          autoComplete="current-password"
          placeholder={t(langue, 'auth.passwordPlaceholder')}
          value={motDePasse}
          onChange={(event) => setMotDePasse(event.target.value)}
          ref={motDePasseRef}
        />

        {erreurSoumission && (
          <p
            id="connexion-erreur"
            className="field-message"
            role="status"
            aria-live="polite"
            data-kind="error"
          >
            {traduireErreurSoumission(langue, erreurSoumission)}
          </p>
        )}

        {erreurSoumission?.cle === 'ERR_COURRIEL_NON_VERIFIE' &&
          renvoyerVerification &&
          identifiantRefuse.includes('@') && (
            <button
              type="button"
              className="login-switch"
              disabled={lienRenvoye}
              onClick={() => {
                setLienRenvoye(true);
                void renvoyerVerification(identifiantRefuse).catch(() =>
                  setLienRenvoye(false)
                );
              }}
            >
              {t(
                langue,
                lienRenvoye ? 'auth.verifyResent' : 'auth.verifyResend'
              )}
            </button>
          )}

        {messageRetour && !erreurSoumission && (
          <p className="field-message" role="status" data-kind="info">
            {t(langue, messageRetour)}
          </p>
        )}

        <button type="submit" disabled={enCours}>
          {enCours ? t(langue, 'auth.connecting') : t(langue, 'auth.join')}
        </button>

        <p className="login-hint">{t(langue, 'auth.hint')}</p>

        {allerAMotPasseOublie && (
          <button
            type="button"
            className="login-switch"
            onClick={allerAMotPasseOublie}
          >
            {t(langue, 'auth.forgotPassword')}
          </button>
        )}

        <button
          type="button"
          className="login-switch"
          onClick={allerAInscription}
        >
          {t(langue, 'auth.noAccount')} {t(langue, 'auth.createAccount')}
        </button>
      </form>
    </div>
  );
}
