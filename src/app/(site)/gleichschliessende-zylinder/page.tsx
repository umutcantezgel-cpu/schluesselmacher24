import type { Metadata } from 'next';
import Link from 'next/link';

import { getAbusMagtec, getBildstellen, getBksPz88, getCodeLines, getCollection, getHersteller, getPageContent, getRubrik, getSettings } from '@/lib/data';
import { abPreisJeSystem } from '@/app/(site)/shop/kategorie-weg';
import { oeffentlicheEintraege } from '@/lib/beispiele';
import { istBestellbar } from '@/lib/data/shop';
import { CODE_ANFRAGE_PFAD } from '@/lib/wege/code-anfrage';
import { mitFoto } from '@/components/ui/bildstelle';
import { KleineZeichnung } from '@/components/ui/kleine-zeichnung';
import { seoAdresse } from '@/lib/seo/kanonisch';
import { TutorialHinweisSeite } from '@/components/tutorial/tutorial-hinweis-seite';
import { tutorialVerweiseFuer } from '@/lib/tutorials/hinweise';
import { verweiseNachAbschnitt } from '@/lib/tutorials/tutorials';
import { HerstellerBereich } from '@/components/hersteller/hersteller-bereich';
import { PROCESS_LABELS } from '@/lib/navigation';
import { formatCents, formatMillimeter } from '@/lib/format';
import { PreisHinweis } from '@/components/recht/preis-hinweis';
import { cn } from '@/lib/cn';
import { Accordion } from '@/components/ui/accordion';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { ButtonLink } from '@/components/ui/button';
import { ImagePlaceholder } from '@/components/ui/image-placeholder';
import { Bildrahmen } from '@/components/ui/bildrahmen';
import { InfoTip } from '@/components/ui/info-tip';
import { SeitenMotiv } from '@/components/ui/motivbild';
import { PageHeader } from '@/components/layout/page-header';
import { NachbestellenAbschnitt, sicherungskartenLinie } from '@/components/schliessung/nachbestellen';
import { AbschlussBand } from '@/components/leistung/abschluss-band';
import { RubrikAblauf } from '@/components/rubrik/rubrik-ablauf';
import { Pz88Wege } from '@/components/bks-pz88/wege';
import { kaufkarten } from '@/components/shop/zylinder-kauf-abschnitt';
import { MagtecWege } from '@/components/abus-magtec/wege';
import { PREISE_IN_ABSTIMMUNG, preiseBestaetigt } from '@/lib/zylindersystem/kern';
import { Section, SectionHeading } from '@/components/layout/section';
import { JsonLd, pageGraphSchema } from '@/components/seo/json-ld';
import { GlyphHaken } from '@/components/visual/glyphen/haken';
import { GlyphPfeilRechts } from '@/components/visual/glyphen/pfeil-rechts';
import { BAUFORM_BILD } from '@/lib/konfigurator/bauform-bild';
import { GLEICHSCHLIESSUNG_FAQ } from './faq';
import { Hinweispunkte, HinweisListe } from '@/components/visual/interaktiv/hinweispunkte';
import { STIFTZUHALTUNG_HINWEISE } from '@/components/visual/interaktiv/stiftzuhaltung-hinweise';

/** Telefon-Ausschnitt der Stiftzuhaltung (viewBox 480 × 270): Beschriftung „Trennlinie“, Gehäuse und alle fünf Stifte. */
const STIFTZUHALTUNG_AUSSCHNITT = { x: 58, y: 30, breite: 370, hoehe: 200, vollBreite: 480, vollHoehe: 270 } as const;

const ROUTE = 'gleichschliessende-zylinder';

/** Anzeige statt eines Betrags bei gesetztem Haken „Preis nicht bestätigt“ (FA-SHOP-04, R9). */
const PREIS_AUF_ANFRAGE = 'Preis auf Anfrage';

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPageContent(ROUTE);
  return {
    title: page?.seo.title ?? 'Gleichschließende Zylinder bestellen',
    description:
      page?.seo.description
      ?? 'Ein Schlüssel für mehrere Türen: Sie wählen für jede Tür den passenden Zylinder und seine Maße. '
        + 'Alle Zylinder bekommen dieselbe Schließung.',
    ...seoAdresse(page?.seo, { canonical: `/${ROUTE}` }),
  };
}


/** Beispiel einer Bestellung, kein echter Auftrag; keine Preis- oder Produktangabe. */
const ORDER_EXAMPLE = [
  { position: 'Haustür', form: 'Doppelzylinder', measure: '30 / 35' },
  { position: 'Wohnungstür', form: 'Doppelzylinder', measure: '40 / 40' },
  { position: 'Kellertür', form: 'Doppelzylinder', measure: '55 / 30' },
];

