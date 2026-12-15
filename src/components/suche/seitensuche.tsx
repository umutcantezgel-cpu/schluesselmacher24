'use client';

import Image from 'next/image';
import { useEffect, useId, useMemo, useState, type KeyboardEvent, type ReactNode } from 'react';

import { GlyphDokument } from '@/components/visual/glyphen/dokument';
import { GlyphFahrzeug } from '@/components/visual/glyphen/fahrzeug';
import { GlyphHakenKreis } from '@/components/visual/glyphen/haken-kreis';
import { GlyphHilfe } from '@/components/visual/glyphen/hilfe';
import { GlyphPaket } from '@/components/visual/glyphen/paket';
import { GlyphSchluessel } from '@/components/visual/glyphen/schluessel';
import { GlyphSortiment } from '@/components/visual/glyphen/sortiment';
import { GlyphSuche } from '@/components/visual/glyphen/suche';
import { GlyphUhr } from '@/components/visual/glyphen/uhr';
import { GlyphVerbot } from '@/components/visual/glyphen/verbot';
import { GlyphWerkzeug } from '@/components/visual/glyphen/werkzeug';
import { motionStyle } from '@/components/visual/motion/motion-style';
import { VERFUEGBARKEIT_LABEL } from '@/lib/data/shop';
import { cn } from '@/lib/cn';
import type { SucheEintrag, SucheGruppe, SucheTyp } from '@/lib/suche';
import type { KatalogEintrag } from '@/components/autoschluessel/fahrzeug-ziel';
import type { Verfuegbarkeit } from '@/lib/types';

/**
 * Seitensuche mit Vorschlägen (Paket S1, Fusionslauf F2; Paket P8, A-110). Ohne JavaScript ist es ein Formular an
 * `/suche`. Mit JavaScript: Vorschläge ab zwei Zeichen (120 ms Verzögerung), Combobox nach WAI-ARIA 1.2.
 * Jeder Vorschlag hat eine Miniatur (echtes Foto oder Glyphe je Typ), den Titel mit markiertem Treffer, das Typ-Label
 * und bei Artikeln das Verfügbarkeitswort. Preise stehen nie in den Vorschlägen (R9).
 * Fahrzeuge (FZ-28, A-119): Marken- und Modellseiten stehen im Index; Reihen aus dem Fahrzeugkatalog (Pkw und Kraftrad)
 * lädt das Feld erst ab zwei getippten Zeichen nach und zeigt höchstens vier Fahrzeuge.
 * Varianten: `kopf` (Desktop im Kopf), `mobil` (Suchzeile unter dem mobilen Kopf), `menue` (oben im Menü).
 */
export interface SeitensucheProps {
  variante: 'kopf' | 'mobil' | 'menue';
  /** Vorbelegung des Feldes, etwa der Suchbegriff auf der Ergebnisseite (A-111, Folgepaket). */
  startwert?: string;
  className?: string;
}

type SucheModul = typeof import('@/lib/suche');
type FahrzeugModul = typeof import('@/lib/suche/fahrzeuge');

type GlyphenBauteil = typeof GlyphSchluessel;

/** Glyphe je Typ, wenn kein Foto vorliegt (A-110, P8). */
const TYP_GLYPHE: Record<SucheTyp, GlyphenBauteil> = {
  Artikel: GlyphPaket,
  'Schlüssel nach Code': GlyphSchluessel,
  Kategorie: GlyphSortiment,
  Leistung: GlyphWerkzeug,
  Ratgeber: GlyphDokument,
  Fahrzeug: GlyphFahrzeug,
};

/** Glyphe je Verfügbarkeit: Das Wort steht immer dabei, Farbe trägt nie allein (A-110, P8). */
const VERFUEGBAR_GLYPHE: Record<Verfuegbarkeit, GlyphenBauteil> = {
  lieferbar: GlyphHakenKreis,
  'auf-anfrage': GlyphUhr,
  'nicht-lieferbar': GlyphVerbot,
};

