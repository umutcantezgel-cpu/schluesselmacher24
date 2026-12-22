'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react';

import { Vorhangschloss } from '@/components/spiel/spiel-teile';
import { bewegungReduziert } from '@/lib/bewegung';
import { cn } from '@/lib/cn';
import { FUND_IDS, FUND_NAMEN, RAETSEL, RAETSEL_ANKER, RAETSEL_IDS, naechstesRaetsel, raetselZuFund } from '@/lib/werkstatt/plan';
import { ANSICHT_ATTRIBUT, auftauchen, codePruefen, eintauchen, useWerkstattAnsicht } from '@/lib/werkstatt/ansicht';
import { useSammlung } from '@/lib/werkstatt/sammlung';

import { Brett, FUND_FIGUREN, StandFigur, WerkstattFunken } from './teile';

/** Wo der Fuß ohne Regal bleibt: Kasse, Warenkorb, Bestätigungen, Kundenkonto und Rechtstexte (DESIGN.md, Werkstatt-Spiel). */
export const OHNE_REGAL = ['/kasse', '/warenkorb', '/bestellung', '/konto', '/auftrag-bestaetigen', '/rechtliches'] as const;

export function regalErlaubt(pfad: string | null): boolean {
  if (!pfad) return true;
  return !OHNE_REGAL.some((weg) => pfad === weg || pfad.startsWith(`${weg}/`));
}

/** Fächer links und rechts der Mitte (je drei, spiegelbildlich nach Höhe: außen niedrig, innen hoch). */
const LINKS = FUND_IDS.slice(0, 3);
const RECHTS = FUND_IDS.slice(3);

/*
 * Werkstattregal oben im Fuß (A-190): die Sammlung des Werkstatt-Spiels. Sechs quadratische Fächer stehen
 * spiegelbildlich um das Mittelfach, ein goldenes Rechteck (1,618 : 1) mit dem Werkstattschloss; alle stehen auf
 * einem Brett mit zwei Konsolen. Ein Fundstück, dessen Rätsel noch offen ist, zeigt nur seinen Umriss. Sind alle
 * sechs gefunden, springt das Schloss auf. Darunter: Stand und Weg zum nächsten Rätsel. Unter geführten Abläufen
 * blendet pixel.css das Regal aus.
 */
