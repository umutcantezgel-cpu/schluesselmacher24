import type { Metadata } from 'next';
import Link from 'next/link';

import { getAbusMagtec, getBildstellen, getCollection, getPageContent } from '@/lib/data';
import { mitFoto } from '@/components/ui/bildstelle';
import { seoAdresse } from '@/lib/seo/kanonisch';
import { MAGTEC_SONDERANFRAGE } from '@/lib/abus-magtec/kern';
import type { AbusMagtecDaten } from '@/lib/abus-magtec/typen';
import {
  PREISE_IN_ABSTIMMUNG,
  SYSTEM_GRENZEN,
  abPreisCents,
  ausfuehrungVon,
  ausfuehrungsName,
  hatInnenmass,
  masseBereich,
  masseText,
  preisAufstellung,
  preiseBestaetigt,
  schluesselRahmen,
  stueckpreisCents,
} from '@/lib/zylindersystem/kern';
import type { SystemZylinder } from '@/lib/zylindersystem/typen';
import { formatCents, formatMillimeter } from '@/lib/format';
import { PROCESS_LABELS } from '@/lib/navigation';
import { cn } from '@/lib/cn';
import { MagtecPreistabellen } from '@/components/abus-magtec/preistabellen';
import { MagtecWege } from '@/components/abus-magtec/wege';
import { PageHeader } from '@/components/layout/page-header';
import { Section, SectionHeading } from '@/components/layout/section';
import { PreisHinweis } from '@/components/recht/preis-hinweis';
import { JsonLd, pageGraphSchema } from '@/components/seo/json-ld';
import { Accordion } from '@/components/ui/accordion';
import { Alert } from '@/components/ui/alert';
import { ButtonLink } from '@/components/ui/button';
import { ImagePlaceholder } from '@/components/ui/image-placeholder';
import { KopfBildstelle } from '@/components/ui/kopf-bildstelle';
import { GlyphLineal } from '@/components/visual/glyphen/lineal';
import { GlyphPfeilRechts } from '@/components/visual/glyphen/pfeil-rechts';

/*
 * Übersicht ABUS Magtec.1500 (Paket B28-MAGTEC-01): was Magtec ist (nur Angaben des Briefings), die Abgrenzung
 * zu elektronischen Systemen, die zwei Wege, Messhilfe, das Preisraster als lesbare Tabellen und Beispiele.
 * Jede Zahl kommt aus den Daten (`getAbusMagtec`), die Messhilfe aus dem Zylinderkatalog. Solange die
 * Inhaberin die Preise nicht freigegeben hat, steht überall „Preise in Abstimmung, Bestellung bald möglich“,
 * und die Wege enden in einer kostenlosen Anfrage.
 */

const ROUTE = 'abus-magtec';
const NAME = 'ABUS Magtec.1500';

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPageContent(ROUTE);
  return {
    title: page?.seo.title ?? 'ABUS Magtec.1500: Zylinder nach Maß',
    description:
      page?.seo.description
      ?? 'ABUS Magtec.1500: mechanische Profilzylinder mit Magnettechnologie im Schlüssel, als Einzelschließung '
        + 'oder gleichschließende Gruppe nach Ihren Maßen.',
    ...seoAdresse(page?.seo, { canonical: `/${ROUTE}` }),
  };
}

/** Rechenbeispiel des Briefings und je Bauform das Grundmaß; die Preise rechnet die Formel aus den Daten. */
const BEISPIELE: Array<Pick<SystemZylinder, 'ausfuehrung' | 'aussenMm' | 'innenMm'>> = [
  { ausfuehrung: 'doppel-standard', aussenMm: 30, innenMm: 30 },
  { ausfuehrung: 'doppel-standard', aussenMm: 30, innenMm: 45 },
  { ausfuehrung: 'doppel-ng', aussenMm: 30, innenMm: 30 },
  { ausfuehrung: 'knauf', aussenMm: 30, innenMm: 30 },
  { ausfuehrung: 'halb', aussenMm: 30 },
];

