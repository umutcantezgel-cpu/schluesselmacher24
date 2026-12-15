import type { Metadata } from 'next';
import Link from 'next/link';

import { cn } from '@/lib/cn';
import { getBildstellen, getFahrzeugkatalog, getPageContent, getRubrik, getSettings, getVehicleMakes } from '@/lib/data';
import { hinweisMitFoto, mitFoto } from '@/components/ui/bildstelle';
import { hinweisMitRegisterbild } from '@/components/ui/bildstelle-register';
import { seoAdresse } from '@/lib/seo/kanonisch';
import { erreichbarkeit } from '@/lib/erreichbarkeit';
import { kontakt } from '@/lib/rechtliches/firma';
import type { KeyKind, VehicleMake } from '@/lib/types';
import { formatNumber } from '@/lib/format';
import { PageHeader } from '@/components/layout/page-header';
import { RubrikAblauf } from '@/components/rubrik/rubrik-ablauf';
import { Section, SectionHeading, wechselndeFlaechen } from '@/components/layout/section';
import { ButtonLink } from '@/components/ui/button';
import { InfoTip } from '@/components/ui/info-tip';
import { Bildrahmen } from '@/components/ui/bildrahmen';
import { GlyphPfeilRechts } from '@/components/visual/glyphen/pfeil-rechts';
import { KeyKindBadges, KEY_KIND_HINT } from '@/components/autoschluessel/key-kinds';
import { anfrageHref, katalogIndex, markenAZ, markenZuordnung } from '@/components/autoschluessel/fahrzeug-ziel';
import { FahrzeugUebersicht } from '@/components/fahrzeug-auswahl/fahrzeug-uebersicht';
import { katalogVermerke, UEBERSICHT_ANKER, zielMarken } from '@/lib/fahrzeuge/uebersicht';
import { FahrzeugNichtGefunden } from '@/components/fahrzeug-anfrage/nicht-gefunden';
import { SeitenDaten } from '@/components/seo/seiten-daten';

const ROUTE = 'autoschluessel/marken';

/** Einzahl bei 1, sonst Mehrzahl: „1 Modell“, „3 Modelle“. */
function nomen(n: number, einzahl: string, mehrzahl: string): string {
  return n === 1 ? einzahl : mehrzahl;
}

export async function generateMetadata(): Promise<Metadata> {
  // Rückfall ohne Zahlen: gleich content/seo.json (FA-SEO-01B).
  const page = await getPageContent(ROUTE);

  return {
    title: page?.seo.title ?? 'Autoschlüssel je Marke und Modell',
    description:
      page?.seo.description
      ?? 'Welche Schlüsselart hat Ihr Fahrzeug, und muss es zum Anlernen vor Ort sein? Das hängt '
        + 'von Marke, Modell und Baujahr ab. Hier finden Sie die gängigen Fahrzeuge.',
    ...seoAdresse(page?.seo, { canonical: '/autoschluessel/marken' }),
  };
}

/** Alle Schlüsselarten, die bei einer Marke im Datensatz vorkommen. */
function keyKindsOfMake(make: VehicleMake): KeyKind[] {
  const kinds = new Set<KeyKind>();
  for (const model of make.models) {
    for (const kind of model.keyKinds) kinds.add(kind);
  }
  return [...kinds];
}

