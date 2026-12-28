'use client';

import { useRef, type CSSProperties } from 'react';

import { AUFBAU_TEILE } from '@/components/visual/generators/autoschluessel-teile';
import ANKER from '@/lib/schau/anker.json';

import { FilmLeinwand, type FilmHand } from './film-leinwand';
import { ScrollWeg } from './scroll-weg';

const STATIONEN = [0, 0.2, 0.84] as const;

/** Name im Bild (web.py) zu jedem Teil der Aufbauzeichnung. */
const TEIL_ZU_ANKER = { 1: 'bart', 2: 'transponder', 3: 'platine', 4: 'batterie', 5: 'gehaeuse' } as const;

/** Teile, deren Hinweislinie zur anderen Seite läuft: am Telefon nach rechts (nie unten, dort schweben Knöpfe), quer nach oben. */
const ANDERE_SEITE = { hoch: [1, 4], quer: [1] } as const satisfies Record<string, readonly number[]>;

/** Quer stehen die Namen unter dem Bild abwechselnd tief und hoch, damit Nachbarn sich nie berühren. */
const HOEHER: readonly number[] = [4, 5];

/** Am Telefon stehen diese Namen unter ihrer Linie: Darüber liegen der schräge Bart und das Gehäuse. */
const UNTER_DER_LINIE: readonly number[] = [1, 2];

function Marken({ format }: { format: 'quer' | 'hoch' }) {
  const punkte = ANKER[`auto-${format}`];
  const andere: readonly number[] = ANDERE_SEITE[format];
  return (
    <ul className={`sm24-marken sm24-marken-${format}`}>
      {AUFBAU_TEILE.map((teil) => {
        const [x, y] = punkte[TEIL_ZU_ANKER[teil.nr]];
        return (
          <li
            key={teil.nr}
            data-seite={andere.includes(teil.nr) ? 'b' : 'a'}
            data-hoeher={HOEHER.includes(teil.nr) || undefined}
            data-unten={UNTER_DER_LINIE.includes(teil.nr) || undefined}
            style={{ '--x': x, '--y': y } as CSSProperties}
          >
            <span>{teil.name}</span>
          </li>
        );
      })}
    </ul>
  );
}

/**
 * „Was in Ihrem Autoschlüssel steckt“ (A-197): Der Klappschlüssel klappt auf und zerlegt sich beim Blättern in die fünf
 * Teile der Aufbauzeichnung (A-025). Die Namen erscheinen erst, wenn die Teile ihren Platz haben.
 */
export function AutoFilm({ titel, titelId, lead }: { titel: string; titelId: string; lead: string }) {
  const handRef = useRef<FilmHand | null>(null);
  return (
    <ScrollWeg handRef={handRef} stationen={STATIONEN} laenge={3} className="sm24-weg-auto">
      <div className="sm24-auto-kopf">
        <div className="sm24-mitte">
          <h2 id={titelId} className="sm24-plakat">
            {titel}
          </h2>
          <p>{lead}</p>
        </div>
      </div>
      <div className="sm24-auto-platz">
        <div className="sm24-auto-feld">
          <FilmLeinwand folge="auto" handRef={handRef} standbild={1} />
          <Marken format="quer" />
          <Marken format="hoch" />
        </div>
      </div>
      <p className="sm24-symbolbild">Symbolbild</p>
    </ScrollWeg>
  );
}
