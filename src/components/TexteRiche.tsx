import { Fragment, type ReactNode } from 'react';

const COURRIEL = /([\w.+-]+@[\w-]+\.[\w.]+[\w])/;

function liens(texte: string, cle: string): ReactNode[] {
  return texte.split(COURRIEL).map((morceau, indice) =>
    indice % 2 === 1 ? (
      <a key={`${cle}-${indice}`} href={`mailto:${morceau}`}>
        {morceau}
      </a>
    ) : (
      <Fragment key={`${cle}-${indice}`}>{morceau}</Fragment>
    ),
  );
}

export function TexteRiche({ texte }: { texte: string }) {
  return (
    <>
      {texte
        .split(/\*\*(.+?)\*\*/)
        .map((morceau, indice) =>
          indice % 2 === 1 ? (
            <strong key={indice}>{morceau}</strong>
          ) : (
            <Fragment key={indice}>{liens(morceau, String(indice))}</Fragment>
          ),
        )}
    </>
  );
}
