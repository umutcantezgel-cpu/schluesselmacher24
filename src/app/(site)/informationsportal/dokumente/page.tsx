import type { Metadata } from 'next';
import Link from 'next/link';

import { PortalRahmen } from '@/components/portal/rahmen';
import { GlyphPfeilRechts } from '@/components/visual/glyphen/pfeil-rechts';
import { getSettings, getTutorials } from '@/lib/data';
import { dokumentZahl, druckDokumente } from '@/lib/portal/dokumente';
import { portalBereich } from '@/lib/portal/seiten';

const BEREICH = portalBereich('dokumente');

export const metadata: Metadata = {
  title: 'Dokumente zum Ausdrucken',
  description: BEREICH.beschreibung,
  alternates: { canonical: '/informationsportal/dokumente' },
};

/*
 * Dokumente zum Ausdrucken (M6, Z-10): alle Anleitungen und Prüflisten als PDF, je mit ihrer Seite. Die PDFs entstehen
 * beim Build aus denselben Daten wie die Seiten (eine Fassung, R1) und stehen auf noindex; gefunden wird die Seite.
 */
export default async function DokumentePage() {
  const [settings, tutorials] = await Promise.all([getSettings(), getTutorials()]);
  const gruppen = druckDokumente(tutorials);

  return (
    <PortalRahmen
      id={BEREICH.id}
      settings={settings}
      breit
      lead="Anleitungen und Prüflisten als PDF auf A4. Jedes Dokument hat eine Spalte zum Abhaken und nennt die Seite, auf der alles ausführlich steht."
      kopf={
        <dl className="grid max-w-md grid-cols-2 border-y border-border">
          {gruppen.map((gruppe, i) => (
            <div key={gruppe.id} className={i > 0 ? 'border-l border-border py-4 pl-3 sm:pl-4' : 'py-4'}>
              <dt className="text-caption font-semibold text-foreground-muted">{gruppe.id === 'anleitungen' ? 'Anleitungen' : 'Prüflisten'}</dt>
              <dd className="mt-1 text-title font-bold tabular-nums text-foreground">{gruppe.dokumente.length}</dd>
            </div>
          ))}
        </dl>
      }
    >
      <p className="max-w-measure text-body text-foreground-muted">
        {dokumentZahl(gruppen)} Dokumente stehen bereit. Öffnen Sie das PDF im Browser und drucken Sie es aus, oder
        speichern Sie es für später. Inhalt und Stand sind dieselben wie auf der Seite dazu.
      </p>

      {gruppen.map((gruppe) => (
        <section key={gruppe.id} aria-labelledby={`gruppe-${gruppe.id}`} className="mt-12">
          <h2 id={`gruppe-${gruppe.id}`} className="scroll-mt-28 text-title font-bold text-foreground">
            {gruppe.titel}
          </h2>
          <p className="mt-2 max-w-measure text-small leading-relaxed text-foreground-muted">{gruppe.lead}</p>
          <ul className="mt-6 border-t border-border">
            {gruppe.dokumente.map((dokument) => (
              <li key={dokument.id} className="grid gap-3 border-b border-border py-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start sm:gap-gutter">
                <div className="min-w-0">
                  <h3 className="text-title-sm font-semibold text-foreground [overflow-wrap:anywhere]">
                    <Link href={dokument.seite} className="underline-offset-[3px] hover:underline">
                      {dokument.titel}
                    </Link>
                  </h3>
                  <p className="mt-1 max-w-measure text-small leading-relaxed text-foreground-muted">{dokument.satz}</p>
                </div>
                <a
                  href={dokument.pdf}
                  className="group inline-flex min-h-touch items-center gap-2 text-small font-semibold text-accent sm:justify-end"
                >
                  <span>
                    PDF öffnen<span className="sr-only">: {dokument.titel}</span>
                  </span>
                  <GlyphPfeilRechts
                    size={16}
                    className="shrink-0 transition-transform duration-quick ease-standard zeiger:group-hover:translate-x-1"
                  />
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </PortalRahmen>
  );
}
