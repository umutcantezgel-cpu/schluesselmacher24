import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { getBildstellen, getCities, getCollection, getFahrzeugkatalog, getSettings, getVehicleMakes, getVehicleModel } from '@/lib/data';
import { hinweisMitFoto, fotoDerStelle } from '@/components/ui/bildstelle';
import { hinweisMitRegisterbild } from '@/components/ui/bildstelle-register';
import type { ImageSlot, KeyKind } from '@/lib/types';
import { anzahlungBeiBuchungText } from '@/lib/autoschluessel-anfrage';
import { formatCents, formatDuration } from '@/lib/format';
import { cn } from '@/lib/cn';
import { namenZusammen } from '@/lib/wortfugen';
import {
  aufzaehlung,
  eckdaten,
  erstNachPruefung,
  leistungsPreise,
  modellIndexierbar,
  modellTexte,
  preisAngabe,
  preisAb,
} from '@/lib/fahrzeug-texte';
import { standort } from '@/lib/rechtliches/firma';
import { stadtIndexierbar } from '@/lib/rechtliches/indexierung';
import { Accordion } from '@/components/ui/accordion';
import { LeistungsWissen } from '@/components/leistung/leistungs-wissen';
import { fahrzeugWissen } from '@/lib/leistungen/wissen';
import { JsonLd, pageGraphSchema } from '@/components/seo/json-ld';
import { PageHeader } from '@/components/layout/page-header';
import { Section, SectionHeading } from '@/components/layout/section';
import { ButtonLink } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { InfoTip } from '@/components/ui/info-tip';
import { GlyphInfo } from '@/components/visual/glyphen/info';
import { GlyphPfeilRechts } from '@/components/visual/glyphen/pfeil-rechts';
import { GlyphWarnung } from '@/components/visual/glyphen/warnung';
import { SchluesselGrafik } from '@/components/visual/generators/schluessel';
import { motionStyle } from '@/components/visual/motion/motion-style';
import { SCHLUESSELARTEN_REIHE } from '@/components/autoschluessel/schluesselarten-reihe';
import {
  KEY_KIND_HINT,
  ON_SITE_HINT,
  keyKindDescription,
  keyKindLabel,
  keyKindShortLabel,
} from '@/components/autoschluessel/key-kinds';
import { formatModelYears, hatBaujahre } from '@/components/autoschluessel/vehicle-facts';
import { generationenTexte, GENERATIONEN_QUELLE, verknuepfteReihe } from '@/lib/fahrzeuge/uebersicht';

interface PageProps {
  params: Promise<{ make: string; model: string }>;
}

type Typ = (typeof SCHLUESSELARTEN_REIHE)[number]['typ'];

/** Ein Feld der Reihe „Schlüsselarten im Detail“. Ohne `typ`: keine Zeichnung. */
interface DetailFeld {
  art: KeyKind;
  typ?: Typ;
  /** Keyless steht als eigene Zelle ohne Zeichnung in der Reihe (D-047). */
  keyless?: boolean;
}

/**
 * Spalten der Reihe „Schlüsselarten im Detail“ nach Zahl der Zellen (KERN K-006): mobil ein Stapel,
 * ab `md` die Reihe, bei vier Zellen zwei Spalten auf dem Tablet und vier ab `lg`.
 */
const SPALTEN: Record<number, string> = {
  2: 'sm:grid-cols-2',
  3: 'md:grid-cols-3',
  4: 'md:grid-cols-2 lg:grid-cols-4',
  5: 'md:grid-cols-3 lg:grid-cols-5',
};

/**
 * Mobil eine Leiste mit Anschnitt (KERN K-006), ab `md` ein Raster ohne Anschnitt.
 */
const LEISTE =
  '-mx-rand flex gap-kachel overflow-x-auto overscroll-x-contain scroll-px-rand px-rand pb-2 ' +
  'md:mx-0 md:grid md:overflow-visible md:scroll-px-0 md:px-0 md:pb-0';

