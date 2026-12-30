import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { Pz88Kauf } from '@/components/bks-pz88/pz88-kauf';
import { Breadcrumbs } from '@/components/layout/breadcrumbs';
import { Section, SectionHeading } from '@/components/layout/section';
import { PreisHinweis } from '@/components/recht/preis-hinweis';
import { JsonLd, pageGraphSchema } from '@/components/seo/json-ld';
import { Accordion } from '@/components/ui/accordion';
import { Alert } from '@/components/ui/alert';
import { Bildrahmen } from '@/components/ui/bildrahmen';
import { fotoDerStelle, mitFoto } from '@/components/ui/bildstelle';
import { ButtonLink } from '@/components/ui/button';
import { Medienbild } from '@/components/ui/medienbild';
import { EintragsMotiv, SeitenMotiv } from '@/components/ui/motivbild';
import { StiftzuhaltungGrafik } from '@/components/visual/generators/stiftzuhaltung';
import { ZylinderMassGrafik } from '@/components/visual/generators/zylinder-mass';
import { SchnittAnsicht } from '@/components/zylindersystem/schnitt-ansicht';
import { SperrschliessungErklaerung } from '@/components/zylindersystem/wege';
import { StiftzylinderAussen } from '@/components/zylindersystem/zylinder-zeichnungen';
import { artikelAnfragePfad, produktJsonLd, versandartenFuer } from '@/lib/artikel';
import { BKS_PZ88_ARTIKEL_ID } from '@/lib/artikel-seiten';
import { PZ88_NACHBESTELLUNG, PZ88_POSITION } from '@/lib/bks-pz88/kern';
import { abPreisCents, gefahrenfunktionen, kurzmass, preisSchluessel, preisTabelle, schliessarten } from '@/lib/bks-pz88/produkt';
import { getBildstellen, getBksPz88, getCollection, getPageContent, getSettings } from '@/lib/data';
import { formatCents, formatNumber } from '@/lib/format';
import { kontakt } from '@/lib/rechtliches/firma';
import { seoAdresse } from '@/lib/seo/kanonisch';
import { SYSTEM_BILD } from '@/lib/shop/kategorie-bild';
import { versandpartnerSatz } from '@/lib/versand/versandpartner';
import { ausfuehrungVon, masseBereich } from '@/lib/zylindersystem/kern';

/*
 * BKS PZ88 Produktseite (Shopvorgabe der Inhaberin vom 10.12.2026, A-124). Aufbau nach Seite 1 der Vorgabe: Bild
 * links, rechts Titel, Preis und Auswahlfelder (Größe, Schließart, Gefahrenfunktion, Zusatzschlüssel), Stückzahl und Knopf;
 * darunter „Beschreibung“, „Größen richtig messen“ und „Häufige Fragen“. Texte nach Seite 2 der Vorgabe und dem
 * Reiter „Produkttexte“ der Preisliste. Daten nur aus dem Artikel (`content/festartikel.json` oder Backend).
 * Seit der Vorgabe vom 30.12.2026 (Seite 19) wieder alle 29 Größen, mit und ohne Not- und Gefahrenfunktion (löst REQ-23 ab).
 * Die Konfiguratoren für Servicezylinder (Einzelschließung und Gleichschließung, auch Knauf- und Halbzylinder) stehen
 * unten als weiterer Weg. „Sperrschließung“ heißt nur das System mit Sicherungskarte (REQ-22).
 */

const PFAD = '/bks-pz-88';
const ROUTE = 'bks-pz-88';

/** Breite der Schnittansicht für die Bilder des Medien-Pakets. */
const SCHNITT_SIZES = '(min-width: 1024px) 700px, calc(100vw - 56px)';

const ANKER = [
  { href: '#beschreibung', label: 'Beschreibung' },
  { href: '#messen', label: 'Größen richtig messen' },
  { href: '#preise', label: 'Preise aller Größen' },
  { href: '#fragen', label: 'Häufige Fragen' },
];

