import type { Metadata } from 'next';
import Link from 'next/link';

import { getBildstellen, getCities, getSettings } from '@/lib/data';
import { mitFoto } from '@/components/ui/bildstelle';
import { standort } from '@/lib/rechtliches/firma';
import { stadtIndexierbar } from '@/lib/rechtliches/indexierung';
import { stadtHub } from '@/lib/lokal/staedte';
import { landAnker } from '@/lib/lokal/grossstaedte';
import { PageHeader } from '@/components/layout/page-header';
import { Section, SectionHeading } from '@/components/layout/section';
import { AbschlussBand } from '@/components/leistung/abschluss-band';
import { Alert } from '@/components/ui/alert';
import { GlyphOrt } from '@/components/visual/glyphen/ort';
import { GlyphPfeilRechts } from '@/components/visual/glyphen/pfeil-rechts';
import { SeitenDaten } from '@/components/seo/seiten-daten';
import type { CityPage } from '@/lib/types';

import { Quellenvermerk } from './quellenvermerk';

/**
 * Nur indexierbare Einsatzgebiete erscheinen (eigener Text und Leistungsweg, FA-09-05), sonst versprächen sie
 * Leistungen, die nicht belegt sind. Reihenfolge nach der Priorität des Inhabers, dann Name (getCities, FA-09-04).
 */
async function sichtbareGebiete() {
  return (await getCities()).filter(stadtIndexierbar);
}

/**
 * Großstadt-Hubs ohne Freigabe für Suchmaschinen (ML-010): eigene Liste, damit die Seiten über die Navigation
 * erreichbar sind. Sie sagen ausdrücklich, dass es dort keine Einsätze vor Ort gibt (R9). Mit der Freigabe
 * wandert ein Hub in die Liste der Einsatzgebiete.
 */
async function grossstadtHubs() {
  return (await getCities())
    .filter((city) => stadtHub(city.slug) !== null && !stadtIndexierbar(city))
    .sort((a, b) => a.city.localeCompare(b.city, 'de'));
}

/** Großstädte nach Bundesland, Länder alphabetisch, je mit Anker für die Sprungmarken (L-063). */
function nachLand(staedte: readonly CityPage[]) {
  const laender = [...new Set(staedte.map((city) => city.state))].sort((a, b) => a.localeCompare(b, 'de'));
  return laender.map((land) => ({ land, anker: landAnker(land), staedte: staedte.filter((city) => city.state === land) }));
}

/**
 * Stückliste mit Haarlinien: die ganze Zeile ist der Link. `ohneZusatz` für die Großstädte: Bundesland und Angebot
 * nennen dort Zwischentitel und Abschnitt einmal für alle.
 */
function GebietZeile({ city, ohneZusatz = false }: { city: CityPage; ohneZusatz?: boolean }) {
  const angebot =
    city.onSiteRadiusKm > 0 ? (
      <>
        Einsatzradius etwa <span className="whitespace-nowrap tabular-nums text-foreground">{city.onSiteRadiusKm} km</span>
      </>
    ) : stadtHub(city.slug) ? (
      // Großstadt-Hubs sagen ausdrücklich, dass es dort keine Einsätze vor Ort gibt (R9).
      'Versand, keine Einsätze vor Ort'
    ) : (
      'Einsätze vor Ort nach Prüfung'
    );
  return (
    <li className="border-b border-border">
      <Link
        href={`/standorte/${city.slug}`}
        className="group flex min-h-touch-lg items-center gap-4 py-5 transition-colors duration-quick sm:gap-6 sm:py-6"
      >
        <GlyphOrt size={24} className="shrink-0 text-accent" />
        <span className="min-w-0 flex-1">
          <span className="block text-title-sm font-semibold text-foreground transition-colors duration-quick group-hover:text-accent">
            {city.city}
          </span>
          {!ohneZusatz && (
            <span className="mt-1 block text-small text-foreground-muted">
              {city.state} · {angebot}
            </span>
          )}
        </span>
        <GlyphPfeilRechts
          size={18}
          className="shrink-0 text-foreground-muted transition-transform duration-quick group-hover:translate-x-1"
        />
      </Link>
    </li>
  );
}

