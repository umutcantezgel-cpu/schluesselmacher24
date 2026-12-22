import type { Metadata } from 'next';
import Link from 'next/link';

import { getBildstellen, getCollection, getHersteller, getKategorien, getPageContent, getRubrik, getSettings, getSystemerklaerungen } from '@/lib/data';
import { fotoDerStelle, mitFoto } from '@/components/ui/bildstelle';
import { seoAdresse } from '@/lib/seo/kanonisch';
import { systemerklaerungen as standardtexte } from '@/lib/data/defaults/systemerklaerungen';
import {
  ZUTRITTSBAUSTEIN_KENNUNGEN,
  mitTexten,
  type ZutrittsbausteinKennung,
  type ZutrittsbausteinText,
} from '@/lib/data/systemerklaerungen';
import { sortiereArtikel } from '@/lib/artikel';
import { ZUTRITT_KATEGORIE, istBestellbar, kategorieAbschnitt } from '@/lib/data/shop';
import { zutrittAnfrageHref } from '@/lib/projektanfrage/zutritt';
import { PreisHinweis } from '@/components/recht/preis-hinweis';

import { zuListenArtikel } from '../artikel/artikel-ansicht';
import { ArtikelKachel } from '../artikel/artikel-kachel';
import { HerstellerBereich } from '@/components/hersteller/hersteller-bereich';
import { PROCESS_LABELS } from '@/lib/navigation';
import { cn } from '@/lib/cn';
import { WerOeffnetWas } from '@/components/zutritt/wer-oeffnet-was';
import { BueroBeispiel } from '@/components/zutritt/buero-beispiel';
import { ZUTRITT_OBJEKTE } from '@/components/zutritt/objekte';
import { SystemeAbschnitt } from '@/components/zutritt/systeme-abschnitt';
import { TOR_HINWEIS } from '@/components/zutritt/systeme';
import { ButtonLink } from '@/components/ui/button';
import { PfeilLink } from '@/components/ui/pfeil-link';
import { EintragsMotiv, SeitenMotiv } from '@/components/ui/motivbild';
import { Alert } from '@/components/ui/alert';
import { Accordion } from '@/components/ui/accordion';
import { Bildkarte } from '@/components/ui/bildkarte';
import { ImagePlaceholder } from '@/components/ui/image-placeholder';
import { Bildrahmen } from '@/components/ui/bildrahmen';
import { InfoTip } from '@/components/ui/info-tip';
import { Wischleiste } from '@/components/ui/wischleiste';
import { AbschlussBand } from '@/components/leistung/abschluss-band';
import { PageHeader } from '@/components/layout/page-header';
import { RubrikAblauf } from '@/components/rubrik/rubrik-ablauf';
import { Section, SectionHeading } from '@/components/layout/section';
import { JsonLd, pageGraphSchema } from '@/components/seo/json-ld';
import { gegenrichtung } from '@/components/seo/verweise';
import { GlyphGebaeude } from '@/components/visual/glyphen/gebaeude';
import { GlyphHaken } from '@/components/visual/glyphen/haken';
import { GlyphPfeilRechts } from '@/components/visual/glyphen/pfeil-rechts';

const ROUTE = 'elektronische-zutrittsloesungen';

/** Höchstens so viele Produkte im Abschnitt; der Rest steht in der Liste der Kategorie. */
const PRODUKTE_MAX = 6;

/** Bildstelle je Objektseite (Dokument 12): Hotels L22, Klinik und Pflege L24, Behörden L25, Gewerbe L26. */
const OBJEKT_BILD: Record<string, string> = {
  hotels: 'L22',
  'klinik-und-pflege': 'L24',
  'behoerden-und-verwaltung': 'L25',
  'gewerbe-und-betriebe': 'L26',
};

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPageContent(ROUTE);
  return {
    title: page?.seo.title ?? 'Elektronische Zutrittslösungen',
    description:
      page?.seo.description
      ?? 'Zutritt mit Karte, Transponder, PIN, App oder digitalem Zylinder. Geht ein Medium verloren, '
        + 'sperren Sie es selbst. Wir planen die Lösung für Ihr Objekt.',
    ...seoAdresse(page?.seo, { canonical: `/${ROUTE}` }),
  };
}

