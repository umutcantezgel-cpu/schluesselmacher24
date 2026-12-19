import type { Metadata } from 'next';
import Link from 'next/link';

import { PortalRahmen } from '@/components/portal/rahmen';
import { SchluesselbrettSpiel } from '@/components/spiel/schluesselbrett-spiel';
import { GegenstandFigur } from '@/components/spiel/spiel-teile';
import { getSettings } from '@/lib/data';
import { portalBereich } from '@/lib/portal/seiten';
import { gegenstaende } from '@/lib/spiel/schluesselbrett';

const BEREICH = portalBereich('schluesselarten-erkennen');

export const metadata: Metadata = {
  title: BEREICH.titel,
  description: BEREICH.beschreibung,
  alternates: { canonical: '/informationsportal/schluesselarten-erkennen' },
};

/*
 * Schlüsselarten erkennen (A-187): das Spiel am Schlüsselbrett mit den Pixelfiguren und darunter dieselben fünf
 * Gegenstände als Text, für alle sichtbar und ohne JavaScript lesbar (R1). Die Erklärungen stammen aus Lexikon und
 * Ratgeber (src/lib/spiel/schluesselbrett.ts); Strukturdaten nur WebPage und Brotkrume über den Rahmen (R8).
 */
export default async function SchluesselartenErkennenPage() {
  const settings = await getSettings();
  const liste = gegenstaende();

  return (
    <PortalRahmen
      id={BEREICH.id}
      settings={settings}
      breit
      lead="Fünf Gegenstände kommen nacheinander auf den Tresen. Erkennen Sie, was dort liegt, und hängen Sie für jeden Treffer einen Schlüssel ans Brett. Darunter steht, woran Sie jeden erkennen."
    >
      <SchluesselbrettSpiel gegenstaende={liste} />

      <section id="gegenstaende" aria-labelledby="gegenstaende-titel" className="mt-16 scroll-mt-28">
        <h2 id="gegenstaende-titel" className="text-title font-bold text-foreground">
          Die fünf Gegenstände
        </h2>
        <p className="mt-3 max-w-measure text-body text-foreground-muted">
          Jeder Gegenstand mit seinen Erkennungszeichen und einer kurzen Erklärung aus Lexikon und Ratgeber.
        </p>
        <ol className="mt-8 grid gap-px overflow-hidden rounded-karte border border-border bg-border">
          {liste.map((g, i) => (
            <li key={g.id} className="flex flex-col gap-4 bg-background p-5 sm:flex-row sm:gap-6 sm:p-6">
              <div className="grid h-40 w-full shrink-0 place-items-center rounded-bild bg-surface-muted sm:w-36" aria-hidden="true">
                <GegenstandFigur id={g.id} klein phase={3} />
              </div>
              <div className="min-w-0">
                <h3 className="text-title-sm font-bold text-foreground">
                  <span className="mr-2 font-mono text-small font-semibold text-foreground-muted tabular-nums">{String(i + 1).padStart(2, '0')}</span>
                  {g.name}
                </h3>
                <p className="mt-2 text-small text-foreground">
                  <span className="font-semibold">Erkennungszeichen:</span> {g.merkmale}.
                </p>
                {g.erklaerung.map((absatz) => (
                  <p key={absatz} className="mt-2 text-small text-foreground-muted">
                    {absatz}
                  </p>
                ))}
                <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-small">
                  {g.lexikon ? (
                    <Link href={g.lexikon.href} className="font-semibold text-accent underline underline-offset-[3px]">
                      {g.lexikon.label} im Lexikon
                    </Link>
                  ) : null}
                  <Link href={g.weiter.href} className="font-semibold text-accent underline underline-offset-[3px]">
                    {g.weiter.label}
                  </Link>
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </PortalRahmen>
  );
}
