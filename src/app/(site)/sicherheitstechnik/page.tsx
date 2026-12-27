import type { Metadata } from 'next';
import Link from 'next/link';

import { getBildstellen, getPageContent, getRubrik, getServicePages, getSettings } from '@/lib/data';
import { fotoDerStelle, mitFoto } from '@/components/ui/bildstelle';
import { seoAdresse } from '@/lib/seo/kanonisch';
import { PROCESS_LABELS } from '@/lib/navigation';
import { AbschlussBand } from '@/components/leistung/abschluss-band';
import { ButtonLink } from '@/components/ui/button';
import { Bildkarte } from '@/components/ui/bildkarte';
import { PfeilLink } from '@/components/ui/pfeil-link';
import { Wischleiste } from '@/components/ui/wischleiste';
import { Bildrahmen } from '@/components/ui/bildrahmen';
import { PageHeader } from '@/components/layout/page-header';
import { RubrikAblauf } from '@/components/rubrik/rubrik-ablauf';
import { Section, SectionHeading, wechselndeFlaechen } from '@/components/layout/section';
import { ZylinderKaufAbschnitt, kaufkarten, ladeKaufdaten, type Zylinderkaufweg } from '@/components/shop/zylinder-kauf-abschnitt';
import { JsonLd, pageGraphSchema } from '@/components/seo/json-ld';
import { gegenrichtung } from '@/components/seo/verweise';
import { GlyphInfo } from '@/components/visual/glyphen/info';
import { GlyphPfeilRechts } from '@/components/visual/glyphen/pfeil-rechts';

import { HINWEIS_TON_UND_AUFZEICHNUNG } from './rechtshinweis-ton';

const ROUTE = 'sicherheitstechnik';

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPageContent(ROUTE);
  return {
    title: page?.seo.title ?? 'Sicherheitstechnik gegen Einbruch',
    description:
      page?.seo.description
      ?? 'Einbruchschutz, Überwachung und Alarmierung: Mechanik hält auf, Meldetechnik erkennt, '
        + 'Alarmierung informiert. Wir planen die Bereiche gemeinsam statt einzeln.',
    ...seoAdresse(page?.seo, { canonical: `/${ROUTE}` }),
  };
}

/** Bildstelle je Leistung für die Kachel (Kennung aus der Bildstellenliste). */
const KACHELBILD: Record<string, string> = {
  videoueberwachung: 'L40',
  alarmtechnik: 'L41',
  aussenhautsicherung: 'L42',
  'mechanischer-schutz': 'L43',
  'smarte-funktionen': 'L44',
  'kombinierte-konzepte': 'L46',
};

/** Abschnitt 04: Grundlage und Einstieg, mit denselben Texten wie bisher in den Karten. */
const WEITER = [
  {
    etikett: 'Grundschutz zuerst',
    titel: 'Tür- und Schließtechnik',
    text: 'Zylinder, Schlösser, Beschläge und Zusatzsicherungen sind die Grundlage. Erst darauf setzen wir Melde- und Alarmtechnik auf.',
    href: '/tuer-und-schliesstechnik',
    link: 'Zur Tür- und Schließtechnik',
  },
] as const;

/** Der Sicherheitscheck als große Bildkarte C06 unter den Bereichen (Dokument 09, Abschnitt 3.12). */
const CHECK = {
  etikett: 'Bestandsaufnahme',
  titel: 'Sicherheitscheck',
  text: 'Zehn Schritte zu Objekt, Zugängen, vorhandener Technik, Schwerpunkten und Unterlagen. Ihr Zwischenstand bleibt erhalten.',
  href: `/${ROUTE}/sicherheitscheck`,
  link: 'Sicherheitscheck starten',
} as const;

/**
 * Kaufweg der Übersicht (A-119, L-01): Der Grundsatz „Mechanik hält auf“ nennt Zylinder als Grundschutz. Darum die
 * gleichschließenden Zylinder mit dem wählbaren Aufbohr- und Ziehschutz, wie auf den Unterseiten Mechanischer Schutz
 * und Außenhautsicherung. Kein BKS PZ 88: Er kommt ohne Sicherungskarte und wird nicht als Sicherheitszylinder
 * beworben (R4, wie in [slug]/page.tsx).
 */
const KAUFWEGE: readonly Zylinderkaufweg[] = ['gz'];

