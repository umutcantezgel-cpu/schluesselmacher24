import type { Metadata } from 'next';
import Link from 'next/link';

import { getPageContent, getSettings } from '@/lib/data';
import { seoAdresse } from '@/lib/seo/kanonisch';
import { PROCESS_LABELS } from '@/lib/navigation';
import { Alert } from '@/components/ui/alert';
import { ButtonLink } from '@/components/ui/button';
import { SeitenMotiv } from '@/components/ui/motivbild';
import { PageHeader } from '@/components/layout/page-header';
import { Section, SectionHeading } from '@/components/layout/section';
import { GlyphPfeilRechts } from '@/components/visual/glyphen/pfeil-rechts';

import { ZutrittKonfigurator } from './zutritt-konfigurator';
import { SeitenDaten } from '@/components/seo/seiten-daten';
import { hilfeAus } from '@/components/forms/hilfe-daten';
import { WerOeffnetWas } from '@/components/zutritt/wer-oeffnet-was';
import { objektAusAdresse } from '@/lib/projektanfrage/zutritt';

const ROUTE = 'elektronische-zutrittsloesungen/konfigurator';

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPageContent(ROUTE);
  return {
    title: page?.seo.title ?? 'Zutrittslösung: Bedarf erfassen',
    description:
      page?.seo.description
      ?? 'Neun Fragen zu Objekt, Umfang, Medien und Berechtigungen: Wir klären, wie viele Türen und Nutzer '
        + 'es gibt und womit geöffnet werden soll.',
    ...seoAdresse(page?.seo, { canonical: `/${ROUTE}` }),
  };
}

/* Neun Abfragen (B28-OBJEKT-01: dazu „Besondere Türen“) — die Reihenfolge entspricht der Reihenfolge im Konfigurator. */
const QUESTIONS = [
  'Objekt',
  'Umfang und Erweiterung',
  'Gewünschte Lösung',
  'Verwaltung',
  'Nutzung und Berechtigungen',
  'Standorte',
  'Vorhandene Technik',
  'Besondere Türen',
  'Projektablauf und Service',
];

const RELATED_LINKS = [
  { href: '/elektronische-zutrittsloesungen', label: 'Überblick elektronische Zutrittslösungen' },
  { href: '/ratgeber/mechanisch-oder-elektronisch', label: 'Ratgeber: mechanisch oder elektronisch?' },
  { href: '/schliessanlagen', label: 'Mechanische Schließanlagen' },
  { href: '/schliessanlagen/konfigurator', label: 'Konfigurator für Schließanlagen' },
  { href: '/service-und-termin/kontakt', label: 'Kontakt' },
];

export default async function ZutrittKonfiguratorPage(props: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const [page, settings, suche] = await Promise.all([getPageContent(ROUTE), getSettings(), props.searchParams]);
  const process = PROCESS_LABELS.projektkonfigurator;
  // Objektart aus dem Link der Objektseiten (B28-OBJEKT-02): nur bekannte Kennungen, sonst ohne Vorbelegung.
  const objekt = objektAusAdresse(suche.objekt);

  // Sichtbare Brotkrumen, zugleich Grundlage der Strukturdaten (FA-SEO-01C).
  const crumbs = [
    { href: '/elektronische-zutrittsloesungen', label: 'Elektronische Zutrittslösungen' },
    { href: `/${ROUTE}`, label: 'Konfigurator' },
  ];

  return (
    <>
      <SeitenDaten pfad={`/${ROUTE}`} name={page?.headline ?? 'Zutrittskonfigurator'} crumbs={crumbs} />
      <PageHeader
        art="arbeit"
        bereich="elektronische-zutrittsloesungen"
        eyebrow={process.label}
        title={page?.headline ?? 'Zutrittskonfigurator'}
        lead={
          page?.subline
          ?? 'Neun Fragen zu Ihrem Objekt. Am Ende sehen Sie alle Angaben noch einmal, bevor Sie '
            + 'kostenlos anfragen.'
        }
        crumbs={crumbs}
        actions={
          <ButtonLink href="#anfrage" size="lg" pfeil>
            Kostenlos anfragen
          </ButtonLink>
        }
      >
        {/* Die neun Abfragen als Liste: die Reihenfolge trägt <ol>, Haarlinien statt Kreise */}
        <ol className="grid gap-x-8 border-b border-border sm:grid-cols-2">
          {QUESTIONS.map((question) => (
            <li
              key={question}
              className="flex items-baseline gap-4 border-t border-border py-2.5 text-small text-foreground"
            >
              {question}
            </li>
          ))}
        </ol>
        {/* Freiwilliger Schritt nach den neun Fragen (FA-QA-04C). */}
        <p className="mt-3 text-small text-foreground-muted">
          Fotos der Türen laden Sie bei den besonderen Türen hoch, zum Schluss freiwillig einen Grundriss und
          weitere Unterlagen.
        </p>
      </PageHeader>

      <Section tight id="anfrage">
        <div className="mx-auto max-w-3xl">
          {/* Kundenerklärung oben (B28-OBJEKT-01, Briefing S. 13) */}
          <WerOeffnetWas className="mb-6" />

          <Alert tone="info" title="Was Sie hier bekommen und was nicht" className="mb-8">
            <p>
              {process.hint} Preise nennen wir erst, wenn wir die Türsituation kennen: Sie hängen
              von Türanzahl, Medien, Verwaltungsart und Montageumfang ab. Ihre Angaben bleiben bis
              zum Absenden in diesem Browser gespeichert, Sie können also jederzeit unterbrechen. Hochgeladene
              Dateien speichert der Browser nicht: Wählen Sie sie nach einer Unterbrechung bitte neu aus.
            </p>
          </Alert>

          <ZutrittKonfigurator
            hilfe={hilfeAus(settings)}
            vorbelegung={objekt ? { objekt } : undefined}
            retention={{
              floorPlans: settings.retentionDays.floorPlans,
              objectPhotos: settings.retentionDays.projectDocuments,
            }}
          />

          {/* Symbolbild nach dem Formular, damit die Fragen oben bleiben (A-186) */}
          <SeitenMotiv seite={`/${ROUTE}`} className="mt-12" />
        </div>
      </Section>

      <Section tone="muted" tight labelledBy="weiterlesen-titel">
        <SectionHeading id="weiterlesen-titel" title="Passende Seiten" />
        <ul className="mt-8 grid border-t border-border sm:grid-cols-2 sm:gap-x-8">
          {RELATED_LINKS.map((link) => (
            <li key={link.href} className="border-b border-border">
              <Link
                href={link.href}
                className="group flex min-h-touch items-center justify-between gap-4 py-4 text-body font-semibold text-foreground hover:text-accent"
              >
                {link.label}
                <GlyphPfeilRechts
                  size={16}
                  className="shrink-0 text-accent transition-transform duration-quick ease-standard ruhig:transition-none zeiger:group-hover:translate-x-1"
                />
              </Link>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}
