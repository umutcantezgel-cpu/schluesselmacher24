import Link from 'next/link';
import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';
import { belegeNummeriert, datumDeutsch, type NummerierterBeleg } from '@/lib/lokal/belege';
import type { HubWeg } from '@/lib/lokal/leistungsgebiet';
import type { HubDaten } from '@/lib/lokal/server';
import { einsetzen } from '@/lib/lokal/staedte';
import type { Aussage, HubAbschnitt } from '@/lib/lokal/typen';
import { werkstattSpanne } from '@/lib/lokal/umland';
import type { CityPage } from '@/lib/types';
import { PageHeader } from '@/components/layout/page-header';
import { Section, SectionHeading } from '@/components/layout/section';
import { RubrikAblauf } from '@/components/rubrik/rubrik-ablauf';
import { SeitenDaten } from '@/components/seo/seiten-daten';
import { ButtonLink } from '@/components/ui/button';
import { GlyphPfeilRechts } from '@/components/visual/glyphen/pfeil-rechts';
import { Quellenvermerk } from '@/app/(site)/standorte/quellenvermerk';

import { BelegListe, BelegVerweise } from './belege';
import { UmlandKarte } from './umland-karte';

/*
 * Großstadt-Hub (Auftrag „Lokal“): eine gepflegte Ortsseite mit belegten Abschnitten zu Feuerwehr, Landesrecht,
 * Gebäudebeständen, Versand und Umland. Reihenfolge nach der Gewichtung der Stadt, Flächen im Wechsel.
 *
 * Was die Seite verspricht, kommt nicht aus dem Hub-Text: Wege und Nachweise aus dem Rubriken-Modell (R13), Vor-Ort
 * nur aus den Auftragswegen, die Werkstatt aus den Einstellungen (G9), Entfernungen aus dem Ortsstamm (Luftlinie,
 * keine Fahrzeit). Keine Erreichbarkeitsangabe im Hub (L-009): Zeiten gelten für die Werkstatt, nicht für die Stadt.
 * Strukturdaten nur Webseite und Brotkrumen (R8), kein LocalBusiness mit Stadtadresse. Brotkrume ohne
 * „Einsatzgebiete“, weil die Stadt kein Einsatzgebiet ist (L-013).
 */

type Ton = 'default' | 'muted';
type Belege = ReadonlyMap<string, NummerierterBeleg>;

export interface HubSeiteProps {
  daten: HubDaten;
  city: CityPage;
}

const ABSCHNITT_ID: Readonly<Record<HubAbschnitt, string>> = {
  leistungen: 'wege',
  bestaende: 'bestaende',
  brandschutz: 'feuerwehr',
  rettungswege: 'rettungswege',
  versand: 'versand',
  umland: 'umland',
};

