import type { Release } from '../types/release';

export function InstallSteps({ release }: { release: Release }) {
  if (release.installSteps.length === 0 && release.restrictions.length === 0) return null;
  return (
    <details className="install">
      <summary>Instructions d&apos;installation</summary>
      {release.installSteps.length > 0 && (
        <ol>
          {release.installSteps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      )}
      {release.restrictions.length > 0 && (
        <div className="restrictions" role="note">
          <strong>À savoir</strong>
          <ul>
            {release.restrictions.map((restriction) => (
              <li key={restriction}>{restriction}</li>
            ))}
          </ul>
        </div>
      )}
    </details>
  );
}