/* Die elf Bausteine einer elektronischen Zutrittslösung — je Baustein wird erklärt, was er leistet
   und wann er sinnvoll ist. Titel, Text und Stichpunkte pflegt der Betrieb im Admin (Global
   „Erklärtexte Schließanlagen und Zutritt“, FA-INHALT-06); Breite und Reihenfolge
   (`ZUTRITTSBAUSTEIN_KENNUNGEN`) stehen hier im Code. */
interface BausteinTeile {
  /** Baustein über zwei Spalten, wenn er zusätzlichen Hinweis trägt. */
  wide?: boolean;
}

type BuildingBlock = BausteinTeile & ZutrittsbausteinText;

/** Ohne Symbole: Die Bausteine sind eine Liste, die Reihenfolge trägt sie (Ausbaulauf, keine Fach-Icons in Listen). */
const BLOCKS: Record<ZutrittsbausteinKennung, BausteinTeile> = {
  rfid: {},
  smartphone: {},
  pin: {},
  'digitale-zylinder': {},
  beschlaege: {},
  'zeitlich-begrenzt': {},
  benutzerverwaltung: {},
  zeitprofile: {},
  sperren: {},
  protokoll: { wide: true },
  kombination: {},
};

/** Die Bausteine mit den Texten aus der Datenschicht; fehlt ein Text, gilt der Standardtext. */
function bausteineMit(texte: readonly ZutrittsbausteinText[]): BuildingBlock[] {
  return mitTexten(ZUTRITTSBAUSTEIN_KENNUNGEN, BLOCKS, texte, standardtexte().zutrittsbausteine);
}

/**
 * Spalte je Baustein, wie das CSS-Raster sie setzt: Die Zeilen füllen sich von links,
 * der breite Baustein belegt zwei Spalten. Daraus folgen die senkrechten Haarlinien.
 */
function spaltenStart(spalten: number, breiteWide: number): number[] {
  const starts: number[] = [];
  let spalte = 0;
  for (const id of ZUTRITTSBAUSTEIN_KENNUNGEN) {
    const breite = BLOCKS[id].wide ? breiteWide : 1;
    if (spalte + breite > spalten) spalte = 0;
    starts.push(spalte);
    spalte = (spalte + breite) % spalten;
  }
  return starts;
}

const SPALTE_AB_SM = spaltenStart(2, 1);
const SPALTE_AB_LG = spaltenStart(3, 2);

const PROTOCOL_HINT = {
  title: 'Protokollierung betrifft personenbezogene Daten',
  body:
    'Ein Ereignisprotokoll hält fest, welches Medium wann an welcher Tür verwendet wurde. Damit '
    + 'entstehen personenbezogene Daten. Für die zulässige Nutzung ist der Betreiber der Anlage '
    + 'verantwortlich. Dazu gehören Zweck, Umfang, Aufbewahrungsdauer und die Beteiligung '
    + 'betroffener Personen oder einer Interessenvertretung.',
};

const MEDIA_HINT = {
  title: 'Welches Medium passt?',
  body:
    'Karte und Transponder brauchen kein Mobilfunknetz und sind für alle Nutzergruppen gleich '
    + 'bedienbar. Ein passiver Transponder kommt ohne Batterie aus, ein aktiver hat eine eigene. '
    + 'Das Smartphone spart die Übergabe eines Gegenstands, setzt aber ein '
    + 'geeignetes Gerät voraus. PIN braucht gar kein Medium, dafür muss der Code vertraulich '
    + 'bleiben. In der Praxis werden häufig zwei Medien parallel geführt.',
};

const ADMIN_HINT = {
  title: 'Lokal oder online verwaltet',
  body:
    'Lokal verwaltet heißt, dass Sie Berechtigungen direkt an der Tür übertragen. Dafür nutzen Sie '
    + 'ein Programmiergerät oder ein Mastermedium, also eine Karte mit Verwaltungsrechten. Online '
    + 'verwaltet heißt, dass die Türen mit einer Verwaltungsstelle verbunden sind. Änderungen und '
    + 'Sperren wirken dann, ohne dass jemand zur Tür geht. Lokal ist einfacher und unabhängiger. '
    + 'Online macht bei vielen Türen und häufigen Änderungen deutlich weniger Arbeit.',
};

