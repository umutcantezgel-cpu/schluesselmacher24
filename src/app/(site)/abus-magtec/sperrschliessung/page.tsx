import type { Metadata } from 'next';
import Link from 'next/link';

import { getAbusMagtec, getCollection, getPageContent, getSettings } from '@/lib/data';
import { seoAdresse } from '@/lib/seo/kanonisch';
import { PREISE_IN_ABSTIMMUNG, preiseBestaetigt } from '@/lib/zylindersystem/kern';
import { PROCESS_LABELS } from '@/lib/navigation';
import { kontakt } from '@/lib/rechtliches/firma';
import { hilfeAus } from '@/components/forms/hilfe-daten';
import { PageHeader } from '@/components/layout/page-header';
import { Section, SectionHeading } from '@/components/layout/section';
import { SeitenDaten } from '@/components/seo/seiten-daten';
import { GlyphPfeilRechts } from '@/components/visual/glyphen/pfeil-rechts';

import { MagtecGleichKonfigurator } from '../konfigurator/gleich';

const ROUTE = 'abus-magtec/sperrschliessung';

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPageContent(ROUTE);
  return {
    title: page?.seo.title ?? 'ABUS Magtec.1500 Sperrschließung',
    description:
      page?.seo.description
      ?? 'ABUS Magtec.1500 als Sperrschließung mit Sicherungskarte: ein Schlüssel für mehrere Türen. Zylinder mit '
        + 'Maßen anlegen, Übersicht prüfen, bestellen.',
    ...seoAdresse(page?.seo, { canonical: `/${ROUTE}` }),
  };
}

const WEITERFUEHREND = [
  { href: '/abus-magtec#messen', label: 'Zylinder richtig ausmessen' },
  { href: '/abus-magtec#preise', label: 'So setzt sich der Preis zusammen' },
  { href: '/abus-magtec/einzelschliessung', label: 'Jede Tür mit eigenem Schlüssel: Einzelschließung' },
  { href: '/schliessanlagen', label: 'Größeres Vorhaben? Zu den Schließanlagen' },
  { href: '/service-und-termin/kontakt', label: 'Frage zur Zusammenstellung stellen' },
];

export default async function MagtecSperrSeite() {
  const [page, daten, katalog, settings] = await Promise.all([
    getPageContent(ROUTE),
    getAbusMagtec(),
    getCollection('cylinderCatalog'),
    getSettings(),
  ]);
  const bestaetigt = preiseBestaetigt(daten);
  // Sichtbare Brotkrumen, zugleich Grundlage der Strukturdaten (FA-SEO-01C).
  const crumbs = [
    { href: '/abus-magtec', label: 'ABUS Magtec.1500' },
    { href: `/${ROUTE}`, label: 'Sperrschließung' },
  ];

  return (
    <>
      <SeitenDaten pfad={`/${ROUTE}`} name={page?.headline ?? 'ABUS Magtec.1500 Sperrschließung zusammenstellen'} crumbs={crumbs} />
      <PageHeader
        art="arbeit"
        eyebrow={bestaetigt ? PROCESS_LABELS.direktkauf.label : PROCESS_LABELS['gefuehrte-anfrage'].label}
        title={page?.headline ?? 'ABUS Magtec.1500 Sperrschließung zusammenstellen'}
        lead={
          page?.subline
          ?? (bestaetigt
            ? 'Alle Zylinder schließen mit demselben Schlüssel, je Zylinder sind drei enthalten. Dazu gehört eine Sicherungskarte. Am Ende sehen Sie die vollständige Übersicht und legen sie in den Warenkorb.'
            : `Alle Zylinder schließen mit demselben Schlüssel, je Zylinder sind drei enthalten. Dazu gehört eine Sicherungskarte. Am Ende sehen Sie die vollständige Übersicht und schicken sie als kostenlose Anfrage. ${PREISE_IN_ABSTIMMUNG}.`)
        }
        crumbs={crumbs}
      />

      <Section tight>
        <MagtecGleichKonfigurator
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