/** Der Grundsatz, nach dem wir die Bereiche zusammenstellen. */
const PRINCIPLE = [
  {
    term: 'Mechanik hält auf',
    body:
      'Zylinder, Schlösser, Beschläge und Zusatzsicherungen kosten einen Einbrecher Zeit und Kraft. '
      + 'Ohne diesen Grundschutz meldet die Elektronik nur, dass schon etwas passiert ist.',
    href: '/tuer-und-schliesstechnik',
    linkLabel: 'Zur Tür- und Schließtechnik',
  },
  {
    term: 'Meldetechnik erkennt',
    body:
      'Melder, Kontakte und Kameras erkennen, wenn an der Tür, am Fenster, an der Scheibe oder '
      + 'im Raum etwas geschieht.',
    href: `/${ROUTE}/alarmtechnik`,
    linkLabel: 'Zur Alarmtechnik',
  },
  {
    term: 'Alarmierung informiert',
    body:
      'Signalgeber und Benachrichtigungen erreichen die Person, die reagieren kann. '
      + 'Wer benachrichtigt wird, legen Sie mit uns vorab fest.',
    href: `/${ROUTE}/kombinierte-konzepte`,
    linkLabel: 'Zu kombinierten Konzepten',
  },
];

export default async function SicherheitstechnikPage() {
  // Rubrik dieser Seite: Ziel des Übergangs aus der Hub-Kachel (B-35)
  const rubrik = await getRubrik('sicherheitstechnik');
  const [page, services, fotos, settings, kaufDaten] = await Promise.all([
    getPageContent(ROUTE),
    getServicePages(ROUTE),
    getBildstellen(),
    getSettings(),
    ladeKaufdaten(),
  ]);

  const process = PROCESS_LABELS['gefuehrte-anfrage'];
  /* Verweise der Redaktion ohne die Ziele, die Abschnitt 04 schon zeigt, dazu die Gegenrichtung der
     Verweisliste (Ratgeber und veröffentlichte Ortsseiten, die hierher verweisen; FA-SEO-01C). */
  const gezeigt = [...WEITER, CHECK];
  const redaktion = (page?.seo.internalLinks ?? []).filter(
    (link) => !gezeigt.some((eintrag) => eintrag.href === link.href),
  );
  const weitereLinks = [
    ...redaktion,
    ...(await gegenrichtung(`/${ROUTE}`, { ausser: [...gezeigt, ...redaktion].map((link) => link.href) })),
  ];

  // Flächen wechseln (Dokument 09, Abschnitt 2.2): Einordnung weiß, Bereiche grau, Recht weiß; danach abwechselnd in
  // der Folge, in der Kaufen und Passende Seiten wirklich erscheinen (A-118, A-119).
  const zeigtKauf = kaufDaten.zeigen && kaufkarten(KAUFWEGE, kaufDaten).length > 0;
  const [toneKauf, toneWeiter] = wechselndeFlaechen([zeigtKauf, true], 'default');

  return (
    <>
      <JsonLd
        data={pageGraphSchema({
          path: `/${ROUTE}`,
          name: page?.headline ?? 'Sicherheitstechnik',
          service: { name: page?.headline ?? 'Sicherheitstechnik', description: page?.subline },
          description: page?.seo.description,
          crumbs: [{ href: `/${ROUTE}`, label: 'Sicherheitstechnik' }],
        })}
      />

      <PageHeader
        art="themenwelt"
        rubrik={rubrik}
        bereich="sicherheitstechnik"
        eyebrow="Leistungsbereich"
        title={page?.headline ?? 'Sicherheitstechnik'}
        lead={page?.subline}
        crumbs={[{ href: `/${ROUTE}`, label: 'Sicherheitstechnik' }]}
        bild={{ bildId: 'DE-H6' }}
        bildAuftritt="iris"
        actions={
          <ButtonLink href={`/${ROUTE}/sicherheitscheck`} size="lg" pfeil className="w-full sm:w-auto">
            Sicherheitscheck starten
          </ButtonLink>
        }
      />

      {/* Grundsatz: Überschrift links, Liste rechts; darunter Hauseingang und Ablauf */}
      <Section labelledBy="einordnung-titel">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-gutter">
          <SectionHeading
            id="einordnung-titel"
            className="lg:col-span-5"
            title="Mechanik hält auf, Meldetechnik erkennt, Alarmierung informiert"
            lead={page?.intro}
          />

          <ol className="border-t border-border lg:col-span-7">
            {PRINCIPLE.map((item) => (
              <li key={item.term} className="group relative border-b border-border">
                {/* Die ganze Zeile ist der Link: ein Link deckt die Zeile ab, sein Name ist nur das Linkziel. */}
                <Link
                  href={item.href}
                  className="absolute inset-0 rounded-karte"
                >
                  <span className="sr-only">{item.linkLabel}</span>
                </Link>
                <div className="pointer-events-none py-6">
                  <p className="text-title-sm font-semibold text-foreground transition-colors duration-quick group-hover:text-accent">
                    {item.term}
                  </p>
                  <p className="mt-2 max-w-measure text-body text-foreground-muted">
                    {item.body}
                  </p>
                  <span className="mt-4 inline-flex min-h-touch items-center gap-1.5 text-small font-semibold text-accent">
                    {item.linkLabel}
                    <GlyphPfeilRechts
                      size={16}
                      className="transition-transform duration-quick group-hover:translate-x-1"
                    />
                  </span>
                </div>
              </li>
            ))}
          </ol>
        </div>

        {/* Hauseingang als Blickfang, daneben der Ablauf als Schriftfeld */}
        <div className="mt-12 grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-gutter">
          <div className="lg:col-span-7">
            <Bildrahmen
              foto={fotoDerStelle(mitFoto(
                {
                  stelle: 'sicherheitstechnik-hauseingang',
                  motif: 'Objektfoto: Hauseingang mit Außenkamera, Türkontakt und Sicherheitsbeschlag',
                  ratio: '4/3',
                  note: 'Eigene Aufnahme aus einem abgeschlossenen Projekt. Kein Stockfoto.',
                  visual: { generator: 'tuer-schutz', params: {} },
                },
                fotos,
              ))}
              bildId="L28"
              ratio="4/3"
              sizes="(min-width: 1024px) 709px, 100vw"
            />
          </div>

          <div className="border-y border-border py-6 lg:col-span-5">
            <p className="text-caption font-semibold text-foreground-muted">
              So läuft Ihr Auftrag ab
            </p>
            <p className="mt-2 text-title-sm font-semibold text-foreground">{process.label}</p>
            <p className="mt-2 max-w-measure text-small text-foreground-muted">{process.hint}</p>
            {/* Schritte aus den Rubrikdaten (G-10, G-11) */}
            {rubrik && <RubrikAblauf rubrik={rubrik} className="mt-6" />}
            <div className="mt-5">
              <PfeilLink href={`/${ROUTE}/sicherheitscheck`} variante="sektion">
                Sicherheitscheck starten
              </PfeilLink>
            </div>
          </div>
        </div>
      </Section>

      {/* Bereiche: Kacheln mit Bild, in einer Wischleiste */}
      <Section tone="muted" labelledBy="bereiche-titel">
        <SectionHeading
          id="bereiche-titel"
          title="Die Bereiche im Einzelnen"
          lead="Jeder Bereich hat eine eigene Seite. Welche Bereiche zu Ihrem Gebäude passen, klären wir im Sicherheitscheck."
        />

        <Wischleiste labelledBy="bereiche-titel" spalten={3} className="mt-12">
          {services.map((service) => (
            <Bildkarte
              key={service.id}
              variante="klein"
              titel={service.title}
              href={`/${ROUTE}/${service.slug}`}
              text={service.summary}
              bildId={KACHELBILD[service.slug]}
              format="4/3"
              sizes="(min-width: 1024px) 387px, 293px"
            />
          ))}
        </Wischleiste>

        <Bildkarte
          variante="gross"
          bildId="C06"
          kicker={CHECK.etikett}
          titel={CHECK.titel}
          ueberschrift="h3"
          href={CHECK.href}
          text={CHECK.text}
          className="mt-12"
          knopf={
            <ButtonLink href={CHECK.href} size="lg" pfeil className="w-full sm:w-auto">
              {CHECK.link}
            </ButtonLink>
          }
        />
      </Section>

      {/* Recht und Verantwortung: Kasten mit Haarlinien */}
      <Section id="recht-und-verantwortung" labelledBy="recht-titel">
        <SectionHeading
          id="recht-titel"
          title="Was Sie beim Betrieb von Video, Audio und Protokollen beachten müssen"
          lead="Diese Punkte klären wir vor der Planung, damit die Technik so aufgebaut wird, wie Sie sie später auch betreiben dürfen."
        />

        <div
          role="note"
          className="mt-12 flex max-w-3xl gap-4 rounded-karte border border-border bg-surface p-5 sm:p-6"
        >
          <GlyphInfo size={22} className="mt-1 shrink-0 text-accent" />
          <div className="min-w-0">
            <p className="text-title-sm font-semibold text-foreground">
              Verantwortlich für die Nutzung ist die Betreiberin oder der Betreiber der Anlage
            </p>
            <ul className="mt-4 space-y-3 text-small leading-relaxed text-foreground-muted">
              <li>
                Wer eine Anlage mit Video-, Audio- oder Protokollfunktion betreibt, verantwortet deren
                rechtmäßige Nutzung — also Zweck, Umfang, Speicherdauer, Zugriff und Kennzeichnung.
                Wir liefern und montieren die Technik und beraten technisch; eine Rechtsberatung ist
                das ausdrücklich nicht.
              </li>
              <li>
                Kameras dürfen öffentliche Flächen wie Gehwege und Straßen sowie Nachbargrundstücke
                nicht erfassen. Wir planen Aufstellort, Blickfeld und Begrenzung des Bildausschnitts
                entsprechend und halten das Ergebnis bei der Übergabe fest.
              </li>
              <li>
                Verdeckte Audioüberwachung bieten wir nicht als Standardprodukt an. Mikrofone und
                Aufzeichnung von Ton sind im Regelfall abgeschaltet.
              </li>
              <li>{HINWEIS_TON_UND_AUFZEICHNUNG}</li>
              <li>
                Gegensprech- und Alarmfunktionen richten wir nur für zulässige Einsatzzwecke ein,
                etwa für die Kommunikation an der eigenen Tür oder für eine vereinbarte Alarmierung.
              </li>
              <li>
                Protokollfunktionen — etwa Zutritts-, Ereignis- oder Bedienprotokolle — erfassen
                personenbezogene Daten. Zweck, Speicherdauer und Zugriffsberechtigung legen Sie vorab
                fest; im Beschäftigtenkontext ist zusätzlich die betriebliche Mitbestimmung zu
                beachten.
              </li>
            </ul>

            <p className="mt-4">
              <Link
                href="/rechtliches/datenschutz"
                className="inline-flex min-h-touch items-center font-semibold text-accent hover:underline"
              >
                Hinweise zum Datenschutz
              </Link>
            </p>
          </div>
        </div>
      </Section>

      {/* Direkt bestellen (A-119, L-01): gleichschließende Zylinder mit wählbarem Ziehschutz, nur mit bestellbarem Weg */}
      <ZylinderKaufAbschnitt
        daten={kaufDaten}
        id="kaufen"
        wege={KAUFWEGE}
        lead="Neue Zylinder nach Maß kommen mit neuen Schlüsseln. Sie wählen Bauform und Maße und legen die Zylinder direkt in den Warenkorb."
        ziehschutz
        tone={toneKauf}
      />

      {/* Weiterlesen: der Grundschutz als Eintrag (die Bestandsaufnahme steht als große Bildkarte C06
          unter den Bereichen), darunter die Seitenverweise aus der Redaktion als Haarlinienzeilen */}
      <Section tone={toneWeiter} tight labelledBy="weiter-titel">
        <SectionHeading id="weiter-titel" title="Passende Seiten" />

        <ul className="mt-8 border-t border-border">
          {WEITER.map((eintrag, index) => (
            <li
              key={eintrag.href}
              className={index === 0 ? 'border-b border-border py-6 md:pr-8' : 'border-b border-border py-6 md:border-l md:px-8'}
            >
              <p className="text-caption font-semibold text-foreground-muted">
                {eintrag.etikett}
              </p>
              <p className="mt-2 text-title-sm font-semibold text-foreground">{eintrag.titel}</p>
              <p className="mt-2 max-w-measure text-small leading-relaxed text-foreground-muted">{eintrag.text}</p>
              <Link
                href={eintrag.href}
                className="group mt-4 inline-flex min-h-touch items-center gap-1.5 text-small font-semibold text-accent"
              >
                {eintrag.link}
                <GlyphPfeilRechts
                  size={16}
                  className="transition-transform duration-quick ease-standard ruhig:transition-none zeiger:group-hover:translate-x-1"
                />
              </Link>
            </li>
          ))}
        </ul>

        {weitereLinks.length > 0 && (
          <ul className="mt-8 border-t border-border">
            {weitereLinks.map((link) => (
              <li key={link.href} className="border-b border-border">
                <Link
                  href={link.href}
                  className="group flex min-h-touch items-center justify-between gap-3 py-3 text-small font-semibold text-foreground transition-colors duration-quick hover:text-accent"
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
        )}
      </Section>

      <AbschlussBand
        settings={settings}
        anfrage={{ href: `/${ROUTE}/sicherheitscheck`, label: 'Sicherheitscheck starten' }}
      />
    </>
  );
}