const DECISION_ROWS = [
  {
    situation: 'Fester Nutzerkreis, selten Änderungen',
    mechanisch: 'Meist ausreichend und wartungsarm',
    elektronisch: 'Selten nötig',
  },
  {
    situation: 'Nutzer wechseln regelmäßig',
    mechanisch: 'Jeder Verlust kann einen Zylindertausch bedeuten',
    elektronisch: 'Medium sperren und Ersatz ausgeben, die Zylinder bleiben',
  },
  {
    situation: 'Zutritt nur zu bestimmten Zeiten',
    mechanisch: 'Nicht abbildbar',
    elektronisch: 'Über Zeitfenster je Gruppe abbildbar',
  },
  {
    situation: 'Mehrere Liegenschaften',
    mechanisch: 'Getrennte Schließpläne je Objekt',
    elektronisch: 'Gemeinsame Verwaltung möglich',
  },
  {
    situation: 'Strom, Batterie und Netz unerwünscht',
    mechanisch: 'Klarer Vorteil',
    elektronisch: 'Nur eingeschränkt sinnvoll',
  },
];

const FALLBACK_FAQ = [
  {
    question: 'Muss ich für eine elektronische Lösung neue Türen einbauen?',
    answer:
      'In der Regel nicht. Ein digitaler Zylinder ersetzt meist den vorhandenen Zylinder, ein '
      + 'elektronischer Beschlag den vorhandenen Beschlag. Ob das bei Ihrer Tür geht, hängt von '
      + 'Maßen, Schlossart und Einbau ab. Das klären wir vor dem Angebot.',
  },
  {
    question: 'Was passiert, wenn eine Karte oder ein Transponder verloren geht?',
    answer:
      'Das Medium wird gesperrt, und Sie bekommen Ersatz mit denselben Rechten. Die Zylinder '
      + 'müssen dafür nicht getauscht werden. Bei lokal verwalteten Anlagen muss die Sperre an die '
      + 'betroffenen Türen übertragen werden. Bei online verwalteten Anlagen wirkt sie sofort.',
  },
  {
    question: 'Kann ich mechanische und elektronische Türen mischen?',
    answer:
      'Ja, das kommt oft vor. Türen, an denen die Nutzer wechseln, bekommen eine elektronische '
      + 'Lösung. Alle übrigen Türen bleiben mechanisch. Wichtig ist, beide Teile zusammen zu planen.',
  },
  {
    question: 'Werden Zutritte automatisch aufgezeichnet?',
    answer:
      'Nein. Ein Ereignisprotokoll ist eine optionale Funktion. Sie lässt sich nicht in jedem '
      + 'System und nicht in jedem Einsatzbereich rechtmäßig nutzen. Ob protokolliert wird, '
      + 'entscheiden Sie als Betreiber. Die Verantwortung für die zulässige Nutzung liegt bei Ihnen.',
  },
  {
    question: 'Was ist der Unterschied zwischen lokal und online verwalteten Systemen?',
    answer:
      'Bei lokal verwalteten Systemen bringen Sie Änderungen mit einem Programmiergerät oder einem '
      + 'Mastermedium an die jeweilige Tür. Bei online verwalteten Systemen sind die Türen mit '
      + 'einer Verwaltungsstelle verbunden. Änderungen und Sperren wirken dann ohne Gang zur Tür.',
  },
  {
    // Systeme und Quellen: src/components/zutritt/systeme.ts (B28-OBJEKT-02); ixalo pro und BKS | smart bewusst nicht.
    question: 'Welche elektronischen Systeme planen Sie?',
    answer:
      'Zum Beispiel ixalo\u00a0|\u00a0SE und ixalo\u00a0|\u00a0RFID von BKS als elektronische Schließsysteme, BKSremote zur Nachrüstung per Funk, '
      + 'den BKS KeyManager zur Verwaltung, GEMOS access für größere Gebäude und BKS\u00a0|\u00a0hotel für Hotels. Welches System '
      + 'zu Ihrem Objekt passt, klären wir mit Ihren Angaben.',
  },
  {
    // Wandleser laut Herstellerseite des ixalo-Wandlesers RFID (Abruf 28.11.2026); Garagentor dort nicht genannt.
    question: 'Kann ein Garagentor über einen Wandleser geöffnet werden?',
    answer:
      'Ein Wandleser steuert laut Hersteller über Relais oder Schnittstellen zum Beispiel Rolltore, Schranken oder '
      + `Türöffner an. ${TOR_HINWEIS}`,
  },
  {
    question: 'Was kostet eine elektronische Zutrittslösung?',
    answer:
      'Das hängt von der Zahl der Türen und Nutzer ab, von den Medien, der Art der Verwaltung und '
      + 'dem Aufwand für die Montage. Erfassen Sie Ihr Vorhaben im Konfigurator. Daraus erstellen '
      + 'wir ein Angebot mit nachvollziehbaren Positionen.',
  },
];

