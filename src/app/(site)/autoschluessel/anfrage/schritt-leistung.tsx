import { serviceInfo } from '@/components/autoschluessel/optionen';
import { FeldFehler } from '@/components/forms/feld-fehler';
import { OptionCard } from '@/components/forms/option-card';
import { Alert } from '@/components/ui/alert';
import type { CarKeyService, VehicleModel } from '@/lib/types';

import { leistungText } from './leistung-vorwahl';

export interface SchrittLeistungProps {
  /** Auswahl aus `leistungenFuer`: nach Schlüsselart und Zahl der funktionierenden Schlüssel. */
  auswahl: CarKeyService[];
  gewaehlt: string;
  onWahl: (id: string) => void;
  model: VehicleModel | null;
  workingKeys: number | null;
  fehler?: string;
}

/** Schritt 7 – Leistung. Bei einem funktionierenden Schlüssel steht nur das Komplettpaket da, schon gewählt (REQ-05). */
export function SchrittLeistung({ auswahl, gewaehlt, onWahl, model, workingKeys, fehler }: SchrittLeistungProps) {
  if (auswahl.length === 0) {
    return (
      <Alert tone="warning" title="Zu dieser Schlüsselart ist keine Leistung hinterlegt">
        Bitte gehen Sie zurück und prüfen Sie die Schlüsselart, oder schildern Sie uns Ihren
        Fall über die allgemeine Anfrage.
      </Alert>
    );
  }
  return (
    <div data-feld="leistung" className="space-y-4">
      <FeldFehler text={fehler} />
      <div className="grid gap-2">
        {auswahl.map((entry) => (
          <OptionCard
            key={entry.id}
            name="leistung"
            value={entry.id}
            checked={gewaehlt === entry.id}
            onSelect={onWahl}
            title={entry.label}
            description={leistungText(entry, auswahl)}
            info={serviceInfo(entry, model)}
          />
        ))}
      </div>
      {workingKeys === 1 && (
        <p className="max-w-measure text-small text-foreground-muted">
          Sie haben den zweiten Schlüssel schon und er muss nur programmiert werden? Schreiben Sie es später bei Ihrem Anliegen dazu.
        </p>
      )}
    </div>
  );
}
