'use client';

import Link from 'next/link';
import { useDeferredValue, useId, useMemo, useState } from 'react';

import { Select, TextInput } from '@/components/forms/controls';
import { Field } from '@/components/forms/field';
import { Badge } from '@/components/ui/badge';
import { GlyphPfeilRechts } from '@/components/visual/glyphen/pfeil-rechts';
import { useKatalog } from '@/components/autoschluessel/fahrzeug-suche';
import { anfrageHref, KATALOG_ADRESSE, type KatalogEintrag } from '@/components/autoschluessel/fahrzeug-ziel';
import { useMotorisierungen } from '@/components/fahrzeug-auswahl/auswahl';
import {
  anzahlText,
  begrenzeGruppen,
  bestandText,
  generationenTexte,
  KRAFTRAD_ANFRAGE_ADRESSE,
  markenSeite,
  nachMarke,
  quellenVermerke,
  reiheZiel,
  SUCHE_AB,
  sucheNachMarke,
  zuordnungFuer,
  type MarkenGruppe,
  type ZielMarke,
} from '@/lib/fahrzeuge/uebersicht';
import { filtereMotorisierungen, motorisierungen, motorisierungText, nachKraftstoff } from '@/lib/fahrzeuge/varianten';
import { formatNumber } from '@/lib/format';
import type { FahrzeugKlasse } from '@/lib/types';

/* ==========================================================================
   Fahrzeugübersicht (A-047, FZ-11, FZ-14, FZ-27): alle Modellreihen einer
   Klasse zum Nachschlagen, auf einer bestehenden Seite statt eigener Seiten
   je Reihe (R2, R3). Der Katalog kommt erst bei Eingabe oder Markenwahl
   (useKatalog); gezeigt werden nur gefilterte oder gewählte Reihen, damit
   auch 1.910 Krafträder flüssig bleiben (INP). Der Filter lebt nur hier im
   Browser, nicht in der Adresse. Je Reihe nur belegte Daten (R4) und eine
   Handlung in den passenden Weg (R13: der Nachweis bleibt dort Pflicht).
   ========================================================================== */

/** Reihen je Schritt in der Liste (Treffer oder gewählte Marke); „Weitere … zeigen“ legt so viele nach. */
export const TREFFER_SCHRITT = 60;

/** Ohne gepflegten Bestand (Krafträder): eine feste leere Liste, damit die Zuordnung nicht bei jedem Zeichnen neu entsteht. */
const KEIN_BESTAND: readonly ZielMarke[] = [];

export interface FahrzeugUebersichtProps {
  klasse: FahrzeugKlasse;
  /** Alle Marken der Klasse von A bis Z mit Zahl der Reihen (auf dem Server aus dem Katalog, `markenAZ`). */
  marken: ReadonlyArray<{ marke: string; reihen: number }>;
  /** Gepflegter Bestand, nur Slugs (`zielMarken`): Ziel Modellseite oder Assistent. Krafträder brauchen keinen. */
  bestand?: readonly ZielMarke[];
}