const RELATED_LINKS = [
  {
    href: '/elektronische-zutrittsloesungen/konfigurator',
    label: 'Zutrittskonfigurator',
    description: 'Neun Fragen zu Ihrem Objekt, die Anfrage ist kostenlos. Daraus erstellen wir das Angebot.',
  },
  {
    href: '/schliessanlagen',
    label: 'Mechanische Schließanlagen',
    description: 'Gleichschließung, Zentralschloss, Haupt- und Generalhauptschlüssel.',
  },
  {
    href: '/ratgeber/mechanisch-oder-elektronisch',
    label: 'Ratgeber: mechanisch oder elektronisch?',
    description: 'Entscheidungshilfe anhand der Frage, wie oft sich etwas ändert.',
  },
  {
    href: '/gleichschliessende-zylinder',
    label: 'Gleichschließende Zylinder',
    description: 'Mehrere Türen mit einem mechanischen Schlüssel.',
  },
  {
    href: '/tuer-und-schliesstechnik',
    label: 'Tür- und Schließtechnik',
    description: 'Zylinder, Schlösser, Beschläge und Türtechnik.',
  },
  {
    href: '/sicherheitstechnik',
    label: 'Sicherheitstechnik',
    description: 'Einbruchschutz, Überwachung und Alarmierung.',
  },
];

