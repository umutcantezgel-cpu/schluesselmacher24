import type { Metadata } from 'next';
import Link from 'next/link';

import { getBildstellen, getPageContent, getRubrik, getServicePages, getSettings } from '@/lib/data';
import { mitFoto } from '@/components/ui/bildstelle';
import { getNachweise } from '@/lib/data/nachweise';
import { getRichtwerte } from '@/lib/data/richtwerte';
import { seoAdresse } from '@/lib/seo/kanonisch';
import { PROCESS_LABELS } from '@/lib/navigation';
import type { AreaKey } from '@/lib/types';
import { AbschlussBand } from '@/components/leistung/abschluss-band';
import { ButtonLink } from '@/components/ui/button';
import { Bildkarte } from '@/components/ui/bildkarte';
import { Wischleiste } from '@/components/ui/wischleiste';
import { PageHeader } from '@/components/layout/page-header';
import { RubrikAblauf } from '@/components/rubrik/rubrik-ablauf';
import { Section, SectionHeading, wechselndeFlaechen } from '@/components/layout/section';
import { KategorieArtikelAbschnitt, ladeKategorieArtikel } from '@/components/shop/kategorie-artikel-abschnitt';
import { ZylinderKaufAbschnitt, ladeKaufdaten, zeigtKaufabschnitt, type Zylinderkaufweg } from '@/components/shop/zylinder-kauf-abschnitt';
import { Accordion } from '@/components/ui/accordion';
import { TuerAbsicherungRechner } from '@/components/calculator/tuer-absicherung-rechner';
import { NachweiseListe } from '@/components/vertrauen/nachweise-liste';
import { JsonLd, pageGraphSchema } from '@/components/seo/json-ld';
import { AreaScope } from '@/components/visual/area-scope';
import { GlyphHakenKreis } from '@/components/visual/glyphen/haken-kreis';
import { GlyphPfeilRechts } from '@/components/visual/glyphen/pfeil-rechts';
import { PasstDazu } from '@/components/seo/passt-dazu';
import { SpaetVorladen } from '@/lib/spaet-vorladen';

const ROUTE = 'tuer-und-schliesstechnik';

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPageContent(ROUTE);
  return {
    title: page?.seo.title ?? 'Tür- und Schließtechnik',
    description:
      page?.seo.description
      ?? 'Zylinder, Einsteckschlösser, Mehrfachverriegelungen, Beschläge und Türschließer: Wir kümmern uns '
        + 'um die Technik, die dafür sorgt, dass Ihre Tür sauber schließt.',
    ...seoAdresse(page?.seo, { canonical: `/${ROUTE}` }),
  };
}

/** Bildstelle je Leistung für die Kachel (Kennung aus der Bildstellenliste). */
const KACHELBILD: Record<string, string> = {
  'profilzylinder-und-spezialzylinder': 'L30',
  einsteckschloesser: 'L31',
  mehrfachverriegelungen: 'L32',
  schutzbeschlaege: 'L33',
  tuerzusatzschloesser: 'L34',
  tuerschliesser: 'L35',
  'panik-und-fluchttuertechnik': 'L36',
  'reparatur-und-austausch': 'L37',
  'technische-beratung': 'L38',
  'montage-und-anpassung': 'L39',
};

/** Angrenzende Bereiche — die Hauptnavigation bleibt davon unberührt. `area` färbt die Zeile in der Bereichsfarbe. */
const RELATED_AREAS: { area: AreaKey; href: string; label: string; body: string }[] = [
  {
    area: 'gleichschliessende-zylinder',
    href: '/gleichschliessende-zylinder',
    label: 'Gleichschließende Zylinder',
    body: 'Mehrere Türen schließen mit demselben Schlüssel. Dafür braucht es keine ganze Schließanlage. Das passt etwa für Einfamilienhäuser und kleine Betriebe.',
  },
  {
    area: 'schliessanlagen',
    href: '/schliessanlagen',
    label: 'Schließanlagen',
    body: 'Wenn verschiedene Personen unterschiedlich viele Türen öffnen sollen, wird daraus eine Schließanlage. Das ist bei größeren Gebäuden üblich.',
  },
  {
    area: 'elektronische-zutrittsloesungen',
    href: '/elektronische-zutrittsloesungen',
    label: 'Elektronische Zutrittslösungen',
    body: 'Karte, Transponder, PIN oder App statt Schlüssel. Das geht auch zusammen mit vorhandener Mechanik.',
  },
  {
    area: 'sicherheitstechnik',
    href: '/sicherheitstechnik',
    label: 'Sicherheitstechnik',
    body: 'Alarmanlagen und Kameras melden, was an der Tür passiert. Sie ergänzen den mechanischen Schutz.',
  },
];