/** Nächster markierter Vorschlag nach Pfeiltaste; `-1` ist keiner. Ohne Vorschläge bleibt es bei `-1`. */
export function naechsterAktiv(aktiv: number, anzahl: number, taste: string): number {
  if (anzahl === 0) return -1;
  if (taste === 'ArrowDown') return aktiv >= anzahl - 1 ? 0 : aktiv + 1;
  if (taste === 'ArrowUp') return aktiv <= 0 ? anzahl - 1 : aktiv - 1;
  return aktiv;
}

/** Was Escape tut: erst die Liste schließen, dann die Eingabe leeren. */
export function escapeAktion(offen: boolean, eingabe: string): 'schliessen' | 'leeren' | 'nichts' {
  if (offen) return 'schliessen';
  return eingabe !== '' ? 'leeren' : 'nichts';
}

/** Meldung für Hilfstechnik (aria-live); leer, solange keine Liste offen ist. */
export function statusMeldung(offen: boolean, bereit: boolean, anzahl: number, eingabe: string): string {
  if (!offen || eingabe.trim().length < 2) return '';
  if (!bereit) return 'Vorschläge werden geladen.';
  if (anzahl === 1) return '1 Vorschlag';
  if (anzahl > 1) return `${anzahl} Vorschläge`;
  return `Keine Vorschläge für „${eingabe.trim()}“. Drücken Sie Enter für alle Ergebnisse oder rufen Sie uns an.`;
}

export interface VorschlagInhaltProps {
  treffer: SucheEintrag;
  /** Titel in Abschnitten; die Treffer der Eingabe sind markiert (`markiere`). */
  teile: Array<{ text: string; treffer: boolean }>;
}

/**
 * Inhalt einer Vorschlagszeile (A-110, P8): Miniatur 40 × 40 px, Titel mit fett markiertem Treffer, darunter klein
 * Typ-Label, Hinweis und bei Artikeln das Verfügbarkeitswort mit Glyphe. Keine Preise.
 */
export function VorschlagInhalt({ treffer, teile }: VorschlagInhaltProps) {
  const Glyphe = (treffer.typ && TYP_GLYPHE[treffer.typ]) || GlyphHilfe;
  const VerfGlyphe = treffer.verfuegbarkeit ? VERFUEGBAR_GLYPHE[treffer.verfuegbarkeit] : undefined;

  const angaben: ReactNode[] = [];
  if (treffer.typ) angaben.push(<span key="typ">{treffer.typ}</span>);
  if (treffer.hinweis) angaben.push(<span key="hinweis">{treffer.hinweis}</span>);
  if (treffer.verfuegbarkeit && VerfGlyphe) {
    angaben.push(
      <span key="verfuegbarkeit" className="inline-flex items-center gap-1">
        <VerfGlyphe size={14} aria-hidden="true" className="shrink-0" />
        {VERFUEGBARKEIT_LABEL[treffer.verfuegbarkeit]}
      </span>,
    );
  }

  return (
    <>
      <span
        aria-hidden="true"
        className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-knopf bg-surface-muted text-foreground-muted"
      >
        {treffer.bildUrl ? (
          <Image src={treffer.bildUrl} alt="" width={40} height={40} sizes="40px" className="size-10 object-cover" />
        ) : (
          <Glyphe size={24} />
        )}
      </span>
      <span className="min-w-0">
        <span className="block text-body text-foreground">
          {teile.map((teil, k) =>
            teil.treffer ? (
              <strong key={k} className="font-bold">
                {teil.text}
              </strong>
            ) : (
              <span key={k}>{teil.text}</span>
            ),
          )}
        </span>
        {angaben.length > 0 && (
          <span className="mt-0.5 flex flex-wrap items-center gap-x-2 text-caption text-foreground-muted">
            {angaben.map((angabe, k) => (
              <span key={k} className="inline-flex items-center gap-2">
                {k > 0 && (
                  <span aria-hidden="true" className="text-foreground-subtle">
                    ·
                  </span>
                )}
                {angabe}
              </span>
            ))}
          </span>
        )}
      </span>
    </>
  );
}

