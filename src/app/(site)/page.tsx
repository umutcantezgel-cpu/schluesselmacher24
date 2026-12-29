import type { Metadata } from 'next';
import Link from 'next/link';

import { getAbusMagtec, getBksPz88, getBildstellen, getCodeLines, getCollection, getGuides, getHersteller, getPageContent, getRubriken, getSettings, getShopKategorien } from '@/lib/data';
import { istBestellbar } from '@/lib/data/shop';
import { oeffentlicheEintraege } from '@/lib/beispiele';
import { mitFoto } from '@/components/ui/bildstelle';
import { seoAdresse } from '@/lib/seo/kanonisch';
import { NAV_AREAS } from '@/lib/navigation';
import { kontakt } from '@/lib/rechtliches/firma';
import { telefonLink } from '@/lib/telefon';
import { formatCents } from '@/lib/format';
import { erreichbarkeit } from '@/lib/erreichbarkeit';
import { CODE_ANFRAGE_PFAD } from '@/lib/wege/code-anfrage';
import { ANZAHLUNG_BEI_BUCHUNG } from '@/lib/autoschluessel-anfrage';
import { SpaetVorladen } from '@/lib/spaet-vorladen';
import { AUFGABEN } from '@/lib/start/aufgaben';
import { START_KATEGORIEN } from '@/lib/start/kategorien';
import { gelieferteBildId } from '@/bilder/medienstellen';
import { bildAusRegister } from '@/bilder/register';
import { ratgeberBild } from '@/lib/ratgeber-bilder';
import { HUB_FRAGE } from '@/components/hub/intent-hub';
import { HerstellerBereich } from '@/components/hersteller/hersteller-bereich';
import { PartnerSektion } from '@/components/partner/partner-sektion';
import { JsonLd, pageGraphSchema } from '@/components/seo/json-ld';
import { WerkstattZeile, werkstattAngaben } from '@/components/vertrauen/werkstatt-zeile';
import { Section, SectionHeading } from '@/components/layout/section';
import { BandDunkel } from '@/components/layout/band-dunkel';
import { AutoFilm } from '@/components/schau/auto-film';
import { FraesWerkbank } from '@/components/schau/fraes-werkbank';
import { SchlossFilm } from '@/components/schau/schloss-film';
import { Schluesselbrett } from '@/components/schau/schluesselbrett';
import { TuerenWahl } from '@/components/schau/tueren-wahl';
import { Verzeichnis } from '@/components/schau/verzeichnis';
import { EingangVorhang } from '@/components/start/eingang-vorhang';
import { AufgabenKacheln } from '@/components/start/aufgaben-kacheln';
import { DirektBestellen } from '@/components/start/direkt-bestellen';
import { LADEBEWEGUNG, StartHero } from '@/components/start/start-hero';
import { KategorieKachel } from '@/components/ui/kategorie-kachel';
import { Bildkarte } from '@/components/ui/bildkarte';
import { Bildrahmen } from '@/components/ui/bildrahmen';
import { Wischleiste } from '@/components/ui/wischleiste';
import { SchrittPillen } from '@/components/ui/schritt-pillen';
import { HinweisLeiste } from '@/components/ui/hinweis-leiste';
import { Accordion } from '@/components/ui/accordion';
import { Alert } from '@/components/ui/alert';
import { KleineZeichnung } from '@/components/ui/kleine-zeichnung';
import { ButtonLink } from '@/components/ui/button';
import { PfeilLink } from '@/components/ui/pfeil-link';
import { GlyphHakenKreis } from '@/components/visual/glyphen/haken-kreis';
import { GlyphLineal } from '@/components/visual/glyphen/lineal';
import { GlyphPfeilRechts } from '@/components/visual/glyphen/pfeil-rechts';
import { GlyphTelefon } from '@/components/visual/glyphen/telefon';
import { MagneticSlot } from '@/components/visual/motion/magnetic-slot';

