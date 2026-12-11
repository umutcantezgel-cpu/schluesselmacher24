'use client';

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { KraftradVerweis, TREFFER_HOECHSTENS, TREFFER_ZUERST, useKatalog } from '@/components/autoschluessel/fahrzeug-suche';
import { KATALOG_ADRESSE, KATALOG_QUELLE, KRAFTRAD_QUELLE, type KatalogEintrag } from '@/components/autoschluessel/fahrzeug-ziel';
import { Select, TextInput } from '@/components/forms/controls';
import { Field } from '@/components/forms/field';
import { Button } from '@/components/ui/button';
import { scrollVerhalten } from '@/lib/bewegung';
import { cn } from '@/lib/cn';
import { ANGABE_GRENZEN, angabeAusReihe, angabeOhneReihe, type FahrzeugAngabe } from '@/lib/fahrzeuge/angabe';
import { ERSTES_BAUJAHR, generationText, jahreFuerReihe, jahreZurAuswahl, markenListe, reihenFuerListe } from '@/lib/fahrzeuge/auswahl';
import { normalisiere, sucheFahrzeuge, trefferSchwach } from '@/lib/fahrzeuge/suche';
import type { FahrzeugKlasse } from '@/lib/types';

import { MarkeModellAuswahl, MotorisierungAuswahl } from './auswahl';

/* ==========================================================================
   Gemeinsamer Fahrzeugwähler (A-119): Suche über den ganzen Katalog der
   Klasse (Pkw oder Krafträder) oder Auswahl Marke → Modell → Generation →
   Motorisierung, dazu der feste Ausweg „Nicht in der Liste, selbst
   eintragen“ (G-15). Er füllt eine FahrzeugAngabe; die freien Felder für
   Marke, Modell und Baujahr stehen beim Aufrufer (als `children`) oder, mit
   `freieFelder`, im Wähler selbst. Die freie Eingabe bleibt überall möglich,
   der Nachweis (Fahrzeugschein) bleibt Pflicht, wo er es war (R13).
   ========================================================================== */

/** Standardbeschriftungen je Klasse. Die Listen beginnen bewusst nicht mit „Marke“ oder „Modell“ (FZ-29). */
const TEXTE: Record<FahrzeugKlasse, { suche: string; suchHinweis: string; marke: string; modell: string; quelle: string }> = {
  pkw: {
    suche: 'Fahrzeug suchen (freiwillig)',
    suchHinweis: 'Zum Beispiel „VW Golf Variant“ oder „Opel Corsa“. Tippfehler sind kein Problem.',
    marke: 'Liste der Marken (freiwillig)',
    modell: 'Liste der Modelle (freiwillig)',
    quelle: KATALOG_QUELLE,
  },
  kraftrad: {
    suche: 'Motorrad suchen (freiwillig)',
    suchHinweis: 'Zum Beispiel „BMW R 1250 GS“ oder „Vespa GTS 125“. Ein Treffer füllt die Felder darunter aus.',
    marke: 'Liste der Hersteller (freiwillig)',
    modell: 'Liste der Modelle (freiwillig)',
    quelle: KRAFTRAD_QUELLE,
  },
};

export interface FahrzeugWaehlerProps {
  klasse: FahrzeugKlasse;
  /** Aktuelle Angabe; der Aufrufer hält sie (Zwischenstand des Formulars). */
  wert: FahrzeugAngabe;
  /** Neue Angabe, mit dem Katalogeintrag, wenn eine Reihe gewählt oder erkannt wurde. */
  onAenderung: (angabe: FahrzeugAngabe, eintrag: KatalogEintrag | null) => void;
  suchLabel?: string;
  suchHinweis?: string;
  markeLabel?: string;
  modellLabel?: string;
  /** Motorisierung und Typschlüssel aus KBA FZ 2.2 anbieten (nur Pkw; Standard: an). */
  mitMotorisierung?: boolean;
  /**
   * Freie Felder im Wähler selbst (etwa bei der Einsendung, wo es keine eigenen gibt). Ohne sie stehen die
   * freien Felder beim Aufrufer als `children` zwischen den Listen und Generation oder Motorisierung.
   */
  freieFelder?: { marke: string; modell: string; baujahr: string } | null;
  /** Laufendes Jahr vom Server (Baujahrliste der freien Felder). */
  jahr?: number;
  /** Kennung einer Reihe aus der Adresse (`?reihe=`); erst nach dem Laden des Katalogs geprüft, sonst übergangen. */
  vorbelegungReihe?: string;
  /** Satz unter den Listen, wohin die eigene Angabe gehört. */
  freiHinweis?: string;
  /** Ausweg unter Suche und Listen, etwa der Block „Fahrzeug nicht gefunden?“ mit Telefon. */
  ausweg?: ReactNode;
  /** Pkw ohne guten Treffer: auch unter den Krafträdern suchen und in die Motorradanfrage verweisen (Standard: an). */
  kraftradVerweis?: boolean;
  mitQuelle?: boolean;
  className?: string;
  children?: ReactNode;
}

