import type { Metadata } from 'next';
import Link from 'next/link';

import { getBildstellen, getCodeLines, getCollection, getHersteller, getPageContent, getRubrik } from '@/lib/data';
import { mitFoto } from '@/components/ui/bildstelle';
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
import { KopfBildstelle } from '@/components/ui/kopf-bildstelle';
import { InfoTip } from '@/components/ui/info-tip';
import { PageHeader } from '@/components/layout/page-header';
import { NachbestellenAbschnitt, sicherungskartenLinie } from '@/components/schliessung/nachbestellen';
import { RubrikAblauf } from '@/components/rubrik/rubrik-ablauf';
import { Pz88Wege } from '@/components/bks-pz88/wege';
import { MagtecWege } from '@/components/abus-magtec/wege';
import { Section, SectionHeading } from '@/components/layout/section';
import { JsonLd, pageGraphSchema } from '@/components/seo/json-ld';
import { BereichIcon } from '@/components/visual/bereich-icon';
import { GlyphInfo } from '@/components/visual/glyphen/info';
import { GlyphLineal } from '@/components/visual/glyphen/lineal';
import { GlyphPfeilRechts } from '@/components/visual/glyphen/pfeil-rechts';
import { GlyphSchluessel } from '@/components/visual/glyphen/schluessel';
import { IconHalbzylinder } from '@/components/visual/icons/halbzylinder';
import { IconKnaufzylinder } from '@/components/visual/icons/knaufzylinder';
import { IconProfilzylinder } from '@/components/visual/icons/profilzylinder';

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

/** Wird nur genutzt, solange in der Datenschicht keine Fragen gepflegt sind. */
const FALLBACK_FAQ = [
  {
    question: 'Was bedeutet „gleichschließend“ genau?',
    answer:
      'Alle bestellten Zylinder bekommen dieselbe Schließung. Ein Schlüssel sperrt dann jede '
      + 'dieser Türen. Bauform und Maße dürfen sich von Tür zu Tür unterscheiden.',
  },
  {
    question: 'Passen die neuen Zylinder in meine vorhandenen Türen?',
    answer:
      'Das hängt von den Maßen ab. Messen Sie jeden vorhandenen Zylinder einzeln aus. Im '
      + 'Konfigurator geben Sie die Maße für jede Tür getrennt an. Türen im selben Haus haben oft '
      + 'unterschiedliche Maße.',
  },
  {
    question: 'Kann ich Doppelzylinder, Knaufzylinder und Halbzylinder mischen?',
    answer:
      'Ja. Die Bauform wählen Sie für jede Tür getrennt. Für die Gleichschließung zählt nicht die '
      + 'Bauform. Wichtig ist, dass alle Zylinder aus derselben Bestellung stammen.',
  },
  {
    question: 'Wie viele Schlüssel bekomme ich?',
    answer:
      'Die Zahl der Schlüssel legen Sie im zweiten Schritt des Konfigurators fest. Einige sind im '
      + 'Preis enthalten, jeder weitere wird einzeln berechnet. Jeder dieser Schlüssel sperrt alle '
      + 'Zylinder der Bestellung.',
  },
  {
    question: 'Kann ich später weitere Zylinder mit derselben Schließung nachbestellen?',
    answer:
      'Ja, wenn wir Ihre Schließung hinterlegen. Das wählen Sie im Konfigurator als Option aus. '
      + 'Ohne Hinterlegung können wir später nicht in jedem Fall passende Zylinder nachfertigen.',
  },
  {
    question: 'Wann brauche ich statt einer Gleichschließung eine Schließanlage?',
    answer:
      'Sobald nicht mehr jede Person überall hinein soll. Bei einer Gleichschließung öffnet jeder '
      + 'Schlüssel jede Tür. Wenn Sie festlegen möchten, wer welche Tür öffnet, brauchen Sie eine '
      + 'Schließanlage.',
  },
];

/** Beispiel einer Bestellung, kein echter Auftrag; keine Preis- oder Produktangabe. */
const ORDER_EXAMPLE = [
  { position: 'Haustür', form: 'Doppelzylinder', measure: '30 / 35' },
  { position: 'Wohnungstür', form: 'Doppelzylinder', measure: '40 / 40' },
  { position: 'Kellertür', form: 'Doppelzylinder', measure: '55 / 30' },
];

/** Fach-Icon je Bauform (Schlüssel: `forms[].id`). Unbekannte Bauformen zeigen das Bereichs-Icon. */
const BAUFORM_ICONS: Partial<Record<string, typeof IconProfilzylinder>> = {
  doppelzylinder: IconProfilzylinder,
  knaufzylinder: IconKnaufzylinder,
  halbzylinder: IconHalbzylinder,
};

