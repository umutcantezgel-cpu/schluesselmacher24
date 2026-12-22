import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { GrafikGleichschliessend, GrafikMessen, GrafikVerschiedenschliessend } from '@/components/bks-pz88/erklaer-grafiken';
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
import { EintragsMotiv, SeitenMotiv } from '@/components/ui/motivbild';
import { artikelAnfragePfad, produktJsonLd, versandartenFuer } from '@/lib/artikel';
import { BKS_PZ88_ARTIKEL_ID } from '@/lib/artikel-seiten';
import { PZ88_NACHBESTELLUNG } from '@/lib/bks-pz88/kern';
import {
  abPreisCents,
  gefahrenfunktionen,
  kurzmass,
  preisSchluessel,
  preisTabelle,
  schliessarten,
} from '@/lib/bks-pz88/produkt';
import { getBildstellen, getCollection, getPageContent, getSettings } from '@/lib/data';
import { formatCents, formatNumber } from '@/lib/format';
import { seoAdresse } from '@/lib/seo/kanonisch';
import { SYSTEM_BILD } from '@/lib/shop/kategorie-bild';
import { versandpartnerSatz } from '@/lib/versand/versandpartner';

/*
 * BKS PZ88 Produktseite (Shopvorgabe der Inhaberin vom 10.12.2026, A-124). Aufbau nach Seite 1 der Vorgabe: Bild
 * links, rechts Titel, Preis und drei Auswahlfelder (Größe, Schließart, Gefahrenfunktion), Stückzahl und Knopf;
 * darunter „Beschreibung“, „Größen richtig messen“ und „Häufige Fragen“. Texte nach Seite 2 der Vorgabe und dem
 * Reiter „Produkttexte“ der Preisliste. Daten nur aus dem Artikel (`content/festartikel.json` oder Backend).
 * Die bisherigen Konfiguratoren für Servicezylinder (Einzel- und Sperrschließung, auch Knauf- und Halbzylinder)
 * bleiben unter ihren Adressen und stehen unten als weiterer Weg.
 */

const PFAD = '/bks-pz-88';
const ROUTE = 'bks-pz-88';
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
  mit: 'Bei beidseitiger Not- und Gefahrenfunktion lässt sich der Zylinder mit einem passenden Schlüssel auch dann betätigen, wenn auf der anderen Seite ein Schlüssel steckt. In diesem Angebot nur ab 31/31 mm.',
  mass27:
    'Bei allen angebotenen Größen mit 27 mm Seitenlänge ist nur die Ausführung ohne Gefahrenfunktion auswählbar. BKS bietet einige 27er Maße mit einseitiger Funktion an; diese sind hier nicht enthalten.',
  messen:
    'Bei geöffneter Tür von der Mitte der Zylinderbefestigungsschraube bis zur Außenkante des Türbeschlags messen (Außenmaß A). Dann von derselben Mitte bis zur Innenkante des Türbeschlags messen (Innenmaß B). Beide Maße getrennt in mm notieren. Nicht nur die Gesamtlänge messen.',
  beispiel:
    '31/40 mm bedeutet 31 mm auf einer Seite und 40 mm auf der anderen Seite, insgesamt 71 mm. Der Zylinder sollte außen möglichst bündig mit dem Schutzbeschlag abschließen und möglichst nicht mehr als 3 mm überstehen.',
};