export default async function ElektronischeZutrittsloesungenPage() {
  // Rubrik dieser Seite: Ziel des Übergangs aus der Hub-Kachel (B-35)
  const rubrik = await getRubrik('elektronische-schliesssysteme');
  const page = await getPageContent(ROUTE);
  const hersteller = await getHersteller();
  // Erklärtexte der Bausteine aus dem Admin (FA-INHALT-06); leere Felder zeigen den Standardtext.
  const bausteine = bausteineMit((await getSystemerklaerungen()).zutrittsbausteine);
  // Produkte mit Preisen (B28-SHOP-01): veröffentlichte Artikel der Shop-Kategorie; ohne Artikel kein Abschnitt.
  // Projekte bleiben Anfrage über den Konfigurator, ohne Gesamtpreis.
  const [kategorien, alleArtikel, fotos, settings] = await Promise.all([getKategorien(), getCollection('standardArticles'), getBildstellen(), getSettings()]);
  const produkte = kategorieAbschnitt(kategorien, sortiereArtikel(alleArtikel), ZUTRITT_KATEGORIE);
  const sichtbareProdukte = produkte?.artikel.slice(0, PRODUKTE_MAX) ?? [];
  // Preise und Direktkauf nur versprechen, wenn ein Produkt der Kategorie bestellbar ist (REQ-48, R9).
  const mitPreis = produkte?.artikel.some(istBestellbar) ?? false;
  // Gegenrichtung der Verweisliste (FA-SEO-01C): Ratgeber und veröffentlichte Ortsseiten, die hierher verweisen.
  const passendeBereiche: Array<{ href: string; label: string; description?: string }> = [
    ...RELATED_LINKS,
    ...(await gegenrichtung(`/${ROUTE}`, { ausser: RELATED_LINKS.map((link) => link.href) })),
  ];
  const faq = page?.faq.length ? page.faq : FALLBACK_FAQ;
  const process = PROCESS_LABELS.projektkonfigurator;

  // Sichtbarer Kurztext im Seitenkopf, zugleich Beschreibung der Leistung in den Strukturdaten (FA-25-10).
  const kurztext =
    page?.subline ?? 'Zutritt mit Karte, Transponder, PIN, App oder digitalem Zylinder. Wir planen die Lösung für Ihr Objekt und richten sie ein.';

  return (
    <>
      <JsonLd
        data={pageGraphSchema({
          path: `/${ROUTE}`,
          name: page?.headline ?? 'Elektronische Zutrittslösungen',
          service: { name: page?.headline ?? 'Elektronische Zutrittslösungen', description: kurztext },
          description: page?.seo.description,
          crumbs: [{ href: `/${ROUTE}`, label: 'Elektronische Zutrittslösungen' }],
          faq: faq,
        })}
      />

      <PageHeader
        art="themenwelt"
        bild={{ bildId: 'DE-H4' }}
        bildAuftritt="iris"
        rubrik={rubrik}
        eyebrow={process.label}
        title={page?.headline ?? 'Elektronische Zutrittslösungen'}
        lead={kurztext}
        crumbs={[{ href: `/${ROUTE}`, label: 'Elektronische Zutrittslösungen' }]}
        bereich="elektronische-zutrittsloesungen"
        actions={
          <ButtonLink href={`/${ROUTE}/konfigurator`} size="lg" pfeil className="w-full sm:w-auto">
            Kostenlos anfragen
          </ButtonLink>
        }
      />

      {/* Einordnung */}
      <Section tight>
        <div className="grid gap-8 lg:grid-cols-12 lg:items-start lg:gap-gutter">
          <div className="lg:col-span-7">
            <p className="prose-sm24 max-w-2xl text-body">
              {page?.intro
                ?? 'Eine elektronische Zutrittslösung ersetzt den mechanischen Schlüssel oder ergänzt '
                  + 'ihn. Geht eine Karte oder ein Transponder verloren, sperren Sie das Medium '
                  + 'selbst. Die Zylinder müssen Sie dafür nicht tauschen.'}
            </p>

            <p className="prose-sm24 mt-4 max-w-2xl">
              Hier finden Sie die elf Bausteine, aus denen sich eine solche Lösung zusammensetzt.
              Sie brauchen nicht alle. In vielen Objekten reichen zwei oder drei. Welche das sind,
              klären wir mit Ihren Angaben aus dem Konfigurator. Danach folgen die elektronischen
              Systeme und ein Beispiel aus einem Büro mit Garage.
            </p>

            <div className="mt-6 rounded-karte border border-border bg-surface-muted p-4">
              <p className="text-caption font-semibold text-foreground-muted">
                {process.label}
              </p>
              <p className="mt-1 text-small text-foreground-muted">{process.hint}</p>
            </div>

            {/* Kundenerklärung oben (B28-OBJEKT-01, Briefing S. 13) */}
            <WerOeffnetWas className="mt-6" />

            <SeitenMotiv seite="/elektronische-zutrittsloesungen" className="mt-8" />
          </div>

          <div className="lg:col-span-5">
            <Bildrahmen
              foto={fotoDerStelle(mitFoto(
                {
                  stelle: 'zutritt-werkstatt',
                  motif:
                    'Werkstattfoto: digitaler Zylinder und Transponder neben dem ausgebauten '
                    + 'mechanischen Zylinder',
                  ratio: '4/3',
                  note: 'Echtes Foto aus der eigenen Werkstatt. Kein Stockfoto, kein Herstellerbild.',
                  visual: { generator: 'zutritt-signal', params: { medium: 'karte' } },
                },
                fotos,
              ))}
              bildId="L21"
              ratio="4/3"
              sizes="(min-width: 1024px) 503px, 100vw"
            />
          </div>
        </div>

      </Section>

      {/* Objektseiten früh auf der Seite (B28-OBJEKT-02): je Objekt eine Bildkarte, darunter die Anfrage mit vorbelegter Objektart */}
      <Section tone="muted" labelledBy="objekte">
        <SectionHeading
          id="objekte"
          title="Lösungen nach Objekt"
          lead="Hotels, Klinik und Pflege, Behörden und Gewerbe: je eine Seite mit den Bereichen, einem Beispiel für die Berechtigungen und den Systemen, die dort oft passen."
        />
        <Wischleiste labelledBy="objekte" spalten={4}>
          {ZUTRITT_OBJEKTE.map((objekt) => (
            <Bildkarte
              key={objekt.slug}
              titel={objekt.name}
              href={objekt.href}
              text={objekt.karte}
              aktion="Zur Seite"
              bildId={OBJEKT_BILD[objekt.slug]}
              format="4/3"
              sizes="(min-width: 1024px) 284px, 293px"
            />
          ))}
        </Wischleiste>
        <ul className="mt-6 grid gap-x-gutter gap-y-3 sm:grid-cols-2 lg:grid-cols-4">
          {ZUTRITT_OBJEKTE.map((objekt) => (
            <li key={objekt.slug}>
              <PfeilLink href={zutrittAnfrageHref(objekt.objekt)} variante="sektion">
                Kostenlos anfragen
                <span className="sr-only"> für {objekt.name}</span>
              </PfeilLink>
            </li>
          ))}
        </ul>
      </Section>

      {/* Hersteller früh auf der Seite (FA-INHALT-02): BKS, ABUS und BURG-WÄCHTER beim elektronischen Zutritt */}
      <HerstellerBereich hersteller={hersteller} bereich="zutritt" tone="sunken" />

      {/* Produkte (B28-SHOP-01): nur mit veröffentlichten Artikeln der Kategorie, ohne bestätigten Preis auf Anfrage */}
      {produkte && (
        <Section id="produkte" labelledBy="produkte-titel">
          <SectionHeading
            id="produkte-titel"
            title={mitPreis ? 'Produkte mit Preisen' : 'Produkte auf Anfrage'}
            lead={
              mitPreis
                ? 'Einzelne Teile mit Preis bestellen Sie direkt im Shop. Ein ganzes Projekt planen wir mit Ihnen. Dafür gibt es keinen Gesamtpreis vorab, sondern ein Angebot nach Ihrer Anfrage.'
                : 'Einzelne Teile, etwa von ABUS und BURG-WÄCHTER, fragen Sie direkt bei uns an. Preis und Lieferzeit nennen wir Ihnen auf Anfrage. Ein ganzes Projekt planen wir mit Ihnen im Konfigurator.'
            }
          />
          {/* Produktkarten wie in den Artikellisten (Dokument 10, Abschnitt 4.2). */}
          <ul className="mt-8 grid grid-cols-1 gap-kachel md:grid-cols-2 md:gap-6 xl:grid-cols-4">
            {sichtbareProdukte.map((artikel) => (
              <li key={artikel.id}>
                <ArtikelKachel article={zuListenArtikel(artikel)} />
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <ButtonLink href={produkte.pfad} pfeil prefetch={false}>
              {produkte.artikel.length > sichtbareProdukte.length
                ? `Alle ${produkte.artikel.length} Artikel ansehen`
                : `Zur Kategorie ${produkte.kategorie.name}`}
            </ButtonLink>
            {mitPreis && <PreisHinweis />}
          </div>
        </Section>
      )}

      {/* Die elf Bausteine */}
      <Section tone="muted" id="bausteine" labelledBy="bausteine-titel">
        <SectionHeading
          id="bausteine-titel"
          title="Elf Bausteine einer elektronischen Zutrittslösung"
          lead="Jeder Baustein löst eine Aufgabe. Zusammen ergeben sie die Lösung für Ihr Objekt."
          className="sm24-reveal"
        />

        {/* Haarlinien wie im Leistungsportfolio der Türtechnik; mobil eine Spalte */}
        <ol className="mt-12 grid border-t border-border sm:grid-cols-2 lg:grid-cols-3">
          {bausteine.map((block, index) => {
            const sm = SPALTE_AB_SM[index] > 0;
            const lg = SPALTE_AB_LG[index] > 0;
            return (
              <li
                key={block.id}
                id={block.id}
                className={cn(
                  // Gepflegte Texte (FA-INHALT-06): Die Spalte darf schrumpfen, lange Wörter brechen um (A-068).
                  'min-w-0 border-b border-border [overflow-wrap:anywhere]',
                  block.wide && 'lg:col-span-2',
                  block.id === 'kombination' && 'sm:col-span-2 lg:col-span-1',
                  sm && 'sm:border-l',
                  sm && !lg && 'lg:border-l-0',
                  lg && 'lg:border-l',
                )}
              >
                <div className="flex h-full flex-col py-6 sm:p-8">
                  <div className="flex items-start gap-3">
                    <h3 className="text-title-sm font-semibold text-foreground">{block.title}</h3>
                    {block.id === 'rfid' && <InfoTip hint={MEDIA_HINT} />}
                    {block.id === 'sperren' && <InfoTip hint={ADMIN_HINT} />}
                  </div>
                  <p className="mt-2 text-small text-foreground-muted">{block.body}</p>

                  <ul className="mt-4 space-y-2 text-small text-foreground-muted">
                    {block.points.map((point, punkt) => (
                      <li key={`${punkt}-${point}`} className="flex gap-2.5">
                        <GlyphHaken size={16} className="mt-0.5 shrink-0 text-accent" />
                        <span className="min-w-0">{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            );
          })}
        </ol>

        {/* Bild zum Baustein Benutzerverwaltung unter der Liste, nicht in der Zelle (gleich hohe Zeilen) */}
        <EintragsMotiv seite="/elektronische-zutrittsloesungen" anker="benutzerverwaltung" groesse="breit" className="mt-8" />

        {/* Hinweis zu Baustein 10 unter der Liste: In der Zelle machte er sie mehr als
            doppelt so hoch wie ihre Nachbarin, auf dem Tablet blieb daneben eine Lücke. */}
        <Alert tone="legal" title={PROTOCOL_HINT.title} className="mt-8 max-w-measure">
          <p>{PROTOCOL_HINT.body}</p>
          <p className="mt-2">
            Wie wir mit personenbezogenen Daten umgehen, steht in unserer{' '}
            <Link
              href="/rechtliches/datenschutz"
              className="font-semibold text-accent hover:underline"
            >
              Datenschutzerklärung
            </Link>
            .
          </p>
        </Alert>
      </Section>

      {/* Elektronische Systeme je mit Anker, belegte Herstellerangaben mit Herkunft (B28-OBJEKT-02) */}
      <SystemeAbschnitt />

      {/* Beispiel Büro mit Haustür, Garage und Transponderverlust (Briefing S. 11) */}
      <BueroBeispiel fotos={fotos} />

      {/* Mechanisch oder elektronisch */}
      <Section id="mechanisch-oder-elektronisch" labelledBy="mechanisch-titel">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-start lg:gap-gutter">
          <div className="lg:col-span-5">
            <SectionHeading
              id="mechanisch-titel"
              title="Mechanisch, elektronisch oder beides"
              lead="Das hängt weniger vom Objekt ab als davon, wie oft sich ändert, wer hinein darf."
            />

            <p className="prose-sm24 mt-5">
              Bleiben die Nutzer über Jahre gleich, ist eine mechanische Anlage robust und
              wartungsarm. Sie braucht weder Strom noch Netz. Wechseln die Personen regelmäßig,
              kostet bei Mechanik jeder Verlust neue Zylinder und Schlüssel. Elektronisch sperren
              Sie nur das verlorene Medium. Deshalb ist eine Mischung aus beidem in der Praxis oft
              die richtige Lösung.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
              <ButtonLink href="/ratgeber/mechanisch-oder-elektronisch" pfeil>
                Zum Ratgeber
              </ButtonLink>
              <PfeilLink href="/schliessanlagen" variante="sektion">
                Mechanische Schließanlagen
              </PfeilLink>
            </div>
          </div>

          <div className="lg:col-span-7">
            {/* Ab md die Tabelle; darunter dieselben Daten als gestapelte Zeilen. */}
            <table className="hidden w-full border-collapse text-left md:table">
              <caption className="sr-only">
                Vergleich mechanischer und elektronischer Lösungen nach Situation
              </caption>
              <thead>
                <tr className="border-b border-border-strong">
                  <th scope="col" className="py-2.5 pr-4 text-caption font-semibold text-foreground-muted">
                    Situation
                  </th>
                  <th scope="col" className="py-2.5 pr-4 text-caption font-semibold text-foreground-muted">
                    Mechanisch
                  </th>
                  <th scope="col" className="py-2.5 text-caption font-semibold text-foreground-muted">
                    Elektronisch
                  </th>
                </tr>
              </thead>
              <tbody>
                {DECISION_ROWS.map((row) => (
                  <tr key={row.situation} className="border-b border-border align-top">
                    <th
                      scope="row"
                      className="py-3 pr-4 text-small font-semibold text-foreground"
                    >
                      {row.situation}
                    </th>
                    <td className="py-3 pr-4 text-small text-foreground-muted">
                      {row.mechanisch}
                    </td>
                    <td className="py-3 text-small text-foreground-muted">
                      {row.elektronisch}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <dl className="border-t border-border md:hidden">
              {DECISION_ROWS.map((row) => (
                <div key={row.situation} className="border-b border-border py-5">
                  <dt className="text-title-sm font-semibold text-foreground">{row.situation}</dt>
                  <dd className="mt-3 text-small text-foreground-muted">
                    <span className="block text-caption font-semibold text-foreground-muted">
                      Mechanisch
                    </span>
                    {row.mechanisch}
                  </dd>
                  <dd className="mt-2 text-small text-foreground-muted">
                    <span className="block text-caption font-semibold text-foreground-muted">
                      Elektronisch
                    </span>
                    {row.elektronisch}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </Section>

      {/* Ablauf */}
      {/* Gegenstück zu 02: Zeichnung links, Schritte als nummerierte Stückliste rechts */}
      <Section tone="muted" tight labelledBy="ablauf-titel">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-gutter">
          <div className="lg:col-span-7 lg:col-start-6 lg:row-start-1">
            <SectionHeading
              id="ablauf-titel"
              title="Vom Bedarf zum Angebot"
              lead="Der Konfigurator stellt neun Fragen zu Ihrem Objekt. Sie können jederzeit unterbrechen. Ihre Angaben bleiben im Browser gespeichert; hochgeladene Dateien wählen Sie danach neu aus."
            />

            {/* Ablauf aus den Rubrikdaten (G-10, G-11) */}
            {rubrik && <RubrikAblauf rubrik={rubrik} className="mt-7" />}

            <div className="mt-7">
              <ButtonLink href={`/${ROUTE}/konfigurator`} size="lg" pfeil>
                Kostenlos anfragen
              </ButtonLink>
            </div>
          </div>

          <div className="lg:col-span-5 lg:col-start-1 lg:row-start-1">
            <ImagePlaceholder
              slot={mitFoto(
                {
                  stelle: 'zutritt-tuerenuebersicht',
                  motif:
                    'Schemazeichnung: Türenübersicht eines Objekts mit Kennzeichnung elektronisch und '
                    + 'mechanisch ausgestatteter Türen',
                  ratio: '3/2',
                  note: 'Technische Zeichnung, keine Fotomontage.',
                  visual: { generator: 'zutritt-signal', params: { medium: 'smartphone' } },
                },
                fotos,
              )}
            />
          </div>
        </div>
      </Section>

      {/* Fragen */}
      <Section labelledBy="faq-titel">
        <SectionHeading
          id="faq-titel"
          title="Häufige Fragen zu elektronischen Zutrittslösungen"
        />
        <Accordion items={faq} className="mt-8" />
      </Section>

      {/* Interne Verlinkung: Haarlinienliste, die ganze Zeile ist der Link */}
      <Section tone="muted" tight labelledBy="bereiche-titel">
        <SectionHeading id="bereiche-titel" title="Passende Bereiche" />

        <ul className="mt-8 border-t border-border">
          {passendeBereiche.map((link) => (
            <li key={link.href} className="border-b border-border">
              <Link
                href={link.href}
                className="group flex items-center gap-4 py-5 transition-colors duration-quick sm:gap-6 sm:py-6"
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-title-sm font-semibold text-foreground group-hover:text-accent">
                    {link.label}
                  </span>
                  {link.description && (
                    <span className="mt-1 block text-small text-foreground-muted">
                      {link.description}
                    </span>
                  )}
                </span>
                <span className="flex shrink-0 items-center gap-1.5 text-small font-semibold text-accent">
                  Ansehen
                  <GlyphPfeilRechts
                    size={16}
                    className="transition-transform duration-quick group-hover:translate-x-1"
                  />
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <p className="mt-6 flex gap-2 text-small text-foreground-muted">
          <GlyphGebaeude size={16} className="mt-0.5 shrink-0" />
          <span>
            Passt Ihr Vorhaben nicht genau hierher, stellen Sie eine{' '}
            <Link
              href="/service-und-termin/anfrage"
              className="font-semibold text-accent hover:underline"
            >
              allgemeine Anfrage
            </Link>
            . Wir ordnen es für Sie ein.
          </span>
        </p>
      </Section>

      <AbschlussBand
        settings={settings}
        anfrage={{ href: `/${ROUTE}/konfigurator`, label: 'Kostenlos anfragen' }}
        dekor="signal"
      />
    </>
  );
}
