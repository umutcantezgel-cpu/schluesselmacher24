import type { Metadata } from 'next';
import Link from 'next/link';

import { getAbusMagtec, getBildstellen, getCollection, getPageContent, getSettings } from '@/lib/data';
import { mitFoto, fotoDerStelle } from '@/components/ui/bildstelle';
import { seoAdresse } from '@/lib/seo/kanonisch';
import { MAGTEC_TITEL, magtecFakten, magtecFragen, nachbestellHinweis } from '@/lib/abus-magtec/fragen';
import { MAGTEC_POSITION, MAGTEC_SONDERANFRAGE } from '@/lib/abus-magtec/kern';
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
import { MagtecGrundpreise, MagtecPreistabellen } from '@/components/abus-magtec/preistabellen';
import { MAGTEC_WEGE } from '@/components/abus-magtec/wege';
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
import { Medienbild } from '@/components/ui/medienbild';
import { PfeilLink } from '@/components/ui/pfeil-link';
import { SeitenMotiv } from '@/components/ui/motivbild';
import { GlyphLineal } from '@/components/visual/glyphen/lineal';
import { GlyphPfeilRechts } from '@/components/visual/glyphen/pfeil-rechts';
import { SchnittAnsicht } from '@/components/zylindersystem/schnitt-ansicht';
import { SperrschliessungErklaerung } from '@/components/zylindersystem/wege';
import { ModulzylinderAussen, ModulzylinderSchnitt } from '@/components/zylindersystem/zylinder-zeichnungen';

/*
 * Übersicht ABUS Magtec (Paket B28-MAGTEC-01, Umsetzung P5 nach T2): was Magtec ist (nur Angaben des Briefings
 * und des Meetings vom 21.12.2026), die Abgrenzung zu elektronischen Systemen, die zwei Wege als gleich große Karten,
 * die Modelle 1500 und 2500 (A-202), Messhilfe, das Preisraster als lesbare Tabellen und Beispiele. Jede Zahl kommt aus den Daten (`getAbusMagtec`), die Messhilfe aus dem
 * Zylinderkatalog. Solange die Inhaberin die Preise nicht freigegeben hat, steht überall „Preise in Abstimmung,
 * Bestellung bald möglich“, und die Wege enden in einer kostenlosen Anfrage.
 */

const ROUTE = 'abus-magtec';
const NAME = 'ABUS Magtec';

/** Breite der Schnittansicht für die Bilder des Medien-Pakets. */
const SCHNITT_SIZES = '(min-width: 1024px) 700px, calc(100vw - 56px)';

/** ABUS Vitess und Bravus gibt es nur als Schließanlage mit eigenem Angebot (A-202). */
const ANLAGE_ANFRAGE = '/schliessanlagen/konfigurator';

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPageContent(ROUTE);
  return {
    title: page?.seo.title ?? 'ABUS Magtec 1500 und 2500 nach Maß',
    description:
      page?.seo.description
      ?? 'ABUS Magtec 1500 und 2500: mechanische Profilzylinder mit Magnettechnologie, als Einzelschließung '
        + 'oder Sperrschließung nach Ihren Maßen.',
    ...seoAdresse(page?.seo, { canonical: `/${ROUTE}` }),
  };
}

