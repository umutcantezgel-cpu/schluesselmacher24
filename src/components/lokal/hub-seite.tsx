import Link from 'next/link';
import type { Graph } from 'schema-dts';

import { cn } from '@/lib/cn';
import { belegeNummeriert, datumDeutsch, type NummerierterBeleg } from '@/lib/lokal/belege';
import type { HubWeg } from '@/lib/lokal/leistungsgebiet';
import type { HubDaten } from '@/lib/lokal/server';
import { einsetzen } from '@/lib/lokal/staedte';
import { hubGraph } from '@/lib/lokal/strukturdaten';
import type { Aussage, HubAbschnitt, Teil } from '@/lib/lokal/typen';
import { werkstattSpanne } from '@/lib/lokal/umland';
import { getSiteUrl } from '@/lib/site-url';
import type { CityPage } from '@/lib/types';
import { Quellenvermerk } from '@/app/(site)/standorte/quellenvermerk';
import { PageHeader } from '@/components/layout/page-header';
import { Section, SectionHeading } from '@/components/layout/section';
import { RubrikAblauf } from '@/components/rubrik/rubrik-ablauf';
import { JsonLd, KENNUNG } from '@/components/seo/json-ld';
import { ButtonLink } from '@/components/ui/button';
import { GlyphPfeilRechts } from '@/components/visual/glyphen/pfeil-rechts';

import { BelegListe, BelegVerweise } from './belege';
import { UmlandKarte } from './umland-karte';

/*
 * Großstadt-Hub (Auftrag „Lokal“): eine gepflegte Ortsseite mit belegten Abschnitten, die jede Stadt selbst
 * zusammensetzt (eigene Überschriften, eigene Reihenfolge, eigene Teile). Flächen im Wechsel, Quellen am Ende.
 *
 * Was die Seite verspricht, kommt nicht aus dem Hub-Text: Wege und Nachweise aus dem Rubriken-Modell (R13), Vor-Ort
 * nur aus den Auftragswegen, die Werkstatt aus den Einstellungen (G9), Entfernungen aus dem Ortsstamm (Luftlinie,
 * keine Fahrzeit). Keine Erreichbarkeitsangabe im Hub (L-014): Zeiten gelten für die Werkstatt, nicht für die Stadt.
 * Eigene Strukturdaten je Stadt (strukturdaten.ts), kein LocalBusiness mit Stadtadresse (R8). Brotkrume ohne
 * „Einsatzgebiete“, weil die Stadt kein Einsatzgebiet ist (L-013).
 */

type Ton = 'default' | 'muted';
type Belege = ReadonlyMap<string, NummerierterBeleg>;

export interface HubSeiteProps {
  daten: HubDaten;
  city: CityPage;
}

/** Was jeder Teil zum Anzeigen braucht. */
interface Kontext {
  daten: HubDaten;
  belege: Belege;
  stadt: string;
  /** Ort der Werkstatt, null ohne Angabe in den Einstellungen. */
  ort: string | null;
  /** Präfix für Kennungen innerhalb eines Abschnitts. */
  abschnittId: string;
}