/**
 * Fahrzeugwähler für Pkw und Krafträder (A-119): Suche mit „Alle Treffer zeigen“, Listen mit Untermarken und
 * dem Ausweg „Nicht in der Liste“, Generation, bei Pkw Motorisierung, Quellenvermerk. Der Katalog kommt beim
 * Einblenden (A-047), nie mit der Seite. Wer Marke und Modell selbst genau so einträgt, wie sie in der Liste
 * stehen, bekommt die Reihe zugeordnet; jede eigene Änderung löst die Zuordnung (der Aufrufer leert dann
 * `reiheId`).
 */
export function FahrzeugWaehler({
  klasse,
  wert,
  onAenderung,
  suchLabel,
  suchHinweis,
  markeLabel,
  modellLabel,
  mitMotorisierung = true,
  freieFelder = null,
  jahr,
  vorbelegungReihe,
  freiHinweis,
  ausweg,
  kraftradVerweis = true,
  mitQuelle = true,
  className,
  children,
}: FahrzeugWaehlerProps) {
  const texte = TEXTE[klasse];
  const { status, katalog, laden } = useKatalog(KATALOG_ADRESSE[klasse]);
  useEffect(() => {
    laden();
  }, [laden]);
  const bereit = status === 'bereit';
  const jetzt = jahr ?? new Date().getFullYear();

  const marken = useMemo(() => markenListe(katalog, klasse), [katalog, klasse]);
  const reiheNachId = useMemo(() => (wert.reiheId ? (katalog.find((e) => e.id === wert.reiheId) ?? null) : null), [katalog, wert.reiheId]);
  /** Marke der Liste: die eingetragene, wenn es sie gibt (ohne Rücksicht auf Groß- und Kleinschreibung), sonst die der Reihe. */
  const listenMarke = useMemo(() => {
    const eingetragen = normalisiere(wert.marke);
    return (eingetragen && marken.find((m) => normalisiere(m) === eingetragen)) || reiheNachId?.marke || '';
  }, [marken, wert.marke, reiheNachId]);
  /** Genau so eingetragen, wie die Reihe in der Liste der Marke steht (auch unter der Stammmarke). */
  const erkannt = useMemo(() => {
    if (reiheNachId || !listenMarke || !wert.reihe.trim()) return null;
    const gesucht = normalisiere(wert.reihe);
    const { eigene, stamm } = reihenFuerListe(katalog, listenMarke, klasse);
    return eigene.find((e) => normalisiere(e.reihe) === gesucht) ?? stamm?.reihen.find((e) => normalisiere(e.reihe) === gesucht) ?? null;
  }, [reiheNachId, listenMarke, wert.reihe, katalog, klasse]);
  const reihe = reiheNachId ?? erkannt;

  // Eingetragene Reihe zuordnen, damit Kennung, Generation und Motorisierung mitgehen.
  useEffect(() => {
    if (!bereit || wert.frei || wert.reiheId || !erkannt) return;
    onAenderung({ ...wert, reiheId: erkannt.id }, erkannt);
  }, [bereit, wert, erkannt, onAenderung]);

  /* ---------- Vorbelegung aus der Adresse (?reihe=) ----------------------- */
  const vorEintrag = useMemo(
    () => (vorbelegungReihe && bereit ? (katalog.find((e) => e.id === vorbelegungReihe && (e.klasse ?? 'pkw') === klasse) ?? null) : null),
    [vorbelegungReihe, bereit, katalog, klasse],
  );
  const leer = !wert.marke.trim() && !wert.reihe.trim() && !wert.reiheId;
  // Einmal übernommen (von selbst oder per Knopf) oder abgelehnt, fragt der Wähler nicht mehr.
  const [vorbelegungErledigt, setVorbelegungErledigt] = useState(false);
  if (!vorbelegungErledigt && vorEintrag && wert.reiheId === vorEintrag.id) setVorbelegungErledigt(true);
  // Noch nichts eingetragen: die Reihe aus der Adresse übernehmen.
  useEffect(() => {
    if (vorbelegungErledigt || !vorEintrag || !leer) return;
    onAenderung(angabeAusReihe(vorEintrag, { baujahr: wert.baujahr }), vorEintrag);
  }, [vorbelegungErledigt, vorEintrag, leer, wert.baujahr, onAenderung]);
  // Schon ein anderes Fahrzeug eingetragen (Zwischenstand): fragen, nicht still überschreiben.
  const vorbelegungAnbieten = vorEintrag && !leer && !vorbelegungErledigt && wert.reiheId !== vorEintrag.id ? vorEintrag : null;

  /* ---------- Änderungen -------------------------------------------------- */
  function reiheGewaehlt(eintrag: KatalogEintrag, marke?: string) {
    onAenderung(angabeAusReihe(eintrag, { marke, baujahr: wert.baujahr }), eintrag);
  }
  function markeGewaehlt(marke: string) {
    if (marke === listenMarke && marke === wert.marke) return;
    onAenderung({ ...angabeOhneReihe(wert), marke: marke.slice(0, ANGABE_GRENZEN.marke), reihe: '', frei: false }, null);
  }
  function modellGewaehlt(eintrag: KatalogEintrag | null) {
    if (eintrag) reiheGewaehlt(eintrag, listenMarke || eintrag.marke);
    else onAenderung({ ...angabeOhneReihe(wert), reihe: '' }, null);
  }
  function freiGewaehlt() {
    onAenderung({ ...angabeOhneReihe(wert), frei: true }, null);
  }
  function freiesFeld(feld: 'marke' | 'reihe', text: string) {
    onAenderung({ ...angabeOhneReihe(wert), [feld]: text }, null);
  }

  /* ---------- Jahre der freien Felder ------------------------------------ */
  const generationGewaehlt = reihe?.generationen?.find((g) => g.bezeichnung === wert.generation) ?? null;
  const jahre = useMemo(() => {
    const { von, bis } = reihe ? jahreFuerReihe(reihe, jetzt) : { von: ERSTES_BAUJAHR, bis: jetzt };
    return jahreZurAuswahl(von, bis, generationGewaehlt);
  }, [reihe, jetzt, generationGewaehlt]);

  const motorisierung = klasse === 'pkw' && mitMotorisierung;

  return (
    <div data-block="fahrzeug-waehler" className={cn('grid gap-5 sm:grid-cols-2', className)}>
      <WaehlerSuche
        klasse={klasse}
        katalog={katalog}
        status={status}
        laden={laden}
        label={suchLabel ?? texte.suche}
        hinweis={suchHinweis ?? texte.suchHinweis}
        kraftradVerweis={klasse === 'pkw' && kraftradVerweis}
        onWahl={(eintrag) => reiheGewaehlt(eintrag)}
      />

      {vorbelegungAnbieten && (
        <div className="rounded-karte border border-border bg-surface p-4 sm:col-span-2" role="status">
          <p className="text-body font-semibold text-foreground">
            Fahrzeug aus dem Link: {vorbelegungAnbieten.marke} {vorbelegungAnbieten.reihe}
          </p>
          <p className="mt-1 text-small text-foreground-muted">Bisher eingetragen: {[wert.marke, wert.reihe].filter((w) => w.trim()).join(' ')}.</p>
          <div className="mt-3 flex flex-col gap-3 sm:flex-row">
            <Button
              type="button"
              onClick={() => {
                setVorbelegungErledigt(true);
                reiheGewaehlt(vorbelegungAnbieten);
              }}
            >
              Fahrzeug aus dem Link übernehmen
            </Button>
            <Button type="button" variant="outline" onClick={() => setVorbelegungErledigt(true)}>
              Bisherige Angaben behalten
            </Button>
          </div>
        </div>
      )}

      <div className="space-y-3 rounded-karte bg-surface-muted p-5 sm:col-span-2 sm:p-6">
        <p className="text-caption font-semibold text-foreground-muted">Oder aus der Liste wählen</p>
        <MarkeModellAuswahl
          klasse={klasse}
          katalog={katalog}
          status={status}
          laden={laden}
          marke={listenMarke}
          reiheId={reihe?.id ?? ''}
          onMarke={markeGewaehlt}
          onReihe={modellGewaehlt}
          onFrei={freiGewaehlt}
          frei={wert.frei}
          modellMitMarkeLeeren={false}
          markeLabel={markeLabel ?? texte.marke}
          modellLabel={modellLabel ?? texte.modell}
        />
        <p className="text-small text-foreground-muted" aria-live="polite">
          {wert.frei
            ? (freiHinweis ?? 'Tragen Sie Ihr Fahrzeug bitte selbst ein.')
            : reihe
              ? `Gewählt: ${wert.marke || reihe.marke} ${reihe.reihe}. Sie können die Angaben unten noch ändern.`
              : (freiHinweis ?? 'Nicht in der Liste? Tragen Sie Ihr Fahrzeug selbst ein.')}
        </p>
      </div>

      {ausweg && <div className="sm:col-span-2">{ausweg}</div>}

      {children}

      {freieFelder && (
        <>
          <Field label={freieFelder.marke} className="sm:col-span-2">
            {({ id, describedBy }) => (
              <TextInput id={id} aria-describedby={describedBy} autoComplete="off" maxLength={ANGABE_GRENZEN.marke} value={wert.marke} onChange={(e) => freiesFeld('marke', e.target.value)} />
            )}
          </Field>
          <Field label={freieFelder.modell} className="sm:col-span-2">
            {({ id, describedBy }) => (
              <TextInput id={id} aria-describedby={describedBy} autoComplete="off" maxLength={ANGABE_GRENZEN.reihe} value={wert.reihe} onChange={(e) => freiesFeld('reihe', e.target.value)} />
            )}
          </Field>
          <Field label={freieFelder.baujahr}>
            {({ id, describedBy }) => (
              <Select id={id} aria-describedby={describedBy} value={wert.baujahr} onChange={(e) => onAenderung({ ...wert, baujahr: e.target.value }, reihe)}>
                <option value="">Weiß ich nicht</option>
                {/* Ein früher gewähltes Jahr außerhalb der Liste bleibt sichtbar. */}
                {wert.baujahr && !jahre.includes(Number(wert.baujahr)) && <option value={wert.baujahr}>{wert.baujahr}</option>}
                {jahre.map((j) => (
                  <option key={j} value={String(j)}>
                    {j}
                  </option>
                ))}
              </Select>
            )}
          </Field>
        </>
      )}

      {reihe?.generationen && reihe.generationen.length > 0 ? (
        <Field label="Generation (freiwillig)" hint="Quelle der Generationen: Wikidata (CC0).">
          {({ id, describedBy }) => (
            <Select
              id={id}
              aria-describedby={describedBy}
              value={wert.generation}
              onChange={(e) => onAenderung({ ...wert, reiheId: reihe.id, generation: e.target.value }, reihe)}
            >
              <option value="">Weiß ich nicht</option>
              {(reihe.generationen ?? []).map((g) => (
                <option key={g.bezeichnung} value={g.bezeichnung}>
                  {generationText(g)}
                </option>
              ))}
            </Select>
          )}
        </Field>
      ) : null}

      {motorisierung && (
        <div className="sm:col-span-2">
          <MotorisierungAuswahl
            key={reihe?.id ?? 'ohne-reihe'}
            reiheId={reihe?.id ?? null}
            wahl={{ motor: wert.motor, typschluessel: wert.typschluessel, angabe: wert.motorisierung }}
            onWahl={(w) =>
              onAenderung({ ...wert, ...(reihe ? { reiheId: reihe.id } : {}), motor: w.motor, typschluessel: w.typschluessel, motorisierung: w.angabe }, reihe)
            }
          />
        </div>
      )}

      {mitQuelle && <p className="text-caption text-foreground-muted sm:col-span-2">{texte.quelle}</p>}
    </div>
  );
}

