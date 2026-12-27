'use client';

import { useRef, useState, type ReactNode } from 'react';

import { FilmLeinwand, type FilmHand } from './film-leinwand';

const ENDE = 100;

/**
 * „Fräsen Sie selbst“ (A-197): Der Regler führt den Fräser über den Rohling, der Schlüssel entsteht unter der Hand.
 * Ein gewöhnlicher Schieberegler (Zeiger, Finger, Pfeiltasten); das Bild ist Schmuck, die Lage steht als Text daneben.
 * Beispielschlüssel ohne Bezug zu einem echten Schloss.
 */
export function FraesWerkbank({ titel, titelId, text, aktionen }: { titel: string; titelId: string; text: string; aktionen: ReactNode }) {
  const handRef = useRef<FilmHand | null>(null);
  const [weg, setWeg] = useState(0);
  const fertig = weg >= ENDE - 1;
  const stelle = (wert: number) => {
    setWeg(wert);
    handRef.current?.(wert / ENDE);
  };
  return (
    <div className="sm24-werkbank flaeche-dunkel" data-fertig={fertig || undefined}>
      <div className="sm24-werkbank-text shell">
        <h2 id={titelId} className="sm24-plakat">
          {titel}
        </h2>
        <p className="mt-4 max-w-[34rem] text-lead leading-[1.618] text-foreground-muted">{text}</p>
      </div>
      <FilmLeinwand folge="fraesen" handRef={handRef} standbild={0} selbstGefuehrt className="sm24-werkbank-bild" />
      <div className="sm24-werkbank-hand shell">
        <label className="block">
          <span className="block text-body font-semibold text-foreground">{fertig ? 'Fertig. Der Rohling ist ein Schlüssel.' : 'Fräser ziehen'}</span>
          <input
            type="range"
            min={0}
            max={ENDE}
            value={weg}
            onChange={(e) => stelle(Number(e.target.value))}
            aria-valuetext={fertig ? 'Schlüssel fertig gefräst' : `${weg} Prozent gefräst`}
            className="sm24-regler mt-2"
          />
        </label>
        <div className="flex flex-col items-stretch gap-3 lg:items-end">{aktionen}</div>
      </div>
      <p className="sm24-symbolbild">Symbolbild</p>
    </div>
  );
}