const EXPERT_FAQ = [
  {
    question: 'Wann reicht ein neuer Zylinder und wann muss mehr an der Tür erneuert werden?',
    answer:
      'Nach einem Schlüsselverlust oder einem Mieterwechsel reicht oft ein neuer Zylinder. Dann haben nur Sie wieder alle Schlüssel. Voraussetzung ist, dass Schloss und Beschlag in Ordnung sind und ausreichend schützen. Ist die Tür alt, hakt das Schloss oder fehlt dem Beschlag der Ziehschutz, sehen wir uns die ganze Tür an. Das gilt auch, wenn Sie den Einbruchschutz deutlich verbessern wollen. Oft hilft dann eine Mehrfachverriegelung oder ein Querriegelschloss zusammen mit einem Schutzbeschlag.',
  },
  {
    question: 'Was ist der Unterschied zwischen einem Einsteckschloss und einer Mehrfachverriegelung?',
    answer:
      'Ein Einsteckschloss verriegelt die Tür an einem Punkt, in Höhe des Schlosses. Eine Mehrfachverriegelung, auch Stangenschloss genannt, verriegelt zusätzlich an weiteren Punkten, meist oben und unten. Dafür sorgen Schwenkriegel, Bolzen oder Pilzzapfen. So verteilt sich die Kraft bei einem Einbruchsversuch auf den ganzen Rahmen. Die Tür lässt sich dann deutlich schwerer aufhebeln.',
  },
  {
    question: 'Welche Anforderungen gibt es an Schlösser für Flucht- und Rettungswege?',
    answer:
      'Eine Tür im Fluchtweg muss sich von innen jederzeit und ohne Schlüssel öffnen lassen. Das gilt auch, wenn sie von außen verriegelt ist. Für Notausgänge gilt DIN EN 179, für Paniktüren DIN EN 1125. Dafür gibt es Panikschlösser mit passenden Beschlägen, etwa Drücker oder Panikstangen. Änderungen an diesen Türen sind nur mit zugelassenen Teilen und fachgerecht erlaubt. Sonst kann die Zulassung der Tür verloren gehen.',
  },
  {
    question: 'Lässt sich jede Haustür mit einem elektronischen Schloss nachrüsten?',
    answer:
      'Oft ja. Ein elektronischer Zylinder ersetzt den mechanischen Profilzylinder genau. Er läuft mit Batterie, Kabel sind nicht nötig. Ein Motorschloss schließt die Tür von selbst auf und zu. Dafür braucht es Strom im Türblatt. Fehlt dieser, kann ein Antrieb auf den vorhandenen Zylinder gesetzt werden. Der Zylinder braucht dann eine Not- und Gefahrenfunktion. Wir prüfen Ihre Tür vor Ort und empfehlen eine passende Lösung.',
  },
  {
    question: 'Wie pflege ich Zylinder und Türschlösser richtig?',
    answer:
      'Geben Sie kein normales Öl und kein harzendes Schmiermittel in den Zylinder. Beides kann die feine Mechanik verkleben. Nehmen Sie ein Pflegespray für Schließzylinder, das nicht fettet, etwa auf Teflon- oder Graphitbasis. Bei Einsteckschlössern und Mehrfachverriegelungen dürfen Falle und Riegel sparsam etwas Schmierfett bekommen. Prüfen Sie ab und zu, ob das Schließblech fest sitzt. Dann fällt die Tür leicht ins Schloss, und der Schlüssel muss nicht gegen Druck arbeiten.',
  },
];

