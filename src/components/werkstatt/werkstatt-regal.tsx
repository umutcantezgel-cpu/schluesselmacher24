'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

import { Vorhangschloss } from '@/components/spiel/spiel-teile';
import { bewegungReduziert } from '@/lib/bewegung';
import { cn } from '@/lib/cn';
import { FUND_IDS, FUND_NAMEN, RAETSEL, RAETSEL_ANKER, RAETSEL_IDS, naechstesRaetsel, raetselZuFund } from '@/lib/werkstatt/plan';
import { useSammlung } from '@/lib/werkstatt/sammlung';

import { Brett, FUND_FIGUREN, StandFigur, WerkstattFunken } from './teile';

/** Wo der Fuß ohne Regal bleibt: Kasse, Warenkorb, Bestätigungen und Rechtstexte (DESIGN.md, Werkstatt-Spiel). */
export const OHNE_REGAL = ['/kasse', '/warenkorb', '/bestellung', '/auftrag-bestaetigen', '/rechtliches'] as const;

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
  const [frisch, setFrisch] = useState(false);
  const [schlossSchritt, setSchlossSchritt] = useState(0);
  const [warFertig, setWarFertig] = useState(fertig);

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

  if (!erlaubt) return null;
  const naechstes = naechstesRaetsel(sammlung);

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
      <div className="sm24-regal border-b border-border pt-8 pb-6 md:pt-10">
        <ol aria-label="Werkstatt-Sammlung" className="sm24-regal-faecher">
          {LINKS.map(fach)}
          <li className="sm24-regal-fach sm24-regal-mitte relative">
            <Vorhangschloss phase={fertig ? (frisch ? schlossSchritt : 3) : 0} zelle={1} className="sm24-regal-schloss" />
            {frisch && fertig ? <WerkstattFunken /> : null}
            <span className="sr-only">Werkstattschloss: {fertig ? 'offen' : 'zu'}</span>
          </li>
          {RECHTS.map(fach)}
        </ol>
        <Brett className="sm24-brett-regal" />
        <p className="mt-3 text-center text-caption text-foreground-muted">
          <span className="font-semibold text-foreground">Werkstatt-Sammlung:</span> {sammlung.length} von {RAETSEL_IDS.length}{' '}
          Fundstücken.{' '}
          {naechstes ? (
            <>
              Nächstes Rätsel:{' '}
              <Link href={`${RAETSEL[naechstes].pfad}#${RAETSEL_ANKER}`} className="font-semibold text-accent underline underline-offset-[3px]">
                {RAETSEL[naechstes].seite}
              </Link>
            </>
          ) : (
            <>
              Das Werkstattschloss ist offen.{' '}
              <Link href="/informationsportal/schluesselarten-erkennen" className="font-semibold text-accent underline underline-offset-[3px]">
                Weiter mit dem Spiel am Schlüsselbrett
              </Link>
            </>
          )}
        </p>
      </div>
    </div>
  );
}