/** Texte aus dem Reiter „Produkttexte“ der Preisliste (Wortlaut der Inhaberin). */
const TEXT = {
  kurz:
    'Original BKS PZ88 Profilzylinder für passende Haus-, Wohnungs-, Keller- oder Bürotüren. Matt vernickelt, ohne Sicherungskarte. Wählen Sie Größe, Schließart und Gefahrenfunktion passend zu Ihrer Tür.',
  verschieden:
    'Jeder Zylinder besitzt seine eigene Schließung. Die Schlüssel eines Zylinders passen normalerweise nicht zu einem anderen Zylinder.',
  gleich:
    'Mehrere gemeinsam bestellte Zylinder werden so ausgewählt oder angefertigt, dass ein Schlüssel alle diese Zylinder bedient. Bei einer späteren Nachbestellung muss die passende Schließung vorab abgestimmt werden.',
  ohne: 'Steckt auf der gegenüberliegenden Seite ein Schlüssel, kann der Zylinder je nach Stellung blockiert sein.',
  mit: 'Bei beidseitiger Not- und Gefahrenfunktion lässt sich der Zylinder mit einem passenden Schlüssel auch dann betätigen, wenn auf der anderen Seite ein Schlüssel steckt. Sie ist hier ab 31/31 mm wählbar.',
  messen:
    'Bei geöffneter Tür von der Mitte der Zylinderbefestigungsschraube bis zur Außenkante des Türbeschlags messen (Außenmaß A). Dann von derselben Mitte bis zur Innenkante des Türbeschlags messen (Innenmaß B). Beide Maße getrennt in mm notieren. Nicht nur die Gesamtlänge messen.',
  beispiel:
    '31/40 mm bedeutet 31 mm auf einer Seite und 40 mm auf der anderen Seite, insgesamt 71 mm. Der Zylinder sollte außen möglichst bündig mit dem Schutzbeschlag abschließen und möglichst nicht mehr als 3 mm überstehen.',
};

/** Bildbeschreibung der Messzeichnung zum Beispiel 31/40 mm. */
const MESS_TITEL =
  'Maßzeichnung Profilzylinder von der Seite: Von der Mitte der Befestigungsschraube 31 mm nach außen und 40 mm nach innen.';

const MESS_SCHRITTE = [
  { titel: 'Tür öffnen', text: 'Messen Sie bei geöffneter Tür. Die Befestigungsschraube sitzt in der Türkante auf Höhe des Zylinders.' },
  { titel: 'Außenmaß A', text: 'Von der Mitte der Befestigungsschraube bis zur Außenkante des Türbeschlags.' },
  { titel: 'Innenmaß B', text: 'Von derselben Mitte bis zur Innenkante des Türbeschlags.' },
  { titel: 'Getrennt notieren', text: 'Beide Maße einzeln in mm notieren, nicht nur die Gesamtlänge. Dann die Größe A/B wählen.' },
];

/**
 * Text zu den Größen mit 27 mm: hier nur ohne Gefahrenfunktion. Die einseitige Funktion bei kurzer Außenseite bleibt
 * bis zur Klärung durch den Inhaber der Weg über den Servicezylinder (Vorgabe vom 30.12.2026, Seite 19).
 */
function mass27Text(innenMm: readonly number[] | undefined): string {
  return (
    'Größen mit 27 mm gibt es hier nur ohne Gefahrenfunktion. Bei 27 mm Außenseite ist die beidseitige '
    + 'Gefahrenfunktion technisch nicht möglich. Dafür gibt es den Servicezylinder mit einseitiger Gefahrenfunktion außen'
    + (innenMm?.length ? `, 27 mm außen und ${masseBereich([...innenMm])} innen.` : '.')
  );
}

async function artikelLaden() {
  const artikel = await getCollection('standardArticles');
  return artikel.find((a) => a.id === BKS_PZ88_ARTIKEL_ID) ?? null;
}

