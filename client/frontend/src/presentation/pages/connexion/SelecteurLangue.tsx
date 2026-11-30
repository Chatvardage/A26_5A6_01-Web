import { LANGUES_PROPOSEES, nomNatif, t } from '../../../i18n/i18n-web';

type Props = {
  langue: string;
  changerLangue: (langue: string) => void;
};

export function SelecteurLangue({ langue, changerLangue }: Props) {
  return (
    <div className="language-switch">
      <select
        className="lang-select"
        aria-label={t(langue, 'auth.languageLabel')}
        value={langue}
        onChange={(evenement) => changerLangue(evenement.target.value)}
      >
        {LANGUES_PROPOSEES.some(({ code }) => code === langue) ? null : (
          <option value={langue} lang={langue} disabled hidden>
            {nomNatif(langue)}
          </option>
        )}
        {LANGUES_PROPOSEES.map(({ code, nomNatif: nom }) => (
          <option key={code} value={code} lang={code}>
            {nom}
          </option>
        ))}
      </select>
    </div>
  );
}