export function Seitensuche({ variante, startwert = '', className }: SeitensucheProps) {
  const basis = useId();
  const feldId = `${basis}-feld`;
  const listeId = `${basis}-liste`;
  const optionId = (i: number) => `${basis}-vorschlag-${i}`;

  const [eingabe, setEingabe] = useState(startwert);
  const [verzoegert, setVerzoegert] = useState(startwert);
  const [offen, setOffen] = useState(false);
  const [aktiv, setAktiv] = useState(-1);
  const [modul, setModul] = useState<SucheModul | null>(null);
  const [index, setIndex] = useState<SucheEintrag[] | null>(null);
  const [angefragt, setAngefragt] = useState(false);
  const [fahrzeugModul, setFahrzeugModul] = useState<FahrzeugModul | null>(null);
  const [kataloge, setKataloge] = useState<KatalogEintrag[] | null>(null);
  const [fahrzeugeAngefragt, setFahrzeugeAngefragt] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setVerzoegert(eingabe), 120);
    return () => window.clearTimeout(timer);
  }, [eingabe]);

  /** Der Index lädt erst beim ersten Fokus oder Tippen nach (dynamischer Import). */
  function ladeVorschlaege() {
    if (angefragt) return;
    setAngefragt(true);
    import('@/lib/suche')
      .then(async (m) => {
        const daten = await m.ladeIndex();
        setIndex(daten);
        setModul(m);
      })
      .catch(() => setAngefragt(false));
  }

  /** Der Fahrzeugkatalog lädt erst ab zwei getippten Zeichen nach (FZ-28); ohne ihn bleiben die übrigen Vorschläge. */
  function ladeFahrzeuge() {
    if (fahrzeugeAngefragt) return;
    setFahrzeugeAngefragt(true);
    import('@/lib/suche/fahrzeuge')
      .then(async (m) => {
        const daten = await m.ladeFahrzeugKataloge();
        setKataloge(daten);
        setFahrzeugModul(m);
      })
      .catch(() => setFahrzeugeAngefragt(false));
  }

  // Zuordnung der Katalogmarken zum Bestand einmal je Laden, nicht je Tastendruck.
  const fahrzeugQuelle = useMemo(
    () =>
      fahrzeugModul && kataloge && index
        ? fahrzeugModul.fahrzeugQuelle(kataloge, fahrzeugModul.zielMarkenAusIndex(index), {
            kraftrad: fahrzeugModul.kraftradImIndex(index),
          })
        : null,
    [fahrzeugModul, kataloge, index],
  );

  const { gruppen, alle }: { gruppen: SucheGruppe[]; alle: SucheEintrag[] } = useMemo(() => {
    if (!modul || !index) return { gruppen: [], alle: [] };
    const fahrzeuge = fahrzeugModul && fahrzeugQuelle ? fahrzeugModul.fahrzeugTreffer(verzoegert, fahrzeugQuelle, modul.FAHRZEUG_GRENZE) : [];
    const ergebnis = modul.sucheGruppen(index, verzoegert, modul.VORSCHLAG_GRENZE, true, fahrzeuge);
    return { gruppen: ergebnis, alle: ergebnis.flatMap((g) => g.treffer) };
  }, [modul, index, verzoegert, fahrzeugModul, fahrzeugQuelle]);

  const listeOffen = offen && eingabe.trim().length >= 2;
  const markierterEintrag = listeOffen && aktiv >= 0 ? alle[aktiv] : undefined;

  function taste(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      if (alle.length === 0) return;
      e.preventDefault();
      setOffen(true);
      setAktiv(naechsterAktiv(aktiv, alle.length, e.key));
      return;
    }
    if (e.key === 'Escape') {
      const aktion = escapeAktion(offen, eingabe);
      if (aktion === 'nichts') return;
      e.preventDefault();
      setAktiv(-1);
      if (aktion === 'schliessen') {
        setOffen(false);
      } else {
        setEingabe('');
        setVerzoegert('');
      }
      return;
    }
    if (e.key === 'Enter' && markierterEintrag) {
      // Enter öffnet den markierten Vorschlag; ohne Markierung sendet das Formular die Suche.
      e.preventDefault();
      window.location.assign(markierterEintrag.href);
    }
  }

  const segmente = (titel: string) => (modul ? modul.markiere(titel, verzoegert) : [{ text: titel, treffer: false }]);

  return (
    <form
      role="search"
      action="/suche"
      method="get"
      className={cn('relative w-full', variante === 'kopf' && 'max-w-[560px]', className)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setOffen(false);
          setAktiv(-1);
        }
      }}
    >
      <label htmlFor={feldId} className="sr-only">
        Website durchsuchen
      </label>
      <input
        id={feldId}
        type="search"
        name="q"
        role="combobox"
        value={eingabe}
        onChange={(e) => {
          setEingabe(e.target.value);
          setOffen(true);
          setAktiv(-1);
          ladeVorschlaege();
          if (e.target.value.trim().length >= 2) ladeFahrzeuge();
        }}
        onFocus={ladeVorschlaege}
        onKeyDown={taste}
        aria-expanded={listeOffen}
        aria-controls={listeId}
        aria-autocomplete="list"
        aria-activedescendant={markierterEintrag ? optionId(aktiv) : undefined}
        autoComplete="off"
        spellCheck={false}
        enterKeyHint="search"
        // Am Telefon passt der lange Platzhalter nicht ins Feld und endete in „oder L…“; die kurze Fassung passt ab 360 px (A-177).
        placeholder={variante === 'kopf' ? 'Produkt, Schlüsselcode oder Leistung suchen' : 'Produkt, Code oder Leistung'}
        className={cn(
          // Schmale Felder kürzen den Platzhalter mit Auslassungszeichen statt ihn hart abzuschneiden (A-111, Folgepaket).
          'w-full text-ellipsis rounded-feld border border-input bg-surface text-foreground placeholder:text-foreground-subtle zeiger:hover:border-foreground-muted focus-visible:border-ring',
          'transition-[border-color,box-shadow] duration-quick ease-standard',
          variante === 'kopf' ? 'h-14 pl-5 pr-14 text-[1.125rem]' : 'h-12 pl-12 pr-4 text-eingabe',
        )}
      />
      <button
        type="submit"
        aria-label="Suchen"
        className={cn(
          'absolute top-1/2 inline-flex -translate-y-1/2 items-center justify-center rounded-knopf text-foreground',
          variante === 'kopf' ? 'right-1 h-12 w-12' : 'left-0.5 h-11 w-11',
        )}
      >
        <GlyphSuche size={24} aria-hidden="true" />
      </button>

      <p aria-live="polite" className="sr-only">
        {statusMeldung(offen, modul !== null, alle.length, verzoegert)}
      </p>

      <div
        className={cn(
          'sm24-aufklappen absolute left-0 right-0 top-full z-overlay mt-2 max-h-[70vh] overflow-y-auto rounded-feld border border-border bg-surface py-1 shadow-overlay',
          !listeOffen && 'hidden',
        )}
      >
        {listeOffen && !modul && <p className="px-4 py-3 text-small text-foreground-muted">Vorschläge werden geladen.</p>}
        {listeOffen && modul && alle.length === 0 && verzoegert.trim().length >= 2 && (
          <p className="px-4 py-3 text-small text-foreground-muted">
            Keine Vorschläge für „{verzoegert.trim()}“. Drücken Sie Enter für alle Ergebnisse oder rufen Sie uns an.
          </p>
        )}
        <div id={listeId} role="listbox" aria-label="Vorschläge">
          {gruppen.map((gruppe) => (
            <div key={gruppe.bereich} role="group" aria-label={gruppe.bereich}>
              <p className="px-4 pb-1 pt-3 text-caption text-foreground-muted">{gruppe.bereich}</p>
              {gruppe.treffer.map((treffer) => {
                const i = alle.indexOf(treffer);
                const istAktiv = listeOffen && i === aktiv;
                return (
                  <a
                    key={optionId(i)}
                    id={optionId(i)}
                    role="option"
                    aria-selected={istAktiv}
                    href={treffer.href}
                    style={motionStyle(Math.min(i, 10) * 0.025, 0.24)}
                    className={cn(
                      'sm24-option-ein mx-1 flex min-h-12 items-center gap-3 rounded-knopf px-3 py-2 text-foreground no-underline',
                      istAktiv ? 'bg-surface-muted' : 'zeiger:hover:bg-surface-muted',
                    )}
                  >
                    <VorschlagInhalt treffer={treffer} teile={segmente(treffer.titel)} />
                  </a>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </form>
  );
}
