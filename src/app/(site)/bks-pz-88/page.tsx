import type { Metadata } from 'next';
import Link from 'next/link';

import { getBksPz88, getBildstellen, getCollection, getPageContent, getSettings } from '@/lib/data';
import { mitFoto, fotoDerStelle } from '@/components/ui/bildstelle';
import { KleineZeichnung } from '@/components/ui/kleine-zeichnung';
import { seoAdresse } from '@/lib/seo/kanonisch';
import {
  PZ88_AUSFUEHRUNG,
  PZ88_GRENZEN,
  PZ88_NACHBESTELLUNG,
  abPreisCents,
  ausfuehrungVon,
  ausfuehrungsName,
  hatInnenmass,
  masseBereich,
  masseText,
  preisAufstellung,
  stueckpreisCents,
} from '@/lib/bks-pz88/kern';
import type { BksPz88Daten, Pz88Zylinder } from '@/lib/bks-pz88/typen';
import { formatCents } from '@/lib/format';
import { PROCESS_LABELS } from '@/lib/navigation';
import { cn } from '@/lib/cn';
import { PageHeader } from '@/components/layout/page-header';
import { Section, SectionHeading } from '@/components/layout/section';
import { AbschlussBand } from '@/components/leistung/abschluss-band';
import { PreisHinweis } from '@/components/recht/preis-hinweis';
import { JsonLd, pageGraphSchema } from '@/components/seo/json-ld';
import { Accordion } from '@/components/ui/accordion';
import { Alert } from '@/components/ui/alert';
import { ButtonLink } from '@/components/ui/button';
import { Bildrahmen } from '@/components/ui/bildrahmen';
import { SYSTEM_BILD } from '@/lib/shop/kategorie-bild';
import { ImagePlaceholder } from '@/components/ui/image-placeholder';
import { PfeilLink } from '@/components/ui/pfeil-link';
import { GlyphLineal } from '@/components/visual/glyphen/lineal';
import { GlyphPfeilRechts } from '@/components/visual/glyphen/pfeil-rechts';

/*
 * Übersicht BKS PZ 88 (Paket B28-PZ88-01, Umsetzung P5 nach T2): was PZ 88 ist, der Unterschied zwischen
 * Einzel- und Sperrschließung als zwei gleich große Karten, Messhilfe, Preisbeispiele aus der Formel und
 * Fragen. Jede Zahl kommt aus der Preisliste der Inhaberin (`getBksPz88`), die Messhilfe aus dem Zylinderkatalog.
 */

const ROUTE = 'bks-pz-88';
const NAME = 'BKS PZ 88';

/** Die zwei Bestellwege mit Wortlaut und Zielen der Bestellwege (bisher `components/bks-pz88/wege.tsx`). */
const WEGE = [
  {
    titel: 'Einzelschließung',
    satz: 'Jeder Zylinder hat seine eigene Schließung. Zusatzschlüssel gehören zum jeweiligen Zylinder.',
    beispiel: 'Beispiel: Die Bürotür öffnet nicht mit dem Kellerschlüssel.',
    knopf: 'Einzelschließung zusammenstellen',
    href: '/bks-pz-88/einzelschliessung',
  },
  {
    titel: 'Sperrschließung',
    satz:
      'Mehrere Zylinder einer Gruppe schließen mit demselben Schlüssel. Zusatzschlüssel gehören zur Gruppe; mehrere getrennte Gruppen sind möglich.',
    beispiel: 'Beispiel: Haustür, Garage und Nebentür mit einem Schlüssel.',
    knopf: 'Sperrschließung zusammenstellen',
    href: '/bks-pz-88/sperrschliessung',
  },
];

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPageContent(ROUTE);
  return {
    title: page?.seo.title ?? 'BKS PZ 88: Einzel- oder Sperrschließung',
    description:
      page?.seo.description
      ?? 'BKS PZ 88 Schließzylinder in Messing vernickelt nach Ihren Maßen: jeder Zylinder mit eigener Schließung '
        + 'oder mehrere Türen mit einem gemeinsamen Schlüssel.',
    ...seoAdresse(page?.seo, { canonical: `/${ROUTE}` }),
  };
}

