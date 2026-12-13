import { Alert } from '@/components/ui/alert';
import { QUELLEN_ART, RECHTS_HINWEIS, type BranchenPflicht } from '@/lib/branchen';

/*
 * Pflichten einer Branche (M4): jede Aussage mit Art der Quelle, Fundstelle und Verweis auf den Herausgeber, damit
 * niemand ein Muster oder eine Regel für ein Gesetz hält (R10). Darunter fest der Hinweis, dass die Seite keine
 * Rechtsberatung ist und welche Stelle verbindlich Auskunft gibt.
 */

export function PflichtenListe({ pflichten }: { pflichten: BranchenPflicht[] }) {
  return (
    <>
      <ul className="mt-8 border-t border-border">
        {pflichten.map((pflicht) => (
          <li key={`${pflicht.fundstelle}-${pflicht.text.slice(0, 24)}`} className="grid gap-3 border-b border-border py-5 lg:grid-cols-12 lg:gap-gutter">
            <p className="text-body leading-relaxed text-foreground lg:col-span-7">{pflicht.text}</p>
            <div className="text-small leading-relaxed lg:col-span-5">
              <p className="font-semibold text-foreground">{pflicht.fundstelle}</p>
              <p className="mt-1 text-foreground-muted">{QUELLEN_ART[pflicht.art]}</p>
              <a
                href={pflicht.href}
                className="mt-1 inline-flex min-h-touch items-center text-accent underline-offset-4 hover:underline"
                target="_blank"
                rel="noopener noreferrer"
              >
                Quelle: {pflicht.herausgeber}
                <span className="sr-only"> (öffnet in neuem Fenster)</span>
              </a>
            </div>
          </li>
        ))}
      </ul>
      <Alert tone="legal" title="Keine Rechtsberatung" className="mt-6">
        <p>{RECHTS_HINWEIS}</p>
      </Alert>
    </>
  );
}
