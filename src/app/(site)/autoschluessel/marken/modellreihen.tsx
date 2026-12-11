import Link from 'next/link';

import { katalogIndex } from '@/components/autoschluessel/fahrzeug-ziel';
import { Badge } from '@/components/ui/badge';
import { GlyphPfeilRechts } from '@/components/visual/glyphen/pfeil-rechts';
import {
  bestandText,
  generationenTexte,
  GENERATIONEN_QUELLE,
  katalogVermerke,
  reihenDerBestandsmarke,
  type ModellreiheMitZiel,
} from '@/lib/fahrzeuge/uebersicht';
import type { FahrzeugReihe, VehicleMake } from '@/lib/types';

/*
 * „Alle Modellreihen von {Marke}“ auf den Markenseiten (FZ-12): auf dem Server gezeichnet, für Mensch und Bot gleich
 * (R1), ohne eigene Seite je Reihe (R2, R3) und ohne neue Strukturdaten (R8). Je Reihe nur belegte Angaben: Name,
 * Bestand laut KBA, Generationen laut Wikidata, dazu der Weg (Modellseite oder Anfrage). Keine Preise (R9).
 */

/** Alle Pkw-Reihen der Marke aus dem Katalog, gepflegte zuerst. */
export function modellreihenDerMarke(katalog: readonly FahrzeugReihe[], make: VehicleMake): ModellreiheMitZiel[] {
  return reihenDerBestandsmarke(katalogIndex(katalog, 'pkw'), make);
}

/** Liste der Reihen mit Quellenvermerken; synchron, die Seite lädt die Daten (Seitentests ohne verschachteltes async). */
export function ModellreihenListe({ reihen, marke }: { reihen: readonly ModellreiheMitZiel[]; marke: string }) {
  const mitGenerationen = reihen.some(({ eintrag }) => (eintrag.generationen?.length ?? 0) > 0);
  return (
    <>
      <ul className="mt-8 divide-y divide-border border-y border-border">
        {reihen.map(({ eintrag, ziel }) => {
          const zugelassen = bestandText(eintrag.bestand);
          const generationen = generationenTexte(eintrag);
          return (
            <li key={eintrag.id} className="grid gap-3 py-4 sm:grid-cols-12 sm:gap-6">
              <div className="min-w-0 sm:col-span-8">
                <p className="flex flex-wrap items-center gap-2 text-body font-semibold text-foreground">
                  {eintrag.reihe}
                  {ziel.art === 'gepflegt' && <Badge tone="accent">Modellseite</Badge>}
                </p>
                {zugelassen && <p className="mt-1 text-small tabular-nums text-foreground-muted">{zugelassen}</p>}
                {generationen.length > 0 && (
                  <p className="mt-1 text-small text-foreground-muted">
                    <span className="font-semibold text-foreground">Generationen:</span> {generationen.join(' · ')}
                  </p>
                )}
              </div>
              <div className="sm:col-span-4 sm:text-right">
                <Link href={ziel.href} className="inline-flex min-h-touch items-center gap-1.5 text-small font-semibold text-accent hover:underline">
                  {ziel.knopf}
                  <GlyphPfeilRechts size={16} aria-hidden="true" />
                  <span className="sr-only">
                    {' '}
                    für {marke} {eintrag.reihe}
                  </span>
                </Link>
                <p className="text-caption text-foreground-muted">{ziel.hinweis}</p>
              </div>
            </li>
          );
        })}
      </ul>
      <div className="mt-6 space-y-1">
        {[...katalogVermerke('pkw'), ...(mitGenerationen ? [GENERATIONEN_QUELLE] : [])].map((vermerk) => (
          <p key={vermerk} className="text-caption text-foreground-muted">
            {vermerk}
          </p>
        ))}
      </div>
    </>
  );
}
