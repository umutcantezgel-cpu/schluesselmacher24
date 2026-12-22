import type { Metadata } from 'next';
import Link from 'next/link';

import { getBildstellen, getCollection, getPageContent, getSettings } from '@/lib/data';
import { fotosFuer } from '@/components/ui/bildstelle';
import { seoAdresse } from '@/lib/seo/kanonisch';
import { PROCESS_LABELS } from '@/lib/navigation';
import { bauformenAusKatalog, lieferprofilAus, objektartAusAdresse } from '@/lib/projektanfrage/schliessanlage';
import { kartenLink } from '@/lib/kartenlink';
import { sitzZeilen } from '@/lib/rechtliches/firma';
import { PageHeader } from '@/components/layout/page-header';
import { Section, SectionHeading } from '@/components/layout/section';
import { MusterAnlage } from '@/components/schliessanlagen/muster-anlage';
import { GlyphPfeilRechts } from '@/components/visual/glyphen/pfeil-rechts';
import { GlyphPlus } from '@/components/visual/glyphen/plus';
import { SeitenMotiv } from '@/components/ui/motivbild';
import { ProjektKonfigurator } from './projekt-konfigurator';
import { SeitenDaten } from '@/components/seo/seiten-daten';
import { hilfeAus } from '@/components/forms/hilfe-daten';

const ROUTE = 'schliessanlagen/konfigurator';

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPageContent(ROUTE);
  return {
    title: page?.seo.title ?? 'Schließanlage: Projekt erfassen',
    description:
      page?.seo.description
      ?? 'Sie beschreiben Ihr Objekt, Ihre Nutzer und Ihre Türen Schritt für Schritt. Am Ende sehen Sie '
        + 'eine Zusammenfassung, die wir als Projektbericht übernehmen.',
    ...seoAdresse(page?.seo, { canonical: '/schliessanlagen/konfigurator' }),
  };
}

export default async function SchliessanlagenKonfiguratorPage(props: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const [page, catalog, alleFotos, settings, suche] = await Promise.all([
    getPageContent(ROUTE),
    getCollection('cylinderCatalog'),
    getBildstellen(),
    getSettings(),
    props.searchParams,
  ]);
  const karte = kartenLink(settings.company);
  // Objektart aus dem Link der Branchenseiten (M4); nur bekannte Kennungen.
  const objektart = objektartAusAdresse(suche.objekt);
  // Nur die Fotos der vier Infokästen mit Zeichnung (FA-INHALT-04), nicht alle Bildstellen.
  const fotos = fotosFuer(alleFotos, [
    'schliessanlagen-schliessstellen',
    'schliessanlagen-konfigurator-rechte',
    'schliessanlagen-sicherungskarte',
    'schliessanlagen-konfigurator-hauptschluessel',
  ]);

  const process = PROCESS_LABELS.projektkonfigurator;

  // Sichtbare Brotkrumen, zugleich Grundlage der Strukturdaten (FA-SEO-01C).
  const crumbs = [
    { href: '/schliessanlagen', label: 'Schließanlagen' },
    { href: '/schliessanlagen/konfigurator', label: 'Projektkonfigurator' },
  ];

  return (
    <>
      <SeitenDaten pfad="/schliessanlagen/konfigurator" name={page?.headline ?? 'Projektkonfigurator Schließanlage'} crumbs={crumbs} />
      <PageHeader
        eyebrow={process.label}
        bereich="schliessanlagen"
        art="arbeit"
        title={page?.headline ?? 'Projektkonfigurator Schließanlage'}
        lead={
          page?.subline
          ?? 'Schritt für Schritt zum Angebot. Ihr Zwischenstand bleibt in diesem Browser erhalten.'
        }
        crumbs={crumbs}
      />

      <Section tight>
        {/* Zugeklappt, damit das Werkzeug oben bleibt (REQ-38) */}
        <details className="group mb-8 border-y border-border">
          <summary className="flex min-h-touch cursor-pointer list-none items-center justify-between gap-4 py-3 text-body font-semibold text-foreground [&::-webkit-details-marker]:hidden">
            Beispiel ansehen: So sieht ein Schließplan aus
            <GlyphPlus size={20} className="shrink-0 text-accent group-open:rotate-45" />
          </summary>
          <div className="pb-6">
            <MusterAnlage kompakt />
          </div>
        </details>
        <ProjektKonfigurator
          hilfe={hilfeAus(settings)}
          doorTypes={bauformenAusKatalog(catalog)}
          measuringInfo={catalog.measuringInfo}
          bildstellen={fotos}
          vorbelegung={objektart ? { objektart } : undefined}
          anfahrt={karte ? { zeilen: sitzZeilen(settings.company), href: karte } : undefined}
          lieferprofil={lieferprofilAus(settings.keyProfile)}
        />
      </Section>

      <Section tone="muted" tight labelledBy="noch-unsicher">
        <SectionHeading id="noch-unsicher" title="Noch unsicher?" />
        <SeitenMotiv seite="/schliessanlagen/konfigurator" className="mt-8" />
        <ul className="mt-8 grid border-t border-border md:grid-cols-2">
          {[
            {
              href: '/schliessanlagen/schliessplan-vorlage.pdf',
              label: 'Schließplan zum Ausfüllen (PDF)',
              body: 'Zum Ausdrucken oder Ausfüllen am Bildschirm.',
            },
            {
              href: '/schliessanlagen#systeme',
              label: 'Systeme im Vergleich',
              body: 'Hauptschlüsselanlage, Generalhauptschlüsselanlage und erweiterbare Anlage.',
            },
            {
              href: '/gleichschliessende-zylinder',
              label: 'Nur wenige Türen?',
              body: 'Dann genügt meist eine Gleichschließung — direkt konfigurierbar.',
            },
            {
              href: '/elektronische-zutrittsloesungen',
              label: 'Lieber elektronisch?',
              body: 'Rechte ändern, ohne Zylinder zu tauschen.',
            },
            {
              href: '/ratgeber/welche-schliessanlage-passt',
              label: 'Entscheidungshilfe',
              body: 'Welche Anlage zu welchem Objekt passt.',
            },
            {
              href: '/tuer-und-schliesstechnik',
              label: 'Tür- und Schließtechnik',
              body: 'Wenn zuerst die Tür selbst instand gesetzt werden muss.',
            },
            {
              href: '/service-und-termin/kontakt',
              label: 'Kontakt',
              body: 'Wenn Sie eine Frage vorab klären möchten.',
            },
          ].map((link) => {
            // Das PDF ist eine Datei, keine Seite: einfacher Link ohne Vorladen und Seitenwechsel.
            const Ziel = link.href.endsWith('.pdf') ? 'a' : Link;
            return (
              <li key={link.href} className="border-b border-border md:pr-10">
                <Ziel
                  href={link.href}
                  className="group flex min-h-touch items-start justify-between gap-6 py-6 focus-visible:rounded-feld focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <span className="min-w-0">
                    <span className="block text-body font-semibold text-foreground transition-colors duration-quick group-hover:text-accent">
                      {link.label}
                    </span>
                    <span className="mt-2 block max-w-measure text-small text-foreground-muted">
                      {link.body}
                    </span>
                  </span>
                  <GlyphPfeilRechts
                    size={18}
                    className="mt-1 shrink-0 text-accent transition-transform duration-quick ease-standard ruhig:transition-none zeiger:group-hover:translate-x-1"
                  />
                </Ziel>
              </li>
            );
          })}
        </ul>
      </Section>
    </>
  );
}
