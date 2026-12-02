import { traduireInstallation } from '../i18n';
import { useLangue } from '../i18n/contexte';
import type { Release } from '../types/release';

export function InstallSteps({ release }: { release: Release }) {
  const { textes } = useLangue();
  if (release.installSteps.length === 0 && release.restrictions.length === 0) return null;
  return (
    <details className="install">
      <summary>{textes.carte.instructions}</summary>
      {release.installSteps.length > 0 && (
        <ol>
          {release.installSteps.map((step) => {
            const { texte, langue } = traduireInstallation(step, textes);
            return (
              <li key={step} lang={langue}>
                {texte}
              </li>
            );
          })}
        </ol>
      )}
      {release.restrictions.length > 0 && (
        <div className="restrictions" role="note">
          <strong>{textes.carte.aSavoir}</strong>
          <ul>
            {release.restrictions.map((restriction) => {
              const { texte, langue } = traduireInstallation(restriction, textes);
              return (
                <li key={restriction} lang={langue}>
                  {texte}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </details>
  );
}
