import type { CodeLine } from '@/lib/types';
import { Alert } from '@/components/ui/alert';

/** Gehört die Linie zu Briefkästen oder Postanlagen? Entscheidend sind Name, Anwendung und Schlüsseltyp. */
export function istBriefkastenLinie(line: Pick<CodeLine, 'name' | 'application' | 'keyType'>): boolean {
  return /briefk[aä]sten|postanlage/i.test(`${line.name} ${line.application} ${line.keyType}`);
}

/**
 * Haftungshinweis für Codes vom Aufkleber im Briefkasten (REQ-21), ein Wortlaut auf der Codeseite, in der
 * Code-Anfrage und im Bestellformular. Rot auf hellrotem Grund mit Warnzeichen; der Kontrast ist im Test
 * nachgerechnet (mindestens 4,5:1).
 *
 * Entwurf, anwaltliche Prüfung offen (R10, REQ-21).
 */
export function BriefkastenHinweis({ id }: { id: string }) {
  return (
    <div id={id}>
      <Alert tone="danger" title="Wichtig bei Briefkästen" className="border-danger bg-danger-soft text-danger">
        <p className="font-semibold">
          Wir haften nicht, wenn der Code auf dem Aufkleber im Briefkasten nicht passt. In älteren Anlagen wurden über
          die Jahre oft ein oder mehrere Schlösser getauscht. Prüfen Sie den Code bitte selbst, die Verantwortung dafür
          liegt bei Ihnen.
        </p>
      </Alert>
    </div>
  );
}
