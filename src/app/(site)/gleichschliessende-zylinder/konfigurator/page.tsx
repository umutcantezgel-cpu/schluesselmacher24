
import type { Metadata } from 'next';
import Link from 'next/link';

import { abPreisJeSystem } from '@/app/(site)/shop/kategorie-weg';
import { getBksPz88, getCollection, getHersteller, getPageContent, getSettings } from '@/lib/data';
import { seoAdresse } from '@/lib/seo/kanonisch';
import { TutorialHinweis } from '@/components/tutorial/tutorial-hinweis';
import { tutorialVerweiseFuer } from '@/lib/tutorials/hinweise';
import { systemeFuerSperrschliessung } from '@/lib/konfigurator/hersteller-angabe';
import { PROCESS_LABELS } from '@/lib/navigation';
import { PageHeader } from '@/components/layout/page-header';
import { Section, SectionHeading } from '@/components/layout/section';
import { GlyphPfeilRechts } from '@/components/visual/glyphen/pfeil-rechts';
import { GpsrAngaben } from '@/components/recht/gpsr-angaben';

import { Konfigurator } from './konfigurator';
import { SeitenDaten } from '@/components/seo/seiten-daten';
import { hilfeAus } from '@/components/forms/hilfe-daten';
import { kontakt } from '@/lib/rechtliches/firma';
import { formBilder } from './form-bilder';

const ROUTE = 'gleichschliessende-zylinder/konfigurator';

const FALLBACK_TITLE = 'Gleichschließung zusammenstellen';
const FALLBACK_DESCRIPTION =
  'Legen Sie für jede Tür eine Position an: Bauform, Maße, Funktion und Anzahl gemeinsamer Schlüssel. Am '
  + 'Ende legen Sie die Zusammenstellung in den Warenkorb.';

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPageContent(ROUTE);
  return {
    title: page?.seo.title ?? FALLBACK_TITLE,
    description: page?.seo.description ?? FALLBACK_DESCRIPTION,
    ...seoAdresse(page?.seo, { canonical: `/${ROUTE}` }),
  };
}

const RELATED_LINKS = [
  { href: '/gleichschliessende-zylinder#messen', label: 'Zylinder richtig ausmessen' },
  { href: '/gleichschliessende-zylinder#bauformen', label: 'Bauformen im Vergleich' },
  { href: '/schliessanlagen', label: 'Größeres Vorhaben? Zu den Schließanlagen' },
  { href: '/tuer-und-schliesstechnik', label: 'Tür- und Schließtechnik' },
  { href: '/service-und-termin/kontakt', label: 'Frage zur Zusammenstellung stellen' },
];

export default async function CylinderConfiguratorPage() {
  const [page, catalog, hersteller, settings, bks, tutorialsSchritt] = await Promise.all([
    getPageContent(ROUTE),
    getCollection('cylinderCatalog'),
    getHersteller(),
    getSettings(),
    getBksPz88(),
    // Maße und Funktion wählt man im selben Schritt: ein Block mit einer Überschrift, jedes Tutorial nur einmal.
    tutorialVerweiseFuer('gleichschliessende-zylinder-messen', 'gleichschliessende-zylinder-funktion'),
  ]);
  // BKS, ABUS und weitere Systeme mit dem Bereich „Gleichschließende Zylinder“ (FA-SHOP-04B); Logos nur mit Freigabe (R12).
  const systeme = systemeFuerSperrschliessung(hersteller);

  // Sichtbare Brotkrumen, zugleich Grundlage der Strukturdaten (FA-SEO-01C).
  const crumbs = [
    { href: '/gleichschliessende-zylinder', label: 'Gleichschließende Zylinder' },
    { href: `/${ROUTE}`, label: 'Konfigurator' },
  ];

  return (
    <>
      <SeitenDaten pfad={`/${ROUTE}`} name={page?.headline ?? 'Gleichschließende Zylinder zusammenstellen'} crumbs={crumbs} />
      <PageHeader
        art="arbeit"
        eyebrow={PROCESS_LABELS.direktkauf.label}
        title={page?.headline ?? 'Gleichschließende Zylinder zusammenstellen'}
        lead={
          page?.subline
          ?? 'Legen Sie für jede Tür eine Position an. Am Ende sehen Sie die vollständige '
            + 'Preisaufstellung und legen die Zusammenstellung in den Warenkorb.'
        }
        crumbs={crumbs}
      />

      <Section tight>
        <Konfigurator
          hilfe={hilfeAus(settings)}
          sonderanfrage={{ email: kontakt(settings.company).email, whatsapp: settings.company.whatsapp }}
          catalog={catalog}
          formBilder={formBilder()}
          systeme={systeme}
          bksAbCents={abPreisJeSystem(bks)}
          tutorialHinweise={{
            messen:
              tutorialsSchritt.length > 0 ? (
                <TutorialHinweis
                  verweise={tutorialsSchritt}
                  variante="verweis"
                  neuesFenster
                  ort="gleichschliessende-zylinder-messen gleichschliessende-zylinder-funktion"
                />
              ) : undefined,
          }}
        />
        <GpsrAngaben info={catalog.gpsr} className="mt-12 max-w-3xl" />
      </Section>

      {/* Zusatzabstand, damit die feste Ablauf-Navigation nichts verdeckt. */}
      <Section id="weiterfuehrend" labelledBy="weiterfuehrend-titel" tone="muted" tight className="pb-28 md:pb-14">
        <SectionHeading id="weiterfuehrend-titel" title="Wenn Sie vorher etwas nachlesen möchten" />
        <ul className="mt-8 border-t border-border">
          {RELATED_LINKS.map((link) => (
            <li key={link.href} className="border-b border-border">
              <Link
                href={link.href}
                className="group flex min-h-touch-lg items-center justify-between gap-4 py-5 transition-colors duration-quick hover:text-accent"
              >
                <span className="text-title-sm font-semibold text-foreground group-hover:text-accent">
                  {link.label}
                </span>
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