export function HubSeite({ daten, city }: HubSeiteProps) {
  const { hub } = daten;
  const ort = daten.werkstatt?.city ?? null;
  const belegListe = belegeNummeriert(hub);
  const belege: Belege = new Map(belegListe.map((beleg) => [beleg.id, beleg]));
  const titel = einsetzen(hub.titel, ort);
  const crumbs = [{ href: `/standorte/${city.slug}`, label: city.city }];

  const vorOrtSatz = daten.vorOrt.length === 0 ? `Einsätze vor Ort bieten wir in ${city.city} nicht an, auch nicht im Notfall.` : null;
  const lead = [einsetzen(hub.kurzantwort, ort), vorOrtSatz].filter(Boolean).join(' ');

  const schliessanlage = daten.versandWege.find((weg) => weg.id === 'schliessanlage');
  const beratung = daten.versandWege.find((weg) => weg.id === 'beratung');

  const angaben = [
    daten.entfernungKm !== null && ort ? { label: `Luftlinie zur Werkstatt in ${ort}`, wert: `${daten.entfernungKm} km` } : null,
    daten.postleitzahlen.erste && daten.postleitzahlen.letzte
      ? {
          label: 'Postleitzahlen',
          wert: daten.postleitzahlen.erste === daten.postleitzahlen.letzte ? daten.postleitzahlen.erste : `${daten.postleitzahlen.erste} bis ${daten.postleitzahlen.letzte}`,
        }
      : null,
    { label: 'Einsätze vor Ort', wert: daten.vorOrt.length === 0 ? 'nicht angeboten' : 'nach Termin' },
  ].filter((angabe): angabe is { label: string; wert: string } => angabe !== null);

  const tonAn = (position: number): Ton => (position % 2 === 0 ? 'muted' : 'default');
  // Inhaltsverzeichnis mit Ankern (AUFTRAG Abschnitt 13), aus denselben Überschriften wie die Abschnitte.
  const inhalt = [...hub.abschnitte.map((abschnitt) => ({ id: abschnitt.id, titel: einsetzen(abschnitt.titel, ort) })), { id: 'quellen', titel: 'Quellen' }];

  const graph = hubGraph({
    hub,
    siteUrl: getSiteUrl(),
    kennung: KENNUNG,
    titel,
    beschreibung: city.seo.description,
    stadt: city.city,
    bundesland: city.state,
    crumbs,
    belege: belegListe,
  });

  return (
    <>
      <JsonLd data={graph as unknown as Graph} />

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
          hub.kopfzeichnung === 'umland' && daten.stadtKoordinate ? (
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

      {hub.abschnitte.map((abschnitt, position) => (
        <AbschnittAnzeige
          key={abschnitt.id}
          abschnitt={abschnitt}
          ton={tonAn(position)}
          kontext={{ daten, belege, stadt: city.city, ort, abschnittId: abschnitt.id }}
        />
      ))}

      <Section tone={tonAn(hub.abschnitte.length)} labelledBy="quellen-titel" id="quellen">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-gutter">
          <SectionHeading
            id="quellen-titel"
            className="lg:col-span-4"
            title="Quellen"
            lead={`Alle Angaben mit Nummer haben wir an der jeweiligen Quelle nachgelesen. Stand dieser Seite: ${datumDeutsch(hub.stand)}.`}
          />
          <div className="lg:col-span-8">
            <BelegListe belege={belegListe} />
            <p className="mt-6 max-w-measure text-small text-foreground-muted">
              Hinweise „Für die Schließtechnik“, hervorgehobene Empfehlungen und Schritte ohne Quellennummer sind unsere fachliche
              Einschätzung und stammen nicht aus den Quellen.
            </p>
            <div className="mt-8 border-t border-border pt-6">
              <Quellenvermerk mitPostleitzahlen={Boolean(daten.postleitzahlen.erste)} />
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}

/** Ein Abschnitt in der Zwölferteilung: Überschrift links (ab 1024 px haftend), Teile rechts. */
function AbschnittAnzeige({ abschnitt, ton, kontext }: { abschnitt: HubAbschnitt; ton: Ton; kontext: Kontext }) {
  const id = abschnitt.id;
  return (
    <Section tone={ton} labelledBy={`${id}-titel`} id={id}>
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-gutter">
        <SectionHeading
          id={`${id}-titel`}
          className="lg:col-span-4 lg:sticky lg:top-28 lg:self-start"
          title={einsetzen(abschnitt.titel, kontext.ort)}
          lead={abschnitt.lead ? einsetzen(abschnitt.lead, kontext.ort) : undefined}
        />
        <div className="min-w-0 lg:col-span-8">
          {abschnitt.teile.map((teil, index) => {
            const vorher = abschnitt.teile[index - 1];
            const abstand = index === 0 ? '' : teil.art === 'zwischentitel' ? 'mt-12' : vorher?.art === 'zwischentitel' ? 'mt-4' : 'mt-10';
            return (
              <div key={`${teil.art}-${index}`} className={abstand}>
                <TeilAnzeige teil={teil} kontext={{ ...kontext, abschnittId: `${id}-${index}` }} />
              </div>
            );
          })}
        </div>
      </div>
    </Section>
  );
}

function TeilAnzeige({ teil, kontext }: { teil: Teil; kontext: Kontext }) {
  const { belege, ort } = kontext;
  const text = (wert: string) => einsetzen(wert, ort);
  switch (teil.art) {
    case 'absaetze':
      return (
        <div className="space-y-4">
          {teil.aussagen.map((aussage) => (
            <AussageAbsatz key={aussage.text} aussage={{ ...aussage, text: text(aussage.text) }} belege={belege} />
          ))}
        </div>
      );
    case 'zwischentitel':
      return <h3 className="text-title-sm font-semibold text-foreground">{text(teil.text)}</h3>;
    case 'einschaetzung':
      return teil.form === 'kasten' ? (
        <p className="max-w-measure border-l-4 border-accent pl-4 text-body text-foreground">{text(teil.text)}</p>
      ) : (
        <p className="max-w-measure text-body text-foreground">
          <span className="font-semibold">Für die Schließtechnik: </span>
          {text(teil.text)}
        </p>
      );
    case 'regeln':
      return (
        <>
          <ul className="border-t border-border">
            {teil.regeln.map((regel) => (
              <li key={`${regel.fundstelle}|${regel.geltung}`} className="border-b border-border py-5">
                <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="text-body font-semibold text-foreground">{regel.fundstelle}</span>
                  <span className="text-caption font-semibold text-foreground-muted">{regel.geltung}</span>
                </p>
                <p className="mt-2 max-w-measure text-body text-foreground">
                  {text(regel.text)}
                  <BelegVerweise ids={regel.belege} belege={belege} />
                </p>
              </li>
            ))}
          </ul>
          <p className="mt-4 max-w-measure text-small text-foreground-muted">{text(teil.hinweis)}</p>
        </>
      );
    case 'zahlen':
      return (
        <>
          <ul className="border-t border-border">
            {teil.eintraege.map((eintrag) => (
              <li key={eintrag.art} className="grid gap-4 border-b border-border py-6 sm:grid-cols-[minmax(0,10rem)_minmax(0,1fr)] sm:gap-8">
                <p>
                  <span className="block text-headline font-bold tabular-nums text-foreground">{eintrag.zahl}</span>
                  <span className="mt-1 block text-caption font-semibold text-foreground-muted">{eintrag.einheit}</span>
                </p>
                <div className="min-w-0">
                  <p className="max-w-measure text-body text-foreground">
                    {text(eintrag.text)}
                    <BelegVerweise ids={eintrag.belege} belege={belege} />
                  </p>
                  {eintrag.folge && (
                    <p className="mt-3 max-w-measure text-small text-foreground-muted">
                      <span className="font-semibold text-foreground">Für die Schließtechnik: </span>
                      {text(eintrag.folge)}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ul>
          {teil.hinweis && <p className="mt-6 max-w-measure text-small text-foreground-muted">{text(teil.hinweis)}</p>}
        </>
      );
    case 'zustaendigkeiten':
      return (
        <>
          <h3 className="text-title-sm font-semibold text-foreground">{text(teil.titel)}</h3>
          <dl className="mt-4 border-t border-border">
            {teil.eintraege.map((eintrag) => (
              <div key={eintrag.thema} className="grid gap-1 border-b border-border py-4 sm:grid-cols-[minmax(0,14rem)_minmax(0,1fr)] sm:gap-6">
                <dt className="text-small font-semibold text-foreground-muted">{eintrag.thema}</dt>
                <dd className="min-w-0">
                  <span className="block text-body font-semibold text-foreground">{eintrag.stelle}</span>
                  <span className="mt-1 block max-w-measure text-small text-foreground-muted">
                    {text(eintrag.hinweis)}
                    <BelegVerweise ids={eintrag.belege} belege={belege} />
                  </span>
                </dd>
              </div>
            ))}
          </dl>
        </>
      );
    case 'schritte':
      return (
        <>
          <h3 className="text-title-sm font-semibold text-foreground">{text(teil.titel)}</h3>
          <ol className="mt-4 border-t border-border">
            {teil.schritte.map((schritt, index) => (
              <li key={schritt.titel} className="grid grid-cols-[2rem_minmax(0,1fr)] gap-3 border-b border-border py-4">
                <span aria-hidden className="text-title-sm font-bold tabular-nums text-accent">
                  {index + 1}
                </span>
                <div className="min-w-0">
                  <p className="text-body font-semibold text-foreground">{text(schritt.titel)}</p>
                  <p className="mt-1 max-w-measure text-small text-foreground-muted">
                    {text(schritt.text)}
                    {schritt.belege && <BelegVerweise ids={schritt.belege} belege={belege} />}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </>
      );
    case 'tabelle': {
      const titelId = `${kontext.abschnittId}-tabelle`;
      return (
        <>
          <h3 id={titelId} className="text-title-sm font-semibold text-foreground">
            {text(teil.titel)}
          </h3>
          <div className="mt-4 overflow-x-auto">
            <table aria-labelledby={titelId} className="w-full border-collapse text-left text-small">
              <thead>
                <tr className="border-b-2 border-foreground">
                  {teil.spalten.map((spalte) => (
                    <th key={spalte} scope="col" className="py-2 pr-3 font-semibold text-foreground">
                      {spalte}
                    </th>
                  ))}
                  <th scope="col" className="py-2 font-semibold text-foreground">
                    Quelle
                  </th>
                </tr>
              </thead>
              <tbody>
                {teil.zeilen.map((zeile) => (
                  <tr key={zeile.zellen.join('|')} className="border-b border-border align-top">
                    {zeile.zellen.map((zelle, index) =>
                      index === 0 ? (
                        <th key={index} scope="row" className="py-3 pr-3 font-semibold text-foreground">
                          {text(zelle)}
                        </th>
                      ) : (
                        <td key={index} className="py-3 pr-3 text-foreground-muted">
                          {text(zelle)}
                        </td>
                      ),
                    )}
                    <td className="py-3">
                      <BelegVerweise ids={zeile.belege} belege={belege} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {teil.fussnote && <p className="mt-3 max-w-measure text-caption text-foreground-muted">{text(teil.fussnote)}</p>}
        </>
      );
    }
    case 'verweis':
      return (
        <p className="max-w-measure text-small text-foreground-muted">
          <Link href={teil.href} className="inline-flex min-h-touch items-center font-semibold text-foreground underline">
            {text(teil.text)}
          </Link>
          {teil.erklaerung ? ` ${text(teil.erklaerung)}` : ''}
        </p>
      );
    case 'wege':
      return <Wege kontext={kontext} />;
    case 'ablauf':
      return (
        <div className="space-y-10">
          {kontext.daten.ablaeufe.map((rubrik) => (
            <div key={rubrik.id}>
              <h3 className="text-title-sm font-semibold text-foreground">{rubrik.name}</h3>
              <RubrikAblauf rubrik={rubrik} className="mt-4" />
            </div>
          ))}
        </div>
      );
    case 'versandarten':
      return <Versandarten kontext={kontext} />;
    case 'werkstatt':
      return <Werkstatt kontext={kontext} />;
    case 'umlandtabelle':
      return <UmlandTabelle kontext={kontext} />;
  }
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

/** Wege per Versand mit Abschluss und Nachweis, dazu der ehrliche Satz zu Einsätzen vor Ort. */
function Wege({ kontext }: { kontext: Kontext }) {
  const { daten, stadt, ort } = kontext;
  return (
    <>
      <ul className="border-t border-border">
        {daten.versandWege.map((weg) => (
          <WegZeile key={weg.id} weg={weg} />
        ))}
      </ul>

      <h3 className="mt-12 text-title-sm font-semibold text-foreground">Vor Ort in {stadt}</h3>
      {daten.vorOrt.length === 0 || !daten.vorOrtWeg ? (
        <p className="mt-3 max-w-measure text-body text-foreground">
          Einsätze vor Ort bieten wir in {stadt} nicht an, auch nicht im Notfall.
          {ort && daten.entfernungKm !== null ? ` Unsere Werkstatt liegt in ${ort}, ${daten.entfernungKm} km Luftlinie von der Stadtmitte entfernt.` : ''}
        </p>
      ) : (
        <ul className="mt-3 border-t border-border">
          <WegZeile weg={daten.vorOrtWeg} />
        </ul>
      )}
    </>
  );
}

function Versandarten({ kontext }: { kontext: Kontext }) {
  const { daten, stadt } = kontext;
  if (daten.versandarten.length === 0) return null;
  return (
    <>
      <h3 className="text-title-sm font-semibold text-foreground">Versandarten im Shop</h3>
      <ul className="mt-4 border-t border-border">
        {daten.versandarten.map((art) => (
          <li key={art.id} className="border-b border-border py-4">
            <span className="block text-body font-semibold text-foreground">{art.label}</span>
            <span className="mt-1 block max-w-measure text-small text-foreground-muted">
              {art.description}
              {art.id === 'abholung' && daten.werkstatt
                ? ` Abgeholt wird in unserer Werkstatt in ${daten.werkstatt.city}${daten.entfernungKm !== null ? `, ${daten.entfernungKm} km Luftlinie von ${stadt}` : ''}.`
                : ''}
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-4 max-w-measure text-small text-foreground-muted">Welche Versandart zu Ihrer Bestellung passt und was sie kostet, sehen Sie vor dem Bezahlen.</p>
    </>
  );
}

function Werkstatt({ kontext }: { kontext: Kontext }) {
  const { daten, stadt } = kontext;
  const { werkstatt } = daten;
  if (!werkstatt) return null;
  return (
    <div className="border-t-2 border-foreground pt-8">
      <h3 className="text-title-sm font-semibold text-foreground">Werkstatt in {werkstatt.city}</h3>
      <address className="mt-4 text-body not-italic text-foreground">
        {werkstatt.street}
        <br />
        {werkstatt.postalCode} {werkstatt.city}
      </address>
      {daten.entfernungKm !== null && (
        <p className="mt-3 max-w-measure text-small text-foreground-muted">
          {daten.entfernungKm}&nbsp;km Luftlinie bis zur Stadtmitte von {stadt}, gemessen zwischen den Mittelpunkten laut Ortsstamm. Die Strecke auf der Straße ist länger.
        </p>
      )}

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
  );
}

function UmlandTabelle({ kontext }: { kontext: Kontext }) {
  const { daten, stadt } = kontext;
  const { umland } = daten.hub;
  if (daten.umland.length === 0) return null;
  const mitWerkstatt = daten.umland.some((kreis) => kreis.orte.some((ort) => ort.kmZurWerkstatt !== null)) && Boolean(daten.werkstatt);
  return (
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
                {mitWerkstatt && <td className="py-2 text-right tabular-nums text-foreground-muted">{ort.kmZurWerkstatt !== null ? `${ort.kmZurWerkstatt} km` : ''}</td>}
              </tr>
            ))}
          </tbody>
        ))}
      </table>
      <p className="mt-3 text-caption text-foreground-muted">Luftlinie zwischen den Mittelpunkten laut Ortsstamm, gerundet.</p>
    </div>
  );
}