/** Motorisierungen einer Pkw-Reihe mit Typschlüsseln, je Reihe nachgeladen (vorhandene Route). */
export function MotorisierungsListe({ reiheId }: { reiheId: string }) {
  const { status, varianten, laden } = useMotorisierungen(reiheId);
  const [filter, setFilter] = useState('');
  const alle = useMemo(() => motorisierungen(varianten), [varianten]);
  const gefiltert = useMemo(() => filtereMotorisierungen(alle, filter), [alle, filter]);
  const filterId = useId();

  if (status === 'laedt' || status === 'leer') return <p className="text-small text-foreground-muted">Motorisierungen werden geladen.</p>;
  if (status === 'fehler') {
    return (
      <p className="text-small text-foreground-muted" role="status">
        Die Motorisierungen sind gerade nicht erreichbar.{' '}
        <button type="button" onClick={laden} className="font-semibold text-accent hover:underline">
          Erneut versuchen
        </button>
      </p>
    );
  }
  if (alle.length === 0) return <p className="text-small text-foreground-muted">Zu dieser Modellreihe liegen keine Motorisierungen vor.</p>;

  return (
    <div className="space-y-3">
      <div className="max-w-sm">
        <label htmlFor={filterId} className="text-small font-semibold text-foreground">
          Typschlüssel oder Leistung suchen
        </label>
        <TextInput
          id={filterId}
          className="mt-2"
          type="search"
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
          autoComplete="off"
          spellCheck={false}
          maxLength={20}
        />
      </div>
      <p aria-live="polite" className="text-small text-foreground-muted">
        {filter.trim()
          ? `${gefiltert.length} von ${anzahlText(alle.length, 'Motorisierung', 'Motorisierungen')}`
          : `${anzahlText(alle.length, 'Motorisierung', 'Motorisierungen')} laut Kraftfahrt-Bundesamt. Typschlüssel: die ersten drei Zeichen in Feld 2.2 des Fahrzeugscheins.`}
      </p>
      {nachKraftstoff(gefiltert).map((gruppe) => (
        <div key={gruppe.kraftstoff}>
          <p className="text-caption font-semibold text-foreground-muted">{gruppe.titel}</p>
          <ul className="mt-1 divide-y divide-border border-y border-border">
            {gruppe.motorisierungen.map((m) => {
              const tsn = m.varianten.filter((v) => v.tsn);
              return (
                <li key={m.schluessel} className="grid gap-1 py-2 sm:grid-cols-12 sm:gap-4">
                  <span className="text-small font-semibold text-foreground sm:col-span-5">{motorisierungText(m)}</span>
                  <span className="text-small text-foreground-muted sm:col-span-7">
                    {tsn.length > 0
                      ? tsn.map((v, i) => (
                          <span key={v.tsn}>
                            {i > 0 && ', '}
                            <span className="font-mono text-foreground">{v.tsn}</span>
                            {v.handelsname ? ` (${v.handelsname})` : ''}
                          </span>
                        ))
                      : 'ohne Typschlüssel'}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}

/** Eine Reihe: Name, Bestand, Generationen, Handlung; bei Pkw auf Wunsch die Motorisierungen. */
function ReiheZeile({
  eintrag,
  klasse,
  bestand,
  zuordnung,
}: {
  eintrag: KatalogEintrag;
  klasse: FahrzeugKlasse;
  bestand: readonly ZielMarke[];
  zuordnung: ReadonlyMap<string, string>;
}) {
  const [motoren, setMotoren] = useState(false);
  const panelId = useId();
  const ziel = reiheZiel(eintrag, bestand, zuordnung);
  const zugelassen = bestandText(eintrag.bestand);
  const generationen = generationenTexte(eintrag);

  return (
    <li className="py-4">
      <div className="grid gap-3 sm:grid-cols-12 sm:gap-6">
        <div className="min-w-0 sm:col-span-7">
          <p className="flex flex-wrap items-center gap-2 text-body font-semibold text-foreground">
            {eintrag.reihe}
            {ziel.art === 'gepflegt' && <Badge tone="accent">Modellseite</Badge>}
          </p>
          {zugelassen && <p className="mt-1 text-small tabular-nums text-foreground-muted">{zugelassen}</p>}
          {generationen.length > 0 && (
            <p className="mt-1 text-small text-foreground-muted">
              <span className="font-semibold text-foreground">Generationen:</span> {generationen.join(' · ')}
            </p>
          )}
          {eintrag.alias && eintrag.alias.length > 0 && (
            <p className="mt-1 text-small text-foreground-muted">Auch geführt als: {eintrag.alias.join(', ')}</p>
          )}
        </div>
        <div className="sm:col-span-5 sm:text-right">
          <Link href={ziel.href} className="inline-flex min-h-touch items-center gap-1.5 text-small font-semibold text-accent hover:underline">
            {ziel.knopf}
            <GlyphPfeilRechts size={16} aria-hidden="true" />
            <span className="sr-only">
              {' '}
              für {eintrag.marke} {eintrag.reihe}
            </span>
          </Link>
          <p className="text-caption text-foreground-muted">{ziel.hinweis}</p>
        </div>
      </div>
      {klasse === 'pkw' && (
        <div className="mt-2">
          <button
            type="button"
            aria-expanded={motoren}
            aria-controls={panelId}
            onClick={() => setMotoren((offen) => !offen)}
            className="inline-flex min-h-touch items-center text-small font-semibold text-accent hover:underline"
          >
            {motoren ? 'Motorisierungen ausblenden' : 'Motorisierungen und Typschlüssel zeigen'}
          </button>
          <div id={panelId} hidden={!motoren} className={motoren ? 'sm24-aufklappen mt-2 rounded-karte bg-surface-muted p-4' : undefined}>
            {motoren && <MotorisierungsListe reiheId={eintrag.id} />}
          </div>
        </div>
      )}
    </li>
  );
}

/** Eine Marke mit ihren gezeigten Reihen; „Alle … zeigen“ klappt die ganze Marke auf. */
function MarkenBlock({
  gruppe,
  treffer,
  gesamt,
  klasse,
  bestand,
  zuordnung,
  ganz,
  onGanz,
}: {
  gruppe: MarkenGruppe<KatalogEintrag>;
  /** Treffer dieser Marke insgesamt (auch die, die die Grenze abschneidet); ohne Suche nicht gesetzt. */
  treffer?: number;
  gesamt: KatalogEintrag[];
  klasse: FahrzeugKlasse;
  bestand: readonly ZielMarke[];
  zuordnung: ReadonlyMap<string, string>;
  ganz: boolean;
  onGanz: (ganz: boolean) => void;
}) {
  const listeId = useId();
  const reihen = ganz ? gesamt : gruppe.reihen;
  const slug = klasse === 'pkw' ? zuordnung.get(gruppe.marke) : undefined;
  const modellreihen = anzahlText(gesamt.length, 'Modellreihe', 'Modellreihen');

  return (
    <div className="sm24-reveal border-t border-border pt-5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h3 className="text-title-sm font-semibold text-foreground">{gruppe.marke}</h3>
        <p className="text-small tabular-nums text-foreground-muted">
          {treffer !== undefined && !ganz && treffer < gesamt.length ? `${anzahlText(treffer, 'Treffer', 'Treffer')} von ${modellreihen}` : modellreihen}
        </p>
      </div>
      {slug && (
        <Link href={markenSeite(slug)} className="mt-1 inline-flex min-h-touch items-center gap-1.5 text-small font-semibold text-accent hover:underline">
          Alle Schlüssel für {gruppe.marke}
          <GlyphPfeilRechts size={16} aria-hidden="true" />
        </Link>
      )}
      <ul id={listeId} className="divide-y divide-border">
        {reihen.map((e) => (
          <ReiheZeile key={e.id} eintrag={e} klasse={klasse} bestand={bestand} zuordnung={zuordnung} />
        ))}
      </ul>
      {treffer !== undefined && gesamt.length > gruppe.reihen.length && (
        <button
          type="button"
          aria-expanded={ganz}
          aria-controls={listeId}
          onClick={() => onGanz(!ganz)}
          className="mt-2 inline-flex min-h-touch items-center text-small font-semibold text-accent hover:underline"
        >
          {ganz ? 'Nur die Treffer zeigen' : `Alle ${modellreihen} von ${gruppe.marke} zeigen`}
        </button>
      )}
    </div>
  );
}

/** Texte je Klasse: Pkw sprechen von Marken, Krafträder von Herstellern (wie im Motorradweg). */
const TEXTE: Readonly<Record<FahrzeugKlasse, { suche: string; beispiel: string; wahl: string; alle: string; einzahl: string; mehrzahl: string; start: string }>> = {
  pkw: {
    suche: 'Marke oder Modell suchen',
    beispiel: 'Zum Beispiel „VW Golf“ oder „Corsa“. Tippfehler sind kein Problem.',
    wahl: 'Marke wählen',
    alle: 'Alle Marken',
    einzahl: 'Automarke',
    mehrzahl: 'Automarken',
    start:
      'Suchen Sie Ihr Fahrzeug oder wählen Sie eine Marke. Sie sehen dann die Modellreihen mit Zulassungszahl, Generationen und Motorisierungen, soweit bekannt. Von jeder Reihe geht es direkt weiter zur Modellseite oder zur Anfrage.',
  },
  kraftrad: {
    suche: 'Hersteller oder Modell suchen',
    beispiel: 'Zum Beispiel „Honda CB 500“ oder „Yamaha MT-07“. Tippfehler sind kein Problem.',
    wahl: 'Hersteller wählen',
    alle: 'Alle Hersteller',
    einzahl: 'Hersteller',
    mehrzahl: 'Hersteller',
    start:
      'Suchen Sie Ihr Motorrad oder Ihren Roller oder wählen Sie einen Hersteller. Sie sehen dann die Modellreihen mit Zulassungszahl. Von jeder Reihe geht es direkt weiter zur Anfrage.',
  },
};

/**
 * Durchsuchbare Übersicht einer Fahrzeugklasse: Suchfeld über alle Reihen, Auswahl der Marke (A bis Z), Treffer nach
 * Marke gruppiert, jede Marke auf Wunsch ganz. Je Reihe KBA-Bestand, Generationen (Wikidata), bei Pkw die
 * Motorisierungen mit Typschlüssel, und die Handlung über `reiheZiel`. Quellenvermerke stehen immer darunter.
 */
export function FahrzeugUebersicht({ klasse, marken, bestand = KEIN_BESTAND }: FahrzeugUebersichtProps) {
  const [text, setText] = useState('');
  const [marke, setMarke] = useState('');
  const [grenze, setGrenze] = useState(TREFFER_SCHRITT);
  const [ganz, setGanz] = useState<ReadonlySet<string>>(() => new Set());
  const { status, katalog, laden } = useKatalog(KATALOG_ADRESSE[klasse]);
  // Die Liste folgt der Eingabe nachrangig: Tippen bleibt flüssig, auch bei 1.910 Krafträdern (INP).
  const suche = useDeferredValue(text.trim());
  const ergebnisId = useId();
  const t = TEXTE[klasse];

  const jeMarke = useMemo(() => new Map(nachMarke(katalog, klasse).map((g) => [g.marke, g.reihen] as const)), [katalog, klasse]);
  const zuordnung = useMemo(() => (klasse === 'pkw' ? zuordnungFuer(katalog, bestand) : new Map<string, string>()), [katalog, klasse, bestand]);
  const ergebnis = useMemo(() => sucheNachMarke(suche, katalog, klasse), [suche, katalog, klasse]);

  const sucht = suche.length >= SUCHE_AB;
  const gruppen: MarkenGruppe<KatalogEintrag>[] = sucht
    ? ergebnis.gruppen.filter((g) => !marke || g.marke === marke)
    : marke
      ? [{ marke, reihen: jeMarke.get(marke) ?? [] }]
      : [];
  const anzahl = gruppen.reduce((summe, g) => summe + g.reihen.length, 0);
  const trefferJeMarke = new Map(gruppen.map((g) => [g.marke, g.reihen.length] as const));
  // Auch eine gewählte Marke kommt schrittweise (Honda führt 232 Krafträder): nie Hunderte Zeilen auf einmal (INP).
  const gezeigt = begrenzeGruppen(gruppen, grenze);
  const bereit = status === 'bereit';
  const reihenGesamt = marken.reduce((summe, m) => summe + m.reihen, 0);

  /** Katalog beim ersten Gebrauch holen (A-047); ein geladener Katalog wird nicht erneut angefragt. */
  function holen() {
    if (status === 'leer' || status === 'fehler') laden();
  }

  function neuerFilter() {
    setGrenze(TREFFER_SCHRITT);
    setGanz(new Set());
    holen();
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-12">
        <Field className="sm:col-span-7" label={t.suche} hint={t.beispiel}>
          {({ id, describedBy }) => (
            <TextInput
              id={id}
              aria-describedby={describedBy}
              aria-controls={ergebnisId}
              type="search"
              value={text}
              onFocus={holen}
              onChange={(event) => {
                setText(event.target.value);
                neuerFilter();
              }}
              autoComplete="off"
              enterKeyHint="search"
            />
          )}
        </Field>
        <Field
          className="sm:col-span-5"
          label={t.wahl}
          hint={`${anzahlText(marken.length, t.einzahl, t.mehrzahl)} mit ${anzahlText(reihenGesamt, 'Modellreihe', 'Modellreihen')}, von A bis Z`}
        >
          {({ id, describedBy }) => (
            <Select
              id={id}
              aria-describedby={describedBy}
              aria-controls={ergebnisId}
              value={marke}
              onFocus={holen}
              onChange={(event) => {
                setMarke(event.target.value);
                neuerFilter();
              }}
            >
              <option value="">{t.alle}</option>
              {marken.map((m) => (
                <option key={m.marke} value={m.marke}>
                  {`${m.marke} (${formatNumber(m.reihen)})`}
                </option>
              ))}
            </Select>
          )}
        </Field>
      </div>

      <p aria-live="polite" className="sr-only">
        {bereit && sucht ? anzahlText(anzahl, 'Treffer', 'Treffer') : ''}
      </p>

      <div id={ergebnisId} className="space-y-6">
        {(sucht || marke) && status === 'laedt' && <p className="text-small text-foreground-muted">Fahrzeugliste wird geladen.</p>}
        {status === 'fehler' && (
          <p className="text-small text-foreground-muted" role="status">
            Die Fahrzeugliste ist gerade nicht erreichbar.{' '}
            <button type="button" onClick={laden} className="font-semibold text-accent hover:underline">
              Erneut versuchen
            </button>
          </p>
        )}

        {!sucht && !marke && <p className="max-w-measure text-small text-foreground-muted">{t.start}</p>}

        {bereit && sucht && anzahl > 0 && (
          <p className="text-small tabular-nums text-foreground-muted">{`${anzahlText(anzahl, 'Treffer', 'Treffer')} für „${suche}“`}</p>
        )}

        {bereit &&
          gezeigt.gruppen.map((g) => (
            <MarkenBlock
              key={g.marke}
              gruppe={g}
              treffer={sucht ? trefferJeMarke.get(g.marke) : undefined}
              gesamt={jeMarke.get(g.marke) ?? g.reihen}
              klasse={klasse}
              bestand={bestand}
              zuordnung={zuordnung}
              ganz={sucht && ganz.has(g.marke)}
              onGanz={(an) =>
                setGanz((vorher) => {
                  const neu = new Set(vorher);
                  if (an) neu.add(g.marke);
                  else neu.delete(g.marke);
                  return neu;
                })
              }
            />
          ))}

        {bereit && gezeigt.weitere > 0 && (
          <button
            type="button"
            onClick={() => setGrenze((g) => g + TREFFER_SCHRITT)}
            className="inline-flex min-h-touch items-center text-small font-semibold text-accent hover:underline"
          >
            {`${sucht ? 'Weitere Treffer' : 'Weitere Modellreihen'} zeigen (noch ${formatNumber(gezeigt.weitere)})`}
          </button>
        )}

        {bereit && sucht && anzahl === 0 && (
          <p className="text-small text-foreground-muted">
            Kein Treffer für „{suche}“{marke ? ` bei ${marke}` : ''}.{' '}
            <Link href={klasse === 'pkw' ? anfrageHref(suche) : KRAFTRAD_ANFRAGE_ADRESSE} className="font-semibold text-accent hover:underline">
              Fahrzeug trotzdem anfragen
            </Link>
          </p>
        )}
      </div>

      <div className="space-y-1 border-t border-border pt-4">
        {quellenVermerke(klasse).map((vermerk) => (
          <p key={vermerk} className="text-caption text-foreground-muted">
            {vermerk}
          </p>
        ))}
      </div>
    </div>
  );
}
