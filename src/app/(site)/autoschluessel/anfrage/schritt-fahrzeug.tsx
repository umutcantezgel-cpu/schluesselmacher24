'use client';

import Link from 'next/link';

import { FahrzeugSuche, type FahrzeugWahl, type KatalogStatus } from '@/components/autoschluessel/fahrzeug-suche';
import { anfrageHref, fahrzeugZiel, type KatalogEintrag } from '@/components/autoschluessel/fahrzeug-ziel';
import { MarkeModellAuswahl } from '@/components/fahrzeug-auswahl/auswahl';
import { FeldFehler } from '@/components/forms/feld-fehler';
import { OptionCard } from '@/components/forms/option-card';
import type { VehicleMake } from '@/lib/types';

export interface SchrittFahrzeugProps {
  makes: VehicleMake[];
  makeSlug: string;
  onMarke: (slug: string) => void;
  /** Zahl an der Kachel; `null`, solange der Katalog lädt (dann bleibt die Zeile leer, nichts springt). */
  modellZahl: (marke: VehicleMake) => number | null;
  /** Fahrzeug aus dem Link (`?reihe=`), solange es gewählt ist. */
  ausLink?: FahrzeugWahl;
  onFahrzeug: (wahl: FahrzeugWahl) => void;
  /** Erster Treffer der Suche oder Wahl aus der Liste: „Weiter“ übernimmt ihn (A-025). */
  onVorschlag: (wahl: FahrzeugWahl | null) => void;
  /** Ohne Adresse des Katalogs bleibt nur das Markenraster. */
  katalogAdresse?: string;
  katalog: { katalog: KatalogEintrag[]; status: KatalogStatus; laden: () => void };
  /** Marke des Katalogs → gepflegte Marke. */
  katalogMarken: ReadonlyMap<string, string>;
  /** Wahl in den Listen Marke → Modell; sie bleibt beim Schrittwechsel stehen. */
  liste: { marke: string; reihe: KatalogEintrag | null; setMarke: (marke: string) => void; setReihe: (reihe: KatalogEintrag | null) => void };
  fehler?: string;
}

/**
 * Schritt 1 – Fahrzeug (REQ-03): zuerst die Marken als Kacheln, darunter „Sie finden Ihr Modell nicht?“ mit
 * freier Suche und den Listen aller Marken und Modelle. Die Kacheln stehen sofort; der Katalog lädt nur unter ihnen.
 */
export function SchrittFahrzeug({
  makes,
  makeSlug,
  onMarke,
  modellZahl,
  ausLink,
  onFahrzeug,
  onVorschlag,
  katalogAdresse,
  katalog,
  katalogMarken,
  liste,
  fehler,
}: SchrittFahrzeugProps) {
  const gewaehlt = liste.reihe;
  const listenZiel = gewaehlt ? fahrzeugZiel(gewaehlt, makes, katalogMarken) : null;

  return (
    <>
      {/* Fahrzeug aus dem Link (?reihe=, A-119): sichtbar übernommen, ein Klick führt weiter wie ein Treffer. */}
      {ausLink && (
        <div data-block="fahrzeug-aus-link" className="rounded-karte border border-accent/40 bg-surface p-4 text-small">
          <p className="text-foreground">
            Aus dem Link übernommen: <strong>{ausLink.ziel.name}</strong>
          </p>
          <button
            type="button"
            onClick={() => onFahrzeug(ausLink)}
            className="mt-1 inline-flex min-h-touch items-center font-semibold text-accent hover:underline"
          >
            {ausLink.ziel.art === 'gepflegt' ? 'Weiter zum Baujahr' : 'Weiter zum Modell'}
          </button>
        </div>
      )}

      <div data-feld="marke" className="space-y-3">
        <FeldFehler text={fehler} />
        <div className="grid grid-cols-2 gap-2 lg:grid-cols-3">
          {makes.map((entry) => {
            // Zahl wie im Schritt Modell danach (A-091); während der Katalog lädt, eine leere Zeile gleicher Höhe.
            const zahl = modellZahl(entry);
            return (
              <OptionCard
                key={entry.id}
                name="marke"
                value={entry.slug}
                checked={makeSlug === entry.slug}
                onSelect={onMarke}
                title={entry.name}
                description={
                  <span className="whitespace-nowrap tabular-nums">
                    {zahl === null ? '\u00a0' : `${zahl} ${zahl === 1 ? 'Modell' : 'Modelle'}`}
                  </span>
                }
              />
            );
          })}
        </div>
      </div>

      {katalogAdresse && (
        <section data-block="modell-nicht-gefunden" aria-labelledby="modell-nicht-gefunden" className="space-y-5 border-t border-border pt-6">
          <div>
            <h3 id="modell-nicht-gefunden" className="text-title-sm font-semibold text-foreground">
              Sie finden Ihr Modell nicht?
            </h3>
            <p className="mt-1 max-w-measure text-small text-foreground-muted">
              Suchen Sie nach Marke und Modell oder wählen Sie beides aus der Liste.
            </p>
          </div>
          <FahrzeugSuche katalogAdresse={katalogAdresse} makes={makes} onWahl={onFahrzeug} onVorschlag={onVorschlag} mitQuelle={false} nichtGefunden={false} />
          {/* Alle Marken und Modelle über Listen (FA-FAHRZEUGDB, A-089). */}
          <div className="space-y-3">
            <p className="text-caption font-semibold text-foreground-muted">Oder aus der Liste wählen</p>
            <MarkeModellAuswahl
              katalog={katalog.katalog}
              status={katalog.status}
              laden={katalog.laden}
              marke={liste.marke}
              reiheId={gewaehlt?.id ?? ''}
              onMarke={liste.setMarke}
              onReihe={(eintrag) => {
                liste.setReihe(eintrag);
                const ziel = eintrag ? fahrzeugZiel(eintrag, makes, katalogMarken) : null;
                // Wie der erste Treffer der Suche: „Weiter“ übernimmt das gewählte Fahrzeug (A-025).
                onVorschlag(eintrag && ziel && ziel.art !== 'anfrage' ? { ziel, eintrag } : null);
              }}
            />
            {gewaehlt && listenZiel && (
              listenZiel.art === 'anfrage' ? (
                <p className="text-small text-foreground-muted">
                  Für den {listenZiel.name} prüfen wir Ihre Angaben persönlich.{' '}
                  <Link href={anfrageHref({ marke: gewaehlt.marke, reihe: gewaehlt.reihe })} className="font-semibold text-accent hover:underline">
                    Weiter zur Anfrage mit Fahrzeugschein und drei Schlüsselfotos
                  </Link>
                </p>
              ) : (
                <button
                  type="button"
                  onClick={() => onFahrzeug({ ziel: listenZiel, eintrag: gewaehlt })}
                  className="inline-flex min-h-touch items-center text-body font-semibold text-accent hover:underline"
                >
                  Weiter mit {listenZiel.name}
                </button>
              )
            )}
          </div>
        </section>
      )}
    </>
  );
}