/** Beispiel des Briefings zur gleichen Schließung: zwei Doppelzylinder 30/30, sechs Schlüssel, zwei weitere. */
function gruppenBeispiel(daten: AbusMagtecDaten) {
  const gruppe = (schluessel: number) =>
    preisAufstellung(daten, {
      weg: 'sperr',
      gruppen: [{ uid: 'beispiel', name: 'Beispiel', schluessel, zylinder: [{ uid: 'z1', ausfuehrung: 'doppel-standard', aussenMm: 30, innenMm: 30, menge: 2 }] }],
    });
  const ohne = gruppe(0);
  const enthalten = schluesselRahmen(daten.regeln, 2).inklusive;
  const mit = gruppe(enthalten + 2);
  const posten = mit.bloecke[0]?.posten[0];
  return posten?.angeboten ? { posten, zylinderCents: ohne.zylinderCents, enthalten, mit } : null;
}

/** Fragen nur mit Aussagen aus dem Briefing. */
function fragen(daten: AbusMagtecDaten) {
  const r = daten.regeln;
  return [
    {
      question: 'Was unterscheidet Einzelschließung und gleichschließende Gruppe?',
      answer:
        'Bei der Einzelschließung hat jeder Zylinder seine eigene Schließung: Die Bürotür öffnet nicht mit dem '
        + 'Kellerschlüssel. In einer gleichschließenden Gruppe schließen alle Zylinder mit demselben Schlüssel, etwa '
        + 'Haustür, Garage und Nebentür. Mehrere voneinander getrennte Gruppen sind in einer Zusammenstellung möglich.',
    },
    {
      question: 'Wie viele Schlüssel sind dabei?',
      answer:
        `${daten.hinweise.schluessel} Jeder weitere Schlüssel kostet ${formatCents(r.schluesselCents)}, wenn Sie ihn gleich `
        + 'mitbestellen. Zwei Doppelzylinder in einer Gruppe bringen so sechs gleiche Schlüssel mit.',
    },
    {
      question: 'Ab welcher Länge kostet ein Zylinder mehr?',
      answer: `${daten.hinweise.verlaengerung} Je 5 mm kostet ${formatCents(r.verlaengerungJeStufeUndSeiteCents)}.`,
    },
    {
      question: 'Was kostet die Not- und Gefahrenfunktion?',
      answer: `${daten.hinweise.gefahrenfunktion} Der Aufpreis beträgt ${formatCents(r.gefahrenfunktionAufpreisCents)}.`,
    },
    { question: 'Welches Maß gilt beim Knaufzylinder?', answer: daten.hinweise.knauf },
    { question: 'Welches Maß gilt beim Halbzylinder?', answer: daten.hinweise.halb },
    { question: 'Gibt es Sondermaße, Freilauf oder andere Oberflächen?', answer: `${daten.hinweise.sondermasse} ${daten.hinweise.freilauf}` },
    {
      question: 'Bekomme ich eine Sicherungskarte?',
      answer:
        `${daten.lieferumfang} ${daten.hinweise.nachbestellung} Ein Einzelschlüssel bei späterer berechtigter `
        + `Nachbestellung kostet ${formatCents(daten.nachbestellungSchluesselCents)}.`,
    },
    { question: 'Ist ABUS Magtec eine elektronische Schließanlage?', answer: daten.abgrenzung },
    ...(preiseBestaetigt(daten)
      ? []
      : [
          {
            question: 'Warum kann ich noch nicht direkt bestellen?',
            answer:
              'Die Preise sind noch in Abstimmung. Bis dahin schicken Sie Ihre Zusammenstellung über die beiden Wege '
              + 'als kostenlose Anfrage und bekommen ein Angebot.',
          },
        ]),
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
    body: 'Von der Mitte der Stulpschraube bis zum Ende auf der Innenseite. Beim Knaufzylinder ist das die Knaufseite. Beim Halbzylinder wählen Sie nur die Schlüsselseite.',
  },
  {
    title: 'Jede Tür einzeln notieren',
    body: 'Türen im selben Haus haben oft verschiedene Maße. Notieren Sie sie getrennt, mit der Bezeichnung der Tür.',
  },
];

