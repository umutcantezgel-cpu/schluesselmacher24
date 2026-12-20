import type { Metadata } from 'next';
import { AllgemeinerAnfrageKontext } from '@/components/kundenservice/anfrage-kontext';
import Link from 'next/link';

import { getBildstellen, getSettings } from '@/lib/data';
import { mitFoto, fotoDerStelle } from '@/components/ui/bildstelle';
import { enthaeltPlatzhalter } from '@/lib/platzhalter';
import { anbieterZeilen, standort } from '@/lib/rechtliches/firma';
import { telefonLink } from '@/lib/telefon';
import { Erreichbarkeit } from '@/components/vertrauen/erreichbarkeit';
import { erreichbarkeit } from '@/lib/erreichbarkeit';
import { Alert } from '@/components/ui/alert';
import { ButtonLink } from '@/components/ui/button';
import { Bildrahmen } from '@/components/ui/bildrahmen';
import { PageHeader } from '@/components/layout/page-header';
import { Section, SectionHeading } from '@/components/layout/section';
import { GlyphInfo } from '@/components/visual/glyphen/info';
import { GlyphMail } from '@/components/visual/glyphen/mail';
import { GlyphOrt } from '@/components/visual/glyphen/ort';
import { GlyphTelefon } from '@/components/visual/glyphen/telefon';

import { KontaktFormular } from './kontakt-formular';
import { KONTAKT_TITEL, kontaktBeschreibung } from './suchtexte';
import { SeitenDaten } from '@/components/seo/seiten-daten';
import { hilfeAus } from '@/components/forms/hilfe-daten';

export async function generateMetadata(): Promise<Metadata> {
  // Erreichbarkeit aus denselben Einstellungen wie der Abschnitt „Erreichbarkeit“ (FA-23, R1, R9).
  const settings = await getSettings();
  return {
    title: KONTAKT_TITEL,
    description: kontaktBeschreibung(settings),
    alternates: { canonical: '/service-und-termin/kontakt' },
  };
}

/** Hinweis zur Anfahrt aus der Redaktion. Solange er einen Platzhalter enthält, bleibt er ungezeigt. */
const ANFAHRT_HINWEIS =
  '[Platzhalter: Hinweise zur Anfahrt, zu Parkmöglichkeiten und zur Erreichbarkeit mit öffentlichen Verkehrsmitteln eintragen. Eine eingebettete Karte eines externen Anbieters ist erst nach Einwilligung zulässig und muss über die Cookie-Einstellungen gesteuert werden.]';