export default async function MarkenPage() {
  const [page, makes, rubrik, katalog, settings, fotos] = await Promise.all([
    getPageContent(ROUTE),
    getVehicleMakes(),
    getRubrik('schluesselfinder'),
    getFahrzeugkatalog(),
    getSettings(),
    getBildstellen(),
  ]);
  // Alle Automarken des Katalogs von A bis Z (A-047): mit Markenseite dorthin, sonst in die Anfrage.
  // Es entstehen keine neuen Seiten (R2).
  const azMarken = markenAZ(katalog, 'pkw');
  const markenSeite = markenZuordnung(katalogIndex(katalog, 'pkw'), makes);

  const sorted = [...makes].sort((a, b) => a.name.localeCompare(b.name, 'de'));
  const modelCount = makes.reduce((sum, make) => sum + make.models.length, 0);
  const katalogReihen = azMarken.reduce((summe, m) => summe + m.reihen, 0);
  // Flächen wechseln ab, auch wenn ein Abschnitt fehlt (A-118): Finder, Was Sie hier finden, Hersteller, A bis Z, Weiter.
  const zeigtKatalog = azMarken.length > 0;
  const [toneFinder, toneWas, toneHersteller, toneAz, toneWeiter] = wechselndeFlaechen([zeigtKatalog, true, true, zeigtKatalog, true]);

  // Sichtbare Brotkrumen, zugleich Grundlage der Strukturdaten (FA-SEO-01C).
  const crumbs = [
    { href: '/autoschluessel', label: 'Autoschlüssel' },
    { href: '/autoschluessel/marken', label: 'Marken' },
  ];

  return (
    <>
      <SeitenDaten pfad="/autoschluessel/marken" name={page?.headline ?? 'Marken und Modelle'} crumbs={crumbs} />
      <PageHeader
        art="erzaehl"
        eyebrow="Fahrzeuge"
        title={page?.headline ?? 'Marken und Modelle'}
        lead={
          page?.subline
          ?? 'Sehen Sie nach, welche Schlüsselarten es für Ihr Fahrzeug gibt und ob es zum Anlernen '
            + 'zu uns muss.'
        }
        crumbs={crumbs}
        bild={{ bildId: 'L54', ratio: '16/9' }}
        actions={
          /* Ein Knopftext je Ziel (A-031) */
          <ButtonLink href="/autoschluessel/anfrage" pfeil>
            Termin anfragen
          </ButtonLink>
        }
      />

      {/* Autoschlüssel-Finder (FZ-27, G-17): Fahrzeugwahl über den ganzen Katalog, nachgeladen erst bei Eingabe oder
          Markenwahl (A-047). Keine eigene Seite je Reihe, kein Filter in der Adresse (R2, R3). */}
      {zeigtKatalog && (
        <Section tone={toneFinder} id={UEBERSICHT_ANKER} labelledBy="marken-finder">
          <SectionHeading
            id="marken-finder"
            title="Autoschlüssel-Finder"
            lead={`Suchen Sie Ihr Fahrzeug unter ${formatNumber(katalogReihen)} Modellreihen aus der Statistik des Kraftfahrt-Bundesamts. Oder wählen Sie zuerst die Marke.`}
          />
          <FahrzeugUebersicht klasse="pkw" marken={azMarken} bestand={zielMarken(makes)} />
        </Section>
      )}

      <Section tone={toneWas} labelledBy="marken-was">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-gutter">
          <div className="lg:col-span-7">
            <SectionHeading id="marken-was" title="Was Sie hier finden" />
            <div className="prose-sm24 mt-5">
              <p>
                {page?.intro
                  ?? `Für ${formatNumber(makes.length)} ${nomen(makes.length, 'Marke', 'Marken')} `
                    + `mit ${formatNumber(modelCount)} ${nomen(modelCount, 'Modell', 'Modellen')} `
                    + 'zeigen wir, welche Schlüsselarten es gibt. Sie sehen auch, ob das '
                    + 'Fahrzeug zum Anlernen in die Werkstatt muss.'}
              </p>
              <p>
                Die Angaben helfen bei der Planung. Welche Variante Ihr Fahrzeug wirklich hat, sehen
                wir erst an Ihren Schlüsselfotos und den Fahrzeugdaten. Denn Ausstattung und Baujahr
                können innerhalb einer Baureihe abweichen.
              </p>
              <p>
                Fehlt Ihre Marke oder Ihr Modell, können wir vielleicht trotzdem helfen. Senden Sie
                uns eine Anfrage. Wir prüfen Ihr Fahrzeug einzeln.
              </p>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <span className="text-small font-semibold text-foreground">
                Erklärung der Schlüsselarten
              </span>
              <InfoTip hint={hinweisMitRegisterbild(hinweisMitFoto(KEY_KIND_HINT, fotos))} />
            </div>
          </div>

          <div className="lg:col-span-5">
            <Bildrahmen
              foto={
                mitFoto(
                  {
                    stelle: 'autoschluessel-marken',
                    motif: 'Werkstattfoto: Schlüsselrohlinge verschiedener Fahrzeugmarken sortiert im Regal',
                    ratio: '4/3',
                    note: 'Eigene Aufnahme. Keine Herstellerlogos im Bild.',
                    visual: { generator: 'schluessel', params: { typ: 'transponder', anzahl: 3 } },
                  },
                  fotos,
                ).bild
              }
              bildId="L03"
              ratio="4/3"
              sizes="(min-width: 1024px) 503px, 100vw"
            />
          </div>
        </div>
      </Section>

      <Section tone={toneHersteller} labelledBy="marken-hersteller">
        <SectionHeading
          id="marken-hersteller"
          title="Alle erfassten Hersteller"
          lead="Nach dem Alphabet sortiert. Bei jeder Marke steht, wie viele Modelle wir hinterlegt haben."
        />

        {/* Stückliste: je Marke eine ganze Zeile als Link, ab lg zwei Spalten */}
        <ul className="mt-8 border-t border-border lg:grid lg:grid-cols-2 lg:gap-x-gutter">
          {sorted.map((make) => {
            const kinds = keyKindsOfMake(make);
            return (
              <li key={make.id} className="border-b border-border">
                <Link
                  href={`/autoschluessel/marken/${make.slug}`}
                  className="group flex items-start justify-between gap-4 py-6"
                >
                  <span className="min-w-0">
                    <span className="block text-title-sm font-semibold text-foreground group-hover:text-accent">
                      {make.name}
                    </span>
                    <span className="mt-1 block text-small tabular-nums text-foreground-muted">
                      {`${formatNumber(make.models.length)} ${nomen(make.models.length, 'Modell', 'Modelle')} hinterlegt`}
                    </span>
                    <span className="mt-3 block">
                      <KeyKindBadges kinds={kinds} />
                    </span>
                  </span>
                  <GlyphPfeilRechts
                    size={18}
                    className="mt-1 shrink-0 text-foreground-muted transition-transform duration-quick ease-standard zeiger:group-hover:translate-x-1"
                  />
                </Link>
              </li>
            );
          })}
        </ul>

        {/* Fester Block „Fahrzeug nicht gefunden?“ mit Telefon (FA-KERN-02B) */}
        {/* Auf grauer Fläche wäre der graue Kasten unsichtbar (A-177). */}
        <FahrzeugNichtGefunden
          telefon={kontakt(settings.company).telefon}
          erreichbarkeit={erreichbarkeit(settings)}
          className={cn('mt-8', toneHersteller === 'muted' && 'bg-surface')}
        />
      </Section>

      {zeigtKatalog && (
        <Section tone={toneAz} labelledBy="marken-az">
          <SectionHeading
            id="marken-az"
            title="Alle Automarken im Fahrzeugkatalog"
            lead={`Hier stehen ${formatNumber(azMarken.length)} Automarken aus der Statistik des Kraftfahrt-Bundesamts. Hat eine Marke eine eigene Seite, kommen Sie dorthin. Sonst kommen Sie zur Anfrage, und wir prüfen Ihr Fahrzeug einzeln.`}
          />
          <ul className="mt-8 grid grid-cols-2 gap-x-gutter border-t border-border sm:grid-cols-3 lg:grid-cols-4">
            {azMarken.map(({ marke, reihen }) => {
              const slug = markenSeite.get(marke);
              return (
                <li key={marke} className="border-b border-border">
                  <Link
                    href={slug ? `/autoschluessel/marken/${slug}` : anfrageHref({ marke })}
                    className="group flex min-h-touch items-center justify-between gap-3 py-3"
                  >
                    <span className="min-w-0">
                      <span className="block text-body font-semibold text-foreground group-hover:text-accent">{marke}</span>
                      <span className="block text-caption tabular-nums text-foreground-muted">
                        {`${formatNumber(reihen)} ${nomen(reihen, 'Modellreihe', 'Modellreihen')}`}
                      </span>
                      {!slug && <span className="block text-caption text-foreground-muted">Wir prüfen Ihr Fahrzeug auf Anfrage.</span>}
                    </span>
                    <GlyphPfeilRechts size={16} className="shrink-0 text-foreground-subtle" />
                  </Link>
                </li>
              );
            })}
          </ul>
          {/* Quellenvermerke am Ende des Abschnitts (Datenlizenz, MA-17, FZ-26); der Ausweg steht im Block oben. */}
          <div className="mt-6 space-y-1">
            {katalogVermerke('pkw').map((vermerk) => (
              <p key={vermerk} className="text-caption text-foreground-muted">
                {vermerk}
              </p>
            ))}
          </div>
        </Section>
      )}

      <Section tone={toneWeiter} tight labelledBy="marken-weiter">
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-gutter">
          <div className="lg:col-span-7">
            <SectionHeading
              id="marken-weiter"
              title="Der nächste Schritt"
              lead="Bei der Terminanfrage wählen Sie Marke, Modell und Baujahr. Dann laden Sie den Fahrzeugschein und drei Fotos Ihres Schlüssels hoch. Sind alle Schlüssel verloren, entfallen die Fotos."
            />
            {/* Ablauf aus den Rubrikdaten (G-10, G-11) */}
            {rubrik && (
              <>
                <p className="mt-8 text-caption font-semibold text-foreground-muted">So läuft Ihr Auftrag ab</p>
                <RubrikAblauf rubrik={rubrik} className="mt-5" />
              </>
            )}
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/autoschluessel/anfrage" size="lg" pfeil>
                Termin anfragen
              </ButtonLink>
              <ButtonLink href="/autoschluessel" size="lg" variant="outline">
                Alle Leistungen ansehen
              </ButtonLink>
            </div>
          </div>

          <nav aria-label="Weiterführende Seiten" className="lg:col-span-5">
            <h2 className="text-caption font-semibold text-foreground-muted">
              Passend dazu
            </h2>
            <ul className="mt-4 divide-y divide-border border-y border-border">
              {[
                { href: '/autoschluessel/nachmachen', label: 'Autoschlüssel nachmachen' },
                { href: '/autoschluessel/programmieren', label: 'Programmieren und anlernen' },
                { href: '/autoschluessel/smart-key', label: 'Smart Key und Keyless' },
                { href: '/ratgeber/unterschied-kopie-und-programmierung', label: 'Kopie oder Programmierung?' },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="group flex min-h-touch items-center justify-between gap-4 py-3 text-body font-semibold text-foreground hover:text-accent"
                  >
                    {link.label}
                    <GlyphPfeilRechts
                      size={16}
                      className="shrink-0 text-foreground-subtle transition-transform duration-quick ease-standard zeiger:group-hover:translate-x-1"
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