/** Rechenbeispiele je Bauform, gerechnet für das erste Modell; die Preise rechnet die Formel aus den Daten. */
const BEISPIELE: Array<Pick<SystemZylinder, 'ausfuehrung' | 'aussenMm' | 'innenMm'>> = [
  { ausfuehrung: 'doppel-standard', aussenMm: 30, innenMm: 30 },
  { ausfuehrung: 'doppel-standard', aussenMm: 30, innenMm: 45 },
  { ausfuehrung: 'doppel-ng', aussenMm: 30, innenMm: 35 },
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
  const [page, daten, katalog, fotos, settings] = await Promise.all([
    getPageContent(ROUTE),
    getAbusMagtec(),
    getCollection('cylinderCatalog'),
    getBildstellen(),
    getSettings(),
  ]);
  const r = daten.regeln;
  const bestaetigt = preiseBestaetigt(daten);
  const faq = page?.faq.length ? page.faq : magtecFragen(daten);
  const beispiele = BEISPIELE.flatMap((b) => {
    const a = ausfuehrungVon(daten, b.ausfuehrung);
    const preis = stueckpreisCents(daten, b);
    return a && preis !== null ? [{ name: ausfuehrungsName(a), masse: masseText(a, b.aussenMm, b.innenMm), preis }] : [];
  });
  const [beispielModell] = daten.modelle;
  const gruppe = gruppenBeispiel(daten);
  const kurztext =
    page?.subline
    ?? `${daten.angebot}. Sie wählen, ob jeder Zylinder seine eigene Schließung bekommt oder mehrere Türen mit einem Schlüssel schließen.`;
  const crumbs = [{ href: `/${ROUTE}`, label: NAME }];

  const produktFoto = mitFoto(
    {
      stelle: 'abus-magtec-produkt',
      motif: 'Produktfoto ABUS Magtec Doppelzylinder mit Schlüssel, Seitenansicht',
      ratio: '4/3',
      note: 'Nur ein echtes ABUS-Foto mit Nutzungsrechten oder ein eigenes Foto des gelieferten Zylinders.',
    },
    fotos,
  );

  const fakten = magtecFakten(daten);

  // Ein vom Betrieb hochgeladenes Foto der Kopf-Bildstelle füllt den dunklen Kopf (vor dem Bild der Hero-Familie).
  const kopfFoto = mitFoto({ stelle: 'abus-magtec-kopf', motif: 'Messzeichnung Profilzylinder mit Außenmaß A und Innenmaß B', ratio: '16/9' }, fotos).bild;

  return (
    <>
      <JsonLd
        data={pageGraphSchema({
          path: `/${ROUTE}`,
          name: page?.headline ?? MAGTEC_TITEL,
          service: { name: `${NAME} Schließzylinder nach Maß`, description: kurztext },
          description: page?.seo.description,
          crumbs,
          faq,
        })}
      />

      <PageHeader
        art="themenwelt"
        bild={{ foto: kopfFoto }}
        eyebrow={bestaetigt ? PROCESS_LABELS.direktkauf.label : PROCESS_LABELS['gefuehrte-anfrage'].label}
        title={page?.headline ?? MAGTEC_TITEL}
        lead={kurztext}
        crumbs={crumbs}
        actions={
          <>
            <ButtonLink href={MAGTEC_POSITION.einzel.konfigurator} size="lg" pfeil className="w-full sm:w-auto">
              Einzelschließung
            </ButtonLink>
            <PfeilLink href={MAGTEC_POSITION.sperr.konfigurator} variante="sektion">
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
        {!bestaetigt && <p className="mt-3 text-small font-semibold text-foreground">{PREISE_IN_ABSTIMMUNG}.</p>}
        <PreisHinweis alle className="mt-2" />
      </PageHeader>

      <Section id="wege" labelledBy="wege-titel" tight>
        <SectionHeading
          id="wege-titel"
          title="Einzelschließung oder Sperrschließung?"
          lead={
            bestaetigt
              ? 'Die Frage ist, welche Türen mit demselben Schlüssel schließen sollen. Beide Wege enden mit einer vollständigen Übersicht und erst dann im Warenkorb.'
              : 'Die Frage ist, welche Türen mit demselben Schlüssel schließen sollen. Beide Wege enden mit einer vollständigen Übersicht. Solange die Preise in Abstimmung sind, schicken Sie sie uns als kostenlose Anfrage.'
          }
        />
        <SperrschliessungErklaerung anfrage={MAGTEC_SONDERANFRAGE} className="mt-8" />
        <ul className="mt-8 grid gap-6 md:grid-cols-2 md:gap-gutter">
          {MAGTEC_WEGE.map((weg) => (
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
          Je Zusammenstellung sind bis zu {SYSTEM_GRENZEN.einzelZylinder} Zylinder möglich. Brauchen Sie mehr,{' '}
          <Link href="/service-und-termin/kontakt" className="font-semibold text-accent hover:underline">
            schreiben Sie uns kurz
          </Link>
          , wir erstellen ein individuelles Angebot. Sollen Schlüssel nur einige Türen öffnen, ist das eine Schließanlage.
          Dafür gibt es die{' '}
          <Link href="/schliessanlagen" className="font-semibold text-accent hover:underline">
            kostenlose Anfrage für Schließanlagen
          </Link>
          .
        </p>
        <SeitenMotiv seite="/abus-magtec" className="mt-8" />
      </Section>

      <Section id="ausfuehrungen" tone="muted" labelledBy="system-titel">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-gutter">
          <div className="lg:col-span-5">
            <SectionHeading id="system-titel" title={`Was ist ${NAME}?`} />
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
              className="mt-4 inline-flex min-h-touch items-center gap-2 text-small font-semibold text-accent hover:underline"
            >
              Elektronische Zutrittslösungen finden Sie in einem eigenen Bereich
              <GlyphPfeilRechts size={16} className="shrink-0" />
            </Link>
          </div>
          <div className="lg:col-span-7">
            {/* Ohne Foto des Betriebs das Symbolbild der Bauform mit der Zeile „Symbolbild“ (A-119); ein Foto hat Vorrang. */}
            <Bildrahmen
              bildId={SYSTEM_BILD['abus-magtec']}
              kaufweg
              foto={fotoDerStelle(produktFoto)}
              ratio="4/3"
              sizes="(min-width: 1024px) 609px, 100vw"
            />
          </div>
        </div>

        <h3 className="mt-12 text-title-sm font-semibold text-foreground">Magtec 1500 oder Magtec 2500?</h3>
        <ul className="mt-4 grid gap-6 md:grid-cols-2 md:gap-gutter">
          {daten.modelle.map((m) => (
            <li key={m.id} className="rounded-karte border border-border bg-surface p-6">
              <p className="text-body font-semibold text-foreground">{m.name}</p>
              <p className="mt-1 text-small text-foreground-muted">{m.technik}</p>
              <p className="mt-3 text-small text-foreground-muted">
                Doppelzylinder 30/30&nbsp;mm{' '}
                <span className="whitespace-nowrap font-semibold tabular-nums text-foreground">{formatCents(m.regeln.doppelzylinderCents)}</span>
              </p>
            </li>
          ))}
        </ul>
        <p className="mt-3 max-w-[797px] text-small text-foreground-muted">
          Maße, Aufpreise und enthaltene Schlüssel sind bei beiden gleich. Das Modell wählen Sie zu Beginn der Zusammenstellung
          und können es bis zur Übersicht ändern, ohne Türen und Maße neu einzugeben.
        </p>

        {/* Modularer Aufbau (REQ-25): Zeichnung ohne Stifte, denn Magtec arbeitet mit Magnettechnologie im Schlüssel. */}
        <div className="mt-12 grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-gutter">
          <SchnittAnsicht
            aussen={
              <Medienbild id="Z02" sizes={SCHNITT_SIZES} ohneZeile>
                <ModulzylinderAussen title="Modularer Doppelzylinder von der Seite, in der Mitte der Schließbart." />
              </Medienbild>
            }
            schnitt={
              <Medienbild id="Z02-X" sizes={SCHNITT_SIZES} ohneZeile>
                <ModulzylinderSchnitt title="Derselbe Doppelzylinder im Schnitt: Module zu beiden Seiten sitzen auf einem durchgehenden Steg aus Stahl." />
              </Medienbild>
            }
            unterschrift="Schema, nicht maßstäblich."
            className="lg:col-span-7"
          />
          <div className="lg:col-span-5">
            <h3 className="text-title-sm font-semibold text-foreground">Modular mit Stahlsteg</h3>
            <p className="mt-2 text-body leading-relaxed text-foreground">{daten.hinweise.stahlsteg}</p>
            <h3 id="falsch-gemessen" className="mt-6 scroll-mt-28 text-title-sm font-semibold text-foreground">
              Falsch gemessen?
            </h3>
            <p className="mt-2 text-body leading-relaxed text-foreground">{daten.hinweise.umbau}</p>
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
                ab <span className="font-semibold tabular-nums text-foreground">{formatCents(abPreisCents(daten, a))}</span>
              </p>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-small text-foreground-muted">
          {daten.hinweise.sondermasse}{' '}
          <Link href={MAGTEC_POSITION.einzel.konfigurator} className="font-semibold text-accent hover:underline">
            Anderes Maß im Konfigurator eintragen
          </Link>{' '}
          oder{' '}
          <Link href={MAGTEC_SONDERANFRAGE} className="font-semibold text-accent hover:underline">
            andere Ausführung anfragen
          </Link>
        </p>
        <PreisHinweis alle className="mt-3" />

        <h3 className="mt-12 text-title-sm font-semibold text-foreground">ABUS Vitess und ABUS Bravus</h3>
        <p className="mt-2 max-w-[797px] text-body leading-relaxed text-foreground">
          Sollen Schlüssel nur einige Türen öffnen, planen wir eine Schließanlage: mit Magtec oder mit ABUS Vitess 1000, 2000
          und 4000 oder ABUS Bravus 2000 und 3000. Vitess und Bravus gibt es auch verkürzt mit 28/32, 28/37, 28/42 und
          28/47&nbsp;mm. Jede Schließanlage bekommt ein eigenes Angebot.
        </p>
        <PfeilLink href={ANLAGE_ANFRAGE} className="mt-1">
          Schließanlage planen und anfragen
        </PfeilLink>
      </Section>

      <Section id="messen" labelledBy="messen-titel">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-gutter">
          <div className="lg:col-span-5">
            <SectionHeading id="messen-titel" title={katalog.measuringInfo.title} lead={katalog.measuringInfo.body} />
            <ol className="mt-4 border-t border-border">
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
              <li><span className="font-semibold text-foreground">Länge:</span> {daten.hinweise.verlaengerung}</li>
            </ul>
            <Alert tone="warning" title="Maße vor dem Absenden prüfen" className="mt-7">
              Die Zylinder werden nach Ihren Angaben gefertigt. Ein zu kurzer Zylinder lässt sich nicht sicher schließen, ein
              zu langer steht vor.{' '}
              <a href="#falsch-gemessen" className="font-semibold text-accent hover:underline">
                Was gilt, wenn Sie falsch gemessen haben
              </a>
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
          lead={`Der Grundpreis gilt für 30/30 mm, beim Halbzylinder für 30/10 mm. ${daten.hinweise.verlaengerung} Je 5 mm kostet ${formatCents(r.verlaengerungJeStufeUndSeiteCents)}.`}
        />
        {!bestaetigt && (
          <Alert tone="info" title={PREISE_IN_ABSTIMMUNG} className="mt-6 max-w-3xl">
            Die Preise sind sichtbar, aber noch nicht freigegeben. Ihre Zusammenstellung schicken Sie bis dahin als kostenlose
            Anfrage; Sie bekommen ein Angebot mit dem verbindlichen Preis.
          </Alert>
        )}
        <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:gap-gutter">
          <div>
            <MagtecGrundpreise daten={daten} />
            <dl className="text-small">
              {[
                { label: 'Aufpreis Not- und Gefahrenfunktion (Doppelzylinder)', value: `+ ${formatCents(r.gefahrenfunktionAufpreisCents)}` },
                ...(r.freilaufAufpreisCents === undefined
                  ? []
                  : [{ label: 'Aufpreis Freilaufkupplung (Doppelzylinder, statt Not- und Gefahrenfunktion)', value: `+ ${formatCents(r.freilaufAufpreisCents)}` }]),
                { label: 'Je 5 mm Verlängerung und verlängerter Seite', value: `+ ${formatCents(r.verlaengerungJeStufeUndSeiteCents)}` },
                { label: 'Schlüssel je Zylinder', value: `${r.schluesselInklusive} enthalten` },
                { label: 'Zusätzlicher Schlüssel bei gemeinsamer Bestellung', value: formatCents(r.schluesselCents) },
                { label: 'Einzelschlüssel bei späterer berechtigter Nachbestellung (Anfrage)', value: formatCents(daten.nachbestellungSchluesselCents) },
              ].map((zeile) => (
                <div key={zeile.label} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-border py-3">
                  <dt className="text-foreground-muted">{zeile.label}</dt>
                  <dd className="whitespace-nowrap font-semibold tabular-nums text-foreground">{zeile.value}</dd>
                </div>
              ))}
            </dl>
            {/* Erstauslieferung und Nachbestellung (REQ-28), derselbe Satz wie im Konfigurator am Schlüsselfeld. */}
            <p className="mt-4 text-small leading-relaxed text-foreground-muted">{nachbestellHinweis(daten)}</p>
          </div>

          <div>
            <h3 className="text-caption font-semibold text-foreground-muted">Preisbeispiele je Zylinder, {beispielModell.name.replace('ABUS ', '')}</h3>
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
            {gruppe && (
              <p className="mt-4 text-small leading-relaxed text-foreground-muted">
                Beispiel gleiche Schließung: zwei Doppelzylinder{' '}
                {masseText(gruppe.posten.ausfuehrung, gruppe.posten.aussenMm, gruppe.posten.innenMm)} kosten zusammen{' '}
                <span className="whitespace-nowrap font-semibold tabular-nums text-foreground">{formatCents(gruppe.zylinderCents)}</span>{' '}
                und bringen {gruppe.enthalten} gleiche Schlüssel mit. Zwei zusätzliche Schlüssel kosten{' '}
                <span className="whitespace-nowrap tabular-nums text-foreground">{formatCents(gruppe.mit.schluesselCents)}</span>, zusammen{' '}
                <span className="whitespace-nowrap font-semibold tabular-nums text-foreground">{formatCents(gruppe.mit.summeCents)}</span>.{' '}
                {daten.hinweise.gruppe}
              </p>
            )}
          </div>
        </div>

        <div className="mt-12">
          <h3 className="text-title font-semibold text-foreground">Preistabellen</h3>
          <p className="mt-2 max-w-[797px] text-small leading-relaxed text-foreground-muted">
            Je Zylinder ohne zusätzlich bestellte Schlüssel. Not- und Gefahrenfunktion und Freilaufkupplung fertigen wir erst,
            wenn feststeht, dass sie technisch zu Ihrem Zylinder passen. Bei Doppel- und Knaufzylindern zeigen die Zeilen das Außenmaß und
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

      <Section tight labelledBy="sicherung-titel">
        <SectionHeading id="sicherung-titel" title="Sicherungskarte und Nachbestellung" />
        <Alert tone="info" title={daten.profil.hinweisTitel} className="mt-6 max-w-3xl">
          {daten.lieferumfang} {daten.hinweise.nachbestellung}{' '}
          <Link href={MAGTEC_SONDERANFRAGE} className="font-semibold text-accent hover:underline">
            Nachbestellung anfragen
          </Link>
        </Alert>
        <p className="mt-4 text-small text-foreground-muted">
          <a href="#preise" className="inline-flex min-h-touch items-center font-semibold text-accent hover:underline">
            Was ein nachbestellter Schlüssel kostet
          </a>
        </p>
      </Section>

      <Section tone="muted" tight labelledBy="fragen-titel">
        <SectionHeading id="fragen-titel" title={`Häufige Fragen zu ${NAME}`} />
        <Accordion items={faq} className="mt-8" />
      </Section>

      <Section tight labelledBy="weiter-titel">
        <SectionHeading id="weiter-titel" title="Passende Bereiche" />
        <ul className="mt-8 border-t border-border">
          {[
            { href: '/gleichschliessende-zylinder', label: 'Gleichschließende Zylinder' },
            { href: '/bks-pz-88', label: 'BKS PZ 88 nach Maß' },
            { href: '/schliessanlagen', label: 'Schließanlage planen' },
            { href: '/elektronische-zutrittsloesungen', label: 'Elektronische Zutrittslösungen' },
            { href: '/ratgeber/zylinder-richtig-ausmessen', label: 'Zylinder richtig ausmessen' },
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

      <AbschlussBand settings={settings} anfrage={{ href: '/abus-magtec/einzelschliessung', label: 'Einzelschließung' }} />
    </>
  );
}