export default async function CylinderOverviewPage() {
  // Rubrik dieser Seite: Ziel des Übergangs aus der Hub-Kachel (B-35)
  const rubrik = await getRubrik('sperrschliessung');
  const [page, catalog, codeLines, hersteller, tutorials, tutorialsMessen, tutorialsFunktion, fotos, settings] = await Promise.all([
    getPageContent(ROUTE),
    getCollection('cylinderCatalog'),
    getCodeLines(),
    getHersteller(),
    tutorialVerweiseFuer('gleichschliessende-zylinder'),
    tutorialVerweiseFuer('gleichschliessende-zylinder-messen'),
    tutorialVerweiseFuer('gleichschliessende-zylinder-funktion'),
    getBildstellen(),
    getSettings(),
  ]);
  // Tutorial-Hinweise (FA-INHALT-01B) je beim passenden Abschnitt: Messen bei der Messhilfe, Funktion bei der Funktion, der Rest beim Grundprinzip.
  const [hinweiseMessen, hinweiseFunktion, hinweiseGrundprinzip] = verweiseNachAbschnitt(tutorials, tutorialsMessen, tutorialsFunktion);

  const forms = catalog.forms.filter((form) => form.active);
  const functions = catalog.functions.filter((fn) => fn.active);
  const extras = catalog.extras.filter((extra) => extra.active);
  const faq = page?.faq.length ? page.faq : GLEICHSCHLIESSUNG_FAQ;
  // Ab-Preis an den BKS-Wegen aus der Preisliste (Plan „Direkt kaufen“ 12/2026); ohne Freigabe kein Betrag.
  const [bks, magtec] = await Promise.all([getBksPz88(), getAbusMagtec()]);
  const bksAb = abPreisJeSystem(bks);
  // Schließplan in der Spalte „Gleichschließung“ (A-119, V-04): nur unter denselben Bedingungen wie seine Kaufkarte.
  const [plan] = kaufkarten(['schliessplan'], { bks, katalog: catalog });

  // Gepflegte Verweise zuerst, ergänzende danach — doppelte Ziele entfallen.
  const relatedLinks = [
    ...(page?.seo.internalLinks ?? []),
    { href: '/ratgeber/zylinder-richtig-ausmessen', label: 'Zylinder richtig ausmessen' },
    { href: '/schliessanlagen', label: 'Schließanlagen planen' },
    // „Bestellen“ nur mit bestellbaren Codelinien, sonst „anfragen“ wie auf der Startseite (R4, A-046).
    oeffentlicheEintraege(codeLines).some((l) => istBestellbar(l))
      ? { href: '/schluessel-nach-code', label: 'Schlüssel nach Code bestellen' }
      : { href: CODE_ANFRAGE_PFAD, label: 'Schlüssel nach Code anfragen' },
    { href: '/tuer-und-schliesstechnik', label: 'Tür- und Schließtechnik' },
    { href: '/service-und-termin/kontakt', label: 'Frage zur Zusammenstellung stellen' },
  ].filter(
    (link, index, all) => all.findIndex((other) => other.href === link.href) === index,
  );

  const facts = [
    { label: 'Bauformen', value: `${forms.length} zur Auswahl` },
    { label: 'Zylinder je Bestellung', value: `bis ${catalog.maxCylinders}` },
    { label: 'Gemeinsame Schlüssel', value: `bis ${catalog.maxKeys}` },
    { label: 'Im Grundpreis enthalten', value: `${catalog.includedKeys} Schlüssel` },
  ];

  // Haken „Preis nicht bestätigt“ (FA-SHOP-04): Solche Einträge nennen keinen Betrag, sie gehen in die Anfrage.
  const formOffen = forms.some((form) => form.priceUnconfirmed);
  const keineBestellbar = forms.length > 0 && forms.every((form) => form.priceUnconfirmed);

  // Sichtbarer Kurztext im Seitenkopf, zugleich Beschreibung der Leistung in den Strukturdaten (FA-25-10).
  // Ist keine Bauform bestellbar, verspricht der Kopf keinen Direktkauf.
  const kurztext = keineBestellbar
    ? 'Ein Schlüssel für mehrere Türen. Sie stellen die Zylinder selbst zusammen und bekommen ein Angebot.'
    : page?.subline ?? 'Ein Schlüssel für mehrere Türen. Sie stellen die Zylinder selbst zusammen und bestellen direkt.';

  // Ein vom Betrieb hochgeladenes Foto der Kopf-Bildstelle füllt den dunklen Kopf (vor dem Bild der Hero-Familie).
  const kopfFoto = mitFoto({ stelle: 'gleichschliessend-kopf', motif: 'Messzeichnung Profilzylinder mit Maß A und Maß B', ratio: '16/9' }, fotos).bild;

  // Die Zeichnung des Schnitts (K-01) mit ihrer Bildstelle. Hinweispunkte liegen nur über der Zeichnung:
  // hat die Bildstelle ein Foto, zeigt die Fläche das Foto, dessen Lagen wir nicht kennen, dann nur die Liste.
  const stiftSlot = mitFoto(
    {
      stelle: 'gleichschliessend-stifte',
      motif: 'Schnitt durch den Zylinder: der passende Schlüssel richtet die Stifte aus',
      ratio: '16/9',
      visual: { generator: 'stiftzuhaltung', params: { szene: 'scroll' } },
    },
    fotos,
  );
  const mitPunkten = !stiftSlot.bild?.url;

  return (
    <>
      <JsonLd
        data={pageGraphSchema({
          path: `/${ROUTE}`,
          name: page?.headline ?? 'Gleichschließende Zylinder (Sperrschließung)',
          service: { name: page?.headline ?? 'Gleichschließende Zylinder (Sperrschließung)', description: kurztext },
          description: page?.seo.description,
          crumbs: [{ href: `/${ROUTE}`, label: 'Gleichschließende Zylinder (Sperrschließung)' }],
          faq: faq,
        })}
      />

      <PageHeader
        art="themenwelt"
        bild={{ bildId: 'DE-H2', foto: kopfFoto }}
        bildAuftritt="iris"
        rubrik={rubrik}
        eyebrow={PROCESS_LABELS.direktkauf.label}
        title={page?.headline ?? 'Gleichschließende Zylinder (Sperrschließung)'}
        lead={kurztext}
        crumbs={[{ href: `/${ROUTE}`, label: 'Gleichschließende Zylinder (Sperrschließung)' }]}
        bereich={ROUTE}
        actions={
          <ButtonLink href={`/${ROUTE}/konfigurator`} size="lg" pfeil className="w-full sm:w-auto">
            Zylinder zusammenstellen
          </ButtonLink>
        }
      >
        {/* Eckdaten: die Werte stehen in einer ruhigen Reihe, mobil zweispaltig. Bricht ein Begriff um, bleiben
            die Werte einer Reihe trotzdem auf einer Linie (unten bündig, A-177). */}
        <dl className="grid grid-cols-2 border-y border-border sm:grid-cols-4">
          {facts.map((fact, index) => (
            <div
              key={fact.label}
              className={cn(
                'flex flex-col py-4 pr-3 sm:pr-4',
                index % 2 === 1 && 'border-l border-border pl-3 sm:pl-4',
                index >= 2 && 'border-t border-border sm:border-t-0',
                index === 2 && 'sm:border-l sm:border-border sm:pl-4',
              )}
            >
              <dt className="text-caption font-semibold text-foreground-muted">
                {fact.label}
              </dt>
              <dd className="mt-auto pt-1 text-title-sm font-semibold tabular-nums text-foreground">
                {fact.value}
              </dd>
            </div>
          ))}
        </dl>
      </PageHeader>

      {/* BKS PZ 88 (Paket B28-PZ88-01): die zwei eigenen Bestellwege deutlich oben. Der Konfigurator dieser Seite
          und alle Abschnitte darunter bleiben unverändert. */}
      <Section id="bks-pz-88" tone="muted" tight labelledBy="bks-pz-88-titel">
        <SectionHeading
          id="bks-pz-88-titel"
          title="BKS PZ 88: zwei eigene Bestellwege"
          lead="Schließzylinder BKS PZ 88 in Messing vernickelt, ohne Sicherungskarte, nach Ihren Maßen: als Einzelschließung mit eigenem Schlüssel je Zylinder oder als Sperrschließung mit einem Schlüssel je Gruppe."
        />
        <Pz88Wege
          className="mt-8"
          preis={
            bksAb === null ? undefined : (
              <>
                <p className="text-body text-foreground-muted">
                  ab <span className="font-bold tabular-nums text-foreground">{formatCents(bksAb)}</span>
                </p>
                <PreisHinweis alle className="mt-1" />
              </>
            )
          }
        />
        <Link
          href="/bks-pz-88"
          className="group mt-5 inline-flex min-h-touch items-center gap-2 text-small font-semibold text-accent hover:underline"
        >
          Alles zu BKS PZ 88: Ausführungen, Messhilfe und Preise
          <GlyphPfeilRechts size={16} className="transition-transform duration-quick zeiger:group-hover:translate-x-1" />
        </Link>

        {/* ABUS Magtec.1500 (Paket B28-MAGTEC-01): eigener mechanischer Bereich neben PZ 88, ohne Daten und ohne Preise. */}
        <div id="abus-magtec" className="mt-14 scroll-mt-28 border-t border-border pt-10">
          <SectionHeading
            id="abus-magtec-titel"
            title="ABUS Magtec.1500: eigener mechanischer Bereich"
            lead="Mechanisches Profilschließsystem von ABUS mit Magnettechnologie im Schlüssel, nach Ihren Maßen: als Einzelschließung oder als gleichschließende Gruppe. Keine elektronische Schließanlage."
          />
          {/* Wie auf /abus-magtec und im Shop: Solange der Inhaber die Preise nicht bestätigt hat, steht es hier (A-120, R9). */}
          {!preiseBestaetigt(magtec) && (
            <p role="note" className="mt-4 text-small font-semibold text-foreground">
              {PREISE_IN_ABSTIMMUNG}.
            </p>
          )}
          <MagtecWege className="mt-8" />
          <Link
            href="/abus-magtec"
            className="group mt-5 inline-flex min-h-touch items-center gap-2 text-small font-semibold text-accent hover:underline"
          >
            Alles zu ABUS Magtec.1500: Abgrenzung, Messhilfe und Preistabellen
            <GlyphPfeilRechts size={16} className="transition-transform duration-quick zeiger:group-hover:translate-x-1" />
          </Link>
        </div>
      </Section>

      {/* Grundprinzip: Text links, Schließplan rechts */}
      <Section tight labelledBy="grundprinzip-titel">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-gutter">
          <div className="lg:col-span-5">
            <SectionHeading
              id="grundprinzip-titel"
              title="Mehrere Zylinder, ein Schlüssel"
              lead={page?.intro}
            />

            <div className="prose-sm24 mt-6">
              <p>
                Alle Zylinder einer Bestellung bekommen dieselbe Schließung. Jeder mitgelieferte
                Schlüssel sperrt jede dieser Türen. Sie brauchen also nur noch einen Schlüssel statt
                eines ganzen Bundes.
              </p>
              <p>
                Die Zylinder selbst dürfen verschieden sein. Eine Haustür braucht andere Maße als eine
                Kellertür. Ein Garagentor kann eine andere Bauform brauchen als die Wohnungstür.
                Wichtig ist nur, dass alle Zylinder zusammen gefertigt werden.
              </p>
              <p>
                Eine Gleichschließung unterscheidet nicht zwischen Personen. Jeder Schlüssel öffnet
                jede Tür. Sollen einzelne Personen nur bestimmte Türen öffnen, brauchen Sie eine
                Schließanlage.
              </p>
            </div>

            <ul className="mt-6 border-t border-border">
              {[
                'Haus- und Wohnungstür mit demselben Schlüssel',
                'Keller, Dachboden und Nebeneingang einbinden',
                'Garage, Technikraum oder Gartenhaus ergänzen',
                'Mehrere Zylinder in einem Vorgang austauschen',
              ].map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 border-b border-border py-4 text-small text-foreground-muted"
                >
                  <GlyphHaken size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-accent" />
                  {item}
                </li>
              ))}
            </ul>

            {/* Tutorial-Hinweis (FA-INHALT-01B): Der Abschnitt erklärt das Prinzip schon, darum nur die Verweise. */}
            <TutorialHinweisSeite verweise={hinweiseGrundprinzip} variante="verweis" ort="gleichschliessende-zylinder" className="mt-6" />

            {/* L19 (A-121): Satz gleichschließender Zylinder als Bild zum Grundprinzip; im dunklen Kopf passte es nicht (A-097). */}
            <Bildrahmen bildId="L19" ratio="16/9" radius="bild" sizes="(min-width: 1024px) 40vw, 100vw" className="mt-8" />
          </div>

          <div className="lg:col-span-7">
            <ImagePlaceholder
              slot={mitFoto(
                {
                  stelle: 'gleichschliessend-schema',
                  motif: 'Schemazeichnung: drei Türen mit Zylindern, ein gemeinsamer Schlüssel',
                  ratio: '3/2',
                  note: 'Einfache technische Zeichnung, beschriftet. Kein Stockfoto.',
                  visual: { generator: 'schliessplan', params: { system: 'gleichschliessung', tueren: 3 } },
                },
                fotos,
              )}
            />

            {/* Kür K-01 (B-25): Beim Scrollen fährt der Schlüssel ein, die Stifte richten sich an der Trennlinie aus.
                Mobil der Ausschnitt mit Trennlinie und Stiften bis an den Rand, damit die Beschriftung lesbar bleibt (KERN 1.8).
                Ab 640 px liegen Hinweispunkte über der ganzen Zeichnung (nur ohne Foto der Bildstelle, siehe oben). */}
            <figure className="-mx-rand mt-10 sm:mx-0">
              {mitPunkten ? (
                <Hinweispunkte titel="Bauteile im Schnitt durch den Profilzylinder" punkte={STIFTZUHALTUNG_HINWEISE} kennung="stiftzuhaltung">
                  <ImagePlaceholder frei ausschnitt={STIFTZUHALTUNG_AUSSCHNITT} slot={stiftSlot} />
                </Hinweispunkte>
              ) : (
                <ImagePlaceholder frei ausschnitt={STIFTZUHALTUNG_AUSSCHNITT} slot={stiftSlot} />
              )}
              <figcaption className="mt-2 px-5 text-caption text-foreground-muted sm:px-0">
                Im Zylinder: Der passende Schlüssel hebt jeden Stift bis an die Trennlinie
              </figcaption>
            </figure>

            {/* Die Bauteile als Liste unter der Zeichnung; ab 640 px zeigen die Punkte in der Zeichnung, wo sie sitzen. */}
            <div className="mt-14">
              <h3 className="text-title-sm font-semibold text-foreground">Die Bauteile im Zylinder</h3>
              <p className="mt-2 text-foreground-muted">
                {mitPunkten
                  ? 'Die Liste unter der Zeichnung erklärt jedes Bauteil. Auf größeren Bildschirmen zeigen Punkte in der Zeichnung, wo es sitzt.'
                  : 'Die Liste unter der Zeichnung erklärt jedes Bauteil.'}
              </p>
              <HinweisListe punkte={STIFTZUHALTUNG_HINWEISE} kennung="stiftzuhaltung" className="mt-6 border-t border-border pt-4" />
            </div>

            <SeitenMotiv seite="/gleichschliessende-zylinder" className="mt-10" />
          </div>
        </div>

        {/* Ablauf aus den Rubrikdaten (G-10, G-11), im Abschnitt des Grundprinzips */}
        {rubrik && (
          <div className="mt-14 grid gap-8 border-t border-border pt-10 lg:grid-cols-12 lg:gap-gutter">
            <div className="lg:col-span-5">
              <h3 className="text-caption font-semibold text-foreground-muted">So läuft Ihr Auftrag ab</h3>
              <p className="mt-2 text-title-sm font-semibold text-foreground">Von der Zusammenstellung bis zur Lieferung</p>
            </div>
            <RubrikAblauf rubrik={rubrik} className="lg:col-span-7" />
          </div>
        )}
      </Section>

      {/* Hersteller früh auf der Seite (FA-INHALT-02): BKS und ABUS bei Sperrschließungen */}
      <HerstellerBereich hersteller={hersteller} bereich="sperrschliessung" tone="sunken" />

      {/* Bauformen: Stückliste mit Bild je Bauform */}
      <Section id="bauformen" tone="muted" labelledBy="bauformen-titel">
        <SectionHeading
          id="bauformen-titel"
          title="Welche Bauform passt an welche Tür?"
          lead="Die Bauform bestimmt, wie Sie den Zylinder bedienen, zum Beispiel mit Schlüssel auf beiden Seiten oder mit Knauf. Sie wählen sie im Konfigurator für jede Tür einzeln."
        />

        <ul className="mt-10 border-t border-border">
          {forms.map((form) => (
              <li
                key={form.id}
                className="grid gap-5 border-b border-border py-6 md:grid-cols-12 md:gap-gutter"
              >
                <div className="md:col-span-5">
                  {/* Kaufweg: Das Bild steht neben dem Grundpreis, darum die Zeile „Symbolbild“ (Dokument 05, 4.5c; Dokument 09, 3.8). */}
                  <Bildrahmen
                    bildId={BAUFORM_BILD[form.id]}
                    ratio="4/3"
                    sizes="(min-width: 1024px) 284px, 50vw"
                    kaufweg
                  />
                  <div className="mt-4 min-w-0">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-title-sm font-semibold text-foreground">{form.label}</h3>
                      <InfoTip hint={form.info} />
                    </div>
                    <p className="mt-2 max-w-measure text-small text-foreground-muted">
                      {form.description}
                    </p>
                  </div>
                </div>

                <div className="md:col-span-7">
                  <dl className="space-y-2 text-small">
                    <div className="flex flex-wrap justify-between gap-x-4 gap-y-1">
                      <dt className="font-semibold text-foreground-muted">Abgefragte Maße</dt>
                      <dd className="text-right text-foreground">
                        {form.measures === 'beide'
                          ? `${form.measureLabels.a} und ${form.measureLabels.b ?? ''}`
                          : form.measureLabels.a}
                      </dd>
                    </div>
                    <div className="flex flex-wrap justify-between gap-x-4 gap-y-1">
                      <dt className="font-semibold text-foreground-muted">Möglicher Bereich</dt>
                      <dd className="text-right font-mono tabular-nums text-foreground">
                        {formatMillimeter(form.minMm)} bis {formatMillimeter(form.maxMm)}
                      </dd>
                    </div>
                    <div className="flex flex-wrap justify-between gap-x-4 gap-y-1">
                      <dt className="font-semibold text-foreground-muted">Grundpreis</dt>
                      <dd className="text-right tabular-nums text-foreground">
                        {form.priceUnconfirmed ? PREIS_AUF_ANFRAGE : formatCents(form.basePriceCents)}
                      </dd>
                    </div>
                  </dl>

                  {form.priceUnconfirmed ? (
                    <p className="mt-4 max-w-measure text-caption text-foreground-muted">
                      Diese Bauform schicken Sie uns als Anfrage. Den Preis nennen wir Ihnen im Angebot.
                    </p>
                  ) : (
                    <p className="mt-4 max-w-measure text-caption text-foreground-muted">
                      Der Grundpreis gilt bis {formatMillimeter(form.baseLengthMm)} Gesamtlänge.
                      Darüber kommen {formatCents(form.lengthSurchargeCents)} je angefangene 5 mm
                      hinzu.
                    </p>
                  )}
                </div>
              </li>
          ))}
        </ul>
        {formOffen && (
          <p className="mt-4 max-w-measure text-small text-foreground-muted">
            Bei „{PREIS_AUF_ANFRAGE}“ ist der Preis noch nicht bestätigt. Solche Zylinder lassen sich nicht online
            bestellen; der Konfigurator führt Sie in die Anfrage.
          </p>
        )}
        <PreisHinweis alle className="mt-4" />
      </Section>

      {/* Funktion: zwei Spalten durch eine Haarlinie ab md */}
      <Section labelledBy="funktion-titel">
        <SectionHeading
          id="funktion-titel"
          title="Funktion des Zylinders"
          lead="Für jede Tür legen Sie fest, was passiert, wenn innen ein Schlüssel steckt. Mit der Not- und Gefahrenfunktion lässt sich die Tür dann trotzdem von außen öffnen. Nicht jede Funktion gibt es für jede Bauform."
        />

        <ul className="mt-10 grid border-t border-border md:grid-cols-2">
          {functions.map((fn, index) => (
            <li
              key={fn.id}
              className={cn(
                'border-b border-border py-6 md:py-8',
                index % 2 === 0 ? 'md:pr-gutter' : 'md:border-l md:border-border md:pl-gutter',
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <p className="text-title-sm font-semibold text-foreground">{fn.label}</p>
                <InfoTip hint={fn.info} />
              </div>
              <p className="mt-2 max-w-measure text-small text-foreground-muted">
                {fn.description}
              </p>
              <p className="mt-3 flex flex-wrap gap-2">
                {fn.forms.map((formId) => {
                  const match = catalog.forms.find((f) => f.id === formId);
                  return match ? (
                    <Badge key={formId} tone="outline">
                      {match.label}
                    </Badge>
                  ) : null;
                })}
              </p>
              {fn.priceUnconfirmed ? (
                <p className="mt-3 text-small text-foreground-muted">
                  Aufpreis je Zylinder: <span className="text-foreground">{PREIS_AUF_ANFRAGE}</span>
                </p>
              ) : fn.surchargeCents > 0 && (
                <p className="mt-3 text-small text-foreground-muted">
                  Aufpreis je Zylinder:{' '}
                  <span className="tabular-nums text-foreground">
                    {formatCents(fn.surchargeCents)}
                  </span>
                </p>
              )}
            </li>
          ))}
        </ul>

        {/* Tutorial-Hinweis (FA-INHALT-01B): Die Funktionen stehen schon hier, darum nur der Verweis. */}
        <TutorialHinweisSeite verweise={hinweiseFunktion} variante="verweis" ort="gleichschliessende-zylinder" className="mt-6" />
      </Section>

      {/* Messhilfe: nummerierte Schritte links, Messzeichnung rechts */}
      <Section id="messen" tone="muted" labelledBy="messen-titel">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-gutter">
          <div className="lg:col-span-5">
            {/* Kleine Zeichnung neben dem Messhilfe-Text (DE-06, Runde 5); die Messfigur mit Maß A und B bleibt
                (A-092-41). Ohne Bild im Register steht nur die Überschrift. */}
            <div className="flex items-start gap-6">
              <SectionHeading
                id="messen-titel"
                title={catalog.measuringInfo.title}
                lead={catalog.measuringInfo.body}
              />
              <KleineZeichnung bildId="DE-06" groesse={112} className="ml-auto" />
            </div>

            <ol className="mt-4 list-decimal border-t border-border pl-6 marker:font-semibold marker:text-foreground-muted">
              {[
                {
                  title: 'Stulpschraube suchen',
                  body: 'Das ist die Schraube in der Türkante, die den Zylinder hält. Von ihrer Mitte aus messen Sie beide Maße.',
                },
                {
                  title: 'Maß A nach außen messen',
                  body: 'Maß A ist die Länge nach außen. Messen Sie von der Mitte der Stulpschraube bis zum Ende des Zylinders auf der Außenseite der Tür.',
                },
                {
                  title: 'Maß B nach innen messen',
                  body: 'Maß B ist die Länge nach innen. Messen Sie von der Mitte der Stulpschraube bis zum Ende auf der Innenseite. Ein Halbzylinder hat dieses Maß nicht.',
                },
                {
                  title: 'Jede Tür einzeln notieren',
                  body: 'Türen desselben Gebäudes haben oft verschiedene Maße. Notieren Sie sie getrennt, bevor Sie den Konfigurator öffnen.',
                },
              ].map((step) => (
                <li key={step.title} className="min-w-0 border-b border-border py-5 pl-2">
                  <p className="text-title-sm font-semibold text-foreground">{step.title}</p>
                  <p className="mt-1 text-small text-foreground-muted">
                    {step.body}
                  </p>
                </li>
              ))}
            </ol>

            <Alert tone="warning" title="Maß vor Bestellung prüfen" className="mt-7">
              Ein zu kurzer Zylinder lässt sich nicht sicher schließen. Ein zu langer steht vor und
              ist leichter anzugreifen. Wir fertigen die Zylinder nach Ihren Angaben. Prüfen Sie die
              Maße deshalb vor dem Absenden noch einmal.
            </Alert>

            <p className="mt-5 max-w-measure text-small text-foreground-muted">
              Im Konfigurator wählen Sie Maß A und Maß B in Schritten von fünf Millimetern aus.
              Zeichnung und Messhinweis stehen dort direkt neben der Auswahl.
            </p>

            <Link
              href="/ratgeber/zylinder-richtig-ausmessen"
              className="mt-4 inline-flex min-h-touch items-center gap-2 text-small font-semibold text-accent hover:underline"
            >
              Ausführliche Anleitung zum Ausmessen
            </Link>

            {/* Tutorial-Hinweis (FA-INHALT-01B): Die Messhilfe steht schon hier, darum nur der Verweis zum Messen. */}
            <TutorialHinweisSeite verweise={hinweiseMessen} variante="verweis" ort="gleichschliessende-zylinder" className="mt-6" />
          </div>

          <div className="lg:col-span-7">
            <ImagePlaceholder slot={catalog.measuringFigure} />
          </div>
        </div>
      </Section>

      {/* Bestellbeispiel: ab md Tabelle, darunter dieselben Daten als gestapelte Zeilen */}
      <Section id="bestellbeispiel" tight labelledBy="bestellbeispiel-titel">
        <SectionHeading
          id="bestellbeispiel-titel"
          title="Beispiel für eine Bestellung"
          lead="Drei Türen mit verschiedenen Maßen bekommen eine gemeinsame Schließung. Wie viele Schlüssel Sie dazu möchten, legen Sie selbst fest."
        />

        <table className="mt-8 hidden w-full border-collapse overflow-hidden rounded-karte border border-border bg-surface text-left md:table">
          <caption className="sr-only">
            Beispiel für eine Bestellung mit drei gleichschließenden Zylindern
          </caption>
          <thead>
            <tr className="border-b border-border bg-surface-muted">
              <th scope="col" className="px-4 py-3 text-caption font-semibold text-foreground-muted">
                Tür
              </th>
              <th scope="col" className="px-4 py-3 text-caption font-semibold text-foreground-muted">
                Bauform
              </th>
              <th scope="col" className="px-4 py-3 text-caption font-semibold text-foreground-muted">
                Maß A / Maß B
              </th>
              <th scope="col" className="px-4 py-3 text-caption font-semibold text-foreground-muted">
                Schließung
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {ORDER_EXAMPLE.map((row) => (
              <tr key={row.position}>
                <td className="px-4 py-3 text-body font-semibold text-foreground">
                  {row.position}
                </td>
                <td className="px-4 py-3 text-body text-foreground-muted">{row.form}</td>
                <td className="px-4 py-3 font-mono text-body tabular-nums text-foreground">
                  {row.measure} mm
                </td>
                <td className="px-4 py-3 text-body text-foreground-muted">gleichschließend</td>
              </tr>
            ))}
          </tbody>
        </table>

        <dl className="mt-8 border-t border-border md:hidden">
          {ORDER_EXAMPLE.map((row) => (
            <div key={row.position} className="border-b border-border py-5">
              <dt className="text-title-sm font-semibold text-foreground">{row.position}</dt>
              <dd className="mt-3 text-small text-foreground-muted">
                <span className="block text-caption font-semibold text-foreground-muted">
                  Bauform
                </span>
                {row.form}
              </dd>
              <dd className="mt-2 text-small tabular-nums text-foreground">
                <span className="block text-caption font-semibold text-foreground-muted">
                  Maß A / Maß B
                </span>
                <span className="font-mono">{row.measure} mm</span>
              </dd>
              <dd className="mt-2 text-small text-foreground-muted">
                <span className="block text-caption font-semibold text-foreground-muted">
                  Schließung
                </span>
                gleichschließend
              </dd>
            </div>
          ))}
        </dl>

        <p className="mt-5 max-w-measure text-small text-foreground-muted">
          Alle drei Zylinder bekommen dieselbe Schließung. Dazu kommen so viele gemeinsame
          Schlüssel, wie Sie wählen. {catalog.includedKeys} Schlüssel sind im Grundpreis enthalten,
          {catalog.keyPriceUnconfirmed
            ? ' den Preis für jeden weiteren nennen wir auf Anfrage.'
            : ` jeder weitere kostet ${formatCents(catalog.keyPriceCents)}.`}{' '}
          Je Bestellung sind bis zu{' '}
          {catalog.maxKeys} gemeinsame Schlüssel und {catalog.maxCylinders} Zylinder möglich.
        </p>

        <div className="mt-7">
          <ButtonLink
            href={`/${ROUTE}/konfigurator`}
            size="lg"
            pfeil
            className="w-full justify-between text-left sm:w-auto"
          >
            Eigene Zusammenstellung starten
          </ButtonLink>
        </div>
      </Section>

      {/* Schutz und Optionen: Stückliste mit Preisen */}
      <Section tone="muted" tight labelledBy="schutz-titel">
        <SectionHeading
          id="schutz-titel"
          title="Was Sie zusätzlich festlegen können"
          lead="Diese Optionen wählen Sie im dritten Schritt des Konfigurators. Jede Option können Sie einzeln abwählen."
        />

        <div data-nachweis="" className="mt-8 max-w-[797px]">
          <Alert tone="nachweis">
            Dazu gehört die Sicherungskarte, also ein Nachweis, ohne den niemand Nachschlüssel bestellen kann.
          </Alert>
        </div>

        <ul className="mt-10 border-t border-border">
          {extras.map((extra) => (
            <li
              key={extra.id}
              className="grid gap-3 border-b border-border py-6 md:grid-cols-12 md:gap-gutter"
            >
              <div className="flex items-start justify-between gap-3 md:col-span-5">
                <p className="text-title-sm font-semibold text-foreground">{extra.label}</p>
                <InfoTip hint={extra.info} />
              </div>
              <p className="max-w-measure text-small text-foreground-muted md:col-span-4">
                {extra.description}
              </p>
              <p className="text-small font-semibold text-foreground-muted md:col-span-3 md:text-right">
                {extra.priceUnconfirmed ? (
                  <span className="text-foreground">{PREIS_AUF_ANFRAGE}</span>
                ) : (
                  <>
                    <span className="tabular-nums text-foreground">
                      {formatCents(extra.priceCents)}
                    </span>{' '}
                    {extra.unit === 'stueck' ? 'je Zylinder' : 'einmalig je Bestellung'}
                  </>
                )}
              </p>
            </li>
          ))}
        </ul>
        <PreisHinweis alle className="mt-4" />
      </Section>

      {/* Abgrenzung: zwei Spalten durch eine Haarlinie */}
      <Section id="abgrenzung" labelledBy="abgrenzung-titel">
        <SectionHeading
          id="abgrenzung-titel"
          title="Gleichschließung oder Schließanlage?"
          lead="Mit beiden haben Sie weniger Schlüssel. Der Unterschied ist, ob verschiedene Personen verschiedene Türen öffnen sollen."
        />

        <div className="mt-10 grid border-t border-border md:grid-cols-2">
          <div className="border-b border-border py-8 md:border-b-0 md:pr-gutter">
            <h3 className="text-title-sm font-semibold text-foreground">Gleichschließung</h3>
            <p className="mt-2 max-w-measure text-small text-foreground-muted">
              Alle Zylinder haben dieselbe Schließung. Jeder Schlüssel öffnet alles. Das passt für
              Einfamilienhäuser, Wohnungen mit Nebenräumen, Garagen und kleine Betriebe, in denen
              jede Person überall hinein darf.
            </p>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-small text-foreground-muted">
              <li>Alle Schlüssel haben dieselben Rechte</li>
              <li>Direkt im Konfigurator bestellbar</li>
              <li>Erweiterbar nur, wenn die Schließung hinterlegt wird</li>
            </ul>
            <div className="mt-5 flex flex-wrap gap-x-6">
              <Link
                href={`/${ROUTE}/konfigurator`}
                className="group inline-flex min-h-touch items-center gap-2 text-small font-semibold text-accent hover:underline"
              >
                Zum Konfigurator
                <GlyphPfeilRechts
                  size={16}
                  className="transition-transform duration-quick zeiger:group-hover:translate-x-1"
                />
              </Link>
              {plan && (
                <Link
                  href={plan.href}
                  className="group inline-flex min-h-touch items-center gap-2 text-small font-semibold text-accent hover:underline"
                >
                  {plan.titel}
                  <GlyphPfeilRechts
                    size={16}
                    className="transition-transform duration-quick zeiger:group-hover:translate-x-1"
                  />
                </Link>
              )}
            </div>
          </div>

          <div className="py-8 md:border-l md:border-border md:pl-gutter">
            <h3 className="text-title-sm font-semibold text-foreground">Schließanlage</h3>
            <p className="mt-2 max-w-measure text-small text-foreground-muted">
              Hier legen Sie fest, wer welche Tür öffnen darf. Das passt für Mehrfamilienhäuser,
              Verwaltungen, Praxen und Betriebe mit mehreren Bereichen.
            </p>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-small text-foreground-muted">
              <li>Verschiedene Rechte, zum Beispiel ein Hauptschlüssel für alle Türen</li>
              <li>Sie erfassen Ihr Vorhaben im Projektkonfigurator, statt direkt zu kaufen</li>
              <li>Wir planen mit Schließplan und schicken Ihnen ein Angebot</li>
            </ul>
            <Link
              href="/schliessanlagen"
              className="group mt-5 inline-flex min-h-touch items-center gap-2 text-small font-semibold text-accent hover:underline"
            >
              Zu den Schließanlagen
              <GlyphPfeilRechts
                size={16}
                className="transition-transform duration-quick zeiger:group-hover:translate-x-1"
              />
            </Link>
          </div>
        </div>
        <SeitenMotiv seite="/gleichschliessende-zylinder" index={1} className="mt-10" />
      </Section>

      {/* Nachbestellen mit Sicherungskarte */}
      <NachbestellenAbschnitt linie={sicherungskartenLinie(codeLines)} tone="muted" />

      {/* Fragen */}
      <Section tight labelledBy="fragen-titel">
        <SectionHeading
          id="fragen-titel"
          title="Häufige Fragen zur Gleichschließung"
        />
        <Accordion items={faq} className="mt-8" />
      </Section>

      {/* Weiterlesen: Stückliste, die ganze Zeile ist der Link */}
      <Section tone="muted" tight labelledBy="weiterlesen-titel">
        <SectionHeading
          id="weiterlesen-titel"
          title="Passende Bereiche"
          lead="Passt eine Gleichschließung nicht, finden Sie hier andere Wege."
        />

        <ul className="mt-8 border-t border-border">
          {relatedLinks.map((link) => (
            <li key={link.href} className="border-b border-border">
              <Link
                href={link.href}
                className="group flex min-h-touch-lg items-center justify-between gap-4 py-5"
              >
                <span className="text-title-sm font-semibold text-foreground group-hover:text-accent">
                  {link.label}
                </span>
                <GlyphPfeilRechts
                  size={18}
                  className="shrink-0 text-foreground-muted transition-transform duration-quick zeiger:group-hover:translate-x-1"
                />
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <AbschlussBand settings={settings} anfrage={{ href: `/${ROUTE}/konfigurator`, label: 'Zylinder zusammenstellen' }} />
    </>
  );
}
