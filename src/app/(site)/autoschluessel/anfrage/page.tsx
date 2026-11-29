import type { Metadata } from 'next';
import Link from 'next/link';
import { getBildstellen, getCollection, getPageContent, getSettings, getVehicleMakes } from '@/lib/data';
import { fotosFuer } from '@/components/ui/bildstelle';
import { seoAdresse } from '@/lib/seo/kanonisch';
import { TutorialHinweis } from '@/components/tutorial/tutorial-hinweis';
import { tutorialVerweiseFuer } from '@/lib/tutorials/hinweise';
import { jahrInBerlin } from '@/lib/berliner-zeit';
import { WORKING_KEYS_OPTIONS } from '@/components/autoschluessel/optionen';
import { werkstattAngaben } from '@/components/vertrauen/werkstatt-zeile';
import { erreichbarkeit } from '@/lib/erreichbarkeit';
import { PageHeader } from '@/components/layout/page-header';
import { Section, SectionHeading } from '@/components/layout/section';
import { GlyphPfeilRechts } from '@/components/visual/glyphen/pfeil-rechts';
import { KATALOG_ADRESSE } from '@/components/autoschluessel/fahrzeug-ziel';
import { Assistent } from './assistent';
import { vorherAusAdresse } from '@/lib/zahlung/neu-buchen';
import { SeitenDaten } from '@/components/seo/seiten-daten';
import { leistungAusAdresse } from './leistung-vorwahl';

const ROUTE = 'autoschluessel/anfrage';

const FALLBACK_TITLE = 'Autoschlüssel anfragen';
/** Suchergebnis-Texte ohne Daten, gleich content/seo.json (FA-SEO-01B). */
const FALLBACK_SEO_TITLE = 'Autoschlüssel kostenlos anfragen';
const FALLBACK_DESCRIPTION =
  'Sie geben Fahrzeug und Schlüssel an und laden Fotos hoch. Die Anfrage ist kostenlos und unverbindlich. '
  + 'Nach der Prüfung buchen Sie Ihren Termin mit Anzahlung.';

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPageContent(ROUTE);
  return {
    title: page?.seo.title ?? FALLBACK_SEO_TITLE,
    description: page?.seo.description ?? FALLBACK_DESCRIPTION,
    ...seoAdresse(page?.seo, { canonical: '/autoschluessel/anfrage' }),
  };
}

/** Ein Suchparameter kann mehrfach vorkommen – dann zählt der erste Wert. */
function first(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? '';
  return value ?? '';
}

/** Verwandte Seiten – ein Ablauf soll nie in einer Sackgasse enden. */
const RELATED_LINKS = [
  {
    href: '/autoschluessel',
    label: 'Bereich Autoschlüssel',
    description: 'Alle Leistungen rund um Fahrzeugschlüssel im Überblick.',
  },
  {
    href: '/autoschluessel/marken',
    label: 'Marken und Modelle',
    description: 'Was bei Ihrem Fahrzeug technisch möglich ist.',
  },
  {
    href: '/ratgeber/autoschluessel-verloren-was-tun',
    label: 'Autoschlüssel verloren: Was jetzt zu tun ist',
    description: 'Die sinnvolle Reihenfolge, wenn kein Schlüssel mehr da ist.',
  },
  {
    href: '/service-und-termin/terminstatus',
    label: 'Terminstatus abrufen',
    description: 'Stand eines bestehenden Vorgangs mit Nummer und E-Mail-Adresse.',
  },
  {
    href: '/rechtliches/datenschutz',
    label: 'Datenschutz',
    description: 'Was mit Ihren Fotos, Unterlagen und Kontaktdaten geschieht.',
  },
];

