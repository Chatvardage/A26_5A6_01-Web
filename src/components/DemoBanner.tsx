import { useLangue } from '../i18n/contexte';

export function DemoBanner() {
  const { textes } = useLangue();
  return (
    <p className="demo-banner" role="note">
      {textes.commun.demo}
    </p>
  );
}
