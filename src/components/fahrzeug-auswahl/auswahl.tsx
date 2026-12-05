'use client';

import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';

import { Select, TextInput } from '@/components/forms/controls';
import { Field } from '@/components/forms/field';
import type { KatalogEintrag } from '@/components/autoschluessel/fahrzeug-ziel';
import type { KatalogStatus } from '@/components/autoschluessel/fahrzeug-suche';
import { markenListe, reihenDerMarke } from '@/lib/fahrzeuge/auswahl';
import {
  filtereMotorisierungen,
  motorAngabe,
  motorisierungen,
  motorisierungText,
  nachKraftstoff,
  tsnAusEingabe,
  variantenAus,
  VARIANTEN_QUELLE,
  type FahrzeugVariante,
  type Motorisierung,
  type VariantenRoh,
} from '@/lib/fahrzeuge/varianten';

/* ==========================================================================
   Fahrzeugauswahl über Listen (FA-FAHRZEUGDB, A-089): Marke → Modell aus dem
   ganzen Pkw-Katalog, dazu die Motorisierung je Reihe aus KBA FZ 2.2 mit
   Typschlüssel. Native Auswahllisten: mit Tastatur und Bildschirmleser
   bedienbar, auf dem Telefon mit der Auswahl des Systems.
   ========================================================================== */

/** Adresse der Motorisierungen einer Reihe (route.ts unter /autoschluessel/anfrage/fahrzeuge/motorisierungen). */
export function motorisierungenAdresse(reiheId: string): string {
  return `/autoschluessel/anfrage/fahrzeuge/motorisierungen/${encodeURIComponent(reiheId)}`;
}

/** Geladene Motorisierungen je Reihe: Ein Schrittwechsel lädt nicht neu. */
const geladen = new Map<string, Promise<FahrzeugVariante[]>>();

/** Motorisierungen einer Reihe nachladen; ohne Reihe nichts. */
export function useMotorisierungen(reiheId: string | null): { status: KatalogStatus; varianten: FahrzeugVariante[]; laden: () => void } {
  const [zustand, setZustand] = useState<{ fuer: string | null; status: KatalogStatus; varianten: FahrzeugVariante[] }>({ fuer: null, status: 'leer', varianten: [] });
  const [versuch, setVersuch] = useState(0);
  useEffect(() => {
    if (!reiheId) return;
    let aktiv = true;
    let anfrage = geladen.get(reiheId);
    if (!anfrage) {
      anfrage = fetch(motorisierungenAdresse(reiheId), { headers: { Accept: 'application/json' } }).then(async (antwort) => {
        if (!antwort.ok) throw new Error(`Motorisierungen: ${antwort.status}`);
        return variantenAus((await antwort.json()) as VariantenRoh);
      });
      geladen.set(reiheId, anfrage);
    }
    anfrage.then(
      (varianten) => {
        if (aktiv) setZustand({ fuer: reiheId, status: 'bereit', varianten });
      },
      () => {
        geladen.delete(reiheId);
        if (aktiv) setZustand({ fuer: reiheId, status: 'fehler', varianten: [] });
      },
    );
    return () => {
      aktiv = false;
    };
  }, [reiheId, versuch]);
  const laden = useCallback(() => setVersuch((v) => v + 1), []);
  if (!reiheId) return { status: 'leer', varianten: [], laden };
  if (zustand.fuer !== reiheId) return { status: 'laedt', varianten: [], laden };
  return { status: zustand.status, varianten: zustand.varianten, laden };
}

/* ---------- Marke und Modell -------------------------------------------- */

export interface MarkeModellAuswahlProps {
  katalog: KatalogEintrag[];
  status: KatalogStatus;
  /** Katalog laden (beim Einblenden und für „Erneut versuchen“). */
  laden: () => void;
  marke: string;
  reiheId: string;
  onMarke: (marke: string) => void;
  onReihe: (eintrag: KatalogEintrag | null) => void;
  /** Beschriftungen (Formulare mit eigener Sprache, etwa „Hersteller“). */
  markeLabel?: string;
  modellLabel?: string;
}