/** Maßwahl der Preisbeispiele (Briefing); die Preise rechnet die Formel aus der Preisliste. */
const BEISPIELE: Array<Pick<Pz88Zylinder, 'ausfuehrung' | 'aussenMm' | 'innenMm'>> = [
  { ausfuehrung: 'doppel-standard', aussenMm: 31, innenMm: 31 },
  { ausfuehrung: 'doppel-standard', aussenMm: 45, innenMm: 45 },
  { ausfuehrung: 'doppel-gf-beidseitig', aussenMm: 45, innenMm: 45 },
  { ausfuehrung: 'knauf', aussenMm: 45, innenMm: 45 },
  { ausfuehrung: 'halb', aussenMm: 31 },
];

/** Schlüsselbeispiel des Briefings: eine Gruppe mit zwei Doppelzylindern im 30er-Bereich und fünf Schlüsseln. */
function schluesselBeispiel(daten: BksPz88Daten) {
  const aufstellung = preisAufstellung(daten, {
    weg: 'sperr',
    gruppen: [
      {
        uid: 'beispiel',
        name: 'Beispiel',
        schluessel: 5,
        zylinder: [{ uid: 'z1', ausfuehrung: 'doppel-standard', aussenMm: 31, innenMm: 31, menge: 2 }],
      },
    ],
  });
  const posten = aufstellung.bloecke[0]?.posten[0];
  return posten?.angeboten ? { aufstellung, posten } : null;
}

/** Fragen nur mit Aussagen aus der Preisliste und dem Briefing. */
function fragen(daten: BksPz88Daten) {
  const r = daten.regeln;
  return [
    {
      question: 'Was unterscheidet Einzelschließung und Sperrschließung?',
      answer:
        'Bei der Einzelschließung hat jeder Zylinder seine eigene Schließung: Die Bürotür öffnet nicht mit dem '
        + 'Kellerschlüssel. Bei der Sperrschließung schließen alle Zylinder einer Gruppe mit demselben Schlüssel, '
        + 'etwa Haustür, Garage und Nebentür. Mehrere voneinander getrennte Gruppen sind in einer Bestellung möglich.',
    },
    {
      question: 'Wie viele Schlüssel sind dabei?',
      answer:
        `${daten.hinweise.schluessel} Jeder weitere Schlüssel kostet ${formatCents(r.schluesselCents)}. Je Schließung `
        + `wählen Sie ${r.schluesselMin} bis ${r.schluesselMax} Schlüssel. Bei der Einzelschließung ist jeder Zylinder `
        + 'eine eigene Schließung, bei der Sperrschließung jede Gruppe.',
    },
    {
      question: 'Ab welcher Länge kostet ein Zylinder mehr?',
      answer: `${daten.hinweise.verlaengerung} Jede Stufe kostet ${formatCents(r.verlaengerungJeStufeUndSeiteCents)} je Seite.`,
    },
    { question: 'Welches Maß gilt beim Knaufzylinder?', answer: daten.hinweise.knauf },
    { question: 'Welches Maß gilt beim Halbzylinder?', answer: daten.hinweise.halb },
    {
      question: 'Was bedeutet einseitige Gefahrenfunktion außen?',
      answer:
        'Mit Gefahrenfunktion lässt sich der Zylinder mit dem Schlüssel bedienen, auch wenn auf der anderen Seite '
        + `ein Schlüssel steckt. ${daten.hinweise.gfEinseitig}`,
    },
    { question: 'Gibt es eine Ausführung mit Freilauf?', answer: daten.hinweise.freilauf },
    { question: 'Bekomme ich eine Sicherungskarte?', answer: PZ88_NACHBESTELLUNG },
    { question: 'Was bedeutet die Typnummer, etwa 8890?', answer: daten.lieferumfang },
  ];
}

const SCHRITTE = [
  {
    title: 'Stulpschraube suchen',
    body: 'Das ist die lange Schraube in der Türkante, die den Zylinder hält. Von ihrer Mitte aus messen Sie.',
  },
  {
    title: 'Außenmaß A messen',
    body: 'Von der Mitte der Stulpschraube bis zum Ende des Zylinders auf der Außenseite der Tür.',
  },
  {
    title: 'Innenmaß B messen',
    body: 'Von der Mitte der Stulpschraube bis zum Ende auf der Innenseite. Beim Knaufzylinder ist das die Knaufseite. Ein Halbzylinder hat dieses Maß nicht.',
  },
  {
    title: 'Jede Tür einzeln notieren',
    body: 'Türen im selben Haus haben oft verschiedene Maße. Notieren Sie sie getrennt, mit der Bezeichnung der Tür.',
  },
];

