import type { Metadata } from 'next';
import Link from 'next/link';

import { getBksPz88, getCollection, getPageContent, getSettings } from '@/lib/data';
import { seoAdresse } from '@/lib/seo/kanonisch';
import { PROCESS_LABELS } from '@/lib/navigation';
import { kontakt } from '@/lib/rechtliches/firma';
import { hilfeAus } from '@/components/forms/hilfe-daten';
import { PageHeader } from '@/components/layout/page-header';
import { Section, SectionHeading } from '@/components/layout/section';
import { SeitenDaten } from '@/components/seo/seiten-daten';
import { GlyphPfeilRechts } from '@/components/visual/glyphen/pfeil-rechts';

import { EinzelKonfigurator } from '../konfigurator/einzel';

const ROUTE = 'bks-pz-88/einzelschliessung';

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPageContent(ROUTE);
  return {
    title: page?.seo.title ?? 'BKS PZ 88 Einzelschließung bestellen',
    description:
      page?.seo.description
      ?? 'BKS PZ 88 mit eigener Schließung je Zylinder: Bauform, Funktion, Außen- und Innenmaß, Stückzahl und '
        + 'Schlüssel wählen, Übersicht prüfen und bestellen.',
    ...seoAdresse(page?.seo, { canonical: `/${ROUTE}` }),
  };
}

const WEITERFUEHREND = [
  { href: '/bks-pz-88#messen', label: 'Zylinder richtig ausmessen' },
  { href: '/bks-pz-88#preise', label: 'So setzt sich der Preis zusammen' },
  { href: '/bks-pz-88/gleichschliessend', label: 'Mehrere Türen mit einem Schlüssel: Gleichschließung' },
  { href: '/schliessanlagen', label: 'Größeres Vorhaben? Zu den Schließanlagen' },
  { href: '/service-und-termin/kontakt', label: 'Frage zur Zusammenstellung stellen' },
];

export default async function Pz88EinzelSeite() {
  const [page, daten, katalog, settings] = await Promise.all([
    getPageContent(ROUTE),
    getBksPz88(),
    getCollection('cylinderCatalog'),
    getSettings(),
  ]);
  // Sichtbare Brotkrumen, zugleich Grundlage der Strukturdaten (FA-SEO-01C).
  const crumbs = [
    { href: '/bks-pz-88', label: 'BKS PZ 88' },
    { href: `/${ROUTE}`, label: 'Einzelschließung' },
  ];

  return (
    <>
      <SeitenDaten pfad={`/${ROUTE}`} name={page?.headline ?? 'BKS PZ 88 Einzelschließung zusammenstellen'} crumbs={crumbs} />
      <PageHeader
        art="arbeit"
        eyebrow={PROCESS_LABELS.direktkauf.label}
        title={page?.headline ?? 'BKS PZ 88 Einzelschließung zusammenstellen'}
        lead={
          page?.subline
          ?? 'Jeder Zylinder bekommt seine eigene Schließung, die Schlüssel gehören zum jeweiligen Zylinder. Am Ende sehen '
            + 'Sie die vollständige Übersicht und legen sie in den Warenkorb.'
        }
        crumbs={crumbs}
      />

      <Section tight>
        <EinzelKonfigurator
          daten={daten}
          messhilfe={katalog.measuringInfo}
          hilfe={hilfeAus(settings)}
          sonderanfrage={{ email: kontakt(settings.company).email, whatsapp: settings.company.whatsapp }}
        />
      </Section>

      {/* Zusatzabstand, damit die feste Ablauf-Navigation nichts verdeckt. */}
      <Section id="weiterfuehrend" labelledBy="weiterfuehrend-titel" tone="muted" tight className="pb-28 md:pb-14">
        <SectionHeading id="weiterfuehrend-titel" title="Wenn Sie vorher etwas nachlesen möchten" />
        <ul className="mt-8 border-t border-border">
          {WEITERFUEHREND.map((link) => (
            <li key={link.href} className="border-b border-border">
              <Link
                href={link.href}
                className="group flex min-h-touch-lg items-center justify-between gap-4 py-5 transition-colors duration-quick hover:text-accent"
              >
                <span className="text-title-sm font-semibold text-foreground group-hover:text-accent">{link.label}</span>
                <GlyphPfeilRechts
                  size={18}
                  className="shrink-0 text-foreground-muted transition duration-quick ease-standard ruhig:transition-none group-hover:text-accent group-focus-visible:text-accent zeiger:group-hover:translate-x-1"
                />
              </Link>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}
