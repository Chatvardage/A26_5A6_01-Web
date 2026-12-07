import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { chargerTextes, fr } from './index';
import { LANGUE_PAR_DEFAUT, langueInitiale, memoriserLangue, type CodeLangue } from './langues';
import type { Textes } from './types';

interface ValeurLangue {
  langue: CodeLangue;
  textes: Textes;
  changerLangue: (code: CodeLangue) => void;
}

const ContexteLangue = createContext<ValeurLangue>({
  langue: LANGUE_PAR_DEFAUT,
  textes: fr,
  changerLangue: () => undefined,
});

export function FournisseurLangue({
  page,
  children,
}: {
  page: 'telechargement' | 'guide';
  children: ReactNode;
}) {
  const [langue, setLangue] = useState<CodeLangue>(() => langueInitiale());
  const [charge, setCharge] = useState<{ langue: CodeLangue; textes: Textes } | null>(
    langue === LANGUE_PAR_DEFAUT ? { langue, textes: fr } : null,
  );

  useEffect(() => {
    let actuel = true;
    chargerTextes(langue)
      .then((textes) => {
        if (actuel) setCharge({ langue, textes });
      })
      .catch(() => {
        if (actuel) setCharge({ langue: LANGUE_PAR_DEFAUT, textes: fr });
      });
    return () => {
      actuel = false;
    };
  }, [langue]);

  useEffect(() => {
    if (!charge) return;
    document.documentElement.lang = charge.langue;
    const { pages } = charge.textes;
    document.title = page === 'guide' ? pages.titreGuide : pages.titreTelechargement;
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute(
        'content',
        page === 'guide' ? pages.descriptionGuide : pages.descriptionTelechargement,
      );
  }, [charge, page]);

  if (!charge) return null;

  const changerLangue = (code: CodeLangue) => {
    memoriserLangue(code);
    setLangue(code);
  };

  return (
    <ContexteLangue.Provider
      value={{ langue: charge.langue, textes: charge.textes, changerLangue }}
    >
      {children}
    </ContexteLangue.Provider>
  );
}

export function useLangue(): ValeurLangue {
  return useContext(ContexteLangue);
}
