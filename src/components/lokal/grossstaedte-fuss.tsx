import Link from 'next/link';

import { GlyphWinkelUnten } from '@/components/visual/glyphen/winkel-unten';
import { GROSSSTAEDTE, grossstaedteNachLand } from '@/lib/lokal/grossstaedte';

/** Link im Fuß wie die übrigen Fußlinks: 44 px hoch am Telefon, 32 px ab 768 px. */
const linkKlasse =
  'inline-flex min-h-touch items-center text-small text-foreground-muted underline-offset-[3px] transition-colors duration-quick hover:text-foreground hover:underline md:min-h-8';

/**
 * Großstädte im Fuß jeder Seite (L-063): eine aufklappbare Liste nach Bundesländern. Sie steht im HTML, auch
 * zugeklappt, und ist damit für Suchmaschinen lesbar; das Menü hängt seinen Inhalt erst beim Öffnen ein.
 * Anker sind nur die Städtenamen, keine Suchbegriffe (R6).
 */
export function GrossstaedteFuss() {
  const laender = grossstaedteNachLand();
  return (
    <nav aria-label="Großstädte" className="mt-8 border-t border-border pt-2">
      <details className="group">
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 text-small font-bold text-foreground marker:content-none [&::-webkit-details-marker]:hidden">
          <span>
            Großstädte <span className="font-normal text-foreground-muted">({GROSSSTAEDTE.length})</span>
          </span>
          <GlyphWinkelUnten size={20} aria-hidden="true" className="shrink-0 group-open:rotate-180" />
        </summary>
        <dl className="mt-2 space-y-3 pb-2 md:space-y-1">
          {laender.map(({ land, staedte }) => (
            <div key={land} className="md:grid md:grid-cols-[13rem_1fr] md:gap-x-gutter">
              <dt className="text-small font-semibold text-foreground md:pt-1.5">{land}</dt>
              <dd>
                <ul className="flex flex-wrap gap-x-4">
                  {staedte.map((stadt) => (
                    <li key={stadt.slug}>
                      <Link href={`/standorte/${stadt.slug}`} className={linkKlasse}>
                        {stadt.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          ))}
        </dl>
      </details>
    </nav>
  );
}