/* ---------- Suche ----------------------------------------------------------- */

/** Suche des Wählers: sechs Treffer, auf Wunsch alle; ein Treffer füllt die Angabe. */
function WaehlerSuche({
  klasse,
  katalog,
  status,
  laden,
  label,
  hinweis,
  kraftradVerweis,
  onWahl,
}: {
  klasse: FahrzeugKlasse;
  katalog: KatalogEintrag[];
  status: ReturnType<typeof useKatalog>['status'];
  laden: () => void;
  label: string;
  hinweis: string;
  kraftradVerweis: boolean;
  onWahl: (eintrag: KatalogEintrag) => void;
}) {
  const [text, setText] = useState('');
  const [alle, setAlle] = useState(false);
  const liste = useRef<HTMLUListElement>(null);
  const suche = text.trim();
  const roh = useMemo(() => (suche.length >= 2 ? sucheFahrzeuge(suche, katalog, { hoechstens: TREFFER_HOECHSTENS, klasse }) : []), [suche, katalog, klasse]);
  const treffer = alle ? roh : roh.slice(0, TREFFER_ZUERST);
  const schwach = status === 'bereit' && suche.length >= 2 && trefferSchwach(suche, roh);

  // Neue Treffer ins Bild holen: Auf dem Telefon läge die Liste sonst unter der festen Leiste des Ablaufs.
  const anzahl = treffer.length;
  useEffect(() => {
    if (anzahl > 0) liste.current?.scrollIntoView?.({ block: 'nearest', behavior: scrollVerhalten() });
  }, [anzahl]);

  return (
    <div className="space-y-3 sm:col-span-2">
      <Field label={label} hint={hinweis}>
        {({ id, describedBy }) => (
          <TextInput
            id={id}
            aria-describedby={describedBy}
            type="search"
            value={text}
            onFocus={laden}
            onChange={(event) => {
              setText(event.target.value);
              setAlle(false);
              laden();
            }}
            autoComplete="off"
            enterKeyHint="search"
          />
        )}
      </Field>

      <p aria-live="polite" className="sr-only">
        {suche.length >= 2 && status === 'bereit' ? `${roh.length} Treffer` : ''}
      </p>
      {suche.length >= 2 && status === 'laedt' && <p className="text-small text-foreground-muted">Fahrzeugliste wird geladen.</p>}
      {status === 'fehler' && (
        <p className="text-small text-foreground-muted" role="status">
          Die Fahrzeugliste ist gerade nicht erreichbar. Tragen Sie Ihr Fahrzeug bitte selbst ein.{' '}
          <button type="button" onClick={laden} className="font-semibold text-accent hover:underline">
            Erneut versuchen
          </button>
        </p>
      )}

      {treffer.length > 0 && (
        <ul ref={liste} className="scroll-mb-48 divide-y divide-border rounded-feld border border-border bg-surface" aria-label="Treffer">
          {treffer.map(({ reihe: eintrag }) => (
            <li key={eintrag.id}>
              <button
                type="button"
                onClick={() => {
                  onWahl(eintrag);
                  setText('');
                  setAlle(false);
                }}
                className="flex min-h-touch w-full items-center px-4 py-3 text-left text-body font-semibold text-foreground transition-colors duration-quick hover:bg-surface-muted"
              >
                {eintrag.marke} {eintrag.reihe}
              </button>
            </li>
          ))}
        </ul>
      )}
      {!alle && roh.length > TREFFER_ZUERST && (
        <button type="button" onClick={() => setAlle(true)} className="min-h-touch font-semibold text-accent hover:underline">
          Alle {roh.length} Treffer zeigen
        </button>
      )}
      {suche.length >= 2 && status === 'bereit' && roh.length === 0 && (
        <p className="text-small text-foreground-muted">Kein Treffer für „{suche}“. Wählen Sie „Nicht in der Liste, selbst eintragen“ und tragen Sie Ihr Fahrzeug ein.</p>
      )}
      {kraftradVerweis && <KraftradVerweis suche={suche} aktiv={schwach} />}
    </div>
  );
}