export default async function BksPz88Seite() {
  const [page, daten, katalog, fotos, settings] = await Promise.all([
    getPageContent(ROUTE),
    getBksPz88(),
    getCollection('cylinderCatalog'),
    getBildstellen(),
    getSettings(),
  ]);
  const r = daten.regeln;
  const faq = page?.faq.length ? page.faq : fragen(daten);
  const alleMasse = daten.ausfuehrungen.flatMap((a) => [...a.aussenMm, ...(a.innenMm ?? [])]);
  const abPreis = Math.min(...daten.ausfuehrungen.map((a) => abPreisCents(daten, a)));
  const beispiele = BEISPIELE.flatMap((b) => {
    const a = ausfuehrungVon(daten, b.ausfuehrung);
    const preis = stueckpreisCents(daten, b);
    return a && preis !== null ? [{ name: ausfuehrungsName(a), masse: masseText(a, b.aussenMm, b.innenMm), preis }] : [];
  });
  const mitSchluesseln = schluesselBeispiel(daten);
  const kurztext =
    page?.subline
    ?? `${NAME} in ${PZ88_AUSFUEHRUNG}, gefertigt nach Ihren Maßen. Sie wählen, ob jeder Zylinder seine eigene Schließung bekommt oder mehrere Türen mit einem Schlüssel schließen.`;
  const crumbs = [{ href: `/${ROUTE}`, label: NAME }];

  const produktFoto = mitFoto(
    {
      stelle: 'bks-pz-88-produkt',
      motif: 'Produktfoto BKS PZ 88 Doppelzylinder, Messing vernickelt, Seitenansicht',
      ratio: '4/3',
      note: 'Nur ein echtes Foto des gelieferten Zylinders.',
    },
    fotos,
  );

  const fakten = [
    { label: 'Ausführungen', value: `${daten.ausfuehrungen.length} Servicetypen` },
    { label: 'Maße je Seite', value: masseBereich(alleMasse) },
    { label: 'Schlüssel', value: `${r.schluesselInklusive} je Schließung enthalten` },
    { label: 'Zylinder', value: `ab ${formatCents(abPreis)}` },
  ];

  // Ein vom Betrieb hochgeladenes Foto der Kopf-Bildstelle füllt den dunklen Kopf (vor dem Bild der Hero-Familie).
  const kopfFoto = mitFoto({ stelle: 'bks-pz-88-kopf', motif: 'Messzeichnung Profilzylinder mit Außenmaß A und Innenmaß B', ratio: '16/9' }, fotos).bild;

  return (
    <>
      <JsonLd
        data={pageGraphSchema({
          path: `/${ROUTE}`,
          name: page?.headline ?? `${NAME}: Einzel- oder Sperrschließung`,
          service: { name: `${NAME} Schließzylinder nach Maß`, description: kurztext },
          description: page?.seo.description,
          crumbs,
          faq,
        })}
      />

      <PageHeader
        art="themenwelt"
        bild={{ foto: kopfFoto }}
        eyebrow={PROCESS_LABELS.direktkauf.label}
        title={page?.headline ?? `${NAME}: Einzel- oder Sperrschließung`}
        lead={kurztext}
        crumbs={crumbs}
        actions={
          <>
            <ButtonLink href="/bks-pz-88/einzelschliessung" size="lg" pfeil className="w-full sm:w-auto">
              Einzelschließung
            </ButtonLink>
            <PfeilLink href="/bks-pz-88/sperrschliessung" variante="sektion">
              Sperrschließung
            </PfeilLink>
          </>
        }
      >
        <dl className="grid grid-cols-2 border-y border-border sm:grid-cols-4">
          {fakten.map((fakt, index) => (
            <div
              key={fakt.label}
              className={cn(
                'py-4 pr-3 sm:pr-4',
                index % 2 === 1 && 'border-l border-border pl-3 sm:pl-4',
                index >= 2 && 'border-t border-border sm:border-t-0',
                index === 2 && 'sm:border-l sm:border-border sm:pl-4',
              )}
            >
              <dt className="text-caption font-semibold text-foreground-muted">{fakt.label}</dt>
              <dd className="mt-1 text-title-sm font-semibold tabular-nums text-foreground">{fakt.value}</dd>
            </div>
          ))}
        </dl>
        <PreisHinweis alle className="mt-2" />
      </PageHeader>

      <Section id="wege" labelledBy="wege-titel" tight>
        <SectionHeading
          id="wege-titel"
          title="Einzelschließung oder Sperrschließung?"
          lead="Die Frage ist, welche Türen mit demselben Schlüssel schließen sollen. Beide Wege enden mit einer vollständigen Übersicht und erst dann im Warenkorb."
        />
        <ul className="mt-8 grid gap-6 md:grid-cols-2 md:gap-gutter">
          {WEGE.map((weg) => (
            <li key={weg.href} className="flex flex-col rounded-karte border border-border bg-surface p-6 lg:p-8">
              <h3 className="text-title-sm font-semibold text-foreground">{weg.titel}</h3>
              <p className="mt-2 text-small leading-relaxed text-foreground-muted">{weg.satz}</p>
              <p className="mt-2 text-small leading-relaxed text-foreground">{weg.beispiel}</p>
              <div className="mt-auto pt-6">
                <ButtonLink href={weg.href} size="lg" pfeil className="w-full">
                  {weg.knopf}
                </ButtonLink>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-6 max-w-[797px] text-small leading-relaxed text-foreground-muted">
          Über diese Wege bestellen Sie bis zu {PZ88_GRENZEN.einzelZylinder} Zylinder mit eigener Schließung oder bis zu{' '}
          {PZ88_GRENZEN.gruppen} Schließgruppen mit je bis zu {PZ88_GRENZEN.zylinderJeGruppe} Zylindern. Für größere
          Vorhaben oder unterschiedliche Rechte je Schlüssel stellen Sie eine{' '}
          <Link href="/schliessanlagen" className="font-semibold text-accent hover:underline">
            kostenlose Anfrage für Schließanlagen
          </Link>
          .
        </p>
      </Section>

      <Section id="ausfuehrungen" tone="muted" labelledBy="produkt-titel">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-gutter">
          <div className="lg:col-span-5">
            <SectionHeading id="produkt-titel" title={`Was ist ${NAME}?`} />
            <dl className="mt-6 border-t border-border text-small">
              {[
                { label: 'Bauart', value: daten.lieferumfang },
                { label: 'Ausführung', value: PZ88_AUSFUEHRUNG },
                { label: 'Technische Grundlage', value: daten.technischeGrundlage },
                { label: 'Freilauf', value: daten.hinweise.freilauf },
              ].map((zeile) => (
                <div key={zeile.label} className="grid gap-1 border-b border-border py-3 sm:grid-cols-3 sm:gap-4">
                  <dt className="font-semibold text-foreground-muted">{zeile.label}</dt>
                  <dd className="text-foreground sm:col-span-2">{zeile.value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="lg:col-span-7">
            {/* Ohne Foto des Betriebs das Symbolbild der Bauform mit der Zeile „Symbolbild“ (A-119); ein Foto hat Vorrang. */}
            <Bildrahmen
              bildId={SYSTEM_BILD['bks-pz-88']}
              kaufweg
              foto={fotoDerStelle(produktFoto)}
              ratio="4/3"
              sizes="(min-width: 1024px) 609px, 100vw"
            />
          </div>
        </div>

        <h3 className="mt-12 text-title-sm font-semibold text-foreground">Ausführungen und Maße</h3>
        <ul className="mt-4 border-t border-border">
          {daten.ausfuehrungen.map((a) => (
            <li key={a.id} className="grid gap-2 border-b border-border py-4 md:grid-cols-12 md:gap-gutter">
              <div className="md:col-span-5">
                <p className="text-body font-semibold text-foreground">{ausfuehrungsName(a)}</p>
                <p className="font-mono text-small tabular-nums text-foreground-muted">BKS-Servicetyp {a.servicetyp}</p>
              </div>
              <p className="text-small text-foreground-muted md:col-span-4">
                {hatInnenmass(a) ? (
                  <>
                    außen <span className="font-mono tabular-nums text-foreground">{masseBereich(a.aussenMm)}</span>, innen{' '}
                    <span className="font-mono tabular-nums text-foreground">{masseBereich(a.innenMm ?? [])}</span>
                  </>
                ) : (
                  <>
                    ein Maß <span className="font-mono tabular-nums text-foreground">{masseBereich(a.aussenMm)}</span>
                  </>
                )}
              </p>
              <p className="text-small text-foreground-muted md:col-span-3 md:text-right">
                ab <span className="font-semibold tabular-nums text-foreground">{formatCents(abPreisCents(daten, a))}</span>
              </p>
            </li>
          ))}
        </ul>
        <PreisHinweis alle className="mt-3" />
      </Section>

      <Section id="messen" labelledBy="messen-titel">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-gutter">
          <div className="lg:col-span-5">
            {/* Kleine Zeichnung neben dem Messhilfe-Text (DE-06, Runde 5); die Messfigur mit Maß A und B bleibt
                (A-092-41). Ohne Bild im Register steht nur die Überschrift. */}
            <div className="flex items-start gap-6">
              <SectionHeading id="messen-titel" title={katalog.measuringInfo.title} lead={katalog.measuringInfo.body} />
              <KleineZeichnung bildId="DE-06" groesse={112} className="ml-auto" />
            </div>
            <ol className="mt-7 border-t border-border">
              {SCHRITTE.map((schritt) => (
                <li key={schritt.title} className="border-b border-border py-5">
                  <p className="text-title-sm font-semibold text-foreground">{schritt.title}</p>
                  <p className="mt-1 text-small text-foreground-muted">{schritt.body}</p>
                </li>
              ))}
            </ol>
            <ul className="mt-6 space-y-2 text-small text-foreground-muted">
              <li><span className="font-semibold text-foreground">Knaufzylinder:</span> {daten.hinweise.knauf}</li>
              <li><span className="font-semibold text-foreground">Halbzylinder:</span> {daten.hinweise.halb}</li>
              <li><span className="font-semibold text-foreground">Einseitige Gefahrenfunktion außen:</span> {daten.hinweise.gfEinseitig}</li>
            </ul>
            <Alert tone="warning" title="Maße vor der Bestellung prüfen" className="mt-7">
              Die Zylinder werden nach Ihren Angaben gefertigt. Ein zu kurzer Zylinder lässt sich nicht sicher schließen, ein
              zu langer steht vor.
            </Alert>
            <Link
              href="/ratgeber/zylinder-richtig-ausmessen"
              className="mt-4 inline-flex min-h-touch items-center gap-2 text-small font-semibold text-accent hover:underline"
            >
              <GlyphLineal size={16} />
              Ausführliche Anleitung zum Ausmessen
            </Link>
          </div>
          <div className="lg:col-span-7">
            <ImagePlaceholder slot={katalog.measuringFigure} />
          </div>
        </div>
      </Section>

      <Section id="preise" tone="muted" labelledBy="preise-titel">
        <SectionHeading
          id="preise-titel"
          title="So setzt sich der Preis zusammen"
          lead={`Der Grundpreis hängt von der Bauform ab. ${daten.hinweise.verlaengerung} Jede Stufe kostet ${formatCents(r.verlaengerungJeStufeUndSeiteCents)} je Seite.`}
        />
        <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:gap-gutter">
          <dl className="border-t border-border text-small">
            {[
              { label: 'Doppelzylinder', value: formatCents(r.doppelzylinderCents) },
              { label: 'Aufpreis Gefahrenfunktion (Doppelzylinder)', value: `+ ${formatCents(r.gefahrenfunktionAufpreisCents)}` },
              { label: 'Knaufzylinder, einseitige Gefahrenfunktion inklusive', value: formatCents(r.knaufzylinderCents) },
              { label: 'Halbzylinder', value: formatCents(r.halbzylinderCents) },
              { label: 'Je Verlängerungsstufe und Seite', value: `+ ${formatCents(r.verlaengerungJeStufeUndSeiteCents)}` },
              { label: `Schlüssel je Schließung`, value: `${r.schluesselInklusive} enthalten` },
              { label: 'Jeder weitere Schlüssel', value: formatCents(r.schluesselCents) },
            ].map((zeile) => (
              <div key={zeile.label} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-border py-3">
                <dt className="text-foreground-muted">{zeile.label}</dt>
                <dd className="whitespace-nowrap font-semibold tabular-nums text-foreground">{zeile.value}</dd>
              </div>
            ))}
          </dl>

          <div>
            <h3 className="text-caption font-semibold text-foreground-muted">Preisbeispiele je Zylinder</h3>
            <ul className="mt-2 border-t border-border">
              {beispiele.map((b) => (
                <li key={`${b.name}-${b.masse}`} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-border py-3">
                  <span className="text-small text-foreground">
                    {b.name}
                    <span className="block text-foreground-muted">{b.masse}</span>
                  </span>
                  <span className="whitespace-nowrap text-body font-semibold tabular-nums text-foreground">{formatCents(b.preis)}</span>
                </li>
              ))}
            </ul>
            {mitSchluesseln && (
              <p className="mt-4 text-small leading-relaxed text-foreground-muted">
                Beispiel Sperrschließung: eine Gruppe mit {mitSchluesseln.posten.menge} Doppelzylindern{' '}
                {masseText(mitSchluesseln.posten.ausfuehrung, mitSchluesseln.posten.aussenMm, mitSchluesseln.posten.innenMm)} und{' '}
                {mitSchluesseln.aufstellung.schluesselGesamt} Schlüsseln kostet{' '}
                <span className="whitespace-nowrap tabular-nums text-foreground">
                  {mitSchluesseln.posten.menge} × {formatCents(mitSchluesseln.posten.stueckCents)}
                </span>{' '}
                plus{' '}
                <span className="whitespace-nowrap tabular-nums text-foreground">
                  {mitSchluesseln.aufstellung.schluesselZusaetzlich} × {formatCents(r.schluesselCents)}
                </span>{' '}
                für die zusätzlichen Schlüssel, zusammen{' '}
                <span className="whitespace-nowrap font-semibold tabular-nums text-foreground">
                  {formatCents(mitSchluesseln.aufstellung.summeCents)}
                </span>
                . Die Schlüssel zählen einmal für die ganze Gruppe.
              </p>
            )}
          </div>
        </div>
        <PreisHinweis alle className="mt-6" />
        <p className="mt-1 text-caption text-foreground-muted">Preisstand der Preisliste: {daten.preisstand}.</p>
      </Section>

      <Section tight labelledBy="lieferung-titel">
        <SectionHeading id="lieferung-titel" title="Lieferung und Nachbestellung" />
        <Alert tone="info" title="Ohne Sicherungskarte" className="mt-6 max-w-3xl">
          {PZ88_NACHBESTELLUNG}
        </Alert>
      </Section>

      <Section tone="muted" tight labelledBy="fragen-titel">
        <SectionHeading id="fragen-titel" title={`Häufige Fragen zu ${NAME}`} />
        <Accordion items={faq} className="mt-8" />
      </Section>

      <Section tight labelledBy="weiter-titel">
        <SectionHeading id="weiter-titel" title="Passende Bereiche" />
        <ul className="mt-8 border-t border-border">
          {[
            { href: '/gleichschliessende-zylinder', label: 'Gleichschließende Zylinder mit Optionen zusammenstellen' },
            { href: '/schliessanlagen', label: 'Schließanlage planen' },
            { href: '/ratgeber/zylinder-richtig-ausmessen', label: 'Zylinder richtig ausmessen' },
            { href: '/service-und-termin/kontakt', label: 'Frage zu BKS PZ 88 stellen' },
          ].map((link) => (
            <li key={link.href} className="border-b border-border">
              <Link href={link.href} className="group flex min-h-touch-lg items-center justify-between gap-4 py-5">
                <span className="text-title-sm font-semibold text-foreground group-hover:text-accent">{link.label}</span>
                <GlyphPfeilRechts
                  size={18}
                  className="shrink-0 text-foreground-muted transition-transform duration-quick zeiger:group-hover:translate-x-1"
                />
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <AbschlussBand settings={settings} anfrage={{ href: '/bks-pz-88/einzelschliessung', label: 'Einzelschließung' }} />
    </>
  );
}
