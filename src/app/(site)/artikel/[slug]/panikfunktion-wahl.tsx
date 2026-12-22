'use client';

import { useId, useState } from 'react';

import { artikelAnfragePfad } from '@/lib/artikel';
import { PANIKFUNKTIONEN, panikschlossAnfrage, type Panikfunktion } from '@/lib/shop/panikfunktionen';
import { OptionCard } from '@/components/forms/option-card';

import { VerfuegbarkeitHinweis } from '../../schluessel-nach-code/verfuegbarkeit-hinweis';

/**
 * Auswahl der Panikfunktion auf der Seite „Panikschloss auf Anfrage“ (REQ-52): je Funktion ein Satz für Laien. Die
 * Wahl geht mit dem Artikelnamen in die Anfrage (`artikelAnfragePfad`) und steht dort unter „Objekt oder Fahrzeug“,
 * auch im Vorgang. Vorgewählt ist „Weiß ich nicht“, damit ohne Wahl und ohne Skript nichts Falsches mitgeht.
 */
export function PanikfunktionWahl({ artikel, uebersicht }: { artikel: string; uebersicht: { href: string; label: string } }) {
  const [wahl, setWahl] = useState<Panikfunktion['id']>('unklar');
  const hinweisId = useId();
  return (
    <div className="space-y-6">
      <fieldset aria-describedby={hinweisId}>
        <legend className="text-title-sm font-semibold text-foreground">Welche Panikfunktion brauchen Sie?</legend>
        <p id={hinweisId} className="mt-1 text-small leading-relaxed text-foreground-muted">
          Von innen öffnet die Tür immer. Die Panikfunktion legt fest, wie sie sich von außen verhält.
        </p>
        <div className="mt-4 space-y-3">
          {PANIKFUNKTIONEN.map((f) => (
            <OptionCard
              key={f.id}
              name="panikfunktion"
              value={f.id}
              checked={wahl === f.id}
              onSelect={() => setWahl(f.id)}
              title={f.titel}
              description={f.satz}
            />
          ))}
        </div>
      </fieldset>
      <VerfuegbarkeitHinweis
        verfuegbarkeit="auf-anfrage"
        was="Diesen Artikel"
        anfrage={{ href: artikelAnfragePfad(panikschlossAnfrage(artikel, wahl)), label: 'Panikschloss anfragen' }}
        uebersicht={uebersicht}
      />
    </div>
  );
}