/**
 * Zwei Auswahllisten: alle Marken des Pkw-Katalogs von A bis Z, dann die Modellreihen der Marke. Der Katalog
 * kommt beim Einblenden nach (A-047: nicht im ersten Seitenaufruf).
 */
export function MarkeModellAuswahl({ katalog, status, laden, marke, reiheId, onMarke, onReihe, markeLabel = 'Marke', modellLabel = 'Modell' }: MarkeModellAuswahlProps) {
  useEffect(() => {
    laden();
  }, [laden]);
  const marken = useMemo(() => markenListe(katalog), [katalog]);
  const reihen = useMemo(() => (marke ? reihenDerMarke(katalog, marke) : []), [katalog, marke]);
  const bereit = status === 'bereit';

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label={markeLabel} hint={bereit ? `${marken.length} Marken von A bis Z` : undefined}>
        {({ id, describedBy }) => (
          <Select
            id={id}
            aria-describedby={describedBy}
            value={bereit ? marke : ''}
            disabled={!bereit}
            onChange={(event) => {
              onMarke(event.target.value);
              onReihe(null);
            }}
          >
            <option value="">{status === 'fehler' ? 'Liste nicht erreichbar' : bereit ? 'Bitte wählen' : 'Liste wird geladen …'}</option>
            {marken.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </Select>
        )}
      </Field>
      <Field label={modellLabel} hint={marke && bereit ? `${reihen.length} ${reihen.length === 1 ? 'Modellreihe' : 'Modellreihen'}` : undefined}>
        {({ id, describedBy }) => (
          <Select
            id={id}
            aria-describedby={describedBy}
            value={reiheId}
            disabled={!bereit || !marke}
            onChange={(event) => onReihe(reihen.find((r) => r.id === event.target.value) ?? null)}
          >
            <option value="">{marke ? 'Bitte wählen' : 'Erst die Marke wählen'}</option>
            {reihen.map((r) => (
              <option key={r.id} value={r.id}>
                {r.reihe}
              </option>
            ))}
          </Select>
        )}
      </Field>
      {status === 'fehler' && (
        <p className="text-small text-foreground-muted sm:col-span-2" role="status">
          Die Fahrzeugliste ist gerade nicht erreichbar.{' '}
          <button type="button" onClick={laden} className="font-semibold text-primary hover:underline">
            Erneut versuchen
          </button>
        </p>
      )}
    </div>
  );
}

/* ---------- Motorisierung ----------------------------------------------- */

/** Wert der Liste für „Nicht in der Liste, selbst eintragen“. */
export const MOTOR_FREI = 'frei';

export interface MotorWahl {
  /** Schlüssel der Motorisierung, MOTOR_FREI oder leer („Weiß ich nicht“). */
  motor: string;
  /** Typschlüssel (drei Zeichen) oder leer. */
  typschluessel: string;
  /** Text für Anfrage, Mail und Vorgangsblatt; bei freier Eingabe der eingetragene Text. */
  angabe: string;
}

export interface MotorisierungAuswahlProps {
  /** Kennung der Reihe im Katalog; ohne Reihe nur die freie Angabe. */
  reiheId: string | null;
  wahl: MotorWahl;
  onWahl: (wahl: MotorWahl) => void;
  /** Höchstlänge der freien Angabe. */
  maxLaenge?: number;
}

const LEER: MotorWahl = { motor: '', typschluessel: '', angabe: '' };

/** Wahl aus einer Motorisierung und, wenn eindeutig oder gewählt, ihrem Typschlüssel. */
function wahlAus(m: Motorisierung, tsn = ''): MotorWahl {
  const mitTsn = m.varianten.filter((v) => v.tsn);
  const variante = tsn ? mitTsn.find((v) => v.tsn === tsn) : mitTsn.length === 1 ? mitTsn[0] : undefined;
  return { motor: m.schluessel, typschluessel: variante?.tsn ?? '', angabe: motorAngabe(m, variante) };
}