const MESS_SCHRITTE = [
  { titel: 'Tür öffnen', text: 'Messen Sie bei geöffneter Tür. Die Befestigungsschraube sitzt in der Türkante auf Höhe des Zylinders.' },
  { titel: 'Außenmaß A', text: 'Von der Mitte der Befestigungsschraube bis zur Außenkante des Türbeschlags.' },
  { titel: 'Innenmaß B', text: 'Von derselben Mitte bis zur Innenkante des Türbeschlags.' },
  { titel: 'Getrennt notieren', text: 'Beide Maße einzeln in mm notieren, nicht nur die Gesamtlänge. Dann die Größe A/B wählen.' },
];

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
  const [artikel, settings, fotos] = await Promise.all([artikelLaden(), getSettings(), getBildstellen()]);
  if (!artikel) notFound();

  const ab = abPreisCents(artikel);
  const tabelle = preisTabelle(artikel);
  const spalten = schliessarten(artikel).flatMap((s) => gefahrenfunktionen(artikel).map((g) => ({ s, g })));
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
    { question: 'Warum gibt es 27-mm-Größen nur ohne Gefahrenfunktion?', answer: TEXT.mass27 },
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
              Doppelzylinder · Original BKS{ab !== null ? ` · 29 Größen ab ${formatCents(ab)}` : ''}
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
              />
            </div>
            {/* Berechtigung bei Nachbestellungen (R13), wie in den bisherigen PZ-88-Wegen. */}
            <Alert tone="nachweis" title="Ohne Sicherungskarte" className="mt-6">
              <p>{PZ88_NACHBESTELLUNG}</p>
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
        <ul className="mt-4 grid gap-6 md:grid-cols-2 md:gap-gutter">
          <li className="flex flex-col rounded-karte border border-border bg-surface p-6">
            <h4 className="text-body font-semibold text-foreground">Verschiedenschließend</h4>
            <div className="mt-4 flex justify-center">
              <GrafikVerschiedenschliessend />
            </div>
            <p className="mt-4 text-small leading-relaxed text-foreground-muted">{TEXT.verschieden}</p>
          </li>
          <li className="flex flex-col rounded-karte border border-border bg-surface p-6">
            <h4 className="text-body font-semibold text-foreground">Gleichschließend</h4>
            <div className="mt-4 flex justify-center">
              <GrafikGleichschliessend />
            </div>
            <p className="mt-4 text-small leading-relaxed text-foreground-muted">{TEXT.gleich}</p>
          </li>
        </ul>
        <EintragsMotiv seite="/bks-pz-88" anker="gleichschliessend" groesse="breit" className="mt-8" />

        <h3 className="mt-10 text-title-sm font-semibold text-foreground">Not- und Gefahrenfunktion</h3>
        <ul className="mt-4 grid gap-6 md:grid-cols-2 md:gap-gutter">
          <li className="rounded-karte bg-surface-muted p-6">
            <h4 className="text-body font-semibold text-foreground">Ohne</h4>
            <p className="mt-2 text-small leading-relaxed text-foreground-muted">
              Ein innen steckender Schlüssel kann das Aufschließen von außen verhindern.
            </p>
          </li>
          <li className="rounded-karte bg-surface-muted p-6">
            <h4 className="text-body font-semibold text-foreground">Mit</h4>
            <p className="mt-2 text-small leading-relaxed text-foreground-muted">
              Die Tür kann auch dann von außen aufgeschlossen werden, wenn innen ein Schlüssel steckt.
            </p>
          </li>
        </ul>
        <p className="mt-4 max-w-[797px] text-small leading-relaxed text-foreground-muted">{TEXT.mass27}</p>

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
              <GrafikMessen aussen={31} innen={40} />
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
        <div className="table-scroll mt-6">
          <table className="w-full min-w-[640px] border-collapse text-small">
            <caption className="sr-only">Preise des BKS PZ88 je Größe, Schließart und Gefahrenfunktion, je Stück in Euro.</caption>
            <thead>
              <tr className="border-b border-border-strong text-left align-bottom">
                <th scope="col" className="py-2 pr-4 font-semibold text-foreground-muted">
                  Größe (mm)
                </th>
                {spalten.map(({ s, g }) => (
                  <th key={preisSchluessel(s, g)} scope="col" className="py-2 pr-4 text-right font-semibold text-foreground-muted">
                    {s}
                    <br />
                    <span className="font-normal">{g}</span>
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
                  {spalten.map(({ s, g }) => {
                    const preis = zeile.preise[preisSchluessel(s, g)];
                    return (
                      <td key={preisSchluessel(s, g)} className="py-2 pr-4 text-right tabular-nums text-foreground">
                        {preis ? formatCents(preis) : <span aria-label="nicht angeboten">–</span>}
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
          title="Knauf-, Halbzylinder oder mehrere Schließgruppen?"
          lead="Für andere Bauformen, Längen über 60 mm und getrennte Schließgruppen stellen Sie BKS-PZ-88-Servicezylinder nach Maß zusammen. Dort gilt die eigene Preisliste dieser Ausführungen."
        />
        <div className="mt-6 flex flex-wrap gap-3">
          <ButtonLink href="/bks-pz-88/einzelschliessung" variant="outline">
            Einzelschließung zusammenstellen
          </ButtonLink>
          <ButtonLink href="/bks-pz-88/sperrschliessung" variant="outline">
            Sperrschließung zusammenstellen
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
