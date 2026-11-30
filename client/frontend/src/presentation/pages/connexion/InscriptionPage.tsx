import { useCallback, useRef, useState, type FormEvent } from 'react';
import mascotLogo from '../../../../assets/icon.png';
import type {
  AuthGateway,
  ResultatAuthentification,
} from '../../../infrastructure/gateways/AuthGateway';
import {
  validationCourriel,
  validationMotDePasse,
  genererPseudoParDefaut,
} from '../../../domain/entities/Utilisateur';
import { t, LANGUES_SUPPORTEES } from '../../../i18n/i18n-web';

export type GatewayInscription = Pick<AuthGateway, 'inscrire'>;

interface InscriptionPageProps {
  gateway: GatewayInscription;
  langue: string;
  changerLangue: (langue: string) => void;
  onSessionEtablie?: (resultat: ResultatAuthentification) => void;
  allerAConnexion: () => void;
  renvoyerVerification?: (courriel: string) => Promise<void>;
}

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

export function InscriptionPage({
  gateway,
  langue,
  changerLangue,
  onSessionEtablie,
  allerAConnexion,
  renvoyerVerification,
}: InscriptionPageProps) {
  const [courrielAVerifier, setCourrielAVerifier] = useState<string | null>(
    null
  );
  const [lienRenvoye, setLienRenvoye] = useState(false);
  const [courriel, setCourriel] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [erreurSoumission, setErreurSoumission] =
    useState<ErreurSoumission | null>(null);
  const [enCours, setEnCours] = useState(false);
  const courrielRef = useRef<HTMLInputElement>(null);
  const motDePasseRef = useRef<HTMLInputElement>(null);

  const handleSubmit = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();

      const courrielSaisi = courriel.trim();
      if (!validationCourriel(courrielSaisi)) {
        setErreurSoumission({
          cle: courrielSaisi ? 'auth.invalidEmail' : 'auth.emailRequired',
        });
        courrielRef.current?.focus();
        return;
      }
      if (!validationMotDePasse(motDePasse)) {
        setErreurSoumission({ cle: 'auth.invalidPassword' });
        motDePasseRef.current?.focus();
        return;
      }

      setEnCours(true);
      setErreurSoumission(null);
      try {
        const resultat = await gateway.inscrire({
          courriel: courrielSaisi,
          motDePasse,
        });

        if ('verificationRequise' in resultat) {
          setCourrielAVerifier(resultat.courriel);
        } else if (onSessionEtablie) {
          onSessionEtablie(resultat);
        } else {
          await window.electronAPI.allerAuTableauDeBord();
        }
      } catch (err) {
        const cle = err instanceof Error ? err.message : '';
        setErreurSoumission({ cle });
        setEnCours(false);
        (cle === 'ERR_MOT_DE_PASSE_FAIBLE'
          ? motDePasseRef
          : courrielRef
        ).current?.focus();
      }
    },
    [courriel, motDePasse, gateway, onSessionEtablie]
  );

  const apercuPseudo = validationCourriel(courriel.trim())
    ? genererPseudoParDefaut(courriel.trim())
    : null;

  if (courrielAVerifier) {
    return (
      <div className="screen-login">
        <div className="login-brand">Chatvardage</div>
        <div className="login-card">
          <h1 className="login-card-title">{t(langue, 'auth.verifyTitle')}</h1>
          <p className="field-message" role="status" data-kind="info">
            {t(langue, 'auth.verifySent', { courriel: courrielAVerifier })}
          </p>
          {renvoyerVerification && (
            <button
              type="button"
              disabled={lienRenvoye}
              onClick={() => {
                setLienRenvoye(true);
                void renvoyerVerification(courrielAVerifier).catch(() =>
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
          <button
            type="button"
            className="login-switch"
            onClick={allerAConnexion}
          >
            {t(langue, 'auth.backToLogin')}
          </button>
        </div>
      </div>
    );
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
      <form className="login-card" onSubmit={handleSubmit} noValidate>
        <img
          className="login-mascot"
          src={mascotLogo}
          alt=""
          aria-hidden="true"
        />

        <h1 className="login-card-title">{t(langue, 'auth.registerTitle')}</h1>

        <label htmlFor="courriel-input">{t(langue, 'auth.emailLabel')}</label>
        <input
          id="courriel-input"
          aria-describedby={erreurSoumission ? 'inscription-erreur' : undefined}
          name="courriel"
          type="email"
          autoComplete="email"
          placeholder={t(langue, 'auth.emailPlaceholder')}
          value={courriel}
          onChange={(event) => setCourriel(event.target.value)}
          ref={courrielRef}
        />

        <label htmlFor="mot-de-passe-inscription-input">
          {t(langue, 'auth.passwordLabel')}
        </label>
        <input
          id="mot-de-passe-inscription-input"
          aria-describedby={erreurSoumission ? 'inscription-erreur' : undefined}
          name="motDePasse"
          type="password"
          autoComplete="new-password"
          placeholder={t(langue, 'auth.passwordPlaceholder')}
          value={motDePasse}
          onChange={(event) => setMotDePasse(event.target.value)}
          ref={motDePasseRef}
        />

        <p className="field-message" data-kind="idle">
          {t(langue, 'auth.defaultPseudoHint')}
          {apercuPseudo ? ` (« ${apercuPseudo} »)` : ''}
        </p>

        {erreurSoumission && (
          <p
            id="inscription-erreur"
            className="field-message"
            role="status"
            aria-live="polite"
            data-kind="error"
          >
            {traduireErreurSoumission(langue, erreurSoumission)}
          </p>
        )}

        <button type="submit" disabled={enCours}>
          {enCours ? t(langue, 'auth.registering') : t(langue, 'auth.register')}
        </button>

        <button
          type="button"
          className="login-switch"
          onClick={allerAConnexion}
        >
          {t(langue, 'auth.alreadyAccount')} {t(langue, 'auth.backToLogin')}
        </button>
      </form>
    </div>
  );
}
