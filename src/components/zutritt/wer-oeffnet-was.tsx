import { ButtonLink } from '@/components/ui/button';
import { cn } from '@/lib/cn';

/*
 * Kurze Kundenerklärung oben auf den Seiten der elektronischen Zutrittslösungen (Paket B28-OBJEKT-01, Briefing der
 * Inhaberin S. 13): „Wer soll welche Tür öffnen können?“ Ohne technische Versprechen; beim Garagentor wird die
 * Anbindung an den Antrieb im Einzelfall geprüft. Mit Knopf „Kostenlos anfragen“, wo die Seite ihn nicht schon trägt.
 */

export const ZUTRITT_ANFRAGE_PFAD = '/elektronische-zutrittsloesungen/konfigurator';

const PUNKTE = [
  'Gäste öffnen nur ihr Zimmer und die Gemeinschaftsbereiche, die für sie freigegeben sind.',
  'Das Personal bekommt andere Berechtigungen, je nach Aufgabe und Uhrzeit.',
  'Die Verwaltung legt fest, wer wohin darf, und ändert es, wenn sich etwas ändert.',
];

export function WerOeffnetWas({ knopf = false, className }: { knopf?: boolean; className?: string }) {
  return (
    <section aria-labelledby="wer-oeffnet-was" className={cn('rounded-lg border border-border bg-surface p-5 sm:p-6', className)}>
      <h2 id="wer-oeffnet-was" className="text-title-sm font-semibold text-foreground">
        Wer soll welche Tür öffnen können?
      </h2>
      <p className="mt-2 max-w-measure text-small leading-relaxed text-foreground-muted">
        Darum geht es bei jeder Zutrittslösung. Ein Beispiel aus einem Hotel:
      </p>
      <ul className="mt-3 space-y-1.5">
        {PUNKTE.map((punkt) => (
          <li key={punkt} className="flex gap-2 text-small leading-relaxed text-foreground">
            <span aria-hidden className="mt-2 h-1 w-1 shrink-0 rounded-full bg-primary" />
            {punkt}
          </li>
        ))}
      </ul>
      <p className="mt-3 max-w-measure text-small leading-relaxed text-foreground-muted">
        Welche Technik dazu passt, klären wir nach Ihrer Anfrage. Ob zum Beispiel ein Garagentor über einen Leser
        geöffnet werden kann, hängt vom Antrieb ab; das prüfen wir im Einzelfall. Einen Festpreis für eine ganze
        Anlage gibt es nicht, Sie bekommen ein Angebot.
      </p>
      {knopf && (
        <ButtonLink href={ZUTRITT_ANFRAGE_PFAD} prefetch={false} className="mt-5" pfeil>
          Kostenlos anfragen
        </ButtonLink>
      )}
    </section>
  );
}