export function WerkstattRegal() {
  const sammlung = useSammlung();
  const erlaubt = regalErlaubt(usePathname());
  const fertig = sammlung.length === RAETSEL_IDS.length;
  const ansicht = useWerkstattAnsicht();
  const [frisch, setFrisch] = useState(false);
  const [schlossSchritt, setSchlossSchritt] = useState(0);
  const [warFertig, setWarFertig] = useState(fertig);
  const stand = useRef<HTMLParagraphElement>(null);
  const puffer = useRef('');

  // Wird die Sammlung auf dieser Seite voll, startet das Schloss im selben Bild zu (ruhig: sofort offen) und springt
  // dann Phase für Phase auf. Der Start gehört in den Render, sonst stünde es ein Bild lang offen.
  if (fertig !== warFertig) {
    setWarFertig(fertig);
    if (fertig) {
      setFrisch(true);
      setSchlossSchritt(bewegungReduziert() ? 3 : 0);
    }
  }

  useEffect(() => {
    if (!frisch || schlossSchritt >= 3) return;
    const takt = window.setTimeout(() => setSchlossSchritt((s) => s + 1), 140);
    return () => window.clearTimeout(takt);
  }, [frisch, schlossSchritt]);

  // Kasse, Warenkorb, Bestätigungen und Rechtstexte bleiben in der gewohnten Ansicht, auch wenn sie an ist; als
  // Layout-Effekt, damit beim Seitenwechsel kein Bild mit der falschen Ansicht gemalt wird
  useLayoutEffect(() => {
    if (!ansicht) return;
    const wurzel = document.documentElement;
    if (erlaubt) wurzel.setAttribute(ANSICHT_ATTRIBUT, 'an');
    else wurzel.removeAttribute(ANSICHT_ATTRIBUT);
  }, [ansicht, erlaubt]);

  if (!erlaubt) return null;
  const naechstes = naechstesRaetsel(sammlung);
  const mitteVon = (el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  };
  const tauchen = (e: MouseEvent<HTMLElement>) => void eintauchen(mitteVon(e.currentTarget));
  // Zurück: Die Blende schließt sich am Knopf und öffnet die gewohnte Ansicht; der Fokus bleibt im Regal
  const zurueck = (e: MouseEvent<HTMLElement>) => {
    const tastatur = e.detail === 0;
    void auftauchen(mitteVon(e.currentTarget)).then(() => {
      if (tastatur && !document.activeElement?.closest('.sm24-regal')) stand.current?.focus();
    });
  };
  // Geheimer Einstieg (A-191): „sm24“ tippen, solange der Fokus im Regal liegt (Regal anklicken oder per Tab
  // hinein); kein Tastenkürzel für die ganze Seite (WCAG 2.1.4)
  const taste = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.key.length !== 1) return;
    const pruefung = codePruefen(puffer.current, e.key);
    puffer.current = pruefung.puffer;
    if (pruefung.treffer && !ansicht) void eintauchen(mitteVon(e.currentTarget));
  };

  const fach = (fund: (typeof FUND_IDS)[number]) => {
    const raetsel = raetselZuFund(fund);
    const gefunden = sammlung.includes(raetsel);
    return (
      <li key={fund} className={cn('sm24-regal-fach', gefunden ? 'sm24-regal-fach-voll' : 'sm24-regal-fach-leer')}>
        <StandFigur figur={FUND_FIGUREN[fund]} zelle={1} className="sm24-regal-figur" />
        <span className="sr-only">
          {FUND_NAMEN[fund]}: {gefunden ? 'gefunden' : `noch offen, Rätsel auf der Seite ${RAETSEL[raetsel].seite}`}
        </span>
      </li>
    );
  };

  return (
    <div className="shell sm24-pixel-regal">
      <div tabIndex={-1} onKeyDown={taste} className="sm24-regal border-b border-border pt-8 pb-6 outline-none md:pt-10">
        <ol aria-label="Werkstatt-Sammlung" className="sm24-regal-faecher">
          {LINKS.map(fach)}
          <li className="sm24-regal-fach sm24-regal-mitte relative">
            {fertig ? (
              // Das offene Schloss ist der Eingang in die Werkstatt-Ansicht (A-191)
              <button
                type="button"
                onClick={ansicht ? zurueck : tauchen}
                className="sm24-regal-eingang"
                aria-label={ansicht ? 'Werkstattschloss offen: zur gewohnten Ansicht' : 'Werkstattschloss offen: in die Werkstatt eintauchen'}
              >
                <Vorhangschloss phase={frisch ? schlossSchritt : 3} zelle={1} className="sm24-regal-schloss" />
              </button>
            ) : (
              <>
                <Vorhangschloss phase={0} zelle={1} className="sm24-regal-schloss" />
                <span className="sr-only">Werkstattschloss: zu</span>
              </>
            )}
            {frisch && fertig ? <WerkstattFunken /> : null}
          </li>
          {RECHTS.map(fach)}
        </ol>
        <Brett className="sm24-brett-regal" />
        <p ref={stand} tabIndex={-1} className="mt-3 text-center text-caption text-foreground-muted outline-none">
          <span className="font-semibold text-foreground">Werkstatt-Sammlung:</span> {sammlung.length} von {RAETSEL_IDS.length}{' '}
          Fundstücken.{' '}
          {ansicht ? (
            <>
              Sie sehen die Werkstatt-Ansicht.{' '}
              <button type="button" onClick={zurueck} className="sm24-regal-textknopf">
                Zur gewohnten Ansicht
              </button>
            </>
          ) : naechstes ? (
            <>
              Nächstes Rätsel:{' '}
              <Link href={`${RAETSEL[naechstes].pfad}#${RAETSEL_ANKER}`} className="font-semibold text-accent underline underline-offset-[3px]">
                {RAETSEL[naechstes].seite}
              </Link>
            </>
          ) : (
            <>
              Das Werkstattschloss ist offen.{' '}
              <button type="button" onClick={tauchen} className="sm24-regal-textknopf">
                In die Werkstatt eintauchen
              </button>{' '}
              oder{' '}
              <Link href="/informationsportal/schluesselarten-erkennen" className="font-semibold text-accent underline underline-offset-[3px]">
                weiter mit dem Spiel am Schlüsselbrett
              </Link>
            </>
          )}
        </p>
        <p aria-live="polite" className="sr-only">
          {ansicht ? 'Die Werkstatt-Ansicht ist an: Zeichenraster, Maßlinien und Passmarken liegen über der Seite.' : ''}
        </p>
      </div>
    </div>
  );
}
