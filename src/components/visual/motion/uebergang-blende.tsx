'use client';

import * as React from 'react';
import type { CSSProperties } from 'react';
import { usePathname, useRouter } from 'next/navigation';

import { BLENDEN_ZEITEN, blendeFuer, zielAusKlick, type Uebergang } from '@/lib/uebergang';

import { BLENDE_ZEICHNUNG } from './blende-zeichnungen';

/** Kommt die neue Seite nicht (Fehler, Umleitung auf denselben Pfad), öffnet die Blende spätestens dann. */
export const BLENDE_FRIST_MS = 6000;

/** Flächen je Typ: Zylinder und Tür teilen sich in zwei, der Schließplan in sechs Spalten. */
const FLAECHEN: Partial<Record<Uebergang, number>> = { trennlinie: 2, tuer: 2, schliessplan: 6 };

const ECKEN = ['lo', 'ro', 'lu', 'ru'] as const;

/** Vergrößerung je Zeichnung um die Mitte (160 | 100), damit jede den Rahmen ähnlich füllt. */
const ZOOM: Record<Uebergang, number> = {
  start: 1.1,
  fahrt: 1.1,
  fraesen: 1.1,
  trennlinie: 1.35,
  schliessplan: 1.15,
  scan: 1.25,
  tuer: 1.15,
  riegel: 1.15,
  kalender: 1.2,
  blaettern: 1.3,
  kasse: 1.35,
};

/**
 * Fragt die Seite vor dem Verlassen nach, weil etwas verloren ginge (`useVerlassenWarnung`: gewählte Dateien, nicht
 * gespeicherter Zwischenstand)? Gefragt wird derselbe Hörer, den der Browser beim Neuladen fragt; eine eigene Meldung
 * neben ihm könnte davon abweichen.
 */
export function fragtVorVerlassen(): boolean {
  return !window.dispatchEvent(new Event('beforeunload', { cancelable: true }));
}

interface Blende {
  typ: Uebergang;
  titel: string | null;
  phase: 'zu' | 'auf';
  nr: number;
}

/**
 * Übergangsblende je Rubrik (A-187): Ein Klick auf einen eigenen Link hält die Navigation an (`<Link>` navigiert
 * nicht, wenn das Ereignis schon abgewehrt ist), die Blende schließt sich in der Form der Zielrubrik, ihr Handwerk
 * zeichnet sich, dann erst startet `router.push`. Sobald der neue Pfad steht und die Zeichnung fertig ist, öffnet
 * sie sich wieder. Übernimmt ein eigener Handler den Klick (Warenkorb-Schublade, Seitenzahlen), bleibt alles, wie
 * er es will. Nur bei Bewegung „an“; Zurück und Vor, neue Tabs und `router.push` aus dem Code bleiben ohne Blende.
 *
 * Gingen beim Verlassen gewählte Dateien verloren, lädt der Klick das Ziel neu, in jeder Bewegungsart: Nur dann stellt
 * der Browser seine Rückfrage, ein Wechsel innerhalb der App (`router.push`, `<Link>`) verwürfe die Dateien still.
 */
