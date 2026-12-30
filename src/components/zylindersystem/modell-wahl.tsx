'use client';

import { useId, useState } from 'react';

import { formatCents } from '@/lib/format';
import type { ZylinderSystemDaten } from '@/lib/zylindersystem/typen';
import { OptionCard } from '@/components/forms/option-card';

/*
 * Modell eines Zylindersystems wählen (A-202): ABUS Magtec 1500 oder 2500. Beim Wechsel bleiben Türen, Maße, Stückzahlen
 * und Schlüssel stehen; Name, Preise und passende Vorhängeschlösser folgen dem Modell. Der Satz darunter bittet den
 * Kunden, die Auswahl noch einmal zu prüfen.
 */
export function ModellWahl({ daten, modell, onChange }: {
  daten: ZylinderSystemDaten;
  /** Kennung des gewählten Modells. */
  modell: string;
  onChange: (modell: string) => void;
}) {
  const name = useId();
  const [gewechselt, setGewechselt] = useState<string | null>(null);
  if (!daten.modelle || daten.modelle.length < 2) return null;
  return (
    <fieldset>
      <legend className="mb-3 text-body font-semibold text-foreground">Welches Modell wünschen Sie?</legend>
      <div className="grid gap-3 sm:grid-cols-2">
        {daten.modelle.map((m) => (
          <OptionCard
            key={m.id}
            name={name}
            value={m.id}
            checked={m.id === modell}
            onSelect={(id) => {
              if (id === modell) return;
              setGewechselt(m.name);
              onChange(id);
            }}
            title={m.name}
            description={m.technik}
            meta={`Doppelzylinder ab ${formatCents(m.regeln.doppelzylinderCents)}`}
          />
        ))}
      </div>
      <p role="status" className="mt-3 text-small font-semibold leading-relaxed text-foreground empty:hidden">
        {gewechselt && `Sie haben auf ${gewechselt} gewechselt. Türen, Maße und Schlüssel bleiben. Bitte prüfen Sie Ihre Auswahl und die Preise.`}
      </p>
    </fieldset>
  );
}
