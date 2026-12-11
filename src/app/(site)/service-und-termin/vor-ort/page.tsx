import type { Metadata } from 'next';
import Link from 'next/link';

import { getBildstellen, getCities, getRubrik, getSettings } from '@/lib/data';
import { fotoDerStelle, mitFoto } from '@/components/ui/bildstelle';
import { stadtIndexierbar } from '@/lib/rechtliches/indexierung';
import { Alert } from '@/components/ui/alert';
import { ButtonLink } from '@/components/ui/button';
import { Bildrahmen } from '@/components/ui/bildrahmen';
import { PageHeader } from '@/components/layout/page-header';
import { AbschlussBand } from '@/components/leistung/abschluss-band';
import { RubrikAblaufAbschnitt } from '@/components/rubrik/rubrik-ablauf';
import { Section, SectionHeading } from '@/components/layout/section';
import { GlyphPfeilRechts } from '@/components/visual/glyphen/pfeil-rechts';

import { EinsatzFormular } from './einsatz-formular';
import { SeitenDaten } from '@/components/seo/seiten-daten';
import { hilfeAus } from '@/components/forms/hilfe-daten';

export const metadata: Metadata = {
  title: 'Service vor Ort nach Termin',
  description:
    'Welche Arbeiten wir bei Ihnen im Objekt oder am Fahrzeug erledigen und was Sie dafür '
    + 'vorbereiten. Den Einsatz fragen Sie direkt auf dieser Seite an.',
  alternates: { canonical: '/service-und-termin/vor-ort' },
};

const SERVICES = [
  {
    title: 'Autoschlüssel am Fahrzeug',
    body:
      'Zum Programmieren und Anlernen brauchen wir Ihr Fahrzeug. Per Versand geht das nicht. Sie '
      + 'bringen das Fahrzeug zum Termin in unsere Werkstatt in Wetzlar. Ob wir auch zu Ihnen '
      + 'kommen können, prüfen wir im Einzelfall.',
    needs: [
      'Fahrzeug zum Termin in der Werkstatt',
      'Fahrzeugschein im Original',
      'Nachweis, dass Sie über das Fahrzeug verfügen dürfen',
    ],
    href: '/autoschluessel/anfrage',
    cta: 'Termin anfragen',
  },
  {
    title: 'Zylinder- und Schlosstausch',
    body:
      'Wir tauschen Zylinder, Einsteckschlösser, Beschläge und Türzusatzschlösser an Ihrer '
      + 'eingebauten Tür aus.',
    needs: ['Zugang zur Tür', 'Maße oder der ausgebaute Zylinder', 'Platz zum Arbeiten an der Tür'],
    href: '/tuer-und-schliesstechnik',
    cta: 'Zur Tür- und Schließtechnik',
  },
  {
    title: 'Montage von Schließanlagen',
    body:
      'Wir bauen die Zylinder nach Schließplan ein, beschriften die Schlüssel und übergeben Ihnen '
      + 'die Unterlagen.',
    needs: ['Zugang zu allen Türen der Anlage', 'eine verantwortliche Person vor Ort', 'Schließplan'],
    href: '/schliessanlagen/konfigurator',
    cta: 'Projekt erfassen',
  },
  {
    title: 'Elektronische Zutrittslösungen einrichten',
    body: 'Wir montieren die Technik, richten die Benutzerverwaltung ein und zeigen Ihnen die Bedienung.',
    needs: ['Strom und, falls nötig, Netzwerk', 'Liste der Nutzer und Berechtigungen'],
    href: '/elektronische-zutrittsloesungen/konfigurator',
    cta: 'Bedarf erfassen',
  },
  {
    title: 'Sicherheitstechnik installieren',
    body:
      'Wir montieren Kameras, Melder und Kontakte. Dazu richten wir ein, wie und an wen ein Alarm '
      + 'gemeldet wird.',
    needs: ['Zugang zu allen betroffenen Bereichen', 'Internetzugang, falls App-Steuerung gewünscht'],
    href: '/sicherheitstechnik/sicherheitscheck',
    cta: 'Sicherheitscheck starten',
  },
  {
    title: 'Bestandsaufnahme und Beratung',
    body:
      'Wir sehen uns an, was vorhanden ist, und sagen Ihnen, was sinnvoll ist. Darauf baut ein '
      + 'verlässliches Angebot auf.',
    needs: ['Zugang zum Objekt', 'vorhandene Unterlagen, falls verfügbar'],
    href: '/service-und-termin/anfrage',
    cta: 'Anfrage stellen',
  },
];

