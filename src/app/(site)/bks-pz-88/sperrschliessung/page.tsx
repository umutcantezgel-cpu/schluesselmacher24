import type { Metadata } from 'next';
import Link from 'next/link';

import { getBksPz88, getCollection, getPageContent, getSettings } from '@/lib/data';
import { seoAdresse } from '@/lib/seo/kanonisch';
import { PROCESS_LABELS } from '@/lib/navigation';
import { hilfeAus } from '@/components/forms/hilfe-daten';
import { PageHeader } from '@/components/layout/page-header';
import { Section, SectionHeading } from '@/components/layout/section';
import { SeitenDaten } from '@/components/seo/seiten-daten';
import { GlyphPfeilRechts } from '@/components/visual/glyphen/pfeil-rechts';

import { SperrKonfigurator } from '../konfigurator/sperr';

const ROUTE = 'bks-pz-88/sperrschliessung';

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPageContent(ROUTE);
  return {
    title: page?.seo.title ?? 'BKS PZ 88 Sperrschließung bestellen',
    description:
      page?.seo.description
      ?? 'BKS PZ 88 mit gemeinsamem Schlüssel je Schließgruppe: Gruppen anlegen, Zylinder mit Maßen zuordnen, '
        + 'Schlüssel je Gruppe wählen, Übersicht prüfen und bestellen.',
    ...seoAdresse(page?.seo, { canonical: `/${ROUTE}` }),
  };
}

const WEITERFUEHREND = [
  { href: '/bks-pz-88#messen', label: 'Zylinder richtig ausmessen' },
  { href: '/bks-pz-88#preise', label: 'So setzt sich der Preis zusammen' },
  { href: '/bks-pz-88/einzelschliessung', label: 'Jede Tür mit eigenem Schlüssel: Einzelschließung' },
  { href: '/schliessanlagen', label: 'Größeres Vorhaben? Zu den Schließanlagen' },
  { href: '/service-und-termin/kontakt', label: 'Frage zur Zusammenstellung stellen' },
];

export default async function Pz88SperrSeite() {
  const [page, daten, katalog, settings] = await Promise.all([
    getPageContent(ROUTE),
    getBksPz88(),
    getCollection('cylinderCatalog'),
    getSettings(),
  ]);
  // Sichtbare Brotkrumen, zugleich Grundlage der Strukturdaten (FA-SEO-01C).
  const crumbs = [
    { href: '/bks-pz-88', label: 'BKS PZ 88' },
    { href: `/${ROUTE}`, label: 'Sperrschließung' },
  ];

  return (
    <>
      <SeitenDaten pfad={`/${ROUTE}`} name={page?.headline ?? 'BKS PZ 88 Sperrschließung zusammenstellen'} crumbs={crumbs} />
      <PageHeader
        art="arbeit"
        eyebrow={PROCESS_LABELS.direktkauf.label}
        title={page?.headline ?? 'BKS PZ 88 Sperrschließung zusammenstellen'}
        lead={
          page?.subline
          ?? 'Alle Zylinder einer Schließgruppe schließen mit demselben Schlüssel. Mehrere getrennte Gruppen sind möglich. '
            + 'Am Ende sehen Sie die vollständige Übersicht und legen sie in den Warenkorb.'
        }
        crumbs={crumbs}
      />

      <Section tight>
        <SperrKonfigurator daten={daten} messhilfe={katalog.measuringInfo} hilfe={hilfeAus(settings)} />
      </Section>

      {/* Zusatzabstand, damit die feste Ablauf-Navigation nichts verdeckt. */}
      <Section id="weiterfuehrend" tone="muted" tight className="pb-28 md:pb-14">
        <SectionHeading eyebrow="Weiterführend" title="Wenn Sie vorher etwas nachlesen möchten" className="[&_h2]:text-title [&_h2]:tracking-normal" />
        <ul className="mt-8 border-t border-border">
          {WEITERFUEHREND.map((link) => (
            <li key={link.href} className="border-b border-border">
              <Link
                href={link.href}
                className="group flex min-h-touch-lg items-center justify-between gap-4 py-5 transition-colors duration-quick hover:text-primary"
              >
                <span className="text-title-sm font-semibold text-foreground group-hover:text-primary">{link.label}</span>
                <GlyphPfeilRechts
                  size={18}
                  className="shrink-0 text-foreground-muted transition duration-quick ease-standard ruhig:transition-none group-hover:text-primary group-focus-visible:text-primary zeiger:group-hover:translate-x-1"
                />
              </Link>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}