export function UebergangsBlende() {
  const router = useRouter();
  const pfad = usePathname();
  const [blende, setBlende] = React.useState<Blende | null>(null);
  const lauf = React.useRef({ aktiv: false, start: 0, pfad: '', nr: 0, uhren: [] as number[] });

  const oeffnen = React.useCallback(() => {
    setBlende((b) => (b && b.phase === 'zu' ? { ...b, phase: 'auf' } : b));
  }, []);

  React.useEffect(() => {
    const zustand = lauf.current;
    const html = document.documentElement;

    const starten = (ziel: string) => {
      const { typ, titel } = blendeFuer(ziel);
      const zeiten = BLENDEN_ZEITEN[typ];
      Object.assign(zustand, { aktiv: true, start: performance.now(), pfad: window.location.pathname });
      html.dataset.blende = typ;
      router.prefetch(ziel);
      setBlende({ typ, titel, phase: 'zu', nr: ++zustand.nr });
      zustand.uhren.push(
        window.setTimeout(() => router.push(ziel), zeiten.zu),
        window.setTimeout(oeffnen, BLENDE_FRIST_MS),
      );
    };

    const klick = (event: MouseEvent) => {
      if (zustand.aktiv) return;
      const ziel = zielAusKlick(event, window.location);
      if (!ziel) return;
      const mitRueckfrage = fragtVorVerlassen();
      if (!mitRueckfrage && html.dataset.bewegung !== 'an') return;
      event.preventDefault();
      // Wehrt danach ein eigener Handler das Ereignis ab, gehört der Klick ihm (etwa die Warenkorb-Schublade).
      let uebernommen = false;
      const abwehren = Event.prototype.preventDefault;
      event.preventDefault = () => {
        uebernommen = true;
        abwehren.call(event);
      };
      window.setTimeout(() => {
        if (uebernommen) return;
        if (mitRueckfrage) window.location.assign(ziel);
        else starten(ziel);
      }, 0);
    };

    document.addEventListener('click', klick, { capture: true });
    return () => {
      document.removeEventListener('click', klick, { capture: true });
      zustand.uhren.forEach((uhr) => window.clearTimeout(uhr));
      zustand.aktiv = false;
      delete html.dataset.blende;
    };
  }, [router, oeffnen]);

  // Neuer Pfad: öffnen, sobald die Zeichnung steht.
  const schliesst = blende?.phase === 'zu' ? blende.typ : null;
  React.useEffect(() => {
    const zustand = lauf.current;
    if (!schliesst || pfad === zustand.pfad) return;
    const rest = BLENDEN_ZEITEN[schliesst].halten - (performance.now() - zustand.start);
    const uhr = window.setTimeout(oeffnen, Math.max(0, rest));
    return () => window.clearTimeout(uhr);
  }, [pfad, schliesst, oeffnen]);

  // Offen: nach dem Öffnen wegnehmen.
  const oeffnet = blende?.phase === 'auf' ? blende.typ : null;
  React.useEffect(() => {
    if (!oeffnet) return;
    const zustand = lauf.current;
    const uhr = window.setTimeout(() => {
      zustand.uhren.forEach((u) => window.clearTimeout(u));
      zustand.uhren = [];
      zustand.aktiv = false;
      delete document.documentElement.dataset.blende;
      setBlende(null);
    }, BLENDEN_ZEITEN[oeffnet].auf);
    return () => window.clearTimeout(uhr);
  }, [oeffnet]);

  if (!blende) return null;
  const zeiten = BLENDEN_ZEITEN[blende.typ];
  return (
    <div
      key={blende.nr}
      aria-hidden="true"
      className="sm24-blende"
      data-typ={blende.typ}
      data-phase={blende.phase}
      style={{ '--zu': `${zeiten.zu}ms`, '--auf': `${zeiten.auf}ms` } as CSSProperties}
    >
      {Array.from({ length: FLAECHEN[blende.typ] ?? 1 }, (_, i) => (
        <div key={i} className="sm24-blende-flaeche flaeche-dunkel" style={{ '--i': i } as CSSProperties} />
      ))}
      <div className="sm24-blende-buehne flaeche-dunkel">
        <div className="sm24-blende-rahmen">
          {ECKEN.map((ecke) => (
            <span key={ecke} className="sm24-blende-passer" data-ecke={ecke} />
          ))}
          <svg viewBox="0 0 320 200" className="sm24-blende-zeichnung">
            <g transform={`translate(160 100) scale(${ZOOM[blende.typ]}) translate(-160 -100)`}>
              {BLENDE_ZEICHNUNG[blende.typ]}
            </g>
          </svg>
        </div>
        <p
          className="sm24-blende-titel sm24-maske font-display font-bold tracking-tight"
          data-marke={blende.titel ? undefined : ''}
        >
          <span className="sm24-blende-wort">
            {blende.titel ?? (
              <>
                SCHLÜSSELMACHER<span className="text-wortmarke-24">24</span>
              </>
            )}
          </span>
        </p>
        {/* Kante: über die ganze Breite, in der Mitte das Schlüsselprofil */}
        <div className="sm24-blende-kante">
          <span className="sm24-blende-strich" data-seite="links" />
          <svg viewBox="0 0 240 16" className="sm24-blende-profil">
            <path pathLength={1} d="M0 8H44L52 2L60 8H92L102 14L112 8H150L158 3L166 8H200L206 12L212 8H240" />
          </svg>
          <span className="sm24-blende-strich" data-seite="rechts" />
        </div>
      </div>
    </div>
  );
}