export default async function AbusMagtecSeite() {
  const [page, daten, katalog, fotos] = await Promise.all([
    getPageContent(ROUTE),
    getAbusMagtec(),
    getCollection('cylinderCatalog'),
    getBildstellen(),
  ]);
  const r = daten.regeln;
  const bestaetigt = preiseBestaetigt(daten);
  const faq = page?.faq.length ? page.faq : fragen(daten);
  const alleMasse = daten.ausfuehrungen.filter((a) => a.innenMm).flatMap((a) => [...a.aussenMm, ...(a.innenMm ?? [])]);
  const abPreis = Math.min(...daten.ausfuehrungen.map((a) => abPreisCents(daten, a)));
  const beispiele = BEISPIELE.flatMap((b) => {
    const a = ausfuehrungVon(daten, b.ausfuehrung);
    const preis = stueckpreisCents(daten, b);
    return a && preis !== null ? [{ name: ausfuehrungsName(a), masse: masseText(a, b.aussenMm, b.innenMm), preis }] : [];
  });
  const gruppe = gruppenBeispiel(daten);
  const kurztext =
    page?.subline
    ?? `${daten.angebot}. Sie wählen, ob jeder Zylinder seine eigene Schließung bekommt oder mehrere Türen mit einem Schlüssel schließen.`;
  const crumbs = [{ href: `/${ROUTE}`, label: NAME }];

  const fakten = [
    { label: 'Ausführungen', value: `${daten.ausfuehrungen.length} im Preisraster` },
    { label: 'Maße je Seite', value: masseBereich(alleMasse) },
    { label: 'Schlüssel', value: `${r.schluesselInklusive} je Zylinder enthalten` },
    { label: 'Zylinder', value: `ab ${formatCents(abPreis)}` },
  ];

  return (
    <>
      <JsonLd
        data={pageGraphSchema({
          path: `/${ROUTE}`,
          name: page?.headline ?? `${NAME}: Einzelschließung oder gleichschließend`,
          service: { name: `${NAME} Schließzylinder nach Maß`, description: kurztext },
          description: page?.seo.description,
          crumbs,
          faq,
        })}
      />

      <PageHeader
        eyebrow={bestaetigt ? PROCESS_LABELS.direktkauf.label : PROCESS_LABELS['gefuehrte-anfrage'].label}
        title={page?.headline ?? `${NAME}: Einzelschließung oder gleichschließend`}
        lead={kurztext}
        crumbs={crumbs}
        bereich="gleichschliessende-zylinder"
        visual={
          <KopfBildstelle
            slot={mitFoto(
              {
                stelle: 'abus-magtec-kopf',
                motif: 'Messzeichnung Profilzylinder mit Außenmaß A und Innenmaß B',
                ratio: '16/9',
                visual: { generator: 'zylinder-mass', params: { bauform: 'profil-doppel', aussen: 30, innen: 30 } },
              },
              fotos,
            )}
            frei
          />
        }
        actions={
          <>
            <ButtonLink href="/abus-magtec/einzelschliessung" size="lg" pfeil>
              Einzelschließung
            </ButtonLink>
            <ButtonLink href="/abus-magtec/gleichschliessend" size="lg" variant="outline" pfeil>
              Gleichschließend
            </ButtonLink>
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
              <dt className="font-mono text-caption uppercase tracking-label text-foreground-muted">{fakt.label}</dt>
              <dd className="mt-1 font-mono text-title-sm font-semibold tabular-nums text-foreground">{fakt.value}</dd>
            </div>
          ))}
        </dl>
        {!bestaetigt && <p className="mt-3 text-small font-semibold text-foreground">{PREISE_IN_ABSTIMMUNG}.</p>}
        <PreisHinweis alle className="mt-2" />
      </PageHeader>

      {/* 01 Zwei Wege: der Unterschied mit Beispiel und Schema, dann die zwei großen Schaltflächen */}
      <Section id="wege" tight>
        <SectionHeading
          nummer="01"
          eyebrow="Zwei Wege"
          title="Einzelschließung oder gleichschließende Gruppe?"
          lead={
            bestaetigt
              ? 'Die Frage ist, welche Türen mit demselben Schlüssel schließen sollen. Beide Wege enden mit einer vollständigen Übersicht und erst dann im Warenkorb.'
              : 'Die Frage ist, welche Türen mit demselben Schlüssel schließen sollen. Beide Wege enden mit einer vollständigen Übersicht. Solange die Preise in Abstimmung sind, schicken Sie sie uns als kostenlose Anfrage.'
          }
        />
        <MagtecWege mitSchema className="mt-8" />
        <p className="mt-6 max-w-measure text-small leading-relaxed text-foreground-muted">
          Über diese Wege stellen Sie bis zu {SYSTEM_GRENZEN.einzelZylinder} Zylinder mit eigener Schließung oder bis zu{' '}
          {SYSTEM_GRENZEN.gruppen} Gruppen mit je bis zu {SYSTEM_GRENZEN.zylinderJeGruppe} Zylindern zusammen. Große
          objektbezogene Anlagen bleiben auf Anfrage: Dafür gibt es die{' '}
          <Link href="/schliessanlagen" className="font-semibold text-primary hover:underline">
            kostenlose Anfrage für Schließanlagen
          </Link>
          .
        </p>
      </Section>

      {/* 02 Was Magtec ist: nur Angaben aus dem Briefing, mit Abgrenzung zu elektronischen Systemen */}
      <Section id="ausfuehrungen" tone="muted">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-gutter">
          <div className="lg:col-span-5">
            <SectionHeading nummer="02" eyebrow="Das System" title={`Was ist ${NAME}?`} />
            <dl className="mt-6 border-t border-border text-small">
              {[
                { label: 'Bauart', value: `${daten.angebot}.` },
                { label: 'Länge', value: daten.laenge },
                { label: 'Lieferumfang', value: daten.lieferumfang },
                { label: 'Nicht elektronisch', value: daten.abgrenzung },
              ].map((zeile) => (
                <div key={zeile.label} className="grid gap-1 border-b border-border py-3 sm:grid-cols-3 sm:gap-4">
                  <dt className="font-semibold text-foreground-muted">{zeile.label}</dt>
                  <dd className="text-foreground sm:col-span-2">{zeile.value}</dd>
                </div>
              ))}
            </dl>
            <Link
              href="/elektronische-zutrittsloesungen"
              className="mt-4 inline-flex min-h-touch items-center gap-2 text-small font-semibold text-primary hover:underline"
            >
              Elektronische Zutrittslösungen finden Sie in einem eigenen Bereich
              <GlyphPfeilRechts size={16} className="shrink-0" />
            </Link>
          </div>
          <div className="lg:col-span-7">
            {/* Bildplatz für ein echtes Foto (R7, MA-66/68): nur ein Herstellerfoto mit Nutzungsrechten; bis dahin eine Zeichnung. */}
            <ImagePlaceholder
              slot={mitFoto(
                {
                  stelle: 'abus-magtec-produkt',
                  motif: 'Produktfoto ABUS Magtec.1500 Doppelzylinder mit Schlüssel, Seitenansicht',
                  ratio: '4/3',
                  note: 'Nur ein echtes ABUS-Foto mit Nutzungsrechten oder ein eigenes Foto des gelieferten Zylinders.',
                  // Bis zum Foto eine Maßzeichnung mit dem Grundmaß 30 / 30 mm des Preisrasters.
                  visual: { generator: 'zylinder-mass', params: { bauform: 'profil-doppel', aussen: 30, innen: 30 } },
                },
                fotos,
              )}
            />
          </div>
        </div>

        <h3 className="mt-12 text-title-sm font-semibold text-foreground">Ausführungen und Maße</h3>
        <ul className="mt-4 border-t border-border">
          {daten.ausfuehrungen.map((a) => (
            <li key={a.id} className="grid gap-2 border-b border-border py-4 md:grid-cols-12 md:gap-gutter">
              <div className="md:col-span-5">
                <p className="text-body font-semibold text-foreground">{ausfuehrungsName(a)}</p>
                <p className="text-small text-foreground-muted">{a.beschreibung}</p>
              </div>
              <p className="text-small text-foreground-muted md:col-span-4">
                {hatInnenmass(a) ? (
                  <>
                    außen <span className="font-mono tabular-nums text-foreground">{masseBereich(a.aussenMm)}</span>, innen{' '}
                    <span className="font-mono tabular-nums text-foreground">{masseBereich(a.innenMm ?? [])}</span>
                  </>
                ) : (
                  <>
                    Schlüsselseite <span className="font-mono tabular-nums text-foreground">{masseBereich(a.aussenMm)}</span>
                    {a.festesInnenMm !== undefined && <>, andere Seite fest {formatMillimeter(a.festesInnenMm)}</>}
                  </>
                )}
              </p>
              <p className="text-small text-foreground-muted md:col-span-3 md:text-right">
                ab <span className="font-mono font-semibold tabular-nums text-foreground">{formatCents(abPreisCents(daten, a))}</span>
              </p>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-small text-foreground-muted">
          {daten.hinweise.sondermasse}{' '}
          <Link href={MAGTEC_SONDERANFRAGE} className="font-semibold text-primary hover:underline">
            Sondermaß oder andere Ausführung anfragen
          </Link>
        </p>
        <PreisHinweis alle className="mt-3" />
      </Section>

      {/* 03 Messhilfe: Schritte links, Messzeichnung des Zylinderkatalogs rechts */}
      <Section id="messen">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-gutter">
          <div className="lg:col-span-5">
            <SectionHeading nummer="03" eyebrow="Messhilfe" title={katalog.measuringInfo.title} lead={katalog.measuringInfo.body} />
            <ol className="mt-7 border-t border-border">
              {SCHRITTE.map((schritt, index) => (
                <li key={schritt.title} className="flex items-baseline gap-4 border-b border-border py-5">
                  <span aria-hidden className="w-8 shrink-0 font-mono text-small font-semibold tabular-nums text-area-strong">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div className="min-w-0">
                    <p className="text-title-sm font-semibold text-foreground">{schritt.title}</p>
                    <p className="mt-1 text-small text-foreground-muted">{schritt.body}</p>
                  </div>
                </li>
              ))}
            </ol>
            <ul className="mt-6 space-y-2 text-small text-foreground-muted">
              <li><span className="font-semibold text-foreground">Knaufzylinder:</span> {daten.hinweise.knauf}</li>
              <li><span className="font-semibold text-foreground">Halbzylinder:</span> {daten.hinweise.halb}</li>
              <li><span className="font-semibold text-foreground">Länge:</span> {daten.hinweise.verlaengerung}</li>
            </ul>
            <Alert tone="warning" title="Maße vor dem Absenden prüfen" className="mt-7">
              Die Zylinder werden nach Ihren Angaben gefertigt. Ein zu kurzer Zylinder lässt sich nicht sicher schließen, ein
              zu langer steht vor.
            </Alert>
            <Link
              href="/ratgeber/zylinder-richtig-ausmessen"
              className="mt-4 inline-flex min-h-touch items-center gap-2 text-small font-semibold text-primary hover:underline"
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

      {/* 04 Preise: Regeln des Preisrasters, Tabellen und Beispiele aus der Formel */}
      <Section id="preise" tone="muted">
        <SectionHeading
          nummer="04"
          eyebrow="Preise"
          title="So setzt sich der Preis zusammen"
          lead={`Der Grundpreis gilt für 30/30 mm, beim Halbzylinder für 30/10 mm. ${daten.hinweise.verlaengerung} Je 5 mm kostet ${formatCents(r.verlaengerungJeStufeUndSeiteCents)}.`}
        />
        {!bestaetigt && (
          <Alert tone="info" title={PREISE_IN_ABSTIMMUNG} className="mt-6 max-w-3xl">
            Die Preise sind sichtbar, aber noch nicht freigegeben. Ihre Zusammenstellung schicken Sie bis dahin als kostenlose
            Anfrage; Sie bekommen ein Angebot mit dem verbindlichen Preis.
          </Alert>
        )}
        <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:gap-gutter">
          <dl className="border-t border-border text-small">
            {[
              { label: 'Doppelzylinder Standard 30/30 mm', value: formatCents(r.doppelzylinderCents) },
              { label: 'Aufpreis Not- und Gefahrenfunktion (Doppelzylinder)', value: `+ ${formatCents(r.gefahrenfunktionAufpreisCents)}` },
              { label: 'Knaufzylinder 30/30 mm', value: formatCents(r.knaufzylinderCents) },
              { label: 'Halbzylinder 30/10 mm', value: formatCents(r.halbzylinderCents) },
              { label: 'Je 5 mm Verlängerung und verlängerter Seite', value: `+ ${formatCents(r.verlaengerungJeStufeUndSeiteCents)}` },
              { label: 'Schlüssel je Zylinder', value: `${r.schluesselInklusive} enthalten` },
              { label: 'Zusätzlicher Schlüssel bei gemeinsamer Bestellung', value: formatCents(r.schluesselCents) },
              { label: 'Einzelschlüssel bei späterer berechtigter Nachbestellung (Anfrage)', value: formatCents(daten.nachbestellungSchluesselCents) },
            ].map((zeile) => (
              <div key={zeile.label} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-border py-3">
                <dt className="text-foreground-muted">{zeile.label}</dt>
                <dd className="whitespace-nowrap font-mono font-semibold tabular-nums text-foreground">{zeile.value}</dd>
              </div>
            ))}
          </dl>

          <div>
            <h3 className="font-mono text-caption uppercase tracking-label text-foreground-muted">Preisbeispiele je Zylinder</h3>
            <ul className="mt-2 border-t border-border">
              {beispiele.map((b) => (
                <li key={`${b.name}-${b.masse}`} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-border py-3">
                  <span className="text-small text-foreground">
                    {b.name}
                    <span className="block text-foreground-muted">{b.masse}</span>
                  </span>
                  <span className="whitespace-nowrap font-mono text-body font-semibold tabular-nums text-foreground">{formatCents(b.preis)}</span>
                </li>
              ))}
            </ul>
            {gruppe && (
              <p className="mt-4 text-small leading-relaxed text-foreground-muted">
                Beispiel gleiche Schließung: zwei Doppelzylinder{' '}
                {masseText(gruppe.posten.ausfuehrung, gruppe.posten.aussenMm, gruppe.posten.innenMm)} kosten zusammen{' '}
                <span className="whitespace-nowrap font-mono font-semibold tabular-nums text-foreground">{formatCents(gruppe.zylinderCents)}</span>{' '}
                und bringen {gruppe.enthalten} gleiche Schlüssel mit. Zwei zusätzliche Schlüssel kosten{' '}
                <span className="whitespace-nowrap font-mono tabular-nums text-foreground">{formatCents(gruppe.mit.schluesselCents)}</span>, zusammen{' '}
                <span className="whitespace-nowrap font-mono font-semibold tabular-nums text-foreground">{formatCents(gruppe.mit.summeCents)}</span>.{' '}
                {daten.hinweise.gruppe}
              </p>
            )}
          </div>
        </div>

        <div className="mt-12">
          <h3 className="text-title font-semibold text-foreground">Preistabellen</h3>
          <p className="mt-2 max-w-measure text-small leading-relaxed text-foreground-muted">
            Je Zylinder ohne zusätzlich bestellte Schlüssel. Bei Doppel- und Knaufzylindern zeigen die Zeilen das Außenmaß und
            die Spalten das Innenmaß, jeweils in Millimetern. Preise in Euro brutto.
          </p>
          <div className="mt-6">
            <MagtecPreistabellen daten={daten} />
          </div>
        </div>
        <PreisHinweis alle className="mt-6" />
        <p className="mt-1 text-caption text-foreground-muted">
          Preisstand: {daten.preisstand}.{bestaetigt ? '' : ` ${PREISE_IN_ABSTIMMUNG}.`}
        </p>
      </Section>

      {/* 05 Hinweise zur Lieferung und zu Nachbestellungen */}
      <Section tight>
        <SectionHeading nummer="05" eyebrow="Gut zu wissen" title="Sicherungskarte und Nachbestellung" />
        <Alert tone="info" title={daten.profil.hinweisTitel} className="mt-6 max-w-3xl">
          {daten.lieferumfang} {daten.hinweise.nachbestellung}{' '}
          <Link href={MAGTEC_SONDERANFRAGE} className="font-semibold text-primary hover:underline">
            Nachbestellung anfragen
          </Link>
        </Alert>
      </Section>

      {/* 06 Fragen */}
      <Section tone="muted" tight>
        <SectionHeading nummer="06" eyebrow="Fragen und Antworten" title={`Häufige Fragen zu ${NAME}`} />
        <Accordion items={faq} className="mt-8" />
      </Section>

      {/* 07 Weiterlesen */}
      <Section tight>
        <SectionHeading nummer="07" eyebrow="Weiterlesen" title="Passende Bereiche" />
        <ul className="mt-8 border-t border-border">
          {[
            { href: '/gleichschliessende-zylinder', label: 'Gleichschließende Zylinder und Sperrschließungen' },
            { href: '/bks-pz-88', label: 'BKS PZ 88 nach Maß' },
            { href: '/schliessanlagen', label: 'Schließanlage planen' },
            { href: '/elektronische-zutrittsloesungen', label: 'Elektronische Zutrittslösungen' },
            { href: '/ratgeber/zylinder-richtig-ausmessen', label: 'Zylinder richtig ausmessen' },
          ].map((link) => (
            <li key={link.href} className="border-b border-border">
              <Link href={link.href} className="group flex min-h-touch-lg items-center justify-between gap-4 py-5">
                <span className="text-title-sm font-semibold text-foreground group-hover:text-primary">{link.label}</span>
                <GlyphPfeilRechts
                  size={18}
                  className="shrink-0 text-foreground-muted transition-transform duration-quick zeiger:group-hover:translate-x-1"
                />
              </Link>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}