/**
 * Erfasste Schlüsselarten als Felder: zuerst die Bauformen mit Zeichnung in der
 * Reihenfolge der Reihe, danach die übrigen Arten. Keyless ohne Smart Key erhält
 * eine eigene Zelle ohne Zeichnung.
 */
function detailFelder(kinds: KeyKind[]): DetailFeld[] {
  const felder: DetailFeld[] = SCHLUESSELARTEN_REIHE.filter(({ art }) => kinds.includes(art)).map(
    ({ art, typ }) => ({ art, typ, keyless: art === 'smart-key' && kinds.includes('keyless') }),
  );
  const hatSmartKey = felder.some((feld) => feld.art === 'smart-key');

  for (const kind of kinds) {
    if (SCHLUESSELARTEN_REIHE.some(({ art }) => art === kind)) continue;
    if (kind === 'keyless' && hatSmartKey) continue;
    felder.push({ art: kind });
  }
  return felder;
}

export async function generateStaticParams() {
  const makes = await getVehicleMakes();
  return makes.flatMap((make) =>
    make.models.map((model) => ({ make: make.slug, model: model.slug })),
  );
}

/** Modell samt Preisen aus den Preisregeln und den Texten der Seite. */
async function laden(makeSlug: string, modelSlug: string) {
  const [found, settings, services, rules, cities] = await Promise.all([
    getVehicleModel(makeSlug, modelSlug),
    getSettings(),
    getCollection('carKeyServices'),
    getCollection('pricingRules'),
    getCities(),
  ]);
  if (!found) return null;
  const { make, model } = found;
  const preise = leistungsPreise(make, model, { services, rules, booking: settings.booking });
  const werkstatt = standort(settings.company);
  const texte = modellTexte(make, model, preise, werkstatt);
  // Eine Standortseite der Werkstattstadt, wenn sie gepflegt und indexierbar ist.
  const werkstattSeite = werkstatt
    ? cities.find((city) => city.city === werkstatt.city && stadtIndexierbar(city))
    : undefined;
  // Anzahlung nur als Vorschlag der späteren Buchung laut Freigabe (B28-AUTO-01B), nie aus den Preisregeln.
  return { make, model, preise, werkstatt, werkstattSeite, texte, anzahlungCents: settings.booking.depositCents };
}

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const { make: makeSlug, model: modelSlug } = await props.params;
  const geladen = await laden(makeSlug, modelSlug);

  if (!geladen) {
    return { title: 'Modell nicht gefunden' };
  }

  const { make, model, texte } = geladen;
  return {
    title: texte.metaTitel,
    description: texte.metaBeschreibung,
    alternates: { canonical: `/autoschluessel/marken/${make.slug}/${model.slug}` },
    // `noindex` aus dem Backend gilt für Seite und Sitemap.
    ...(modellIndexierbar(model) ? {} : { robots: { index: false, follow: true } }),
  };
}

