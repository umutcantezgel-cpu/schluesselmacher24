'use client';

import { useRef, type ReactNode } from 'react';

import { FilmLeinwand, type FilmHand } from './film-leinwand';
import { ScrollWeg } from './scroll-weg';

/** Beginn der vier Stationen im Film: davor, Stifte heben sich, Trennlinie, Kern dreht. */
const STATIONEN = [0, 0.17, 0.5, 0.76] as const;

/**
 * „Der Schlüssel im Schloss“ (A-197): Der Zylinder ist aufgeschnitten, der Schlüssel fährt ein, jeder Einschnitt hebt
 * einen Stift, an der Trennlinie gibt der Kern frei. Die Aussagen stehen so im Lexikon (Stiftzuhaltung).
 */
export function SchlossFilm({ aktionen }: { aktionen: ReactNode }) {
  const handRef = useRef<FilmHand | null>(null);
  return (
    <section aria-labelledby="schloss-titel" className="flaeche-dunkel relative">
      <ScrollWeg handRef={handRef} stationen={STATIONEN} laenge={3.8}>
        <FilmLeinwand folge="zylinder" handRef={handRef} standbild={0.57} className="sm24-halt-bild" />
        <div className="sm24-halt-texte">
          <div className="sm24-mitte">
            <h2 id="schloss-titel" className="sm24-plakat">
              Passt. Oder passt nicht.
            </h2>
            <p>Ohne Schlüssel sperren die Stifte den Kern.</p>
          </div>
          <div className="sm24-mitte">
            <p className="sm24-plakat">Jeder Einschnitt hebt einen Stift.</p>
            <p>Die Tiefe der Einschnitte bestimmt, welche Stiftlängen passen.</p>
          </div>
          <div className="sm24-mitte">
            <p className="sm24-plakat">Alle auf gleicher Höhe.</p>
            <p>Die Trennstelle jedes Stiftpaares liegt genau zwischen Kern und Gehäuse.</p>
          </div>
          <div className="sm24-mitte">
            <p className="sm24-plakat">Erst dann dreht er sich.</p>
            <div className="mt-[1.618rem] flex flex-col items-center gap-3 sm:flex-row sm:justify-center sm:gap-10">{aktionen}</div>
          </div>
        </div>
        <p className="sm24-symbolbild">Symbolbild</p>
      </ScrollWeg>
    </section>
  );
}

