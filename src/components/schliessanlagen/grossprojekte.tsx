import { ButtonLink } from '@/components/ui/button';
import { PfeilLink } from '@/components/ui/pfeil-link';
import { cn } from '@/lib/cn';
import { BRANCHEN_PFAD } from '@/lib/branchen';
import { schliessanlageAnfrageHref } from '@/lib/projektanfrage/schliessanlage';

/*
 * Hinweis auf Großprojekte (REQ-46): Zusammenarbeit mit den Werken von BKS und ABUS nach der Aussage des Inhabers im
 * Meeting vom 21.12.2026 (Gegenprüfung offen). Marken nur als Wort, ohne Logo und ohne Partnerstatus (R12), keine
 * Größenangabe, keine Rabatte (G13). Nicht in Strukturdaten und nicht in die Karten des KI-Beraters übernehmen.
 */
export const GROSSPROJEKTE = {
  titel: 'Große Projekte: Hotels, Kliniken, Pflege und Behörden',
  text: [
    'Bei großen Schließanlagen arbeiten wir eng mit den Werken von BKS und ABUS zusammen.',
    'Ab einer bestimmten Projektgröße und bei Behörden und Hotels planen wir gemeinsam mit Mitarbeitern des Werks bei Ihnen vor Ort.',
    'Ob das für Ihr Objekt sinnvoll ist, klären wir nach Ihrer Anfrage.',
  ].join(' '),
} as const;

/** `mitBranchen`: zweiter Link zur Übersicht der Branchen; auf den Branchenseiten selbst entfällt er. */
export function Grossprojekte({ mitBranchen = false, className }: { mitBranchen?: boolean; className?: string }) {
  return (
    <div
      className={cn(
        'rounded-karte border border-border bg-surface-muted p-5 sm:p-8 lg:flex lg:items-end lg:justify-between lg:gap-gutter',
        className,
      )}
    >
      <div>
        <h3 className="max-w-2xl text-title font-bold text-foreground">{GROSSPROJEKTE.titel}</h3>
        <p className="mt-3 max-w-measure text-body leading-relaxed text-foreground-muted">{GROSSPROJEKTE.text}</p>
      </div>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-x-6 lg:mt-0 lg:shrink-0 lg:flex-col lg:items-start">
        <ButtonLink href={schliessanlageAnfrageHref('liegenschaft')} prefetch={false} className="w-full sm:w-auto">
          Großprojekt anfragen
        </ButtonLink>
        {mitBranchen && (
          <PfeilLink href={BRANCHEN_PFAD} variante="sektion">
            Schließtechnik nach Branche
          </PfeilLink>
        )}
      </div>
    </div>
  );
}