/**
 * Direkt bestellen (Plan „Direkt kaufen“ 12/2026): Zylinder nach Maß mit Ab-Preis. Mit Not- und Gefahrenfunktion,
 * weil die Seite sie selbst nennt (Frage zum elektronischen Zylinder, A-120).
 */
const KAUFWEGE: readonly Zylinderkaufweg[] = ['bks-einzel', 'bks-sperr', 'bks-gefahrenfunktion', 'gz', 'gz-gefahrenfunktion'];

export default async function TuerUndSchliesstechnikPage() {
  const [page, services, richtwerte, nachweise, rubrik, settings, fotos, kaufDaten, artikelTreffer] = await Promise.all([
    getPageContent(ROUTE),
    getServicePages(ROUTE),
    getRichtwerte(),
    getNachweise(),
    getRubrik('tuer-und-schliesstechnik'),
    getSettings(),
    getBildstellen(),
    ladeKaufdaten(),
    ladeKategorieArtikel('schliesstechnik-und-zubehoer'),
  ]);
  // Flächen wechseln nach den Leistungen (grau): Kaufen, Artikel, Normen, Fachwissen, Angrenzend, je nachdem,
  // welche der neuen Abschnitte erscheinen (A-118).
  const zeigtKauf = zeigtKaufabschnitt(KAUFWEGE, kaufDaten);
  const [toneKauf, toneArtikel, toneNormen, toneFachwissen, toneAngrenzend] = wechselndeFlaechen(
    [zeigtKauf, !!artikelTreffer, true, true, true],
    'muted',
  );
  // Ein vom Betrieb hochgeladenes Foto der Kopf-Bildstelle geht dem Bild der Hero-Familie (DE-H5) vor.
  const kopfFoto = mitFoto(
    {
      stelle: 'tuer-schliesstechnik-kopf',
      motif: 'Werkstattfoto: Detailaufnahme einer massiven Mehrfachverriegelung im Querschnitt, Schwenkriegel greift in Schließblech',
      ratio: '4/3',
    },
    fotos,
  ).bild;

  const process = PROCESS_LABELS['gefuehrte-anfrage'];

  // Sichtbarer Kurztext im Seitenkopf, zugleich Beschreibung der Leistung in den Strukturdaten (FA-25-10).
  const kurztext =
    page?.subline ?? 'Zylinder, Schlösser, Beschläge und Türtechnik.';

  return (
    <>

      <JsonLd
        data={pageGraphSchema({
          path: `/${ROUTE}`,
          name: page?.headline ?? 'Tür- und Schließtechnik',
          service: { name: page?.headline ?? 'Tür- und Schließtechnik', description: kurztext },
          description: page?.seo.description,
          crumbs: [{ href: `/${ROUTE}`, label: 'Tür- und Schließtechnik' }],
          faq: EXPERT_FAQ,
        })}
      />

      <PageHeader
        art="themenwelt"
        bild={{ bildId: 'DE-H5', foto: kopfFoto }}
        bildAuftritt="iris"
        eyebrow="Leistungsbereich"
        title={page?.headline ?? 'Tür- und Schließtechnik'}
        lead={kurztext}
        crumbs={[{ href: `/${ROUTE}`, label: 'Tür- und Schließtechnik' }]}
        bereich={ROUTE}
        actions={
          <>
            <ButtonLink
              href={`/service-und-termin/anfrage?thema=${ROUTE}`}
              prefetch={false}
              size="lg"
              pfeil
              className="w-full sm:w-auto"
            >
              Anfrage starten
            </ButtonLink>
            {/* Ziel des Kopfknopfs erst nach der Fräsbahn vorladen (D-044) */}
            <SpaetVorladen ziele={[`/service-und-termin/anfrage?thema=${ROUTE}`]} />
          </>
        }
      />

      {/* Tiefgreifende Fachliche Einführung. Mobil in dieser Reihenfolge: Überschrift, Rechner, Text, Liste, Schriftfeld. */}
      <Section tight labelledBy="grundlagen-titel">
        {/* Ab lg: Überschrift und Text links, der hohe Rechner rechts über beide Zeilen – ohne Leerfläche links. */}
        <div className="grid gap-12 lg:grid-cols-12 lg:grid-rows-kopf lg:items-start lg:gap-x-gutter lg:gap-y-8">
          <SectionHeading
            id="grundlagen-titel"
            title="Eine Tür ist so sicher wie ihr schwächstes Teil"
            lead="Zylinder, Schloss, Beschlag und Schließblech arbeiten zusammen. Deshalb sehen wir uns die ganze Tür an und nicht nur ein Teil."
            className="lg:col-span-7 lg:row-start-1"
          />

          {/* Nicht mitlaufend: Der Rechner ist höher als das Fenster, Ergebnis und Anfrage lägen sonst außer Reichweite. Mobil steht er direkt nach der Überschrift; der Anker führt vom Schriftfeld hierher. */}
          <div id="orientierung" className="lg:col-span-5 lg:col-start-8 lg:row-span-2 lg:row-start-1">
            <TuerAbsicherungRechner
              werte={richtwerte.tuerAbsicherung}
              anfrageHref={`/service-und-termin/anfrage?thema=${ROUTE}`}
            />
          </div>

          <div className="space-y-8 lg:col-span-7 lg:row-start-2">
            <div className="prose-sm24">
              <p>
                Ein guter Zylinder mit Bohrschutz hilft wenig, wenn das Schloss beim Hebeln nachgibt. Dasselbe gilt, wenn sich der Beschlag von außen abschrauben lässt. Wir sehen uns an, wo an Ihrer Tür Kraft angreifen kann. Danach richten wir <strong>Zylinder, Schloss und Beschlag</strong> aufeinander aus.
              </p>

              <h3 className="mt-8 mb-4 text-title font-bold text-foreground tracking-tight">Vier Teile, die zusammenarbeiten</h3>
              <p>
                Der <strong>Profilzylinder</strong> erkennt den richtigen Schlüssel.
                Das <strong>Einsteckschloss</strong> macht aus der Drehung des Schlüssels das Ver- und Entriegeln.
                Der <strong>Schutzbeschlag</strong> schützt den Zylinder vor Ziehen und Abbrechen.
                Das <strong>Schließblech</strong> im Rahmen nimmt den Riegel auf und leitet die Kraft in die Wand.
              </p>
            </div>

            {/* Haarlinienliste: die drei Schutzpunkte als Stückliste. Die letzte Zeile ohne Unterlinie: Darunter beginnt
                das Schriftfeld mit eigener Linie; zwei Linien mit leerem Streifen dazwischen wirkten wie eine Lücke (A-177). */}
            <ul className="grid border-t border-border">
              {[
                { title: 'Schloss und Schließblech', desc: 'Das Schloss muss beim Hebeln halten. Das Schließblech muss fest im Rahmen sitzen.' },
                { title: 'Ziehschutz', desc: 'Sicherheitsrosetten und Schutzbeschläge mit Zylinderabdeckung erschweren es, den Zylinderkern mit Gewalt herauszuziehen.' },
                { title: 'Mehrfachverriegelung', desc: 'Die Tür schließt an mehreren Punkten über ihre ganze Höhe. Das macht das Aufhebeln deutlich schwerer.' }
              ].map((item, idx) => (
                <li key={idx} className="flex gap-4 border-b border-border py-6 last:border-b-0">
                  <GlyphHakenKreis size={22} className="mt-0.5 shrink-0 text-accent" />
                  <div className="min-w-0">
                    <strong className="block text-title-sm font-semibold text-foreground">{item.title}</strong>
                    <span className="mt-1 block max-w-measure text-small text-foreground-muted">{item.desc}</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Schriftfeld (Variante A): eigene Zeile unter Text und Rechner; ab lg Einordnung links, Ablauf rechts. */}
          <div className="grid border-y border-border lg:col-span-12 lg:row-start-3 lg:grid-cols-12 lg:gap-x-gutter">
            <div className="py-6 lg:col-span-7">
              <div className="prose-sm24">
                <h3 className="mb-4 text-title font-bold text-foreground tracking-tight">Wenn Elektronik dazukommt</h3>
                <p>
                  An vielen Türen kommt heute Elektronik dazu: elektronische Zylinder, Motorschlösser oder eine Zutrittskontrolle. Dann muss beides zusammenpassen. Ein Motorschloss etwa muss im Brandfall den Weg nach draußen freigeben. Verriegelt soll es trotzdem gut gegen Einbruch schützen.
                </p>
              </div>
            </div>

            {/* Schriftfeld: der Ablauf in diesem Bereich wie eine Zeile der Bemaßung; das Ziel führt zum Rechner. */}
            <dl className="border-t border-border py-6 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-gutter">
              <dt className="text-caption font-semibold text-foreground-muted">
                So läuft Ihr Auftrag ab
              </dt>
              <dd className="mt-1">
                <Link
                  href="#orientierung"
                  className="group inline-flex min-h-touch items-center gap-2 text-title-sm font-semibold text-foreground transition-colors duration-quick ease-standard hover:text-accent"
                >
                  {process.label}
                  <GlyphPfeilRechts
                    size={18}
                    className="shrink-0 text-foreground-muted transition-transform duration-quick ease-standard group-hover:text-accent group-focus-visible:text-accent zeiger:group-hover:translate-x-1"
                  />
                </Link>
              </dd>
              <dd className="mt-2 max-w-measure text-small text-foreground-muted">
                {process.hint} Bevor wir Teile tauschen, prüfen wir Ihre Tür und schlagen vor, was sinnvoll ist.
              </dd>
              {/* Schritte aus den Rubrikdaten (G-10, G-11) */}
              {rubrik && (
                <dd className="mt-6">
                  <RubrikAblauf rubrik={rubrik} />
                </dd>
              )}
            </dl>
          </div>
        </div>
      </Section>

      {/* Leistungsportfolio: Kacheln mit Bild, in einer Wischleiste */}
      <Section tone="muted" labelledBy="leistungen-titel">
        <SectionHeading
          id="leistungen-titel"
          title="Unsere Leistungen an der Tür"
          lead="Hier finden Sie unsere Leistungen an der Tür, vom Zylinder bis zum Türschließer. Jede Leistung hat eine eigene Seite."
        />

        <Wischleiste labelledBy="leistungen-titel" spalten={3} className="mt-12">
          {services.map((service) => (
            <Bildkarte
              key={service.id}
              variante="klein"
              titel={service.title}
              href={`/tuer-und-schliesstechnik/${service.slug}`}
              text={service.summary}
              bildId={KACHELBILD[service.slug]}
              format="4/3"
              sizes="(min-width: 1024px) 387px, 293px"
            />
          ))}
        </Wischleiste>
      </Section>

      {/* Direkt bestellen (Plan „Direkt kaufen“ 12/2026): Zylinder nach Maß mit Ab-Preis, nur mit bestellbarem Weg */}
      <ZylinderKaufAbschnitt
        daten={kaufDaten}
        id="kaufen"
        wege={KAUFWEGE}
        lead="Neue Zylinder nach Maß kommen mit neuen Schlüsseln. Sie wählen Bauform und Maße und legen die Zylinder direkt in den Warenkorb."
        tone={toneKauf}
      />

      {/* Schließtechnik und Zubehör mit Preisen, sobald veröffentlichte Artikel da sind (R4) */}
      <KategorieArtikelAbschnitt id="artikel" treffer={artikelTreffer} tone={toneArtikel} />

      {/* Normen und Brandschutz: Warnung auf Papier mit Leiste links (KERN K-006), nicht als dunkle Fläche */}
      <Section tone={toneNormen} tight labelledBy="normen-titel">
        <div className="grid lg:grid-cols-12 lg:gap-gutter">
          <div className="rounded-karte border border-l-2 border-border border-l-warning bg-surface p-6 md:p-8 lg:col-span-8">
            <p className="text-caption font-semibold text-foreground-muted">Normen und Brandschutz</p>
            <h2 id="normen-titel" className="mt-2 text-headline font-bold text-foreground">Fluchttüren und Brandschutztüren</h2>
            <div className="prose-sm24 mt-6">
              <p>
                An Brand-, Rauchschutz- und Fluchttüren gelten die bauaufsichtlichen Zulassungen der Tür. Wird dort etwa eine Mehrfachverriegelung falsch nachgerüstet, kann die Zulassung erlöschen. Im Schadensfall kann das zu Fragen der Haftung führen.
              </p>
              <p>
                Wir bearbeiten und warten Panikschlösser und Paniktürverschlüsse nach DIN EN 179 und DIN EN 1125. Jede Änderung an diesen Türen prüfen wir vorher darauf, ob sie zulässig ist. Was wir ändern, dokumentieren wir.
              </p>
            </div>
            <Link
              href={`/${ROUTE}/panik-und-fluchttuertechnik`}
              className="group mt-6 inline-flex min-h-touch items-center gap-2 font-semibold text-accent transition-colors duration-quick ease-standard hover:text-accent"
            >
              Zur Panik- und Fluchttürtechnik
              <GlyphPfeilRechts size={18} className="shrink-0 transition-transform duration-quick ease-standard zeiger:group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
        {/* Erscheint erst, wenn im Backend ein Nachweis vorliegt und freigegeben ist. */}
        <NachweiseListe nachweise={nachweise} titel="Unsere Nachweise" ebene="h3" className="mt-8 max-w-3xl" />
      </Section>

      {/* FAQ Sektion */}
      <Section id="fachwissen" tone={toneFachwissen} labelledBy="faq-titel">
        <SectionHeading
          id="faq-titel"
          title="Häufige Fragen zur Türtechnik"
          lead="Kurze Antworten zu Zylindern, Schlössern, elektronischer Nachrüstung und Pflege."
          className="max-w-3xl"
        />
        <div className="mt-12">
          <Accordion items={EXPERT_FAQ} />
        </div>
      </Section>

      {/* Angrenzende Bereiche: Liste mit Haarlinien; die ganze Zeile ist der Link. */}
      <Section tone={toneAngrenzend} tight labelledBy="angrenzend-titel">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-gutter">
          <SectionHeading
            id="angrenzend-titel"
            title="Wenn es um mehr als eine Tür geht"
            lead="Oft beginnt es mit einer Tür. Diese Bereiche schließen daran an."
            className="lg:col-span-5"
          />

          {/* Mobil eine Leiste mit Anschnitt; ab md eine Liste mit Haarlinien über die volle Breite; ab lg 5/7 neben der Überschrift. */}
          <ol className="-mx-rand flex gap-kachel overflow-x-auto overscroll-x-contain px-rand pb-2 scroll-px-rand md:mx-0 md:block md:overflow-visible md:border-t md:border-border md:px-0 md:pb-0 md:scroll-px-0 lg:col-span-7">
            {RELATED_AREAS.map((item) => (
              <li
                key={item.href}
                className="shrink-0 basis-3/4 snap-start md:basis-auto md:border-b md:border-border"
              >
                <AreaScope area={item.area}>
                  <Link
                    href={item.href}
                    className="group flex h-full flex-wrap items-center gap-x-3 gap-y-4 rounded-karte border border-border bg-surface p-6 transition-colors duration-quick ease-standard hover:border-area md:flex-nowrap md:items-start md:gap-6 md:rounded-none md:border-0 md:bg-transparent md:px-0 md:py-5"
                  >
                    <span className="order-last basis-full md:order-none md:min-w-0 md:flex-1 md:basis-auto">
                      <span className="block text-title-sm font-semibold text-foreground transition-colors duration-quick group-hover:text-accent">
                        {item.label}
                      </span>
                      <span className="mt-1 block max-w-measure text-small leading-relaxed text-foreground-muted">
                        {item.body}
                      </span>
                    </span>
                    <GlyphPfeilRechts
                      size={18}
                      className="ml-auto shrink-0 text-foreground-muted transition-transform duration-quick ease-standard group-hover:text-accent group-focus-visible:text-accent zeiger:group-hover:translate-x-1 md:ml-0 md:mt-1"
                    />
                  </Link>
                </AreaScope>
              </li>
            ))}
          </ol>
        </div>
      </Section>
      {/* Verweisliste aus den Daten: eigene Links und Gegenrichtung (FA-SEO-01C) */}
      <PasstDazu pfad={`/${ROUTE}`} eigene={page?.seo.internalLinks} />

      <AbschlussBand
        settings={settings}
        anfrage={{ href: `/service-und-termin/anfrage?thema=${ROUTE}`, label: 'Anfrage starten' }}
      />
    </>
  );
}