/**
 * Motorisierung einer Reihe: Suche nach Typschlüssel (Feld 2.2) oder Leistung, Liste nach Kraftstoff
 * gruppiert, danach der Typschlüssel, wenn eine Motorisierung mehrere hat. Ohne Daten zur Reihe, bei einem
 * Fehler und mit „Nicht in der Liste“ bleibt die freie Angabe wie bisher. Der Aufrufer setzt `key={reiheId}`,
 * damit die Suche mit der Reihe neu beginnt.
 */
export function MotorisierungAuswahl({ reiheId, wahl, onWahl, maxLaenge = 200 }: MotorisierungAuswahlProps) {
  const { status, varianten, laden } = useMotorisierungen(reiheId);
  const alle = useMemo(() => motorisierungen(varianten), [varianten]);
  const [filter, setFilter] = useState('');
  const gefiltert = useMemo(() => filtereMotorisierungen(alle, filter), [alle, filter]);
  // Die gewählte Motorisierung bleibt in der Liste, auch wenn der Filter sie ausblendet.
  const gewaehlt = alle.find((m) => m.schluessel === wahl.motor) ?? null;
  const gruppen = useMemo(
    () => nachKraftstoff(gewaehlt && !gefiltert.some((m) => m.schluessel === gewaehlt.schluessel) ? [gewaehlt, ...gefiltert] : gefiltert),
    [gewaehlt, gefiltert],
  );
  const hinweisId = useId();
  /** Typschlüssel der gewählten Motorisierung (Varianten ohne Typschlüssel zählen nicht). */
  const tsnListe = gewaehlt?.varianten.filter((v) => v.tsn) ?? [];

  const mitListe = status === 'bereit' && alle.length > 0;
  // Freie Angabe ohne Listenwahl (etwa nach einem Modellwechsel) zeigt die Liste als „Nicht in der Liste“.
  const motorWert = wahl.motor || (mitListe && wahl.angabe.trim() ? MOTOR_FREI : '');
  const frei = !mitListe || motorWert === MOTOR_FREI;
  /** Stammt die Wahl aus der Suche? Dann nimmt die Suche sie auch zurück; eine Wahl von Hand bleibt. */
  const automatisch = useRef(false);

  function filterAendern(text: string) {
    setFilter(text);
    // Nur ein vollständiger Typschlüssel mit genau einem Treffer wird übernommen, nie ein Zwischenstand.
    const tsn = tsnAusEingabe(text);
    const treffer = filtereMotorisierungen(alle, text);
    const eindeutig = tsn && treffer.length === 1 && treffer[0].varianten.some((v) => v.tsn === tsn) ? treffer[0] : null;
    if (eindeutig && tsn && (!wahl.motor || automatisch.current)) {
      automatisch.current = true;
      onWahl(wahlAus(eindeutig, tsn));
    } else if (!eindeutig && automatisch.current) {
      automatisch.current = false;
      onWahl(LEER);
    }
  }

  return (
    <div className="space-y-4">
      {status === 'laedt' && <p className="text-small text-foreground-muted">Motorisierungen werden geladen.</p>}
      {status === 'fehler' && (
        <p className="text-small text-foreground-muted" role="status">
          Die Liste der Motorisierungen ist gerade nicht erreichbar.{' '}
          <button type="button" onClick={laden} className="font-semibold text-primary hover:underline">
            Erneut versuchen
          </button>{' '}
          oder tragen Sie die Angabe unten selbst ein.
        </p>
      )}

      {mitListe && (
        <>
          <Field
            label="Typschlüssel oder Leistung suchen (freiwillig)"
            hint="Typschlüssel: die ersten drei Zeichen in Feld 2.2 des Fahrzeugscheins, zum Beispiel „AAB“. Oder die Leistung in kW oder PS."
          >
            {({ id, describedBy }) => (
              <TextInput
                id={id}
                aria-describedby={[describedBy, hinweisId].filter(Boolean).join(' ')}
                type="search"
                value={filter}
                onChange={(event) => filterAendern(event.target.value)}
                autoComplete="off"
                spellCheck={false}
                maxLength={20}
              />
            )}
          </Field>
          <p id={hinweisId} aria-live="polite" className="text-small text-foreground-muted">
            {filter.trim()
              ? gefiltert.length === 0
                ? 'Keine Motorisierung passt. Prüfen Sie die Eingabe oder wählen Sie „Nicht in der Liste“.'
                : `${gefiltert.length} von ${alle.length} Motorisierungen ${gefiltert.length === 1 ? 'passt' : 'passen'}.`
              : `${alle.length} ${alle.length === 1 ? 'Motorisierung' : 'Motorisierungen'} laut Kraftfahrt-Bundesamt.`}
          </p>
          <Field label="Motorisierung (freiwillig)">
            {({ id, describedBy }) => (
              <Select
                id={id}
                aria-describedby={describedBy}
                value={motorWert}
                onChange={(event) => {
                  automatisch.current = false;
                  const wert = event.target.value;
                  if (wert === MOTOR_FREI) onWahl({ motor: MOTOR_FREI, typschluessel: '', angabe: '' });
                  else {
                    const m = alle.find((x) => x.schluessel === wert);
                    onWahl(m ? wahlAus(m) : LEER);
                  }
                }}
              >
                <option value="">Weiß ich nicht</option>
                {gruppen.map((g) => (
                  <optgroup key={g.kraftstoff} label={g.titel}>
                    {g.motorisierungen.map((m) => (
                      <option key={m.schluessel} value={m.schluessel}>
                        {motorisierungText(m)}
                      </option>
                    ))}
                  </optgroup>
                ))}
                <option value={MOTOR_FREI}>Nicht in der Liste, selbst eintragen</option>
              </Select>
            )}
          </Field>
          {gewaehlt && tsnListe.length > 1 && (
            <Field label="Typschlüssel aus Feld 2.2 (freiwillig)" hint="Steht im Fahrzeugschein unter 2.2, die ersten drei Zeichen.">
              {({ id, describedBy }) => (
                <Select
                  id={id}
                  aria-describedby={describedBy}
                  className="font-mono"
                  value={wahl.typschluessel}
                  onChange={(event) => {
                    automatisch.current = false;
                    onWahl(wahlAus(gewaehlt, event.target.value));
                  }}
                >
                  <option value="">Weiß ich nicht</option>
                  {tsnListe.map((v) => (
                    <option key={v.tsn} value={v.tsn}>
                      {v.tsn}
                      {v.handelsname ? ` · ${v.handelsname}` : ''}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
          )}
          {gewaehlt && tsnListe.length === 1 && (
            <p className="text-small text-foreground-muted">
              Typschlüssel <span className="font-mono font-semibold text-foreground">{tsnListe[0].tsn}</span>
              {tsnListe[0].handelsname ? ` (${tsnListe[0].handelsname})` : ''}
            </p>
          )}
        </>
      )}

      {frei && status !== 'laedt' && (
        <Field
          label={mitListe ? 'Ihre Angabe zur Motorisierung' : 'Motorisierung (freiwillig)'}
          hint="Zum Beispiel Leistung in kW oder die Motorkennung aus dem Fahrzeugschein."
        >
          {({ id, describedBy }) => (
            <TextInput
              id={id}
              aria-describedby={describedBy}
              value={wahl.angabe}
              maxLength={maxLaenge}
              onChange={(event) => {
                automatisch.current = false;
                onWahl({ motor: mitListe ? MOTOR_FREI : '', typschluessel: '', angabe: event.target.value });
              }}
              autoComplete="off"
            />
          )}
        </Field>
      )}

      {mitListe && <p className="text-caption text-foreground-muted">{VARIANTEN_QUELLE}</p>}
    </div>
  );
}