import { startseitenFragen } from './start-fragen';
import { EIGENE_ARTIKELSEITEN } from '@/lib/artikel-seiten';
import { abPreisKatalog, pz88SeitenAb, sofortLieferbare, zeigtZylinderSysteme } from './shop/kategorie-weg';
import { zuListenArtikel } from './artikel/artikel-ansicht';

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPageContent('');
  return {
    // Der Titel der Startseite trägt den Markennamen bereits selbst,
    // deshalb greift die Vorlage aus dem Wurzel-Layout hier nicht.
    title: { absolute: page?.seo.title ?? 'Schlüsselwerkstatt in Wetzlar | SCHLÜSSELMACHER24' },
    description:
      page?.seo.description
      ?? 'Wir fertigen Autoschlüssel in unserer Werkstatt in Wetzlar und liefern Schlüssel nach Code in '
        + 'ganz Deutschland. Wir planen auch Schließanlagen.',
    ...seoAdresse(page?.seo, { canonical: '/' }),
  };
}

/** Vertrauensbasis nach Erg. Leitfaden §1 – nur diese belegte Aussage, ohne Zahlen oder Siegel. */
const VERTRAUENSBASIS =
  'Hinter SCHLÜSSELMACHER24 steht die Schlüssel Schmiede in Wetzlar mit Werkstatt, fachlicher '
  + 'Beratung und eigener Fertigung.';

/** Zusagen (früher „Warum bei uns“), jetzt im Beratungsband (Dokument 08, Abschnitt 12). */
const TRUST_POINTS = [
  {
    title: 'Fachbetrieb mit eigener Werkstatt',
    body: 'Wir fertigen im eigenen Betrieb an unseren Maschinen, nicht unterwegs im Fahrzeug.',
  },
  {
    title: 'Erst prüfen, dann buchen',
    body: 'Vor der Terminbestätigung sagen wir Ihnen, was machbar ist und was es kostet.',
  },
  {
    title: 'Stand selbst ansehen',
    body: 'Jeder Auftrag bekommt eine Vorgangsnummer. Mit ihr und Ihrer E-Mail-Adresse sehen Sie den Stand selbst nach.',
  },
  {
    title: 'Anzahlung zählt zum Preis',
    body: 'Die Anzahlung wird vollständig auf den Gesamtpreis angerechnet.',
  },
];

/** F01 ist noch nicht geliefert: bis dahin das Auto aus dem Medien-Paket (A01) oder der Funkschlüssel K16, nie ein leerer Rahmen. */
const AUTO_BILD = bildAusRegister('F01') ? 'F01' : (gelieferteBildId('A01') ?? 'K16');

/** Fahrzeugklassen in der Reihenfolge der Bilder F01 bis F06 (Dokument 12, Abschnitt 3.3). */
const FAHRZEUGKLASSEN = [
  ['autoschluessel', AUTO_BILD],
  ['motorradschluessel', 'F02'],
  ['roller-und-kleinstfahrzeuge', 'F03'],
  ['e-scooter', 'F04'],
  ['seniorenmobile', 'F05'],
  ['fahrradschluessel', 'F06'],
] as const;

/** Anzeigebreiten der kleinen Konfigurator-Karten bei vier Spalten (Dokument 11, Abschnitt 13: 284 px statt 387 px). */
const KLEINE_KARTE_VIER = '(min-width: 1024px) 284px, (min-width: 768px) calc(50vw - 48px), 293px';

/** Ziele der Knöpfe im ersten Bildschirm, spät vorgeladen (D-044). Ohne Codeprodukte führt der Code-Verweis in „Code anfragen“ (A-046). */
function heroZiele(codeProdukte: boolean): string[] {
  return ['/autoschluessel/anfrage', codeProdukte ? '/schluessel-nach-code' : CODE_ANFRAGE_PFAD];
}