export default async function KontaktPage() {
  const [settings, fotos] = await Promise.all([getSettings(), getBildstellen()]);
  const { company } = settings;
  const anbieter = anbieterZeilen(company).filter((zeile) => zeile !== company.country);
  const telefonHref = telefonLink(company.phone);
  const werkstatt = standort(company);
  // Fotos des Betriebs liefert nur der Inhaber (R4). Ohne sie entfällt die Spalte ganz: Zwei leere Platzhalter
  // füllten am Telefon einen ganzen Bildschirm (A-177).
  const betriebsfotos = [
    mitFoto(
      {
        stelle: 'kontakt-eingang',
        motif: 'Foto des Betriebs: Eingang und Fassade mit Hausnummer',
        ratio: '4/3',
        note: 'Hilft Kundinnen und Kunden beim Wiederfinden vor Ort.',
      },
      fotos,
    ),
    mitFoto(
      {
        stelle: 'kontakt-anfahrt',
        motif: 'Anfahrtsskizze: Lage, Parkmöglichkeiten und nächste Haltestelle',
        ratio: '4/3',
        note: 'Einfache Zeichnung oder Kartenausschnitt mit geklärten Nutzungsrechten.',
      },
      fotos,
    ),
  ]
    .map(fotoDerStelle)
    .filter((foto) => foto !== undefined);
  const anfahrtHinweis = enthaeltPlatzhalter(ANFAHRT_HINWEIS) ? undefined : ANFAHRT_HINWEIS;

  // Sichtbare Brotkrumen, zugleich Grundlage der Strukturdaten (FA-SEO-01C).
  const crumbs = [
    { href: '/service-und-termin', label: 'Service und Termin' },
    { href: '/service-und-termin/kontakt', label: 'Kontakt' },
  ];

  return (
    <>
      {/* Kopf: Fach-Icon als Anker und Ziel des Seitenwechsels (B-13) */}
      <SeitenDaten pfad="/service-und-termin/kontakt" name="So erreichen Sie uns" crumbs={crumbs} />
      <PageHeader
        pixelwand
        bereich="service-und-termin"
        title="So erreichen Sie uns"
        lead="Hier finden Sie Anschrift, Telefon und E-Mail. Für einen Auftrag nutzen Sie am besten den passenden Ablauf, dort fragen wir gleich alles Nötige ab."
        crumbs={crumbs}
        actions={<ButtonLink href="/service-und-termin/anfrage">Anfrage stellen</ButtonLink>}
      />

      <Section labelledBy="kontakt-anschrift">
        {/* Redaktionshinweis nur im Entwicklungsmodus (D-016), wie im Fuß */}
        {company.isPlaceholder && process.env.NODE_ENV !== 'production' && (
          <Alert tone="warning" title="Kontaktdaten noch nicht hinterlegt" className="mb-8">
            Anschrift, Telefonnummer und E-Mail-Adresse sind derzeit Platzhalter. Sie werden im
            Backend unter „Einstellungen“ gepflegt und müssen vor dem Livegang ersetzt werden.
          </Alert>
        )}

        <div className="grid gap-10 lg:grid-cols-12 lg:gap-gutter">
          <div className="lg:col-span-7">
            <SectionHeading id="kontakt-anschrift" title="Anschrift und Kontakt" />

            {company.isPlaceholder ? (
              /* Ohne hinterlegte Daten keine Anschrift, kein tel:- oder mailto:-Link mit Platzhalter */
              <p className="mt-6 flex max-w-measure gap-3 text-small text-foreground-muted">
                <GlyphInfo size={18} className="mt-0.5 shrink-0 text-accent" />
                <span>
                  Anschrift, Telefon und E-Mail sind noch nicht hinterlegt. Für Ihr Anliegen stellen Sie
                  bitte eine{' '}
                  <Link href="/service-und-termin/anfrage" className="font-semibold underline">
                    Anfrage
                  </Link>
                  .
                </span>
              </p>
            ) : (
              <dl className="mt-6 border-t border-border">
                <div className="border-b border-border py-5">
                  <dt className="flex items-center gap-4 text-caption font-semibold text-foreground-muted">
                    <GlyphOrt size={20} className="shrink-0 text-accent" />
                    <span className="min-w-0">{werkstatt ? 'Firmensitz' : 'Anschrift'}</span>
                  </dt>
                  <dd className="mt-2 pl-9 text-body text-foreground">
                    {anbieter.map((zeile, index) => (
                      <span key={zeile}>
                        {index > 0 && <br />}
                        {zeile}
                      </span>
                    ))}
                  </dd>
                </div>

                {werkstatt && (
                  <div className="border-b border-border py-5">
                    <dt className="flex items-center gap-4 text-caption font-semibold text-foreground-muted">
                      <GlyphOrt size={20} className="shrink-0 text-accent" />
                      <span className="min-w-0">{werkstatt.label}</span>
                    </dt>
                    <dd className="mt-2 pl-9 text-body text-foreground">
                      {werkstatt.street}
                      <br />
                      {werkstatt.postalCode} {werkstatt.city}
                    </dd>
                  </div>
                )}

                <div className="border-b border-border py-5">
                  <dt className="flex items-center gap-4 text-caption font-semibold text-foreground-muted">
                    <GlyphTelefon size={20} className="shrink-0 text-accent" />
                    <span className="min-w-0">Telefon</span>
                  </dt>
                  <dd className="mt-2 pl-9 tabular-nums text-body text-foreground">
                    {telefonHref ? (
                      <a
                        href={telefonHref}
                        className="inline-flex min-h-touch items-center hover:text-accent hover:underline"
                      >
                        {company.phone}
                      </a>
                    ) : (
                      company.phone
                    )}
                  </dd>
                </div>

                <div className="border-b border-border py-5">
                  <dt className="flex items-center gap-4 text-caption font-semibold text-foreground-muted">
                    <GlyphMail size={20} className="shrink-0 text-accent" />
                    <span className="min-w-0">E-Mail</span>
                  </dt>
                  <dd className="mt-2 pl-9 break-words text-body text-foreground">
                    <a
                      href={`mailto:${company.email}`}
                      className="inline-flex min-h-touch items-center hover:text-accent hover:underline"
                    >
                      {company.email}
                    </a>
                  </dd>
                </div>
              </dl>
            )}

            <h3 className="mt-12 text-title-sm font-semibold text-foreground">Erreichbarkeit</h3>
            <Erreichbarkeit angabe={erreichbarkeit(settings)} groesse="gross" className="mt-6 border-t border-border pt-6" />

            <Alert tone="info" className="mt-8">
              Einen Termin für Ihr Fahrzeug buchen Sie über den{' '}
              <Link href="/autoschluessel/anfrage" className="font-semibold underline">
                Autoschlüssel-Ablauf
              </Link>
              . Für Arbeiten an Türen und Schließanlagen stellen Sie bitte eine{' '}
              <Link href="/service-und-termin/anfrage" className="font-semibold underline">
                allgemeine Anfrage
              </Link>
              .
            </Alert>
          </div>

          {(betriebsfotos.length > 0 || anfahrtHinweis) && (
            <div className="space-y-4 lg:col-span-5">
              {betriebsfotos.map((foto) => (
                <Bildrahmen key={foto.url} foto={foto} ratio="4/3" sizes="(min-width: 1024px) 40vw, 100vw" />
              ))}
              {anfahrtHinweis && <p className="text-small text-foreground-muted">{anfahrtHinweis}</p>}
            </div>
          )}
        </div>
      </Section>

      <Section tone="muted" labelledBy="kontakt-nachricht">
        <SectionHeading
          id="kontakt-nachricht"
          title="Nachricht schreiben"
          lead="Schreiben Sie uns eine kurze Frage, gern mit Foto. Wir antworten auf dem Weg, den Sie wählen."
        />
        <p className="mt-4 max-w-measure text-small text-foreground-muted">
          Ausführliche Anliegen mit allen Angaben schicken Sie über die{' '}
          <Link href="/service-und-termin/anfrage" className="font-semibold underline">
            Anfrage
          </Link>
          .
        </p>
        <div className="mt-8 max-w-3xl">
          <KontaktFormular hilfe={hilfeAus(settings)} />
        </div>
      </Section>

      <AllgemeinerAnfrageKontext />
    </>
  );
}