export function HubSeite({ daten, city }: HubSeiteProps) {
  const { hub, werkstatt } = daten;
  const ort = werkstatt?.city ?? null;
  const belegListe = belegeNummeriert(hub);
  const belege: Belege = new Map(belegListe.map((beleg) => [beleg.id, beleg]));
  const titel = einsetzen(hub.titel, ort);
  const crumbs = [{ href: `/standorte/${city.slug}`, label: city.city }];

  const vorOrtSatz = daten.vorOrt.length === 0 ? `Einsätze vor Ort bieten wir in ${city.city} nicht an, auch nicht im Notfall.` : null;
  const lead = [einsetzen(hub.kurzantwort, ort), vorOrtSatz].filter(Boolean).join(' ');

  const schliessanlage = daten.versandWege.find((weg) => weg.id === 'schliessanlage');
  const beratung = daten.versandWege.find((weg) => weg.id === 'beratung');

  const angaben = [
    daten.entfernungKm !== null && ort ? { label: `Luftlinie zur Werkstatt in ${ort}`, wert: `${daten.entfernungKm} km` } : null,
    daten.postleitzahlen.erste && daten.postleitzahlen.letzte
      ? {
          label: 'Postleitzahlen',
          wert: daten.postleitzahlen.erste === daten.postleitzahlen.letzte ? daten.postleitzahlen.erste : `${daten.postleitzahlen.erste} bis ${daten.postleitzahlen.letzte}`,
        }
      : null,
    { label: 'Einsätze vor Ort', wert: daten.vorOrt.length === 0 ? 'nicht angeboten' : 'nach Termin' },
  ].filter((angabe): angabe is { label: string; wert: string } => angabe !== null);

  const abschnitte: Record<HubAbschnitt, (ton: Ton) => ReactNode> = {
    leistungen: (ton) => <Leistungen key="leistungen" ton={ton} daten={daten} stadt={city.city} />,
    bestaende: (ton) => <Bestaende key="bestaende" ton={ton} daten={daten} belege={belege} />,
    brandschutz: (ton) => <Brandschutz key="brandschutz" ton={ton} daten={daten} belege={belege} />,
    rettungswege: (ton) => <Rettungswege key="rettungswege" ton={ton} daten={daten} belege={belege} />,
    versand: (ton) => <Versand key="versand" ton={ton} daten={daten} belege={belege} stadt={city.city} />,
    umland: (ton) => <Umland key="umland" ton={ton} daten={daten} belege={belege} stadt={city.city} />,
  };
  const tonAn = (position: number): Ton => (position % 2 === 0 ? 'muted' : 'default');
  // Inhaltsverzeichnis mit Ankern (AUFTRAG Abschnitt 13: ab mehr als vier Abschnitten).
  const inhalt = [...hub.gewichtung.map((abschnitt) => ({ id: ABSCHNITT_ID[abschnitt], titel: abschnittTitel(abschnitt, hub, city.city) })), { id: 'quellen', titel: 'Quellen' }];

  return (
    <>
      <SeitenDaten pfad={`/standorte/${city.slug}`} name={titel} beschreibung={city.seo.description} crumbs={crumbs} />

      <PageHeader
        eyebrow={city.state}
        title={titel}
        lead={lead}
        crumbs={crumbs}
        actions={
          schliessanlage || beratung ? (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
              {schliessanlage && (
                <ButtonLink href={schliessanlage.href} pfeil className="w-full sm:w-auto">
                  Schließanlage planen
                </ButtonLink>
              )}
              {beratung && (
                <Link href={beratung.href} className="inline-flex min-h-touch items-center text-body font-semibold text-foreground underline">
                  {beratung.name}
                </Link>
              )}
            </div>
          ) : undefined
        }
        funktion={
          daten.stadtKoordinate ? (
            <UmlandKarte
              stadt={city.city}
              stadtKoordinate={daten.stadtKoordinate}
              umland={daten.umland}
              radiusKm={hub.umland.radiusKm}
              mindestEinwohner={hub.umland.mindestEinwohner}
              werkstatt={ort ? { ort, koordinate: daten.werkstattKoordinate, km: daten.entfernungKm } : null}
            />
          ) : undefined
        }
      >
        <dl className={cn('grid grid-cols-2 border-y border-border', angaben.length >= 3 && 'sm:grid-cols-3')}>
          {angaben.map((angabe, index) => (
            <div
              key={angabe.label}
              className={cn(
                'py-4 pr-3 sm:pr-4',
                index % 2 === 1 && 'border-l border-border pl-3 sm:pl-4',
                index >= 2 && 'col-span-2 border-t border-border sm:col-span-1 sm:border-t-0',
                index === 2 && 'sm:border-l sm:pl-4',
              )}
            >
              <dt className="text-caption font-semibold text-foreground-muted [overflow-wrap:anywhere]">{angabe.label}</dt>
              <dd className="mt-1 text-title-sm font-semibold tabular-nums text-foreground">{angabe.wert}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-caption text-foreground-muted">
          Stand {datumDeutsch(hub.stand)}. Jede Angabe mit Nummer ist belegt, die <a href="#quellen" className="underline">Quellen</a> stehen am
          Seitenende.
        </p>
        <nav aria-labelledby="inhalt-titel" className="mt-6">
          <p id="inhalt-titel" className="text-caption font-semibold text-foreground-muted">
            Auf dieser Seite
          </p>
          <ol className="mt-2 grid border-t border-border sm:grid-cols-2 sm:gap-x-6">
            {inhalt.map((eintrag) => (
              <li key={eintrag.id} className="border-b border-border">
                <a
                  href={`#${eintrag.id}`}
                  className="flex min-h-touch items-center py-2 text-small font-semibold text-foreground underline-offset-4 transition-colors duration-quick hover:text-accent hover:underline"
                >
                  {eintrag.titel}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </PageHeader>

      {hub.gewichtung.map((abschnitt, position) => abschnitte[abschnitt](tonAn(position)))}

      <Section tone={tonAn(hub.gewichtung.length)} labelledBy="quellen-titel" id="quellen">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-gutter">
          <SectionHeading
            id="quellen-titel"
            className="lg:col-span-4"
            title="Quellen"
            lead={`Alle Angaben mit Nummer haben wir an der jeweiligen Quelle nachgelesen. Stand dieser Seite: ${datumDeutsch(hub.stand)}.`}
          />
          <div className="lg:col-span-8">
            <BelegListe belege={belegListe} />
            <Quellenhinweis />
            <div className="mt-8 border-t border-border pt-6">
              <Quellenvermerk mitPostleitzahlen={Boolean(daten.postleitzahlen.erste)} />
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}

/** Überschrift eines Abschnitts, gleich für Abschnitt und Inhaltsverzeichnis. */
function abschnittTitel(abschnitt: HubAbschnitt, hub: HubDaten['hub'], stadt: string): string {
  switch (abschnitt) {
    case 'leistungen':
      return `Was Sie aus ${stadt} bestellen können`;
    case 'bestaende':
      return hub.bestaende.titel;
    case 'brandschutz':
      return hub.brandschutz.titel;
    case 'rettungswege':
      return hub.rettungswege.titel;
    case 'versand':
      return hub.versand.titel;
    case 'umland':
      return hub.umland.titel;
  }
}

/** Kopf eines Abschnitts in der Zwölferteilung: Überschrift links (ab 1024 px haftend), Inhalt rechts. */
function Abschnitt({ id, ton, titel, lead, children }: { id: string; ton: Ton; titel: string; lead?: string; children: ReactNode }) {
  return (
    <Section tone={ton} labelledBy={`${id}-titel`} id={id}>
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-gutter">
        <SectionHeading id={`${id}-titel`} className="lg:col-span-4 lg:sticky lg:top-28 lg:self-start" title={titel} lead={lead} />
        <div className="min-w-0 lg:col-span-8">{children}</div>
      </div>
    </Section>
  );
}

function AussageAbsatz({ aussage, belege, className }: { aussage: Aussage; belege: Belege; className?: string }) {
  return (
    <p className={cn('max-w-measure text-body text-foreground', className)}>
      {aussage.text}
      <BelegVerweise ids={aussage.belege} belege={belege} />
    </p>
  );
}

/** Ein Weg mit Abschluss und Nachweis (R13); Nachbestellen mit Sicherungskarte als eigener Link. */
function WegZeile({ weg }: { weg: HubWeg }) {
  const nachweis = weg.nachweis ?? (weg.nachbestellen ? 'beim Neukauf keiner, weitere Schlüssel nur mit Sicherungskarte' : null);
  return (
    <li className="border-b border-border py-5 sm:py-6">
      <Link href={weg.href} className="group flex min-h-touch items-start gap-4 sm:gap-6">
        <span className="min-w-0 flex-1">
          <span className="block text-title-sm font-semibold text-foreground transition-colors duration-quick group-hover:text-accent">{weg.name}</span>
          <span className="mt-1 block max-w-measure text-small leading-relaxed text-foreground-muted">{weg.erklaerung}</span>
        </span>
        <GlyphPfeilRechts
          size={18}
          className="mt-2 shrink-0 text-foreground-muted transition-transform duration-quick ease-standard zeiger:group-hover:translate-x-1 group-hover:text-accent group-focus-visible:text-accent"
        />
      </Link>
      <dl className="mt-3 grid gap-x-6 gap-y-1 text-small sm:grid-cols-2">
        <div>
          <dt className="inline font-semibold text-foreground">Abschluss: </dt>
          <dd className="inline text-foreground-muted">{weg.abschluss}</dd>
        </div>
        {nachweis && (
          <div>
            <dt className="inline font-semibold text-foreground">Nachweis: </dt>
            <dd className="inline text-foreground-muted">{nachweis}</dd>
          </div>
        )}
      </dl>
      {weg.nachbestellen && (
        <Link href={weg.nachbestellen} className="mt-2 inline-flex min-h-touch items-center text-small font-semibold text-foreground underline">
          Schlüssel mit Sicherungskarte nachbestellen
        </Link>
      )}
    </li>
  );
}

function Leistungen({ ton, daten, stadt }: { ton: Ton; daten: HubDaten; stadt: string }) {
  const ort = daten.werkstatt?.city;
  return (
    <Abschnitt
      id={ABSCHNITT_ID.leistungen}
      ton={ton}
      titel={abschnittTitel('leistungen', daten.hub, stadt)}
      lead={`Diese Wege laufen über Versand, Post oder eine Anfrage, in ${stadt} wie überall in Deutschland. Bei jedem Schlüsselweg steht, welchen Nachweis wir brauchen.`}
    >
      <ul className="border-t border-border">
        {daten.versandWege.map((weg) => (
          <WegZeile key={weg.id} weg={weg} />
        ))}
      </ul>

      <h3 className="mt-12 text-title-sm font-semibold text-foreground">Vor Ort in {stadt}</h3>
      {daten.vorOrt.length === 0 || !daten.vorOrtWeg ? (
        <p className="mt-3 max-w-measure text-body text-foreground">
          Einsätze vor Ort bieten wir in {stadt} nicht an, auch nicht im Notfall.
          {ort && daten.entfernungKm !== null
            ? ` Unsere Werkstatt liegt in ${ort}, ${daten.entfernungKm} km Luftlinie von der Stadtmitte entfernt.`
            : ''}
        </p>
      ) : (
        <ul className="mt-3 border-t border-border">
          <WegZeile weg={daten.vorOrtWeg} />
        </ul>
      )}
    </Abschnitt>
  );
}

function Bestaende({ ton, daten, belege }: { ton: Ton; daten: HubDaten; belege: Belege }) {
  const { bestaende } = daten.hub;
  return (
    <Abschnitt id={ABSCHNITT_ID.bestaende} ton={ton} titel={bestaende.titel} lead={bestaende.einleitung}>
      <ul className="border-t border-border">
        {bestaende.eintraege.map((eintrag) => (
          <li key={eintrag.art} className="grid gap-4 border-b border-border py-6 sm:grid-cols-[minmax(0,10rem)_minmax(0,1fr)] sm:gap-8">
            <p>
              <span className="block text-headline font-bold tabular-nums text-foreground">{eintrag.zahl}</span>
              <span className="mt-1 block text-caption font-semibold text-foreground-muted">{eintrag.einheit}</span>
            </p>
            <div className="min-w-0">
              <p className="max-w-measure text-body text-foreground">
                {eintrag.text}
                <BelegVerweise ids={eintrag.belege} belege={belege} />
              </p>
              <p className="mt-3 max-w-measure text-small text-foreground-muted">
                <span className="font-semibold text-foreground">Für die Schließtechnik: </span>
                {eintrag.folge}
              </p>
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-6 max-w-measure text-small text-foreground-muted">{bestaende.hinweis}</p>
    </Abschnitt>
  );
}

function Brandschutz({ ton, daten, belege }: { ton: Ton; daten: HubDaten; belege: Belege }) {
  const { brandschutz } = daten.hub;
  return (
    <Abschnitt id={ABSCHNITT_ID.brandschutz} ton={ton} titel={brandschutz.titel}>
      <div className="space-y-4">
        {brandschutz.einleitung.map((aussage) => (
          <AussageAbsatz key={aussage.text} aussage={aussage} belege={belege} />
        ))}
      </div>
      <p className="mt-8 max-w-measure border-l-4 border-accent pl-4 text-body text-foreground">{brandschutz.schliessplan}</p>

      <h3 className="mt-12 text-title-sm font-semibold text-foreground">Wer wofür zuständig ist</h3>
      <dl className="mt-4 border-t border-border">
        {brandschutz.zustaendigkeiten.map((zustaendigkeit) => (
          <div key={zustaendigkeit.thema} className="grid gap-1 border-b border-border py-4 sm:grid-cols-[minmax(0,14rem)_minmax(0,1fr)] sm:gap-6">
            <dt className="text-small font-semibold text-foreground-muted">{zustaendigkeit.thema}</dt>
            <dd className="min-w-0">
              <span className="block text-body font-semibold text-foreground">{zustaendigkeit.stelle}</span>
              <span className="mt-1 block max-w-measure text-small text-foreground-muted">
                {zustaendigkeit.hinweis}
                <BelegVerweise ids={zustaendigkeit.belege} belege={belege} />
              </span>
            </dd>
          </div>
        ))}
      </dl>
    </Abschnitt>
  );
}

function Rettungswege({ ton, daten, belege }: { ton: Ton; daten: HubDaten; belege: Belege }) {
  const { rettungswege } = daten.hub;
  return (
    <Abschnitt id={ABSCHNITT_ID.rettungswege} ton={ton} titel={rettungswege.titel} lead={rettungswege.einleitung}>
      <ul className="border-t border-border">
        {rettungswege.regeln.map((regel) => (
          <li key={regel.fundstelle} className="border-b border-border py-5">
            <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="text-body font-semibold text-foreground">{regel.fundstelle}</span>
              <span className="text-caption font-semibold text-foreground-muted">{regel.geltung}</span>
            </p>
            <p className="mt-2 max-w-measure text-body text-foreground">
              {regel.text}
              <BelegVerweise ids={regel.belege} belege={belege} />
            </p>
          </li>
        ))}
      </ul>
      <p className="mt-6 max-w-measure text-body text-foreground">
        <span className="font-semibold">Für die Schließtechnik: </span>
        {rettungswege.folge}
      </p>
      <p className="mt-4 max-w-measure text-small text-foreground-muted">
        Die Regeln sind in eigenen Worten zusammengefasst und ersetzen weder den Wortlaut noch die Brandschutzplanung.{' '}
        <Link href="/tuer-und-schliesstechnik/panik-und-fluchttuertechnik" className="font-semibold text-foreground underline">
          Panik- und Fluchttürtechnik
        </Link>
      </p>

      {rettungswege.denkmal.length > 0 && (
        <>
          <h3 className="mt-12 text-title-sm font-semibold text-foreground">Baudenkmäler</h3>
          <div className="mt-3 space-y-4">
            {rettungswege.denkmal.map((aussage) => (
              <AussageAbsatz key={aussage.text} aussage={aussage} belege={belege} />
            ))}
          </div>
        </>
      )}
    </Abschnitt>
  );
}

function Versand({ ton, daten, belege, stadt }: { ton: Ton; daten: HubDaten; belege: Belege; stadt: string }) {
  const { hub, werkstatt } = daten;
  return (
    <Abschnitt
      id={ABSCHNITT_ID.versand}
      ton={ton}
      titel={hub.versand.titel}
      lead={`Bestellungen nach ${stadt} kommen per Versand. Zwei Abläufe als Beispiel, die übrigen stehen auf der Seite des jeweiligen Wegs.`}
    >
      {hub.versand.aussagen.length > 0 && (
        <div className="mb-10 space-y-4">
          {hub.versand.aussagen.map((aussage) => (
            <AussageAbsatz key={aussage.text} aussage={aussage} belege={belege} />
          ))}
        </div>
      )}

      <div className="space-y-10">
        {daten.ablaeufe.map((rubrik) => (
          <div key={rubrik.id}>
            <h3 className="text-title-sm font-semibold text-foreground">{rubrik.name}</h3>
            <RubrikAblauf rubrik={rubrik} className="mt-4" />
          </div>
        ))}
      </div>

      {daten.versandarten.length > 0 && (
        <>
          <h3 className="mt-12 text-title-sm font-semibold text-foreground">Versandarten im Shop</h3>
          <ul className="mt-4 border-t border-border">
            {daten.versandarten.map((art) => (
              <li key={art.id} className="border-b border-border py-4">
                <span className="block text-body font-semibold text-foreground">{art.label}</span>
                <span className="mt-1 block max-w-measure text-small text-foreground-muted">
                  {art.description}
                  {art.id === 'abholung' && werkstatt
                    ? ` Abgeholt wird in unserer Werkstatt in ${werkstatt.city}${daten.entfernungKm !== null ? `, ${daten.entfernungKm} km Luftlinie von ${stadt}` : ''}.`
                    : ''}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-4 max-w-measure text-small text-foreground-muted">Welche Versandart zu Ihrer Bestellung passt und was sie kostet, sehen Sie vor dem Bezahlen.</p>
        </>
      )}

      {werkstatt && (
        <div className="mt-12 border-t-2 border-foreground pt-8">
          <h3 className="text-title-sm font-semibold text-foreground">Werkstatt in {werkstatt.city}</h3>
          <div className="mt-4">
            <div>
              <address className="text-body not-italic text-foreground">
                {werkstatt.street}
                <br />
                {werkstatt.postalCode} {werkstatt.city}
              </address>
              {daten.entfernungKm !== null && (
                <p className="mt-3 text-small text-foreground-muted">
                  {daten.entfernungKm}&nbsp;km Luftlinie bis zur Stadtmitte von {stadt}, gemessen zwischen den Mittelpunkten laut Ortsstamm. Die Strecke auf der Straße ist länger.
                </p>
              )}
            </div>
          </div>

          {daten.werkstattWege.length > 0 && (
            <>
              <p className="mt-8 max-w-measure text-body text-foreground">Mit Termin in der Werkstatt, mit Anreise aus {stadt}:</p>
              <ul className="mt-3 border-t border-border">
                {daten.werkstattWege.map((weg) => (
                  <WegZeile key={weg.id} weg={weg} />
                ))}
              </ul>
            </>
          )}
        </div>
      )}
    </Abschnitt>
  );
}

function Umland({ ton, daten, belege, stadt }: { ton: Ton; daten: HubDaten; belege: Belege; stadt: string }) {
  const { umland } = daten.hub;
  const mitWerkstatt = daten.umland.some((kreis) => kreis.orte.some((ort) => ort.kmZurWerkstatt !== null)) && Boolean(daten.werkstatt);
  return (
    <Abschnitt id={ABSCHNITT_ID.umland} ton={ton} titel={umland.titel} lead={umland.einleitung}>
      {daten.umland.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-small">
            <caption className="sr-only">
              Orte ab {umland.mindestEinwohner.toLocaleString('de-DE')} Einwohnern im Umkreis von {umland.radiusKm}&nbsp;km um {stadt}, nach Kreis
            </caption>
            <thead>
              <tr className="border-b-2 border-foreground">
                <th scope="col" className="py-2 pr-3 font-semibold text-foreground">
                  Ort
                </th>
                <th scope="col" className="py-2 pr-3 text-right font-semibold text-foreground">
                  bis {stadt}
                </th>
                {mitWerkstatt && (
                  <th scope="col" className="py-2 text-right font-semibold text-foreground">
                    bis {daten.werkstatt?.city}
                  </th>
                )}
              </tr>
            </thead>
            {daten.umland.map((kreis) => (
              <tbody key={kreis.schluessel}>
                <tr className="border-b border-border">
                  <th scope="colgroup" colSpan={mitWerkstatt ? 3 : 2} className="pb-2 pt-5 font-semibold text-foreground-muted">
                    {kreis.name}
                    {!/kreis/i.test(kreis.name) && <span className="font-normal">, {kreis.bezeichnung}</span>}
                    {mitWerkstatt && kreis.orte.length > 1 && <span className="sr-only">, bis {daten.werkstatt?.city} {werkstattSpanne(kreis.orte)}</span>}
                  </th>
                </tr>
                {kreis.orte.map((ort) => (
                  <tr key={ort.schluessel} className="border-b border-border">
                    <th scope="row" className="py-2 pr-3 font-semibold text-foreground">
                      {ort.name}
                    </th>
                    <td className="py-2 pr-3 text-right tabular-nums text-foreground-muted">{ort.kmZurStadt}&nbsp;km</td>
                    {mitWerkstatt && <td className="py-2 text-right tabular-nums text-foreground-muted">{ort.kmZurWerkstatt !== null ? `${ort.kmZurWerkstatt} km` : ''}</td>}
                  </tr>
                ))}
              </tbody>
            ))}
          </table>
          <p className="mt-3 text-caption text-foreground-muted">Luftlinie zwischen den Mittelpunkten laut Ortsstamm, gerundet.</p>
        </div>
      )}

      {umland.aussagen.length > 0 && (
        <div className="mt-10 space-y-4">
          {umland.aussagen.map((aussage) => (
            <AussageAbsatz key={aussage.text} aussage={aussage} belege={belege} />
          ))}
        </div>
      )}
    </Abschnitt>
  );
}

/** Hinweis auf die eigene Wertung; die Quellen der Ortsdaten (Destatis, GeoNames) nennt der Quellenvermerk darunter. */
function Quellenhinweis() {
  return (
    <p className="mt-6 max-w-measure text-small text-foreground-muted">
      Die Hinweise „Für die Schließtechnik“ und zum Schließplan sind unsere fachliche Einschätzung und stammen nicht aus den Quellen.
    </p>
  );
}