export default async function HomePage() {
  const [page, settings, guides, rubriken, codeLines, hersteller, fotos, sichtbareKategorien, artikel, bks, abus, zylinderKatalog] = await Promise.all([
    getPageContent(''),
    getSettings(),
    getGuides(),
    getRubriken(),
    getCodeLines(),
    getHersteller(),
    getBildstellen(),
    getShopKategorien(),
    getCollection('standardArticles'),
    getBksPz88(),
    getAbusMagtec(),
    getCollection('cylinderCatalog'),
  ]);
  const fragen = await startseitenFragen(settings);
  // Werkstattfoto aus dem Global „Bildstellen“ (FA-INHALT-04): Ordnet der Betrieb eines zu, steht es im
  // Beratungsband neben der Vertrauensbasis; ohne Foto steht dort das Bandbild B02 (A-121).
  const werkstattFoto = mitFoto(
    {
      stelle: 'startseite-kopf',
      motif: 'Werkstattfoto: Schlüsselfräse mit Autoschlüssel in Bearbeitung',
      ratio: '4/3',
      note: 'Echtes Foto aus der eigenen Werkstatt. Kein Stockfoto.',
    },
    fotos,
  ).bild;
  // „Bestellen ohne Termin“: Solange es keine echten Codeprodukte gibt, verspricht die Seite keine Bestellung (A-046).
  const codeProdukte = codeLines.length > 0;
  const codeZiel = codeProdukte ? '/schluessel-nach-code' : CODE_ANFRAGE_PFAD;
  // Zähler der Shop-Links (E2-07): Zahl der sichtbaren Hauptkategorien.
  const hauptKategorien = sichtbareKategorien.filter((k) => !k.eltern);
  const anzahlKategorien = hauptKategorien.length;
  const shopLink = { href: '/shop', label: 'Alle Kategorien im Shop', anzahl: anzahlKategorien };
  // „Auf Anfrage“ an den Kacheln aus den Daten (A-164, Kaufweg SS-01): Schlüssel nach Code nur ohne Codeprodukte,
  // sonst dort, wo die Shop-Kategorie keinen Kaufweg hat (`art: 'anfrage'`).
  const anfrageKategorien = new Set(sichtbareKategorien.filter((k) => k.art === 'anfrage').map((k) => k.id));
  const startHinweis = (k: (typeof START_KATEGORIEN)[number]) =>
    k.hinweis
    ?? ((k.shopKategorie === 'schluessel-nach-code' ? !codeProdukte : !!k.shopKategorie && anfrageKategorien.has(k.shopKategorie))
      ? 'Auf Anfrage'
      : undefined);
  // Schlüssel nach Code im Abschnitt „Direkt bestellen“ nur mit öffentlichen, lieferbaren Codelinien (A-110).
  const lieferbareCodes = oeffentlicheEintraege(codeLines).filter((l) => istBestellbar(l));
  const codeAb = lieferbareCodes.length > 0 ? Math.min(...lieferbareCodes.map((l) => l.priceCents)) : undefined;
  // Artikel mit eigener Seite (BKS PZ88, A-124) stehen als Systemkarte da, nicht zweimal.
  const zylinderKarten = zeigtZylinderSysteme(hauptKategorien);
  const sofortArtikel = sofortLieferbare(artikel)
    .filter((a) => !(zylinderKarten && Object.hasOwn(EIGENE_ARTIKELSEITEN, a.slug)))
    .slice(0, 4)
    .map(zuListenArtikel);

  const { telefon: nummer, email } = kontakt(settings.company);
  const telHref = telefonLink(nummer);
  const telefon = nummer && telHref ? { anzeige: nummer, href: telHref } : null;
  const erreichbar = erreichbarkeit(settings);

  const deposit = formatCents(settings.booking.depositCents);
  const leadDays = settings.booking.leadTimeDays;

  const rubrik = (id: string) => rubriken.find((r) => r.id === id);
  const autoAblauf = (rubrik('autoschluessel')?.ablauf ?? []).map((s) => s.titel);
  const anlageAblauf = (rubrik('schliessanlage')?.ablauf ?? []).map((s) => s.titel);
  const fahrzeuge = FAHRZEUGKLASSEN.flatMap(([id, bildId]) => {
    const r = rubrik(id);
    return r && r.status === 'live' ? [{ id, bildId, titel: r.laienname, href: r.ziel }] : [];
  });
  const zutritt = NAV_AREAS.find((a) => a.key === 'elektronische-zutrittsloesungen');
  const projekte = NAV_AREAS.filter((a) => ['schliessanlagen', 'elektronische-zutrittsloesungen', 'sicherheitstechnik'].includes(a.key));

  return (
    <>
      {/* Der Betrieb (Organisation, Website, Locksmith) steht im Root-Layout auf jeder Seite (FA-SEO-01C). */}
      <JsonLd data={pageGraphSchema({ path: '/', name: settings.company.brandName })} />

      {/* Eingangsvorhang beim ersten Aufruf von außen (A-176); ohne die Klasse vom Startskript unsichtbar. */}
      <EingangVorhang />

      {/* Erster Bildschirm: Frage, Satz, Hauptknopf und Textlink; die Aufgaben-Kacheln ragen ab 768 px in den Hero
          (D-HUB, Dokument 08, Abschnitte 4 und 5), am Telefon füllt der Hero den Bildschirm (A-176; wieder oben seit A-201) */}
      <StartHero
        titel={HUB_FRAGE}
        lead={page?.subline}
        weiter={{ href: '#anliegen', text: 'Alle Anliegen ansehen' }}
        aktionen={
          <>
            {/* Ziele des ersten Bildschirms spät vorladen (D-044) */}
            <SpaetVorladen ziele={heroZiele(codeProdukte)} />
            <MagneticSlot className="w-full sm:w-auto">
              <ButtonLink href="/autoschluessel/anfrage" prefetch={false} size="lg" pfeil className="w-full px-4 sm:w-auto sm:px-6">
                Autoschlüssel-Termin anfragen
              </ButtonLink>
            </MagneticSlot>
            <Link
              href={codeZiel}
              prefetch={false}
              className="group inline-flex min-h-touch items-center gap-2 text-lead font-semibold text-foreground underline decoration-1 underline-offset-[3px] zeiger:hover:decoration-2"
            >
              {codeProdukte ? 'Schlüssel nach Code bestellen' : 'Schlüssel nach Code anfragen'}
              <GlyphPfeilRechts size={18} aria-hidden="true" className="shrink-0 transition-transform duration-quick ease-standard zeiger:group-hover:translate-x-1" />
            </Link>
          </>
        }
      />
      <section id="anliegen" aria-label="Aufgaben" className="sm24-nach-vorhang relative pt-10 md:pt-0">
        <div className="shell">
          <AufgabenKacheln kacheln={AUFGABEN} verzoegerung={LADEBEWEGUNG.kacheln} />
        </div>
      </section>

      {/* Zwölf Wege als großes Verzeichnis, Bilder der Familie K (Dokument 08, Abschnitt 6; A-197); steht vor „Direkt bestellen“ (REQ-01) */}
      <Verzeichnis
        id="kategorien-titel"
        titel="Leistungen und Produkte"
        lead="Auf jeder Seite sehen Sie, was Sie direkt bestellen und was Sie bei uns anfragen."
        eintraege={START_KATEGORIEN}
        hinweis={startHinweis}
        link={shopLink}
      />

      {/* Direkt bestellen nach „Leistungen und Produkte“ (A-110, Plan E1-12; REQ-01): Kaufwege und Standardartikel aus den Daten. Getönt, damit die Flächen wechseln. */}
      <DirektBestellen
        tone="muted"
        anzahlKategorien={anzahlKategorien}
        zylinder={zeigtZylinderSysteme(hauptKategorien)}
        lead={codeProdukte ? 'Bestellen ohne Termin' : 'Ohne Termin direkt bestellen'}
        bks={bks}
        bksAb={pz88SeitenAb(bks, artikel)}
        abus={abus}
        fotos={fotos}
        codeAb={codeAb}
        artikel={sofortArtikel}
        gzAb={abPreisKatalog(zylinderKatalog)}
      />

      {/* Die sechs Aufgaben noch einmal zum Anfassen, am Schlüsselbrett; bis A-200 der erste Bildschirm (A-197, A-201) */}
      <Schluesselbrett titel="Sechs Haken, sechs Wege." text="Tippen Sie auf das, was Sie brauchen." aufgaben={AUFGABEN} />

      {/* Der Schlüssel im Schloss: aufgeschnittener Zylinder, der dem Blättern folgt (A-197) */}
      <SchlossFilm
        aktionen={
          <>
            <ButtonLink href={codeZiel} size="lg" pfeil>
              {codeProdukte ? 'Schlüssel nach Code bestellen' : 'Schlüssel nach Code anfragen'}
            </ButtonLink>
            <PfeilLink href="/gleichschliessende-zylinder" variante="sektion">
              Zylinder nach Maß
            </PfeilLink>
          </>
        }
      />

      {/* Autoschlüssel und Fahrzeugklassen mit Ablauf, Eckdaten und Nachweis (Dokument 08, Abschnitt 7) */}
      <div className="bg-surface">
        <AutoFilm
          titelId="autoschluessel-titel"
          titel={page?.headline ?? 'Autoschlüssel nachmachen und programmieren'}
          lead="Sie bekommen einen festen Termin in unserer Werkstatt in Wetzlar, auch wenn Sie von weiter her anreisen."
        />
      </div>
      <Section tight labelledBy="autoschluessel-titel" link={{ href: '/autoschluessel', label: 'Alle Leistungen' }} mittig>
        <ul className="kachel-raster grid grid-cols-2 gap-kachel md:grid-cols-3 lg:grid-cols-6 lg:gap-6">
          {fahrzeuge.map((f, index) => (
            <li key={f.id}>
              <KategorieKachel titel={f.titel} href={f.href} bildId={f.bildId} format="4/3" ueberschrift="h3" index={index} />
            </li>
          ))}
        </ul>

        <div className="mt-8 grid gap-8 rounded-karte bg-surface-muted p-5 sm:p-8 lg:mt-[2.618rem] lg:grid-cols-[minmax(0,1.618fr)_minmax(0,1fr)] lg:gap-[4.236rem] lg:p-[2.618rem]">
          <div>
            <h3 className="text-title font-bold text-foreground">So läuft Ihr Autoschlüssel-Auftrag ab</h3>
            <SchrittPillen schritte={autoAblauf} className="mt-5" />
            <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:gap-6">
              <ButtonLink href="/autoschluessel/anfrage" size="lg" pfeil className="w-full sm:w-auto">
                Termin anfragen
              </ButtonLink>
              <PfeilLink href="/autoschluessel#ablauf" variante="sektion">
                Ablauf im Einzelnen
              </PfeilLink>
            </div>
          </div>
          <div>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
              {[
                { label: ANZAHLUNG_BEI_BUCHUNG, wert: deposit },
                { label: 'Vorlauf', wert: `ca. ${leadDays} Tage` },
                { label: 'Versand', wert: 'bundesweit' },
              ].map((feld) => (
                <div key={feld.label}>
                  <dt className="text-caption font-semibold text-foreground-muted">{feld.label}</dt>
                  <dd className="mt-1 text-title font-bold tabular-nums text-foreground">{feld.wert}</dd>
                </div>
              ))}
            </dl>
            <WerkstattZeile {...werkstattAngaben(settings.company)} className="mt-4" />
            <Alert tone="nachweis" title="Berechtigung nachweisen" className="mt-6 bg-surface" bild={<KleineZeichnung bildId="DE-10" className="ml-auto self-center" />}>
              Zum Termin zeigen Sie uns Ihren Ausweis und den Fahrzeugschein. Steht das Fahrzeug nicht auf Ihren Namen,
              brauchen wir zusätzlich eine Vollmacht des Halters.
            </Alert>
          </div>
        </div>
      </Section>

      {/* Schließanlage: Schlüssel wählen, Türen öffnen sich (A-197) */}
      <section aria-labelledby="anlage-titel" className="flaeche-dunkel section">
        <div className="shell">
          <div className="sm24-mitte">
            <h2 id="anlage-titel" className="sm24-plakat">
              Ein Schlüssel. Die richtigen Türen.
            </h2>
            <p>In einer Schließanlage legen Sie fest, welcher Schlüssel welche Tür öffnet. Probieren Sie es aus.</p>
          </div>
          <TuerenWahl />
          <div className="mt-[4.236rem] flex flex-col items-center gap-[2.618rem]">
            <SchrittPillen schritte={anlageAblauf} className="justify-center" />
            <ButtonLink href="/schliessanlagen/konfigurator" size="lg" pfeil className="w-full sm:w-auto">
              Schließanlage planen
            </ButtonLink>
          </div>
        </div>
      </section>

      {/* Weitere Konfiguratoren, darunter die Messhilfe (Dokument 08, Abschnitte 8 und 9) */}
      <Section tone="muted" labelledBy="konfiguratoren-titel">
        <SectionHeading
          id="konfiguratoren-titel"
          title="Selbst zusammenstellen und anfragen"
          align="center"
          lead="Zylinder bestellen Sie direkt. Für Schließanlage und Zutritt erhalten Sie nach der Prüfung ein Angebot."
        />
        {/* Vier kleine Karten à 284 px, seit C05 geliefert ist (Dokument 08, Abschnitt 8; Dokument 11, Abschnitt 13) */}
        <Wischleiste labelledBy="konfiguratoren-titel" spalten={4}>
          <Bildkarte
            bildId="C02"
            sizes={KLEINE_KARTE_VIER}
            kicker="Gleichschließung"
            titel="Gleichschließende Zylinder"
            href="/gleichschliessende-zylinder/konfigurator"
            text="Ein Schlüssel für mehrere Türen. Im Konfigurator wählen Sie Bauform, Maße und Zahl der Schlüssel und bestellen direkt."
            aktion="Zylinder zusammenstellen"
          />
          <Bildkarte
            bildId="C03"
            sizes={KLEINE_KARTE_VIER}
            kicker="Zutritt"
            titel="Elektronische Zutrittslösungen"
            href="/elektronische-zutrittsloesungen/konfigurator"
            text={zutritt?.summary}
            aktion="Bedarf erfassen"
          />
          <Bildkarte
            bildId="C04"
            sizes={KLEINE_KARTE_VIER}
            kicker="Autoschlüssel"
            titel="Autoschlüssel anfragen"
            href="/autoschluessel/anfrage"
            text="Kostenlos und unverbindlich, ohne Termin und ohne Zahlung. Den Preis nennen wir Ihnen nach der Prüfung."
            aktion="Fahrzeug wählen"
          />
          {/* C05: Themenzeile und Text aus dem Bestand, je nachdem, ob Codeprodukte im Shop stehen (Dokument 08, Abschnitt 8) */}
          <Bildkarte
            bildId="C05"
            sizes={KLEINE_KARTE_VIER}
            kicker={codeProdukte ? 'Direkt kaufen' : 'Auf Anfrage'}
            titel="Schlüssel nach Code"
            href={codeZiel}
            text={
              codeProdukte
                ? 'Sie geben den Code ein, wählen die Stückzahl und bestellen. Ihr Originalschlüssel bleibt bei Ihnen.'
                : 'Sie nennen uns den Code Ihres Schlosses, wir prüfen ihn und melden uns. '
                  + 'Ihr Originalschlüssel bleibt bei Ihnen.'
            }
            aktion={codeProdukte ? 'Schlüssel nach Code bestellen' : 'Schlüssel nach Code anfragen'}
          />
        </Wischleiste>
        <HinweisLeiste
          className="mt-6"
          titel="Zylinderlänge messen"
          text="Die Anleitung zeigt, wo Sie außen und innen messen."
          glyphe={<GlyphLineal size={24} aria-hidden="true" />}
          aktion={{ href: '/tutorials/profilzylinder-messen', label: 'Zur Messanleitung' }}
        />
      </Section>

      {/* Werkbank: Der Regler führt den Fräser über den Rohling (A-197) */}
      <section aria-labelledby="werkbank-titel">
        <FraesWerkbank
          titelId="werkbank-titel"
          titel="Fräsen Sie selbst."
          text="Ein Rohling hat schon Kopf und Profil, aber noch keine Einschnitte. Die Tiefe jedes Einschnitts entscheidet, ob der Schlüssel passt."
          aktionen={
            <>
              <ButtonLink href={codeZiel} size="lg" pfeil className="w-full sm:w-auto">
                {codeProdukte ? 'Schlüssel nach Code bestellen' : 'Schlüssel nach Code anfragen'}
              </ButtonLink>
              <PfeilLink href="/schluessel-nach-vorlage" variante="sektion">
                Schlüssel nach Vorlage
              </PfeilLink>
            </>
          }
        />
      </section>

      {/* Hersteller früh sichtbar (FA-19): Namen als Schriftzug, Logos erst nach Freigabe (R12) */}
      <HerstellerBereich hersteller={hersteller} />

      {/* Beratung und Kontakt: dunkles Band (Dokument 08, Abschnitt 12). Ein Werkstattfoto des Betriebs geht vor;
          ohne Foto steht das Bandbild B02 (Beratungstisch ohne Personen), freigegeben mit A-121 (F-15-7). */}
      <BandDunkel
        id="beratung"
        titel="Beratung und Kontakt"
        lead={VERTRAUENSBASIS}
        foto={werkstattFoto}
        bildId="B02"
        zeilen={[erreichbar.kernaussage, ...erreichbar.zeilen]}
        aktionen={
          <>
            {telefon ? (
              <ButtonLink href={telefon.href} size="lg" className="w-full sm:w-auto">
                Anrufen
              </ButtonLink>
            ) : null}
            <ButtonLink href="/beratung" size="lg" variant={telefon ? 'secondary' : 'primary'} className="w-full sm:w-auto">
              Anfrage stellen
            </ButtonLink>
            {email ? (
              <a href={`mailto:${email}`} className="inline-flex min-h-touch items-center text-body font-semibold text-foreground underline underline-offset-[3px] zeiger:hover:decoration-2">
                E-Mail schreiben
              </a>
            ) : null}
          </>
        }
      >
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {TRUST_POINTS.map((p) => (
            <li key={p.title} className="flex gap-3">
              <GlyphHakenKreis size={22} aria-hidden="true" className="mt-0.5 shrink-0 text-accent" />
              <span>
                <span className="block text-body font-bold text-foreground">{p.title}</span>
                <span className="mt-1 block text-small text-foreground-muted">{p.body}</span>
              </span>
            </li>
          ))}
        </ul>
      </BandDunkel>

      {/* Hausverwaltung und Gewerbe, darunter die Partnerleiste (Dokument 08, Abschnitt 13; FA-08-02) */}
      <Section labelledBy="gewerbe-titel">
        <div className="grid overflow-hidden rounded-karte bg-surface-muted lg:grid-cols-[minmax(0,609px)_minmax(0,1fr)]">
          <div className="p-5 sm:p-8 lg:p-12">
            <h2 id="gewerbe-titel" className="text-headline font-bold text-foreground">
              Für Hausverwaltung und Gewerbe
            </h2>
            <p className="mt-3 max-w-measure text-lead text-foreground-muted">
              Für Schließanlagen, elektronische Zutrittslösungen und Sicherheitstechnik fragen wir Ihren Bedarf Schritt für
              Schritt ab. Am Ende steht eine Zusammenfassung. Daraus erstellen wir Ihr Angebot.
            </p>
            {/* Aussage des Inhabers aus dem Meeting vom 21.12.2026 (REQ-46); nur Text, keine Strukturdaten. */}
            <p className="mt-3 max-w-measure text-body text-foreground-muted">
              Große Projekte planen wir auf Wunsch gemeinsam mit den Werken von BKS und ABUS.
            </p>
            <ul className="mt-6 space-y-3">
              {[
                ...projekte.map((a) => ({ href: a.href, label: a.label })),
                { href: '/schliessanlagen', label: 'Nachschlüssel mit Sicherungskarte' },
                { href: '/service-und-termin/vor-ort', label: 'Service vor Ort nach Termin' },
              ].map((punkt) => (
                <li key={punkt.label} className="flex items-start gap-3">
                  <GlyphHakenKreis size={22} aria-hidden="true" className="mt-0.5 shrink-0 text-accent" />
                  <Link href={punkt.href} className="text-body text-foreground underline-offset-[3px] zeiger:hover:underline">
                    {punkt.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
              <ButtonLink href="/beratung" size="lg" className="w-full sm:w-auto">
                Projekt anfragen
              </ButtonLink>
              <ButtonLink href="/schliessanlagen" size="lg" variant="secondary" className="w-full sm:w-auto">
                Schließanlagen ansehen
              </ButtonLink>
            </div>
          </div>
          <Bildrahmen
            bildId="B01"
            ratio="4/3"
            radius="keiner"
            sizes="(min-width: 1024px) 503px, (min-width: 768px) calc(100vw - 72px), calc(100vw - 48px)"
            className="lg:aspect-auto lg:h-full lg:min-h-[380px]"
          />
        </div>
        <PartnerSektion className="mt-12" />
      </Section>

      {/* Ratgeber: vier Karten, mobil als Wischleiste (Dokument 08, Abschnitt 14) */}
      <Section tone="muted" labelledBy="ratgeber-titel" link={{ href: '/ratgeber', label: 'Alle Ratgeber' }} mittig>
        <SectionHeading
          id="ratgeber-titel"
          title="Ratgeber"
          lead="Kurze Anleitungen für die häufigsten Fälle."
          align="center"
        />
        <Wischleiste labelledBy="ratgeber-titel" spalten={4}>
          {guides.slice(0, 4).map((guide) => (
            <Bildkarte
              key={guide.id}
              variante="ratgeber"
              bildId={ratgeberBild(guide.slug)}
              kicker={NAV_AREAS.find((a) => a.key === guide.topic)?.label}
              titel={guide.title}
              href={`/ratgeber/${guide.slug}`}
              text={guide.excerpt}
              sizes="(min-width: 1024px) 284px, 293px"
            />
          ))}
        </Wischleiste>
      </Section>

      {/* Häufige Fragen: wörtlich von den Leistungsseiten, ohne FAQPage hier (Dokument 08, Abschnitt 15) */}
      {fragen.length > 0 ? (
        <Section labelledBy="fragen-titel">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.618fr)] lg:gap-[4.236rem]">
            <div>
              <SectionHeading
                id="fragen-titel"
                title="Häufige Fragen"
                lead="Weitere Antworten finden Sie auf den Seiten der einzelnen Leistungen."
              />
              {telefon ? (
                <div className="mt-6 flex items-start gap-4 rounded-karte bg-surface-muted p-5">
                  <GlyphTelefon size={24} aria-hidden="true" className="mt-0.5 shrink-0 text-accent" />
                  <div>
                    <p className="text-body font-bold text-foreground">{erreichbar.kernaussage}</p>
                    <a
                      href={telefon.href}
                      className="mt-1 inline-flex min-h-touch items-center text-body font-semibold text-accent underline underline-offset-[3px]"
                    >
                      Anrufen
                    </a>
                  </div>
                </div>
              ) : null}
            </div>
            <Accordion items={fragen} />
          </div>
        </Section>
      ) : null}

      {/* Über SCHLÜSSELMACHER24 (Bestand: seo.json intro) */}
      {page?.intro ? (
        <Section tone="muted" tight labelledBy="ueber-titel">
          <h2 id="ueber-titel" className="text-title font-bold text-foreground">
            Über SCHLÜSSELMACHER24
          </h2>
          <p className="mt-3 max-w-[75ch] text-body text-foreground-muted">{page.intro}</p>
        </Section>
      ) : null}
    </>
  );
}
