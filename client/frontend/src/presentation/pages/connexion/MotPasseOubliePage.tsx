import { useRef, useState, type FormEvent } from 'react';
import mascotLogo from '../../../../assets/icon.png';
import { validationCourriel } from '../../../domain/entities/Utilisateur';
import { t, LANGUES_SUPPORTEES } from '../../../i18n/i18n-web';

interface Props {
  demander: (courriel: string) => Promise<void>;
  langue: string;
  changerLangue: (langue: string) => void;
  allerAConnexion: () => void;
}

function cleErreur(erreur: unknown, langue: string): string {
  const code =
    erreur instanceof Error
      ? erreur.message.replace(
          /^Error invoking remote method '[^']+': (?:Error: )?/,
          ''
        )
      : '';
  if (code === 'ERR_HTTP_503') return 'auth.resetUnavailable';
  const cle = `errors.${code}`;
  return code && t(langue, cle) !== cle ? cle : 'errors.generic';
}

export function MotPasseOubliePage({
  demander,
  langue,
  changerLangue,
  allerAConnexion,
}: Props) {
  const [courriel, setCourriel] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [enCours, setEnCours] = useState(false);
  const champRef = useRef<HTMLInputElement>(null);

  async function soumettre(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (enCours) return;
    const adresse = courriel.trim();
    if (!adresse || !validationCourriel(adresse) || adresse.length > 254) {
      setMessage(adresse ? 'auth.invalidEmail' : 'auth.emailRequired');
      champRef.current?.focus();
      return;
    }
    setEnCours(true);
    setMessage(null);
    try {
      await demander(adresse);
      setMessage('auth.resetAccepted');
    } catch (erreur) {
      setMessage(cleErreur(erreur, langue));
      champRef.current?.focus();
    } finally {
      setEnCours(false);
    }
  }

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
      <form
        className="login-card"
        onSubmit={(event) => {
          void soumettre(event);
        }}
        noValidate
      >
        <img
          className="login-mascot"
          src={mascotLogo}
          alt=""
          aria-hidden="true"
        />
        <h1 className="login-card-title">{t(langue, 'auth.forgotPassword')}</h1>
        <label htmlFor="reset-email">{t(langue, 'auth.emailLabel')}</label>
        <input
          id="reset-email"
          aria-describedby={message ? 'reinitialisation-message' : undefined}
          type="email"
          autoComplete="email"
          placeholder={t(langue, 'auth.emailPlaceholder')}
          maxLength={254}
          value={courriel}
          onChange={(event) => setCourriel(event.target.value)}
          ref={champRef}
        />
        {message && (
          <p
            id="reinitialisation-message"
            className="field-message"
            role="status"
            aria-live="polite"
            data-kind={message === 'auth.resetAccepted' ? 'info' : 'error'}
          >
            {t(langue, message)}
          </p>
        )}
        <button type="submit" disabled={enCours}>
          {t(langue, enCours ? 'auth.resetSending' : 'auth.resetSend')}
        </button>
        <button
          type="button"
          className="login-switch"
          onClick={allerAConnexion}
        >
          {t(langue, 'auth.backToLogin')}
        </button>
      </form>
    </div>
  );
}