export default async function VorOrtPage() {
  // Rubrik dieser Seite: Ziel des Übergangs aus der Hub-Kachel (B-35)
  const rubrik = await getRubrik('schluesseldienst-vor-ort');
  const [settings, alleGebiete, fotos] = await Promise.all([getSettings(), getCities(), getBildstellen()]);
  // Wie /standorte: Gebiete mit Platzhaltern versprächen Leistungen, die nicht belegt sind (Erg. Leitfaden §5).
  const cities = alleGebiete.filter(stadtIndexierbar);
  // Foto der Stelle aus dem Global „Bildstellen“ (FA-INHALT-04); ohne Foto zeigt der Rahmen B04 (A-099).
  const montageFoto = fotoDerStelle(mitFoto(
    {
      stelle: 'vor-ort-montage',
      motif: 'Montagesituation: Zylindertausch an einer Wohnungstür',
      ratio: '4/3',
      note: 'Echtes Foto aus einem abgeschlossenen Auftrag, Persönlichkeitsrechte beachten.',
      visual: { generator: 'tuer-schutz', params: { fokus: 'zylinder' } },
    },
    fotos,
  ));

  // Sichtbare Brotkrumen, zugleich Grundlage der Strukturdaten (FA-SEO-01C).
  const crumbs = [
    { href: '/service-und-termin', label: 'Service und Termin' },
    { href: '/service-und-termin/vor-ort', label: 'Service vor Ort nach Termin' },
  ];

  return (
    <>
      <SeitenDaten pfad="/service-und-termin/vor-ort" name="Arbeiten vor Ort und in unserer Werkstatt" crumbs={crumbs} />
      <PageHeader
        rubrik={rubrik}
        bereich="service-und-termin"
        eyebrow="Vor Ort"
        title="Arbeiten vor Ort und in unserer Werkstatt"
        lead="Nicht jede Arbeit geht per Versand. Hier lesen Sie, was vor Ort passiert und was Sie dafür vorbereiten sollten."
        crumbs={crumbs}
        bild={{ bildId: 'L29', ratio: '4/3' }}
        actions={
          <ButtonLink href="#einsatz" size="lg" pfeil className="w-full sm:w-auto">
            Einsatz anfragen
          </ButtonLink>
        }
      />

      {/* Nachweis der Verfügungsberechtigung direkt unter dem Kopf (Regel 9, R13) */}
      <div className="shell pt-8">
        <div data-nachweis="">
          <Alert tone="nachweis" title="Nachweis der Verfügungsberechtigung">
            Vor Arbeiten an Fahrzeugen, Türen und Schließanlagen weisen Sie bitte nach, dass Sie
            über das Objekt verfügen dürfen. Das schützt Sie und uns. Welche Nachweise wir
            benötigen, sagen wir Ihnen bei der Terminbestätigung.
          </Alert>
        </div>
      </div>

      <Section labelledBy="leistungen-titel">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-gutter">
          <div className="lg:col-span-7">
            <SectionHeading id="leistungen-titel" title="Leistungen im Überblick" />

            {/* Stückliste statt Karten: die ganze Zeile ist der Link zum Ablauf */}
            <ol className="mt-12 border-t border-border">
              {SERVICES.map((service) => (
                <li key={service.title} className="group relative border-b border-border">
                  <Link href={service.href} className="absolute inset-0 rounded-karte">
                    <span className="sr-only">
                      {service.title}: {service.cta}
                    </span>
                  </Link>
                  <div className="pointer-events-none py-6">
                    <div>
                      <p className="text-title-sm font-semibold text-foreground transition-colors duration-quick group-hover:text-accent">
                        {service.title}
                      </p>
                      <p className="mt-2 max-w-measure text-small text-foreground-muted">{service.body}</p>
                      <p className="mt-4 text-caption font-semibold text-foreground-muted">
                        Bitte vorbereiten
                      </p>
                      <ul className="mt-2 space-y-1 text-small text-foreground-muted">
                        {service.needs.map((need) => (
                          <li key={need}>· {need}</li>
                        ))}
                      </ul>
                      <span
                        aria-hidden
                        className="mt-4 inline-flex min-h-touch items-center gap-1.5 text-small font-semibold text-accent"
                      >
                        {service.cta}
                        <GlyphPfeilRechts
                          size={16}
                          className="transition-transform duration-quick zeiger:group-hover:translate-x-1"
                        />
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="lg:col-span-5">
            {/* Foto der Stelle `vor-ort-montage` (4:3); bis dahin das Band B04 aus dem Register in 16:9
                (Dokument 12, Nr. 24: „Kopf L29 · Band B04“; A-099). */}
            <Bildrahmen
              foto={montageFoto}
              bildId="B04"
              ratio={montageFoto ? '4/3' : '16/9'}
              sizes="(min-width: 1024px) 503px, 100vw"
            />

            {cities.length > 0 && (
              <div className="mt-12 border-t border-border pt-6">
                <p className="text-caption font-semibold text-foreground-muted">
                  Einsatzgebiete
                </p>
                <p className="mt-2 max-w-measure text-small text-foreground-muted">
                  Auf diesen Seiten finden Sie Werkstatt, Anreise und Leistungen in Ihrer Region.
                  Bestellungen aus dem Shop liefern wir in ganz Deutschland.
                </p>
                <ul className="mt-3 flex flex-wrap gap-x-4">
                  {cities.map((city) => (
                    <li key={city.id}>
                      <Link
                        href={`/standorte/${city.slug}`}
                        className="inline-flex min-h-touch items-center text-small font-semibold text-accent hover:underline"
                      >
                        {city.city}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-8 border-y border-border py-6">
              <p className="text-title-sm font-semibold text-foreground">Terminvorlauf</p>
              <p className="mt-2 max-w-measure text-small text-foreground-muted">
                Termine für Autoschlüssel gibt es in der Regel ab etwa{' '}
                {settings.booking.leadTimeDays} Tagen. So können wir die Teile für Ihr Fahrzeug
                sicher besorgen und vorbereiten.
              </p>
              <ButtonLink href="/autoschluessel/anfrage" className="mt-4" size="sm">
                Termin anfragen
              </ButtonLink>
            </div>
          </div>
        </div>
      </Section>

      {/* Einsatz anfragen: eingebettete Anfrage mit Ort (G-40, Teil Anfrage) */}
      <Section id="einsatz" tone="muted" labelledBy="einsatz-titel">
        <SectionHeading
          id="einsatz-titel"
          title="Einsatz anfragen"
          lead="Sagen Sie uns, wo und was zu tun ist. Wir klären, ob die Werkstatt zu Ihnen kommen kann."
        />
        <div className="mt-8 max-w-3xl">
          <EinsatzFormular hilfe={hilfeAus(settings)} />
        </div>
      </Section>

      {/* Ablauf aus den Rubrikdaten (G-10, G-11) */}
      <RubrikAblaufAbschnitt rubrik={rubrik} titel="Vom Anliegen zum Termin" />

      <AbschlussBand settings={settings} anfrage={{ href: '#einsatz', label: 'Einsatz anfragen' }} />
    </>
  );
}