export default async function CylinderOverviewPage() {
  // Rubrik dieser Seite: Ziel des Übergangs aus der Hub-Kachel (B-35)
  const rubrik = await getRubrik('sperrschliessung');
  const [page, catalog, codeLines, hersteller, tutorials, tutorialsMessen, tutorialsFunktion, fotos] = await Promise.all([
    getPageContent(ROUTE),
    getCollection('cylinderCatalog'),
    getCodeLines(),
    getHersteller(),
    tutorialVerweiseFuer('gleichschliessende-zylinder'),
    tutorialVerweiseFuer('gleichschliessende-zylinder-messen'),
    tutorialVerweiseFuer('gleichschliessende-zylinder-funktion'),
    getBildstellen(),
  ]);
  // Tutorial-Hinweise (FA-INHALT-01B) je beim passenden Abschnitt: Messen bei der Messhilfe, Funktion bei der Funktion, der Rest beim Grundprinzip.
  const [hinweiseMessen, hinweiseFunktion, hinweiseGrundprinzip] = verweiseNachAbschnitt(tutorials, tutorialsMessen, tutorialsFunktion);

  const forms = catalog.forms.filter((form) => form.active);
  const functions = catalog.functions.filter((fn) => fn.active);
  const extras = catalog.extras.filter((extra) => extra.active);
  const faq = page?.faq.length ? page.faq : FALLBACK_FAQ;

  // Gepflegte Verweise zuerst, ergänzende danach — doppelte Ziele entfallen.
  const relatedLinks = [
    ...(page?.seo.internalLinks ?? []),
    { href: '/ratgeber/zylinder-richtig-ausmessen', label: 'Zylinder richtig ausmessen' },
    { href: '/schliessanlagen', label: 'Schließanlagen planen' },
    { href: '/schluessel-nach-code', label: 'Schlüssel nach Code bestellen' },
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
        rubrik={rubrik}
        eyebrow={PROCESS_LABELS.direktkauf.label}
        title={page?.headline ?? 'Gleichschließende Zylinder (Sperrschließung)'}
        lead={kurztext}
        crumbs={[{ href: `/${ROUTE}`, label: 'Gleichschließende Zylinder (Sperrschließung)' }]}
        bereich={ROUTE}
        /* Blickfang im Kopf (E4-L-23): die bemaßte Zeichnung des Profilzylinders, auf Papier ohne Rahmen. */
        visual={
          <KopfBildstelle
            slot={mitFoto(
              {
                stelle: 'gleichschliessend-kopf',
                motif: 'Messzeichnung Profilzylinder mit Maß A und Maß B',
                ratio: '16/9',
                visual: { generator: 'zylinder-mass', params: { bauform: 'profil-doppel', aussen: 30, innen: 40 } },
              },
              fotos,
            )}
            frei
          />
        }
        actions={
          <ButtonLink href={`/${ROUTE}/konfigurator`} size="lg" pfeil>
            Zylinder zusammenstellen
          </ButtonLink>
        }
      >
        {/* Schriftfeld: die Eckdaten wie auf einer Zeichnung bemaßt; mobil zweispaltig */}
        <dl className="grid grid-cols-2 border-y border-border sm:grid-cols-4">
          {facts.map((fact, index) => (
            <div
              key={fact.label}
              className={cn(
                'py-4 pr-3 sm:pr-4',
                index % 2 === 1 && 'border-l border-border pl-3 sm:pl-4',
                index >= 2 && 'border-t border-border sm:border-t-0',
                index === 2 && 'sm:border-l sm:border-border sm:pl-4',
              )}
            >
              <dt className="font-mono text-caption uppercase tracking-label text-foreground-muted">
                {fact.label}
              </dt>
              <dd className="mt-1 font-mono text-title-sm font-semibold tabular-nums text-foreground">
                {fact.value}
              </dd>
            </div>
          ))}
        </dl>
      </PageHeader>

      {/* BKS PZ 88 (Paket B28-PZ88-01): die zwei eigenen Bestellwege deutlich oben. Der Konfigurator dieser Seite
          und alle Abschnitte darunter bleiben unverändert. */}
      <Section id="bks-pz-88" tone="muted" tight>
        <SectionHeading
          eyebrow="BKS PZ 88"
          title="BKS PZ 88: zwei eigene Bestellwege"
          lead="Schließzylinder BKS PZ 88 in Messing vernickelt, ohne Sicherungskarte, nach Ihren Maßen: als Einzelschließung mit eigenem Schlüssel je Zylinder oder als Sperrschließung mit einem Schlüssel je Gruppe."
        />
        <Pz88Wege className="mt-8" />
        <Link
          href="/bks-pz-88"
          className="group mt-5 inline-flex min-h-touch items-center gap-2 text-small font-semibold text-primary hover:underline"
        >
          Alles zu BKS PZ 88: Ausführungen, Messhilfe und Preise
          <GlyphPfeilRechts size={16} className="transition-transform duration-quick zeiger:group-hover:translate-x-1" />
        </Link>

        {/* ABUS Magtec.1500 (Paket B28-MAGTEC-01): eigener mechanischer Bereich neben PZ 88, ohne Daten und ohne Preise. */}
        <div id="abus-magtec" className="mt-14 scroll-mt-28 border-t border-border pt-10">
          <SectionHeading
            eyebrow="ABUS Magtec.1500"
            title="ABUS Magtec.1500: eigener mechanischer Bereich"
            lead="Mechanisches Profilschließsystem von ABUS mit Magnettechnologie im Schlüssel, nach Ihren Maßen: als Einzelschließung oder als gleichschließende Gruppe. Keine elektronische Schließanlage."
          />
          <MagtecWege className="mt-8" />
          <Link
            href="/abus-magtec"
            className="group mt-5 inline-flex min-h-touch items-center gap-2 text-small font-semibold text-primary hover:underline"
          >
            Alles zu ABUS Magtec.1500: Abgrenzung, Messhilfe und Preistabellen
            <GlyphPfeilRechts size={16} className="transition-transform duration-quick zeiger:group-hover:translate-x-1" />
          </Link>
        </div>
      </Section>

      {/* 01 Grundprinzip: Text links, Schließplan rechts */}
      <Section tight>
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-gutter">
          <div className="lg:col-span-5">
            <SectionHeading
              nummer="01"
              eyebrow="Einfach erklärt"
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
                  <GlyphSchluessel size={18} className="mt-0.5 shrink-0 text-area-strong" />
                  {item}
                </li>
              ))}
            </ul>

            {/* Tutorial-Hinweis (FA-INHALT-01B): Der Abschnitt erklärt das Prinzip schon, darum nur die Verweise. */}
            <TutorialHinweisSeite verweise={hinweiseGrundprinzip} variante="verweis" ort="gleichschliessende-zylinder" className="mt-6" />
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
                Mobil der Ausschnitt mit Trennlinie und Stiften bis an den Rand, damit die Beschriftung lesbar bleibt (KERN 1.8). */}
            <figure className="-mx-5 mt-10 sm:mx-0">
              <ImagePlaceholder
                frei
                ausschnitt={STIFTZUHALTUNG_AUSSCHNITT}
                slot={mitFoto(
                  {
                    stelle: 'gleichschliessend-stifte',
                    motif: 'Schnitt durch den Zylinder: der passende Schlüssel richtet die Stifte aus',
                    ratio: '16/9',
                    visual: { generator: 'stiftzuhaltung', params: { szene: 'scroll' } },
                  },
                  fotos,
                )}
              />
              <figcaption className="mt-2 px-5 font-mono text-caption uppercase tracking-label text-foreground-muted sm:px-0">
                Im Zylinder: Der passende Schlüssel hebt jeden Stift bis an die Trennlinie
              </figcaption>
            </figure>
          </div>
        </div>

        {/* Ablauf aus den Rubrikdaten (G-10, G-11), im Abschnitt des Grundprinzips */}
        {rubrik && (
          <div className="mt-14 grid gap-8 border-t border-border pt-10 lg:grid-cols-12 lg:gap-gutter">
            <div className="lg:col-span-5">
              <h3 className="font-mono text-caption uppercase tracking-label text-foreground-muted">So läuft Ihr Auftrag ab</h3>
              <p className="mt-2 text-title-sm font-semibold text-foreground">Von der Zusammenstellung bis zur Lieferung</p>
            </div>
            <RubrikAblauf rubrik={rubrik} className="lg:col-span-7" />
          </div>
        )}
      </Section>

      {/* Hersteller früh auf der Seite (FA-INHALT-02): BKS und ABUS bei Sperrschließungen */}
      <HerstellerBereich hersteller={hersteller} bereich="sperrschliessung" tone="sunken" />

      {/* 02 Bauformen: Stückliste mit Fach-Icons */}
      <Section id="bauformen" tone="muted">
        <SectionHeading
          nummer="02"
          eyebrow="Bauformen"
          title="Welche Bauform passt an welche Tür?"
          lead="Die Bauform bestimmt, wie Sie den Zylinder bedienen, zum Beispiel mit Schlüssel auf beiden Seiten oder mit Knauf. Sie wählen sie im Konfigurator für jede Tür einzeln."
        />

        <ul className="mt-10 border-t border-border">
          {forms.map((form) => {
            const Icon = BAUFORM_ICONS[form.id];
            return (
              <li
                key={form.id}
                className="grid gap-5 border-b border-border py-6 md:grid-cols-12 md:gap-gutter"
              >
                <div className="flex items-start gap-4 md:col-span-5">
                  {Icon ? (
                    <Icon size={40} className="mt-0.5 shrink-0 text-area-strong" />
                  ) : (
                    <BereichIcon area={ROUTE} size={40} className="mt-0.5 shrink-0 text-area-strong" />
                  )}
                  <div className="min-w-0">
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
                      <dd className="text-right font-mono tabular-nums text-foreground">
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
            );
          })}
        </ul>
        {formOffen && (
          <p className="mt-4 max-w-measure text-small text-foreground-muted">
            Bei „{PREIS_AUF_ANFRAGE}“ ist der Preis noch nicht bestätigt. Solche Zylinder lassen sich nicht online
            bestellen; der Konfigurator führt Sie in die Anfrage.
          </p>
        )}
        <PreisHinweis alle className="mt-4" />
      </Section>

      {/* 03 Funktion: zwei Spalten durch eine Haarlinie ab md */}
      <Section>
        <SectionHeading
          nummer="03"
          eyebrow="Funktion"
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
                  <span className="font-mono tabular-nums text-foreground">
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

      {/* 04 Messhilfe: nummerierte Schritte links, Messzeichnung rechts */}
      <Section id="messen" tone="muted">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-gutter">
          <div className="lg:col-span-5">
            <SectionHeading
              nummer="04"
              eyebrow="Messhilfe"
              title={catalog.measuringInfo.title}
              lead={catalog.measuringInfo.body}
            />

            <ol className="mt-7 border-t border-border">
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
              ].map((step, index) => (
                <li key={step.title} className="flex items-baseline gap-4 border-b border-border py-5">
                  <span
                    aria-hidden
                    className="w-8 shrink-0 font-mono text-small font-semibold tabular-nums text-area-strong"
                  >
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div className="min-w-0">
                    <p className="text-title-sm font-semibold text-foreground">{step.title}</p>
                    <p className="mt-1 text-small text-foreground-muted">
                      {step.body}
                    </p>
                  </div>
                </li>
              ))}
            </ol>

            <Alert tone="warning" title="Maß vor Bestellung prüfen" className="mt-7">
              Ein zu kurzer Zylinder lässt sich nicht sicher schließen. Ein zu langer steht vor und
              ist leichter anzugreifen. Wir fertigen die Zylinder nach Ihren Angaben. Prüfen Sie die
              Maße deshalb vor dem Absenden noch einmal.
            </Alert>

            <p className="mt-5 flex items-start gap-3 text-small text-foreground-muted">
              <GlyphInfo size={18} className="mt-0.5 shrink-0 text-foreground-muted" />
              <span>
                Im Konfigurator wählen Sie Maß A und Maß B in Schritten von fünf Millimetern aus.
                Zeichnung und Messhinweis stehen dort direkt neben der Auswahl.
              </span>
            </p>

            <Link
              href="/ratgeber/zylinder-richtig-ausmessen"
              className="mt-4 inline-flex min-h-touch items-center gap-2 text-small font-semibold text-primary hover:underline"
            >
              <GlyphLineal size={16} />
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

      {/* 05 Bestellbeispiel: ab md Tabelle, darunter dieselben Daten als gestapelte Zeilen */}
      <Section id="bestellbeispiel" tight>
        <SectionHeading
          nummer="05"
          eyebrow="Beispiel"
          title="Beispiel für eine Bestellung"
          lead="Drei Türen mit verschiedenen Maßen bekommen eine gemeinsame Schließung. Wie viele Schlüssel Sie dazu möchten, legen Sie selbst fest."
        />

        <table className="mt-8 hidden w-full border-collapse overflow-hidden rounded-lg border border-border bg-surface text-left md:table">
          <caption className="sr-only">
            Beispiel für eine Bestellung mit drei gleichschließenden Zylindern
          </caption>
          <thead>
            <tr className="border-b border-border bg-surface-muted">
              <th scope="col" className="px-4 py-3 font-mono text-caption uppercase tracking-label text-foreground-muted">
                Tür
              </th>
              <th scope="col" className="px-4 py-3 font-mono text-caption uppercase tracking-label text-foreground-muted">
                Bauform
              </th>
              <th scope="col" className="px-4 py-3 font-mono text-caption uppercase tracking-label text-foreground-muted">
                Maß A / Maß B
              </th>
              <th scope="col" className="px-4 py-3 font-mono text-caption uppercase tracking-label text-foreground-muted">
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
                <span className="block font-mono text-caption uppercase tracking-label text-foreground-muted">
                  Bauform
                </span>
                {row.form}
              </dd>
              <dd className="mt-2 font-mono text-small tabular-nums text-foreground">
                <span className="block font-mono text-caption uppercase tracking-label text-foreground-muted">
                  Maß A / Maß B
                </span>
                {row.measure} mm
              </dd>
              <dd className="mt-2 text-small text-foreground-muted">
                <span className="block font-mono text-caption uppercase tracking-label text-foreground-muted">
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

      {/* 06 Schutz und Optionen: Stückliste mit Preisen */}
      <Section tone="muted" tight>
        <SectionHeading
          nummer="06"
          eyebrow="Schutz und Optionen"
          title="Was Sie zusätzlich festlegen können"
          lead="Diese Optionen wählen Sie im dritten Schritt des Konfigurators. Dazu gehört die Sicherungskarte, also ein Nachweis, ohne den niemand Nachschlüssel bestellen kann. Jede Option können Sie einzeln abwählen."
        />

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
                    <span className="font-mono tabular-nums text-foreground">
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

      {/* 07 Abgrenzung: zwei Spalten durch eine Haarlinie */}
      <Section id="abgrenzung">
        <SectionHeading
          nummer="07"
          eyebrow="Abgrenzung"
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
            <ul className="mt-4 list-disc space-y-2 pl-5 text-small text-foreground-muted marker:text-area">
              <li>Alle Schlüssel haben dieselben Rechte</li>
              <li>Direkt im Konfigurator bestellbar</li>
              <li>Erweiterbar nur, wenn die Schließung hinterlegt wird</li>
            </ul>
            <Link
              href={`/${ROUTE}/konfigurator`}
              className="group mt-5 inline-flex min-h-touch items-center gap-2 text-small font-semibold text-primary hover:underline"
            >
              Zum Konfigurator
              <GlyphPfeilRechts
                size={16}
                className="transition-transform duration-quick zeiger:group-hover:translate-x-1"
              />
            </Link>
          </div>

          <div className="py-8 md:border-l md:border-border md:pl-gutter">
            <h3 className="text-title-sm font-semibold text-foreground">Schließanlage</h3>
            <p className="mt-2 max-w-measure text-small text-foreground-muted">
              Hier legen Sie fest, wer welche Tür öffnen darf. Das passt für Mehrfamilienhäuser,
              Verwaltungen, Praxen und Betriebe mit mehreren Bereichen.
            </p>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-small text-foreground-muted marker:text-area">
              <li>Verschiedene Rechte, zum Beispiel ein Hauptschlüssel für alle Türen</li>
              <li>Sie erfassen Ihr Vorhaben im Projektkonfigurator, statt direkt zu kaufen</li>
              <li>Wir planen mit Schließplan und schicken Ihnen ein Angebot</li>
            </ul>
            <Link
              href="/schliessanlagen"
              className="group mt-5 inline-flex min-h-touch items-center gap-2 text-small font-semibold text-primary hover:underline"
            >
              Zu den Schließanlagen
              <GlyphPfeilRechts
                size={16}
                className="transition-transform duration-quick zeiger:group-hover:translate-x-1"
              />
            </Link>
          </div>
        </div>
      </Section>

      {/* 08 Nachbestellen mit Sicherungskarte */}
      <NachbestellenAbschnitt linie={sicherungskartenLinie(codeLines)} nummer="08" tone="muted" />

      {/* 09 Fragen */}
      <Section tight>
        <SectionHeading
          nummer="09"
          eyebrow="Fragen und Antworten"
          title="Häufige Fragen zur Gleichschließung"
        />
        <Accordion items={faq} className="mt-8" />
      </Section>

      {/* 10 Weiterlesen: Stückliste, die ganze Zeile ist der Link */}
      <Section tone="muted" tight>
        <SectionHeading
          nummer="10"
          eyebrow="Weiterlesen"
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
                <span className="text-title-sm font-semibold text-foreground group-hover:text-primary">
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
    </>
  );
}