export async function generateMetadata(): Promise<Metadata> {
  const gebiete = await sichtbareGebiete();
  return {
    title: 'Einsatzgebiete',
    description:
      'Schlüssel nach Code und gleichschließende Zylinder versenden wir innerhalb Deutschlands. '
      + 'Hier finden Sie unsere Werkstatt und unsere Einsatzgebiete.',
    alternates: { canonical: '/standorte' },
    // Ohne fertig gepflegtes Gebiet hat die Seite keinen eigenen Inhalt für Suchmaschinen.
    ...(gebiete.length === 0 ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function StandortePage() {
  const [cities, hubs, settings, fotos] = await Promise.all([sichtbareGebiete(), grossstadtHubs(), getSettings(), getBildstellen()]);
  const werkstatt = standort(settings.company);
  const hubLaender = nachLand(hubs);

  // Sichtbare Brotkrumen, zugleich Grundlage der Strukturdaten (FA-SEO-01C).
  const crumbs = [{ href: '/standorte', label: 'Einsatzgebiete' }];

  // Ein vom Betrieb hochgeladenes Foto der Kopf-Bildstelle füllt den dunklen Kopf (vor dem Bild der Hero-Familie).
  const kopfFoto = mitFoto({ stelle: 'standorte-kopf', motif: 'Einsatzgebiete: Anfrage, Termin und Einsatz vor Ort', ratio: '16/9' }, fotos).bild;

  return (
    <>
      <SeitenDaten pfad="/standorte" name={cities.length > 0 ? 'Vor Ort und deutschlandweit' : 'Werkstatt und Versand'} crumbs={crumbs} />
      <PageHeader
        art="themenwelt"
        bild={{ foto: kopfFoto }}
        eyebrow="Einsatzgebiete"
        title={cities.length > 0 ? 'Vor Ort und deutschlandweit' : 'Werkstatt und Versand'}
        lead={
          cities.length > 0
            ? 'Schlüssel nach Code und gleichschließende Zylinder versenden wir innerhalb Deutschlands. Was wir in den aufgeführten Orten anbieten, steht auf der jeweiligen Seite.'
            : 'Schlüssel nach Code und gleichschließende Zylinder versenden wir innerhalb Deutschlands. Vor-Ort-Leistungen stimmen wir im Einzelfall mit Ihnen ab.'
        }
        crumbs={crumbs}
      />

      <Section labelledBy={cities.length > 0 ? 'regionen-titel' : undefined}>
        {werkstatt && (
          <p className="mb-10 flex max-w-measure items-start gap-3 text-body text-foreground-muted">
            <GlyphOrt size={20} className="mt-1 shrink-0 text-accent" />
            <span>
              <span className="font-semibold text-foreground">{werkstatt.label}:</span> {werkstatt.street},{' '}
              {werkstatt.postalCode} {werkstatt.city}
            </span>
          </p>
        )}

        {cities.length > 0 && (
          <>
            <SectionHeading
              id="regionen-titel"
              title="Regionen"
              lead="Jeder Ort hat eigene Angaben zu Werkstatt, Anreise und angebotenen Leistungen."
            />

            {/* Stückliste mit Haarlinien: die ganze Zeile ist der Link. Mobil eine Spalte, ab 768 px zwei. */}
            <ul className="mt-10 border-t border-border md:grid md:grid-cols-2 md:gap-x-gutter">
              {cities.map((city) => (
                <GebietZeile key={city.id} city={city} />
              ))}
            </ul>
          </>
        )}

        <Alert
          tone="info"
          title={cities.length > 0 ? 'Ihre Region ist nicht dabei?' : 'Vor-Ort-Leistungen'}
          className={cities.length > 0 ? 'mt-10' : undefined}
        >
          Bestellungen aus dem Shop liefern wir innerhalb Deutschlands. Für Vor-Ort-Leistungen
          {cities.length > 0 ? ' außerhalb der aufgeführten Gebiete' : ''} stellen Sie bitte eine{' '}
          <Link href="/service-und-termin/anfrage" className="font-semibold underline">
            allgemeine Anfrage
          </Link>{' '}
          — wir sagen Ihnen, was möglich ist.
        </Alert>

        {hubs.length === 0 && (
          <div className="mt-10">
            <Quellenvermerk />
          </div>
        )}
      </Section>

      {hubs.length > 0 && (
        <Section labelledBy="grossstaedte-titel" tone="muted">
          <SectionHeading
            id="grossstaedte-titel"
            title="Großstädte"
            lead="Für jede dieser Städte erklärt eine eigene Seite mit Quellen, was dort für Schlüssel, Zylinder und Schließanlagen gilt. Einsätze vor Ort bieten wir dort nicht an. Schlüssel und Zylinder kommen per Paket aus unserer Werkstatt."
          />
          {/* Sprungmarken zu den Bundesländern. */}
          <nav aria-label="Bundesländer" className="mt-8">
            <ul className="flex flex-wrap gap-x-5">
              {hubLaender.map(({ land, anker }) => (
                <li key={anker}>
                  <a href={`#${anker}`} className="inline-flex min-h-touch items-center text-small font-semibold text-foreground underline underline-offset-[3px] hover:text-accent">
                    {land}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          {hubLaender.map(({ land, anker, staedte }) => (
            <section key={anker} aria-labelledby={anker} className="mt-10">
              <h3 id={anker} className="text-title-sm font-semibold text-foreground">
                {land}
              </h3>
              <ul className="mt-3 border-t border-border md:grid md:grid-cols-2 md:gap-x-gutter lg:grid-cols-3">
                {staedte.map((city) => (
                  <GebietZeile key={city.id} city={city} ohneZusatz />
                ))}
              </ul>
            </section>
          ))}
          <div className="mt-10">
            <Quellenvermerk />
          </div>
        </Section>
      )}

      <AbschlussBand settings={settings} anfrage={{ href: '/service-und-termin/anfrage', label: 'Allgemeine Anfrage' }} />
    </>
  );
}