export default async function AutoschluesselAnfragePage(props: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const [searchParams, page, makes, services, settings, tutorialsFotos, tutorialsSchein, bildstellen] = await Promise.all([
    props.searchParams,
    getPageContent(ROUTE),
    getVehicleMakes(),
    getCollection('carKeyServices'),
    getSettings(),
    tutorialVerweiseFuer('autoschluessel-fotos'),
    tutorialVerweiseFuer('autoschluessel-fahrzeugschein'),
    getBildstellen(),
  ]);

  // Vorbelegung aus ?marke= und ?modell= nur übernehmen, wenn sie zu den
  // gepflegten Fahrzeugdaten passt.
  const wantedMake = first(searchParams.marke);
  const wantedModel = first(searchParams.modell);
  const make = makes.find((entry) => entry.slug === wantedMake) ?? null;
  const model = make?.models.find((entry) => entry.slug === wantedModel) ?? null;
  // ?vorhanden= (etwa aus dem Ratgeber zum Verlust) nur mit einem Wert aus der Auswahl.
  const wantedWorkingKeys = first(searchParams.vorhanden);
  // ?vorher= aus „Termin neu buchen“ (E-120): nur in der Form einer Vorgangsnummer, geprüft wird auf dem Server.
  const vorherigerVorgang = vorherAusAdresse(first(searchParams.vorher));
  const workingKeys =
    WORKING_KEYS_OPTIONS.find((option) => String(option.value) === wantedWorkingKeys)?.value ?? null;

  // ?leistung= aus einer Leistungsseite (Fahrzeugöffnung, Schlüsselverlust): nur eine aktive gepflegte Leistung.
  const aktiveLeistungen = services.filter((entry) => entry.active);
  const serviceId = leistungAusAdresse(first(searchParams.leistung), aktiveLeistungen);

  // Sichtbare Brotkrumen, zugleich Grundlage der Strukturdaten (FA-SEO-01C).
  const crumbs = [
    { href: '/autoschluessel', label: 'Autoschlüssel' },
    { href: '/autoschluessel/anfrage', label: 'Kostenlose Anfrage' },
  ];

  return (
    <>
      <SeitenDaten pfad="/autoschluessel/anfrage" name={page?.headline ?? FALLBACK_TITLE} crumbs={crumbs} />
      <PageHeader
        eyebrow="Kostenlose Anfrage"
        art="arbeit"
        title={page?.headline ?? FALLBACK_TITLE}
        leadClassName="max-sm:hidden"
        lead={
          page?.subline
          ?? 'Sie geben Schritt für Schritt an, welches Fahrzeug und welchen Schlüssel Sie haben. '
            + 'Die Anfrage ist kostenlos und unverbindlich. Nach der Prüfung schicken wir Ihnen den '
            + 'verbindlichen Preis und einen Link, über den Sie Ihren Termin mit Anzahlung buchen.'
        }
        crumbs={crumbs}
      />

      <div className="shell py-8 md:py-12">
        {/* Der KBA-Katalog kommt nicht mit der Seite, die Suche lädt ihn beim ersten Gebrauch nach (G-14, A-047). */}
        <Assistent
          makes={makes}
          katalogAdresse={KATALOG_ADRESSE.pkw}
          services={aktiveLeistungen}
          retentionDays={{
            vehicleRegistration: settings.retentionDays.vehicleRegistration,
            keyPhotos: settings.retentionDays.keyPhotos,
          }}
          currentYear={jahrInBerlin()}
          preselect={{ makeSlug: make?.slug ?? '', modelSlug: model?.slug ?? '', workingKeys, serviceId }}
          werkstatt={werkstattAngaben(settings.company)}
          erreichbarkeit={erreichbarkeit(settings)}
          eigenbereich={settings.booking.ownArea}
          vorherigerVorgang={vorherigerVorgang}
          bildstellen={fotosFuer(bildstellen, [
            'autoschluessel-art-mechanisch',
            'autoschluessel-art-funk',
            'autoschluessel-art-klapp',
            'autoschluessel-smart-key-notschluessel',
            'autoschluessel-art-keyless',
          ])}
          tutorialHinweise={{
            fotos:
              tutorialsFotos.length > 0 ? (
                <TutorialHinweis verweise={tutorialsFotos} variante="verweis" neuesFenster ort="autoschluessel-fotos" />
              ) : undefined,
            fahrzeugschein:
              tutorialsSchein.length > 0 ? (
                <TutorialHinweis verweise={tutorialsSchein} variante="verweis" neuesFenster ort="autoschluessel-fahrzeugschein" />
              ) : undefined,
          }}
        />
      </div>

      <Section tone="muted" tight>
        <SectionHeading
          eyebrow="Weiterführend"
          title="Passende Seiten zu diesem Ablauf"
          lead="Falls Sie vor dem Absenden noch etwas nachlesen möchten."
          className="[&_h2]:text-title [&_h2]:tracking-normal"
        />
        <ul className="mt-8 border-t border-border">
          {RELATED_LINKS.map((link) => (
            <li key={link.href} className="border-b border-border">
              <Link
                href={link.href}
                className="group flex min-h-touch items-center justify-between gap-6 py-6"
              >
                <span className="min-w-0">
                  <span className="block text-title-sm font-semibold text-foreground group-hover:text-primary">
                    {link.label}
                  </span>
                  <span className="mt-1.5 block max-w-measure text-small leading-relaxed text-foreground-muted">
                    {link.description}
                  </span>
                </span>
                <GlyphPfeilRechts
                  size={18}
                  className="shrink-0 text-foreground-muted transition-transform duration-quick ease-standard ruhig:transition-none zeiger:group-hover:translate-x-1 group-hover:text-primary group-focus-visible:text-primary"
                />
              </Link>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}
