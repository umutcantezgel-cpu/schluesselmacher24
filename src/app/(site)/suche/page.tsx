import type { Metadata } from 'next';
import Link from 'next/link';

import { getCodeLines, getGuides, getKategorien, getRubriken } from '@/lib/data';
import { PageHeader } from '@/components/layout/page-header';
import { ButtonLink } from '@/components/ui/button';
import { Seitensuche } from '@/components/suche/seitensuche';
import { baueIndex, sucheGruppen } from '@/lib/suche';
import { oeffentlicheEintraege } from '@/lib/beispiele';

/* Ergebnisseite der Seitensuche (Paket S1). Liest `q` aus der Adresse; ohne JavaScript läuft die Suche
 * über das Formular. Die Seite ist nicht für Suchmaschinen bestimmt. */

export const metadata: Metadata = {
  title: 'Suche',
  robots: { index: false, follow: false },
};

interface SuchePageProps {
  searchParams: Promise<{ q?: string | string[] | undefined }>;
}

export default async function SuchePage(props: SuchePageProps) {
  const { q } = await props.searchParams;
  const begriff = (Array.isArray(q) ? (q[0] ?? '') : (q ?? '')).trim();

  const [rubriken, kategorien, codeLines, guides] = await Promise.all([
    getRubriken(),
    getKategorien(),
    getCodeLines(),
    getGuides(),
  ]);
  const index = baueIndex({
    rubriken,
    kategorien,
    codeLines: oeffentlicheEintraege(codeLines),
    guides,
  });
  const gruppen = sucheGruppen(index, begriff, Number.POSITIVE_INFINITY, false);
  const anzahl = gruppen.reduce((summe, gruppe) => summe + gruppe.treffer.length, 0);

  return (
    <>
      <PageHeader title="Suche" art="arbeit" />
      <div className="shell pb-section-tight">
        <div className="max-w-[560px]">
          <Seitensuche variante="mobil" />
        </div>

        {begriff === '' && <p className="mt-8 text-body text-foreground-muted">Geben Sie oben einen Begriff ein.</p>}

        {begriff !== '' && anzahl > 0 && (
          <>
            <p className="mt-8 text-body text-foreground-muted">
              {anzahl} Treffer für „{begriff}“
            </p>
            {gruppen.map((gruppe) => (
              <section key={gruppe.bereich} aria-labelledby={`suche-${gruppe.bereich}`} className="mt-8">
                <h2 id={`suche-${gruppe.bereich}`} className="text-title-sm font-semibold text-foreground">
                  {gruppe.bereich}
                </h2>
                <ul className="mt-3 divide-y divide-border border-y border-border">
                  {gruppe.treffer.map((treffer) => (
                    <li key={`${treffer.href}-${treffer.titel}`}>
                      <Link
                        href={treffer.href}
                        className="flex min-h-12 items-center py-3 text-body font-semibold text-accent hover:underline"
                      >
                        {treffer.titel}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </>
        )}

        {begriff !== '' && anzahl === 0 && (
          <div className="mt-8 max-w-[797px] rounded-karte bg-surface-muted px-5 py-8 sm:px-12 sm:py-11">
            <p className="text-body text-foreground">
              Zu „{begriff}“ haben wir keine Seite gefunden. Versuchen Sie einen anderen Begriff oder fragen Sie uns direkt.
            </p>
            <div className="mt-6">
              <ButtonLink href="/service-und-termin/kontakt" pfeil className="w-full sm:w-auto">
                Kontakt
              </ButtonLink>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