export default async function ModelPage(props: PageProps) {
  const { make: makeSlug, model: modelSlug } = await props.params;
  const [geladen, fotos, katalog] = await Promise.all([laden(makeSlug, modelSlug), getBildstellen(), getFahrzeugkatalog()]);

  if (!geladen) notFound();

  const { make, model, preise, werkstatt, werkstattSeite, texte, anzahlungCents } = geladen;
  const years = formatModelYears(model);
  const erfasst = hatBaujahre(model);
  const daten = eckdaten(preise);
  const ab = preisAb(preise);
  const felder = detailFelder(model.keyKinds);
  // Keyless steht immer als eigene Zelle hinter den Zeichnungen, auch wenn es am Smart Key hängt (D-047).
  const gezeichnet = felder.filter((feld) => feld.typ !== undefined);
  const hinweise: DetailFeld[] = [
    ...felder.filter((feld) => feld.typ === undefined),
    ...felder.filter((feld) => feld.keyless).map(() => ({ art: 'keyless' as const })),
  ];
  const zellen = [...gezeichnet, ...hinweise];
  const hatZeichnung = gezeichnet.length > 0;
  const leiste = gezeichnet.length > 3;
  const pfad = `/autoschluessel/marken/${make.slug}/${model.slug}`;
  // Sichtbare Überschriften halten Namen am Bindestrich zusammen („Mercedes-“ / „Benz A-Klasse“ am Telefon, A-177);
  // Strukturdaten und Metadaten nehmen die Rohnamen.
  const fahrzeugImTitel = `${namenZusammen(make.name)} ${namenZusammen(model.name)}`;
  const crumbs = [
    { href: '/autoschluessel', label: 'Autoschlüssel' },
    { href: '/autoschluessel/marken', label: 'Marken' },
    { href: `/autoschluessel/marken/${make.slug}`, label: make.name },
    { href: pfad, label: model.name },
  ];
  const geschwister = [...make.models]
    .filter((m) => m.slug !== model.slug)
    .sort((a, b) => a.name.localeCompare(b.name, 'de'));

  // Vorbelegung des Assistenten über Suchparameter.
  const assistantHref = `/autoschluessel/anfrage?marke=${make.slug}&modell=${model.slug}`;
  // Generationen der verknüpften Katalogreihe mit Bauzeitraum laut Wikidata (FZ-13), nur wenn vorhanden (R4).
  const generationen = generationenTexte(verknuepfteReihe(katalog, make.slug, model.slug) ?? {});

  // Nur Angaben, die tatsächlich im Datensatz stehen. `prosa`: freier Redaktionstext bleibt in Fließschrift.
  const angaben: { label: string; value: string | string[]; prosa?: boolean }[] = [
    { label: 'Marke', value: make.name },
    { label: 'Modell', value: model.name },
    { label: 'Baujahre', value: years },
    {
      label: 'Erfasste Schlüsselarten',
      value:
        model.keyKinds.length > 0
          ? model.keyKinds.map((kind) => keyKindLabel(kind))
          : 'Nicht erfasst. Wir klären das anhand Ihrer Schlüsselfotos.',
    },
    {
      label: 'Fahrzeug zum Anlernen mitbringen',
      value: model.requiresVehicleOnSite ? 'Ja' : 'Nein',
    },
    ...(ab !== undefined ? [{ label: 'Leistungen ab', value: formatCents(ab) }] : []),
    ...(daten.vorlauf ? [{ label: 'Vorlauf bis zum Termin', value: daten.vorlauf }] : []),
    ...(generationen.length > 0 ? [{ label: 'Generationen der Modellreihe', value: generationen }] : []),
    ...(model.notes ? [{ label: 'Hinweis', value: model.notes, prosa: true }] : []),
  ];

  // Foto am Modell im Admin (Fahrzeugmarken › Modelle › Foto, FA-INHALT-04). Fotos liefert nur der Inhaber (E08):
  // Ohne Foto steht der Kopf ohne Bild, statt einen leeren Rahmen zu zeigen (R7, R12).
  const bildstelle: ImageSlot = {
    motif: `Produktfoto: typische Schlüsselbauformen für ${make.name} ${model.name} nebeneinander`,
    ratio: '4/3',
    note: 'Eigene Aufnahme. Kein Herstellerlogo im Bild.',
    ...(model.bild ? { bild: model.bild } : {}),
  };
  const kopfFoto = fotoDerStelle(bildstelle);

  const baujahrSatz = erfasst
    ? `Für ${make.name} ${model.name} sind die Baujahre ${years} erfasst.`
    : `Für ${make.name} ${model.name} sind die Baujahre nicht erfasst.`;

  const einordnung = [
    {
      titel: daten.mitFahrzeug.length
        ? 'Ihr Fahrzeug muss zum Termin da sein'
        : daten.ohneFahrzeug.length
          ? 'Ohne Fahrzeug möglich'
          : 'Fahrzeug zum Termin',
      text: [
        daten.mitFahrzeug.length
          ? `${daten.ohneFahrzeug.length ? `Für ${aufzaehlung(daten.mitFahrzeug.map((l) => `„${l}“`))}` : 'Für alle angebotenen Leistungen'} muss Ihr ${make.name} ${model.name} bei uns sein. Den Schlüssel nur einzuschicken reicht dann nicht.`
          : undefined,
        daten.ohneFahrzeug.length
          ? `${aufzaehlung(daten.ohneFahrzeug.map((l) => `„${l}“`))} ${daten.ohneFahrzeug.length === 1 ? 'geht' : 'gehen'} ohne Fahrzeug.`
          : undefined,
      ]
        .filter(Boolean)
        .join(' ') || 'Ob das Fahrzeug nötig ist, hängt von der Leistung ab. Das sehen Sie im Ablauf.',
    },
    {
      titel: 'Baujahr entscheidet mit',
      text: `${baujahrSatz} Auch innerhalb einer Baureihe ändern sich die Schlüssel mit der Zeit. `
        + 'Geben Sie deshalb im Ablauf das Baujahr Ihres Fahrzeugs an. Es bestimmt Beschaffung '
        + 'und Aufwand mit.',
    },
    {
      titel: 'Anzahlung und Vorlauf',
      // Die Anzahlung gehört zur verbindlichen Buchung nach der Freigabe, nicht zur kostenlosen Anfrage (B28-AUTO-01B).
      text: [
        anzahlungBeiBuchungText(anzahlungCents),
        daten.vorlauf ? `Bis zum frühesten Termin dauert es etwa ${daten.vorlauf}, weil wir den passenden Schlüssel vorher beschaffen.` : undefined,
      ]
        .filter(Boolean)
        .join(' '),
    },
    {
      titel: 'Ein vorhandener Schlüssel hilft',
      text: 'Mit einem funktionierenden Schlüssel lässt sich der Auftrag besser planen. Ist keiner '
        + 'mehr da, prüfen wir Unterlagen und Machbarkeit einzeln. Erst dann bestätigen wir den Termin.',
    },
  ];

  return (
    <>
      <JsonLd
        data={pageGraphSchema({
          path: pfad,
          name: `Autoschlüssel für ${make.name} ${model.name}`,
          description: texte.metaBeschreibung,
          faq: texte.faq,
          crumbs,
        })}
      />
      <PageHeader
        eyebrow={`${make.name} · Modell`}
        title={`Autoschlüssel für ${fahrzeugImTitel}`}
        lead={texte.einleitung}
        crumbs={crumbs}
        actions={
          <ButtonLink href={assistantHref} pfeil>
            Termin anfragen
          </ButtonLink>
        }
        bild={kopfFoto ? { foto: kopfFoto, ratio: '4/3' } : undefined}
      >
        {/* Schriftfeld wie auf der Themenseite Autoschlüssel: Kennzahlen als Felder, Zahlen mit Ziffernbreite. */}
        <dl className="grid grid-cols-2 border-y border-border sm:grid-cols-4">
          <div className="col-span-2 py-4 max-sm:border-b max-sm:border-border sm:pr-4">
            <dt className="flex min-h-6 items-center gap-1.5 text-caption font-semibold text-foreground-muted">
              Schlüsselarten
              {model.keyKinds.length > 0 && <InfoTip hint={hinweisMitRegisterbild(hinweisMitFoto(KEY_KIND_HINT, fotos))} />}
            </dt>
            <dd className="mt-1">
              {model.keyKinds.length > 0 ? (
                <ul className="flex flex-wrap gap-1.5">
                  {model.keyKinds.map((kind) => (
                    <li key={kind}>
                      <Badge tone="outline">{keyKindShortLabel(kind)}</Badge>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-small text-foreground-muted">noch nicht hinterlegt</p>
              )}
            </dd>
          </div>
          {erfasst && (
            <div className="py-4 pr-3 sm:border-l sm:border-border sm:px-4">
              <dt className="flex min-h-6 items-center gap-1.5 text-caption font-semibold text-foreground-muted">
                Baujahre
              </dt>
              <dd className="mt-1 text-title-sm font-semibold tabular-nums text-foreground">
                {years}
              </dd>
            </div>
          )}
          <div
            className={cn(
              'py-4 sm:border-l sm:border-border sm:pl-4',
              erfasst && 'border-l border-border pl-3',
            )}
          >
            <dt className="flex min-h-6 items-center gap-1.5 text-caption font-semibold text-foreground-muted">
              Anlernen
              {model.requiresVehicleOnSite && <InfoTip hint={ON_SITE_HINT} />}
            </dt>
            <dd className="mt-1 text-title-sm font-semibold text-foreground">
              {model.requiresVehicleOnSite ? 'am Fahrzeug' : 'ohne Fahrzeug'}
            </dd>
          </div>
        </dl>
      </PageHeader>

      {/* Hinterlegte Angaben: 5/7 (Kopf links, Tabelle rechts). Ohne Abstand nach unten: der Abstand
          zu „02“ kommt vom Abschnittsmaß des folgenden Abschnitts (D01). */}
      <Section className="pb-0" labelledBy="datensatz-titel">
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-gutter">
          <SectionHeading
            id="datensatz-titel"
            className="lg:sticky lg:top-28 lg:col-span-5 lg:self-start"
            title="Das ist zu diesem Modell hinterlegt"
            lead="Diese Angaben stammen aus unseren Fahrzeugdaten. Was dort fehlt, klären wir anhand Ihrer Schlüsselfotos."
          />
          <div className="lg:col-span-7">
            <p className="text-caption font-semibold text-foreground-muted">
              Hinterlegte Fahrzeugangaben
            </p>
            <dl className="mt-2 border-t border-border">
              {angaben.map((zeile) => (
                <div
                  key={zeile.label}
                  className="grid gap-1 border-b border-border py-3 sm:grid-cols-12 sm:gap-4"
                >
                  <dt className="text-small font-semibold text-foreground-muted sm:col-span-5">
                    {zeile.label}
                  </dt>
                  <dd
                    className={cn(
                      'text-body text-foreground sm:col-span-7',
                      !zeile.prosa && 'tabular-nums sm:text-right',
                    )}
                  >
                    {Array.isArray(zeile.value) ? (
                      <ul className="leading-relaxed">
                        {zeile.value.map((art) => (
                          <li key={art}>{art}</li>
                        ))}
                      </ul>
                    ) : (
                      zeile.value
                    )}
                  </dd>
                </div>
              ))}
            </dl>
            {generationen.length > 0 && <p className="mt-3 text-caption text-foreground-muted">{GENERATIONEN_QUELLE}</p>}
          </div>
        </div>
      </Section>

      {/* Leistungen mit Preis aus den Preisregeln (quoteCarKeyService); verbindlich wird er erst nach der Prüfung (REQ-10) */}
      <Section id="preise" labelledBy="preise-titel">
        <SectionHeading
          id="preise-titel"
          title={`Leistungen für ${fahrzeugImTitel}`}
          lead="Die Preise gelten, wenn Sie noch einen funktionierenden Schlüssel haben. Wo es ohne Schlüssel anders ist, steht das dabei. Den verbindlichen Preis nennen wir Ihnen nach der Prüfung, bevor Sie einen Termin buchen."
        />
        {preise.length > 0 ? (
          <ul className="mt-8 border-t border-border">
            {preise.map((eintrag) => (
              <li key={eintrag.service.id} className="grid gap-3 border-b border-border py-5 md:grid-cols-12 md:gap-6">
                <div className="md:col-span-5">
                  <p className="text-body font-semibold text-foreground">{eintrag.service.label}</p>
                  <p className="mt-1 max-w-measure text-small text-foreground-muted">{eintrag.service.description}</p>
                </div>
                <div className="grid gap-4 md:col-span-7">
                  {eintrag.mitSchluessel.map((zeile) => (
                    <div key={zeile.arten.join('-')}>
                      {eintrag.mitSchluessel.length > 1 && (
                        <p className="text-caption font-semibold text-foreground-muted">
                          {zeile.arten.map((art) => keyKindShortLabel(art)).join(' · ')}
                        </p>
                      )}
                      <p className="text-title-sm font-semibold tabular-nums text-foreground">
                        {preisAngabe(zeile.quote)}
                      </p>
                      {/* Ohne Anzahlung: Sie hängt nicht an der Leistung, sondern an der Freigabe (B28-AUTO-01B). */}
                      <p className="mt-1 text-caption text-foreground-muted">
                        Termin {formatDuration(zeile.quote.slotMinutes)} ·
                        Vorlauf ca. {zeile.quote.leadTimeDays} Tage ·{' '}
                        {zeile.quote.requiresVehicleOnSite ? 'Fahrzeug muss da sein' : 'ohne Fahrzeug'}
                      </p>
                      {erstNachPruefung(zeile.quote) && (
                        <p className="mt-1 text-caption font-semibold text-foreground">
                          Verbindlich nach Prüfung der Unterlagen.
                        </p>
                      )}
                      {zeile.quote.note && <p className="mt-1 text-caption text-foreground-muted">{zeile.quote.note}</p>}
                    </div>
                  ))}
                  {eintrag.ohneSchluessel.length > 0 && (
                    <p className="text-caption text-foreground-muted">
                      Ohne funktionierenden Schlüssel:{' '}
                      <span className="font-semibold tabular-nums text-foreground">
                        {[...new Set(eintrag.ohneSchluessel.map((zeile) => preisAngabe(zeile.quote)))].join(' / ')}
                      </span>
                      {eintrag.ohneSchluessel.some((zeile) => erstNachPruefung(zeile.quote))
                        && ', verbindlich nach Prüfung der Unterlagen'}
                      .
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="prose-sm24 mt-6">
            Für die erfassten Schlüsselarten ist noch keine Leistung hinterlegt. Wir prüfen Ihren Fall
            einzeln und nennen den Preis vor der Terminbestätigung.
          </p>
        )}
      </Section>

      {/* Großer Moment (B-21): je erfasster Schlüsselart eine Zeichnung */}
      {model.keyKinds.length > 0 && (
        <Section id="schluesselarten-detail" labelledBy="bauformen-titel">
          <SectionHeading
            id="bauformen-titel"
            title={`Diese Bauformen kommen beim ${fahrzeugImTitel} vor`}
            lead="Welche davon Ihr Fahrzeug hat, erkennen wir an Ihren Schlüsselfotos."
          />

          {zellen.length > 0 && (
            <ol
              className={cn(
                'mt-8',
                leiste
                  ? cn(LEISTE, 'md:gap-6', SPALTEN[zellen.length])
                  : cn('grid gap-6', SPALTEN[zellen.length]),
              )}
              tabIndex={leiste ? 0 : undefined}
              aria-label={leiste ? 'Schlüsselarten' : undefined}
            >
              {zellen.map((feld, index) => (
                <li
                  key={feld.art}
                  className={cn(
                    'sm24-reveal flex flex-col border-t border-border pt-4',
                    leiste && 'shrink-0 basis-3/4 snap-start md:basis-auto',
                  )}
                  style={motionStyle(index * 0.12)}
                >
                  {feld.typ ? (
                    <SchluesselGrafik
                      params={{ typ: feld.typ, code: feld.art }}
                      title={`Zeichnung: ${keyKindLabel(feld.art)}`}
                      className="w-full max-w-md"
                    />
                  ) : (
                    <GlyphInfo size={20} className="text-foreground-muted" />
                  )}
                  <h3 className="mt-3 text-title-sm font-semibold text-foreground">{keyKindLabel(feld.art)}</h3>
                  <p className="mt-1 text-small text-foreground-muted">{keyKindDescription(feld.art)}</p>
                </li>
              ))}
            </ol>
          )}
          {hatZeichnung && (
            <p className="mt-4 text-caption text-foreground-muted">
              Schematische Darstellung, nicht maßstäblich.
            </p>
          )}
        </Section>
      )}

      {/* Bedeutung für den Kunden: Stückliste mit Positionsnummern */}
      <Section tone="muted" labelledBy="einordnung-titel">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-gutter">
          <SectionHeading
            id="einordnung-titel"
            className="lg:sticky lg:top-28 lg:col-span-5 lg:self-start"
            title="Was das für Ihren Auftrag bedeutet"
            lead="Hier steht, was die Angaben für Ablauf, Termin und Aufwand bedeuten."
          />

          <ol className="border-t border-border lg:col-span-7">
            {einordnung.map((punkt) => (
              <li key={punkt.titel} className="border-b border-border py-6">
                <p className="text-title-sm font-semibold text-foreground">{punkt.titel}</p>
                <p className="mt-2 max-w-measure text-small text-foreground-muted">{punkt.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </Section>

      {/* Termin in der Werkstatt: Anschrift aus den Einstellungen, Mitbringliste */}
      <Section labelledBy="termin-titel">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-gutter">
          <div className="lg:col-span-5">
            <SectionHeading
              id="termin-titel"
              title={werkstatt ? `Termin in der Werkstatt in ${werkstatt.city}` : 'Den Termin vorbereiten'}
              lead="Sie kommen zum Termin in unsere Werkstatt, gern auch von außerhalb Mittelhessens."
            />
            {werkstatt && (
              <address className="mt-6 text-body not-italic text-foreground">
                {werkstatt.label}
                <br />
                {werkstatt.street}, {werkstatt.postalCode} {werkstatt.city}
              </address>
            )}
            {/* Erreichbarkeit und Anreise stehen auf der Standortseite (aus den Einstellungen). */}
            {werkstattSeite && (
              <Link
                href={`/standorte/${werkstattSeite.slug}`}
                className="mt-4 inline-flex min-h-touch items-center gap-1.5 text-small font-semibold text-accent hover:underline"
              >
                Erreichbarkeit und Anreise: Standort {werkstattSeite.city}
                <GlyphPfeilRechts size={16} />
              </Link>
            )}
          </div>
          <div className="lg:col-span-7">
            <p className="text-caption font-semibold text-foreground-muted">Bitte mitbringen</p>
            <ol className="mt-3 border-t border-border">
              {texte.mitbringen.map((punkt) => (
                <li key={punkt.titel} className="border-b border-border py-4">
                  <p className="text-body font-semibold text-foreground">{punkt.titel}</p>
                  <p className="mt-1 max-w-measure text-small text-foreground-muted">{punkt.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </Section>

      {/* Häufige Fragen: Antworten aus Fahrzeugdaten und Preisregeln dieses Modells */}
      {texte.faq.length > 0 && (
        <Section tone="muted" tight labelledBy="fragen-titel">
          <SectionHeading id="fragen-titel" title={`Häufige Fragen zu ${fahrzeugImTitel}`} />
          <Accordion items={texte.faq} className="mt-8 max-w-4xl" />
        </Section>
      )}

      {/* Fachbegriffe zu den Schlüsselarten dieses Modells, dieselben Sätze wie im Lexikon (M6-T09) */}
      <LeistungsWissen
        wissen={fahrzeugWissen(model.keyKinds, model.requiresVehicleOnSite)}
        tone={texte.faq.length > 0 ? 'default' : 'muted'}
      />

      {/* Was wir nicht wissen */}
      <Section tone="sunken" tight labelledBy="vorbehalt-titel">
        <div className="lg:grid lg:grid-cols-12 lg:gap-gutter">
          <div className="lg:col-span-8">
            <SectionHeading
              id="vorbehalt-titel"
              title="Was wir ohne Ihre Unterlagen nicht sagen können"
            />
            <div
              role="note"
              className="mt-6 flex gap-3 rounded-karte bg-surface-muted p-5 sm:p-6"
            >
              <GlyphWarnung size={18} className="mt-0.5 shrink-0 text-warning" />
              <div className="min-w-0 text-small leading-relaxed">
                <p className="mb-1 font-bold">Angaben ohne Gewähr für Ihr konkretes Fahrzeug</p>
                Der Datensatz beschreibt die Baureihe {model.name}, nicht Ihr einzelnes Fahrzeug. Ausstattung,
                Sonderausstattung, Umbauten und das genaue Baujahr können abweichen. Wir legen uns erst
                fest, wenn wir Ihre Schlüsselfotos und den Fahrzeugschein haben. Was hier fehlt, etwa
                die Art des Rohlings oder der Elektronik, klären wir bei der Prüfung. Das Ergebnis
                nennen wir Ihnen vor der Terminbestätigung.
              </div>
            </div>
          </div>
        </div>
      </Section>

      {/* Nächster Schritt */}
      <Section tight labelledBy="schritt-titel">
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-gutter">
          <div className="lg:col-span-7">
            <SectionHeading
              id="schritt-titel"
              title="Der nächste Schritt"
              lead="Marke und Modell sind im Ablauf schon eingetragen. Sie ergänzen Baujahr und Schlüsselart und laden den Fahrzeugschein und Ihre Schlüsselfotos hoch. Sind alle Schlüssel verloren, entfallen die Fotos."
            />
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href={assistantHref} size="lg" pfeil>
                Termin anfragen
              </ButtonLink>
              <ButtonLink
                href={`/autoschluessel/marken/${make.slug}`}
                size="lg"
                variant="outline"
              >
                Andere {make.name}-Modelle
              </ButtonLink>
            </div>
          </div>

          <nav aria-label="Weiterführende Seiten" className="lg:col-span-5">
            <p className="text-caption font-semibold text-foreground-muted">Weiterlesen</p>
            {geschwister.length > 0 && (
              <>
                <h2 className="mt-3 text-title-sm font-semibold text-foreground">Weitere {make.name}-Modelle</h2>
                <ul className="mt-4 divide-y divide-border border-y border-border">
                  {geschwister.map((anderes) => (
                    <li key={anderes.id}>
                      <Link
                        href={`/autoschluessel/marken/${make.slug}/${anderes.slug}`}
                        className="group flex min-h-touch items-center justify-between gap-4 py-3 hover:text-accent"
                      >
                        <span className="min-w-0">
                          <span className="block text-body font-semibold text-foreground group-hover:text-accent">
                            {anderes.name}
                          </span>
                          <span className="block text-caption text-foreground-muted">
                            {formatModelYears(anderes)} · {anderes.keyKinds.map((art) => keyKindShortLabel(art)).join(', ')}
                          </span>
                        </span>
                        <GlyphPfeilRechts size={16} className="shrink-0 text-foreground-muted" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </>
            )}
            <h2 className="mt-8 text-title-sm font-semibold text-foreground">Passend dazu</h2>
            <ul className="mt-4 divide-y divide-border border-y border-border">
              {[
                { href: '/autoschluessel/nachmachen', label: 'Autoschlüssel nachmachen' },
                { href: '/autoschluessel/programmieren', label: 'Programmieren und anlernen' },
                ...(model.keyKinds.includes('smart-key') || model.keyKinds.includes('keyless')
                  ? [{ href: '/autoschluessel/smart-key', label: 'Smart Key und Keyless' }]
                  : []),
                ...(model.keyKinds.includes('funk') || model.keyKinds.includes('klappschluessel')
                  ? [{ href: '/autoschluessel/funkschluessel', label: 'Funkschlüssel' }]
                  : []),
                ...(model.keyKinds.includes('mechanisch')
                  ? [{ href: '/autoschluessel/schluesselbart-fraesen', label: 'Schlüsselbart fräsen' }]
                  : []),
                { href: `/autoschluessel/marken/${make.slug}`, label: `Alle ${make.name}-Modelle` },
                { href: '/autoschluessel', label: 'Alle Autoschlüssel-Leistungen' },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="group flex min-h-touch items-center justify-between gap-4 py-3 text-body font-semibold text-foreground hover:text-accent"
                  >
                    {link.label}
                    <GlyphPfeilRechts
                      size={16}
                      className="shrink-0 text-foreground-muted transition-transform duration-quick ease-standard zeiger:group-hover:translate-x-1 group-hover:text-accent group-focus-visible:text-accent"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </Section>
    </>
  );
}