export async function generateMetadata(): Promise<Metadata> {
  // Feste Rückfälle (FA-SEO-01A, geprüft in seo-laengen.test.ts); gepflegte Seitentexte gehen vor.
  const page = await getPageContent(ROUTE);
  return {
    title: page?.seo.title ?? 'BKS PZ88 Profilzylinder nach Größe',
    description:
      page?.seo.description ??
      'Original BKS PZ88 Doppelzylinder in 29 Größen von 27/27 bis 50/50 mm, verschieden- oder gleichschließend, mit oder ohne Gefahrenfunktion.',
    ...seoAdresse(page?.seo, { canonical: PFAD }),
  };
}

export default async function BksPz88Seite() {
  const [artikel, settings, fotos, servicezylinder] = await Promise.all([
    artikelLaden(),
    getSettings(),
    getBildstellen(),
    getBksPz88(),
  ]);
  if (!artikel) notFound();

  const ab = abPreisCents(artikel);
  const tabelle = preisTabelle(artikel);
  const spalten = schliessarten(artikel).flatMap((schliessart) =>
    gefahrenfunktionen(artikel).map((gefahr) => ({ schliessart, gefahr, schluessel: preisSchluessel(schliessart, gefahr) })),
  );
  const mass27 = mass27Text(ausfuehrungVon(servicezylinder, 'doppel-gf-einseitig')?.innenMm);
  const versand = versandartenFuer(artikel, settings.shipping);
  const produkt = produktJsonLd(artikel);
  const crumbs = [
    { href: '/shop', label: 'Shop' },
    { href: PFAD, label: 'BKS PZ88' },
  ];
  // Ein vom Betrieb hochgeladenes Produktfoto (Bildstelle) geht vor dem Symbolbild der Bauform (A-119).
  const produktFoto = mitFoto(
    {
      stelle: 'bks-pz-88-produkt',
      motif: 'Produktfoto BKS PZ 88 Doppelzylinder, Messing vernickelt, Seitenansicht',
      ratio: '4/3',
      note: 'Nur ein echtes Foto des gelieferten Zylinders.',
    },
    fotos,
  );
  // Messzeichnung (Bildstelle „bks-pz-88-kopf“): Ein Foto des Betriebs ersetzt die Zeichnung, sonst steht die Grafik.
  const messFoto = fotoDerStelle(
    mitFoto({ stelle: 'bks-pz-88-kopf', motif: 'Messzeichnung Profilzylinder mit Außenmaß A und Innenmaß B', ratio: '16/9' }, fotos),
  );

  const versandSatz = versand.length
    ? versand.map((v) => `${v.label}: ${v.priceCents > 0 ? formatCents(v.priceCents) : 'kostenlos'}`).join(' · ')
    : null;

  // Zusatzschlüssel und Lieferzeit nach der Preisliste vom 11.12.2026 (A-129), nur wenn gepflegt.
  const zusatz = artikel.zusatzschluessel;
  const zusatzSatz = zusatz
    ? `${formatNumber(zusatz.inklusive)} Schlüssel je Zylinder inklusive, jeder Zusatzschlüssel ${formatCents(zusatz.priceCents)}`
    : null;

  const fragen = [
    { question: 'Was bedeutet verschiedenschließend?', answer: TEXT.verschieden },
    {
      question: 'Was bedeutet gleichschließend, und wie bestelle ich mehrere Zylinder mit einem Schlüssel?',
      answer: `${TEXT.gleich} Wählen Sie bei jeder Größe „Gleichschließend“ und legen Sie alle Zylinder in eine Bestellung, auch wenn die Türen verschiedene Größen brauchen.`,
    },
    { question: 'Wozu dient die Not- und Gefahrenfunktion?', answer: `${TEXT.mit} Ohne Gefahrenfunktion gilt: ${TEXT.ohne}` },
    { question: 'Warum gibt es Größen mit 27 mm nur ohne Gefahrenfunktion?', answer: mass27 },
    { question: 'Wie messe ich die richtige Größe?', answer: `${TEXT.messen} ${TEXT.beispiel}` },
    {
      question: 'Was ist im Lieferumfang enthalten?',
      answer: `${artikel.scope}.${zusatzSatz ? ` ${zusatzSatz}.` : ''}`,
    },
    ...(zusatz
      ? [
          {
            question: 'Wie viele Schlüssel bekomme ich, und kann ich mehr bestellen?',
            answer: `Zu jedem Zylinder gehören ${formatNumber(zusatz.inklusive)} Schlüssel. Weitere Schlüssel wählen Sie direkt bei der Bestellung unter „4. Zusatzschlüssel“, bis zu ${formatNumber(zusatz.max)} je Zylinder zu je ${formatCents(zusatz.priceCents)}. Bei verschiedenschließenden Zylindern gilt die Anzahl für jeden Zylinder separat. Bei gleichschließenden Zylindern schließen alle Schlüssel jeden gleichschließend bestellten Zylinder der Bestellung.`,
          },
        ]
      : []),
    ...(artikel.deliveryTime.trim()
      ? [{ question: 'Wie lange dauert die Lieferung?', answer: `Die Lieferzeit beträgt ${artikel.deliveryTime.trim()}.` }]
      : []),
    {
      question: 'Bekomme ich eine Sicherungskarte, und kann ich Schlüssel nachbestellen?',
      answer: `${PZ88_NACHBESTELLUNG}${zusatz ? ' Zusatzschlüssel zur neuen Bestellung wählen Sie direkt im Kaufbereich.' : ' Zusätzliche Schlüssel fragen Sie bitte bei uns an.'}`,
    },
    ...(versandSatz
      ? [
          {
            question: 'Was kostet der Versand?',
            answer: [`${versandSatz}.`, versandpartnerSatz(versand), 'Die Versandart wählen Sie im Warenkorb.'].filter(Boolean).join(' '),
          },
        ]
      : []),
  ];

  return (
    <>
      <JsonLd
        data={pageGraphSchema({
          path: PFAD,
          name: artikel.name,
          description: artikel.seo.description,
          crumbs,
          faq: fragen,
        })}
      />
      {produkt && <JsonLd data={produkt} />}

      <div className="shell pt-2">
        <Breadcrumbs crumbs={crumbs} className="mb-2 lg:mb-4" />
      </div>

      <Section tight className="pt-4 lg:pt-6">
        <div className="grid gap-8 lg:grid-cols-2 lg:gap-x-10">
          <div className="min-w-0">
            <div className="rounded-karte border border-border bg-surface p-4 sm:p-6">
              {/* Ohne Foto des Betriebs das Symbolbild des Artikels mit der Zeile „Symbolbild“ (K22 zeigt den Lieferumfang,
                  A-130), sonst das der Bauform; ein Foto hat Vorrang. */}
              <Bildrahmen
                bildId={artikel.image.bildId ?? SYSTEM_BILD['bks-pz-88']}
                kaufweg
                foto={fotoDerStelle(produktFoto)}
                ratio="4/3"
                sizes="(min-width: 1024px) 560px, 100vw"
                lcp
              />
              <p className="mt-3 text-small font-semibold text-foreground">Original BKS PZ88</p>
            </div>
            <dl className="mt-6 border-t border-border text-small">
              {[
                { label: 'Lieferumfang', value: artikel.scope },
                ...(zusatzSatz ? [{ label: 'Zusatzschlüssel', value: zusatzSatz }] : []),
                ...(artikel.deliveryTime.trim() ? [{ label: 'Lieferzeit', value: artikel.deliveryTime }] : []),
                ...artikel.properties.map((p) => ({ label: p.name, value: p.value })),
              ].map((zeile) => (
                <div key={zeile.label} className="grid gap-1 border-b border-border py-3 sm:grid-cols-3 sm:gap-4">
                  <dt className="font-semibold text-foreground-muted">{zeile.label}</dt>
                  <dd className="text-foreground sm:col-span-2">{zeile.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="min-w-0 lg:sticky lg:top-28 lg:self-start">
            <p className="text-small font-medium text-foreground-muted">BKS</p>
            <h1 className="mt-1 text-balance text-seitentitel font-bold text-foreground">{artikel.name}</h1>
            <p className="mt-2 text-body text-foreground-muted">
              Doppelzylinder · Original BKS{ab !== null ? ` · ${formatNumber(tabelle.length)}\u00a0Größen ab ${formatCents(ab)}` : ''}
            </p>
            <div className="mt-6">
              <Pz88Kauf
                artikel={{
                  id: artikel.id,
                  name: artikel.name,
                  merkmale: artikel.merkmale,
                  varianten: artikel.varianten,
                  maxQty: artikel.maxQty,
                  shippingClass: artikel.shippingClass,
                  zusatzschluessel: artikel.zusatzschluessel,
                }}
                lieferzeit={artikel.deliveryTime.trim() || undefined}
                sonderanfrage={{ email: kontakt(settings.company).email, whatsapp: settings.company.whatsapp }}
              />
            </div>
            {/* Berechtigung bei Nachbestellungen (R13), wie in den bisherigen PZ-88-Wegen. */}
            <Alert tone="nachweis" title="Ohne Sicherungskarte" className="mt-6">
              <p>{PZ88_NACHBESTELLUNG}</p>
              {/* Kunden mit Karte früh abholen (REQ-22); die Erklärung steht unten vor den Konfiguratoren. */}
              <p className="mt-2">
                Haben Sie schon eine Sicherungskarte? Dann gehört sie zu einem Zylinder mit geschütztem Profil oder zu
                einer Schließanlage, nicht zu BKS PZ 88.{' '}
                <a href="#sicherungskarte" className="font-semibold text-accent underline">
                  So bekommen Sie Schlüssel dazu
                </a>
              </p>
            </Alert>
          </div>
        </div>

        <nav aria-label="Abschnitte" className="mt-10 border-y border-border">
          <ul className="flex flex-wrap gap-x-6 gap-y-1 py-2">
            {ANKER.map((a) => (
              <li key={a.href}>
                <a href={a.href} className="inline-flex min-h-11 items-center text-small font-semibold text-accent hover:underline">
                  {a.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </Section>

      <Section id="beschreibung" labelledBy="beschreibung-titel" tight>
        <SectionHeading id="beschreibung-titel" title="Beschreibung" lead={artikel.description} />
        <p className="mt-4 max-w-[797px] text-body leading-relaxed text-foreground">{TEXT.kurz}</p>
        <SeitenMotiv seite="/bks-pz-88" className="mt-8" />

        <h3 className="mt-10 text-title-sm font-semibold text-foreground">Verschiedenschließend oder gleichschließend?</h3>
        <div className="mt-4 grid gap-6 lg:grid-cols-12 lg:items-start lg:gap-gutter">
          {/* Schnittansicht (REQ-33) statt der früheren Erklärgrafiken, ohne gestrichelte Linie. */}
          <SchnittAnsicht
            aussen={
              <Medienbild id="Z01" sizes={SCHNITT_SIZES} ohneZeile>
                <StiftzylinderAussen title="Profilzylinder von der Seite, der Schlüssel steckt." />
              </Medienbild>
            }
            schnitt={
              <Medienbild id="Z01-X" sizes={SCHNITT_SIZES} ohneZeile>
                <StiftzuhaltungGrafik
                  params={{ trennlinie: false }}
                  title="Derselbe Profilzylinder im Schnitt: Fünf Stifte mit Federn, der passende Schlüssel hebt sie alle auf eine Höhe."
                />
              </Medienbild>
            }
            unterschrift={
              <>
                Schema, nicht maßstäblich. Nur der passende Schlüssel bringt alle fünf Stifte auf eine Höhe, dann dreht sich
                der Kern.{' '}
                <Link href="/gleichschliessende-zylinder#grundprinzip-titel" className="font-semibold text-accent hover:underline">
                  Bauteile und Bewegung der Stifte ansehen
                </Link>
              </>
            }
            className="lg:col-span-7"
          />
          <ul className="grid gap-6 md:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
            {[
              { titel: 'Verschiedenschließend', text: TEXT.verschieden },
              { titel: 'Gleichschließend', text: TEXT.gleich },
            ].map((karte) => (
              <li key={karte.titel} className="rounded-karte border border-border bg-surface p-6">
                <h4 className="text-body font-semibold text-foreground">{karte.titel}</h4>
                <p className="mt-2 text-small leading-relaxed text-foreground-muted">{karte.text}</p>
              </li>
            ))}
          </ul>
        </div>
        <EintragsMotiv seite="/bks-pz-88" anker="gleichschliessend" groesse="breit" className="mt-8" />

        <h3 className="mt-10 text-title-sm font-semibold text-foreground">Not- und Gefahrenfunktion</h3>
        <ul className="mt-4 grid gap-6 md:grid-cols-2 lg:grid-cols-3 md:gap-gutter">
          <li className="rounded-karte bg-surface-muted p-6">
            <h4 className="text-body font-semibold text-foreground">Ohne</h4>
            <p className="mt-2 text-small leading-relaxed text-foreground-muted">{TEXT.ohne}</p>
          </li>
          <li className="rounded-karte bg-surface-muted p-6">
            <h4 className="text-body font-semibold text-foreground">Mit beidseitiger Funktion</h4>
            <p className="mt-2 text-small leading-relaxed text-foreground-muted">{TEXT.mit}</p>
          </li>
          <li className="rounded-karte bg-surface-muted p-6 md:col-span-2 lg:col-span-1">
            <h4 className="text-body font-semibold text-foreground">Eine Seite nur 27 mm?</h4>
            <p className="mt-2 text-small leading-relaxed text-foreground-muted">{mass27}</p>
            <Link
              href={PZ88_POSITION.einzel.konfigurator}
              className="mt-2 inline-flex min-h-touch items-center text-small font-semibold text-accent hover:underline"
            >
              Servicezylinder mit 27 mm zusammenstellen
            </Link>
          </li>
        </ul>

        {artikel.gpsr?.manufacturerName && (
          <>
            <h3 className="mt-10 text-title-sm font-semibold text-foreground">Hersteller</h3>
            <p className="mt-2 text-small leading-relaxed text-foreground-muted">
              {artikel.gpsr.manufacturerName}
              {artikel.gpsr.manufacturerAddress ? `, ${artikel.gpsr.manufacturerAddress}` : ''}
              {artikel.gpsr.manufacturerWebsite && (
                <>
                  {' · '}
                  <a
                    href={artikel.gpsr.manufacturerWebsite}
                    rel="noopener noreferrer"
                    className="font-semibold text-accent hover:underline"
                  >
                    Herstellerinformation
                  </a>
                </>
              )}
            </p>
          </>
        )}
      </Section>

      <Section id="messen" tone="muted" labelledBy="messen-titel" tight>
        <SectionHeading id="messen-titel" title="Zylindergröße richtig messen" lead={TEXT.messen} />
        <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-gutter">
          <figure className="rounded-karte border border-border bg-surface p-4 sm:p-6 lg:col-span-7">
            {messFoto ? (
              <Bildrahmen foto={messFoto} ratio="16/9" sizes="(min-width: 1024px) 640px, 100vw" />
            ) : (
              <>
                {/* Unter 640 px die schmale Fassung mit größerer Schrift, wie in den Konfiguratoren. */}
                <ZylinderMassGrafik params={{ aussen: 31, innen: 40, format: 'schmal' }} title={MESS_TITEL} className="sm:hidden" />
                <ZylinderMassGrafik params={{ aussen: 31, innen: 40 }} title={MESS_TITEL} className="hidden sm:block" />
              </>
            )}
            <figcaption className="mt-3 text-small leading-relaxed text-foreground-muted">
              Beispiel 31/40 mm: Gesamtlänge 71 mm. Von der Mitte der Befestigungsschraube bis zur Außenkante des jeweiligen
              Türbeschlags messen.
            </figcaption>
          </figure>
          <ol className="grid gap-4 lg:col-span-5">
            {MESS_SCHRITTE.map((schritt, index) => (
              <li key={schritt.titel} className="flex gap-4">
                <span
                  aria-hidden="true"
                  className="flex size-9 shrink-0 items-center justify-center rounded-full bg-surface font-semibold tabular-nums text-accent"
                >
                  {index + 1}
                </span>
                <div>
                  <p className="text-body font-semibold text-foreground">{schritt.titel}</p>
                  <p className="mt-1 text-small leading-relaxed text-foreground-muted">{schritt.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <p className="mt-8 max-w-[797px] text-small leading-relaxed text-foreground">{TEXT.beispiel}</p>
      </Section>

      <Section id="preise" labelledBy="preise-titel" tight>
        <SectionHeading
          id="preise-titel"
          title="Preise aller Größen"
          lead="Preis je Stück. Ein Strich heißt: in dieser Größe nicht angeboten."
        />
        {/* Am Telefon seitlich rollbar: mit Tabulator erreichbar, damit die Pfeiltasten rollen. */}
        <div className="table-scroll mt-6" tabIndex={0} role="region" aria-label="Preistabelle BKS PZ88, seitlich rollbar">
          <table className="w-full min-w-[40rem] border-collapse text-small">
            <caption className="sr-only">Preise des BKS PZ88 je Größe, Schließart und Gefahrenfunktion, je Stück in Euro.</caption>
            <thead>
              <tr className="border-b border-border-strong text-left align-bottom">
                <th scope="col" className="py-2 pr-4 font-semibold text-foreground-muted">
                  Größe (mm)
                </th>
                {spalten.map(({ schliessart, gefahr, schluessel }) => (
                  <th key={schluessel} scope="col" className="py-2 pr-4 text-right font-semibold text-foreground-muted">
                    {schliessart}
                    <br />
                    <span className="font-normal">{gefahr}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tabelle.map((zeile) => (
                <tr key={zeile.groesse} className="border-b border-border">
                  <th scope="row" className="py-2 pr-4 text-left font-semibold tabular-nums text-foreground">
                    {kurzmass(zeile.groesse)}
                  </th>
                  {spalten.map(({ schluessel }) => {
                    const preis = zeile.preise[schluessel];
                    return (
                      <td key={schluessel} className="py-2 pr-4 text-right tabular-nums text-foreground">
                        {preis === undefined ? (
                          <>
                            <span aria-hidden="true">–</span>
                            <span className="sr-only">nicht angeboten</span>
                          </>
                        ) : (
                          formatCents(preis)
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <PreisHinweis className="mt-3" />
      </Section>

      <Section id="fragen" tone="muted" labelledBy="fragen-titel" tight>
        <SectionHeading id="fragen-titel" title="Häufige Fragen" />
        <Accordion items={fragen} className="mt-6" />
      </Section>

      <Section id="weitere" labelledBy="weitere-titel" tight>
        <SectionHeading
          id="weitere-titel"
          title="Knauf- oder Halbzylinder oder andere Längen?"
          lead="Für andere Bauformen, die einseitige Gefahrenfunktion bei 27 mm Außenseite und Längen über 60 mm stellen Sie BKS-PZ-88-Servicezylinder nach Maß zusammen. Dort gilt die eigene Preisliste dieser Ausführungen."
        />
        <div id="sicherungskarte" className="mt-8 scroll-mt-28">
          <SperrschliessungErklaerung zusatz="BKS PZ 88 liefern wir ohne Sicherungskarte." />
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href={PZ88_POSITION.einzel.konfigurator} variant="outline">
            Einzelschließung zusammenstellen
          </ButtonLink>
          <ButtonLink href={PZ88_POSITION.sperr.konfigurator} variant="outline">
            Gleichschließung zusammenstellen
          </ButtonLink>
        </div>
        <p className="mt-6 max-w-[797px] text-small leading-relaxed text-foreground-muted">
          {zusatz ? 'Eine Größe, die hier fehlt?' : 'Zusätzliche Schlüssel oder eine Größe, die hier fehlt?'}{' '}
          <Link href={artikelAnfragePfad(artikel.name)} prefetch={false} className="font-semibold text-accent hover:underline">
            Fragen Sie uns an
          </Link>
          . Für größere Vorhaben gibt es die{' '}
          <Link href="/schliessanlagen" className="font-semibold text-accent hover:underline">
            kostenlose Anfrage für Schließanlagen
          </Link>
          .
        </p>
      </Section>
    </>
  );
}
