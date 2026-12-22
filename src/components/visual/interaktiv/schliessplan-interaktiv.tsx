'use client';

import { useId, useMemo, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';

import { SchliessplanGrafik, schliessplanSchluessel } from '@/components/visual/generators/schliessplan';
import { GlyphHaken } from '@/components/visual/glyphen/haken';
import { cn } from '@/lib/cn';

import { alleTueren, legende, naechsterIndex, schliessBeschreibung, tuerBeschreibung, tuerName } from './auswahl';

export type SchliessSystem = 'gleichschliessung' | 'zentral' | 'haupt' | 'generalhaupt';

const SYSTEM_NAMEN: Record<SchliessSystem, string> = {
  gleichschliessung: 'Gleichschließung',
  zentral: 'Zentralschlossanlage',
  haupt: 'Hauptschlüsselanlage',
  generalhaupt: 'Generalhauptschlüsselanlage',
};

/* Reiter der Systeme: volle Bezeichnung. Mobil als Leiste mit Anschnitt, zwei Systeme untereinander; ab sm zwei Spalten. */
const segment =
  'inline-flex min-h-touch shrink-0 snap-start items-center justify-center whitespace-nowrap rounded-md border px-3 text-small font-semibold transition-colors duration-quick ease-standard';
/* Wählknöpfe für Schlüssel und Tür: inhaltsbreit, Kürzel in Mono, rechteckig (K-005). */
const chip =
  'inline-flex min-h-touch min-w-touch items-center justify-center rounded-md border px-3 font-mono text-small font-semibold tabular-nums transition-colors duration-quick ease-standard';
const chipAn = 'border-area bg-area-soft text-area-strong';
const chipAus = 'border-border-strong bg-surface text-foreground-muted hover:border-area hover:text-foreground';

/** Ein Schlüssel oder eine Tür im Plan. */
interface Auswahl {
  art: 'schluessel' | 'tuer';
  kennung: string;
}

/** Reiterinhalt eines Systems unter dem Plan: Texte, keine Funktionen (reine Daten vom Server). */
export interface SchliessDetail {
  /** Name mit Abkürzung in Klammern, etwa „Hauptschlüsselanlage (HS)“. */
  name: string;
  /** Name auf dem Reiterknopf ohne Abkürzung; gepflegt im Admin (FA-INHALT-06), sonst der feste Name. */
  reiterName?: string;
  beschreibung: string;
  /** Kurze Merkpunkte mit Haken. */
  haken: string[];
  geeignetFuer: string;
  /** Erklärung hinter dem Info-Symbol, vom Server gerendert. */
  infoTip?: ReactNode;
}

export interface SchliessplanInteraktivProps {
  /** Wählbare Systeme; bei einem Eintrag entfällt die Auswahl. */
  systeme?: SchliessSystem[];
  /** System beim Laden. */
  anfang?: SchliessSystem;
  /** Zahl der Türen (bei Zentralschlossanlagen: Wohnungstüren), 2–8. */
  tueren?: number;
  /** Hauptgruppen bei Generalhauptschlüsselanlagen, 1–4. */
  gruppen?: number;
  /**
   * Reiterinhalt je System (ab B-14 der Schließanlagen): Beschreibung, Merkpunkte und
   * Eignung erscheinen unter dem Plan. Ohne Eintrag bleibt der Bereich leer.
   */
  details?: Partial<Record<SchliessSystem, SchliessDetail>>;
  className?: string;
}

/**
 * Großer Moment der Schließanlagen (B-14): Wer einen Schlüssel wählt, sieht alle
 * Türen, die er schließt; wer eine Tür wählt, sieht alle Schlüssel, die sie
 * öffnen. Dieselbe Aussage steht als Text für Screenreader in einer Live-Region.
 * Mit der Maus genügt das Zeigen (Vorschau), Tippen und Tastatur wählen fest (REQ-41).
 */
export function SchliessplanInteraktiv({
  systeme = ['gleichschliessung', 'zentral', 'haupt', 'generalhaupt'],
  anfang = 'haupt',
  tueren = 4,
  gruppen = 2,
  details,
  className,
}: SchliessplanInteraktivProps) {
  const id = useId();
  const [system, setSystem] = useState<SchliessSystem>(systeme.includes(anfang) ? anfang : systeme[0]);
  const [gewaehlt, setGewaehlt] = useState<Auswahl | null>(null);
  const [vorschau, setVorschau] = useState<Auswahl | null>(null);
  const auswahl = vorschau ?? gewaehlt;

  const basis = useMemo(() => ({ system, tueren, gruppen }), [system, tueren, gruppen]);
  const schluessel = useMemo(() => schliessplanSchluessel(basis), [basis]);
  const tuerListe = useMemo(() => alleTueren(schluessel), [schluessel]);
  const abkuerzungen = legende(schluessel);

  /* Türnummern stehen im Plan (für beide Fassungen). */
  const params = {
    ...basis,
    nummern: true,
    ...(auswahl?.art === 'schluessel' ? { markiert: auswahl.kennung } : {}),
    ...(auswahl?.art === 'tuer' ? { tuer: auswahl.kennung } : {}),
  };

  const gewaehlterSchluessel = auswahl?.art === 'schluessel' ? schluessel.find((s) => s.kennung === auswahl.kennung) : undefined;
  const ansage = gewaehlterSchluessel
    ? schliessBeschreibung(gewaehlterSchluessel)
    : auswahl?.art === 'tuer'
      ? tuerBeschreibung(schluessel, auswahl.kennung)
      : 'Wählen Sie einen Schlüssel oder eine Tür.';

  const detail = details?.[system];
  const mehrere = systeme.length > 1;

  const systemWaehlen = (neu: SchliessSystem) => {
    setSystem(neu);
    setGewaehlt(null);
    setVorschau(null);
  };

  const systemTaste = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const ziel = naechsterIndex(index, event.key, systeme.length);
    if (ziel === null) return;
    event.preventDefault();
    systemWaehlen(systeme[ziel]);
    document.getElementById(`${id}-system-${systeme[ziel]}`)?.focus();
  };

  /* Wählknöpfe sind inhaltsbreit und bleiben in einer Reihe mit Umbruch; kein Raster, kein Einzelchip-Zwang. */
  const wahlChip = (ziel: Auswahl, text: string) => {
    const an = gewaehlt?.art === ziel.art && gewaehlt.kennung === ziel.kennung;
    return (
      <button
        key={ziel.kennung}
        type="button"
        aria-pressed={an}
        onClick={() => setGewaehlt(an ? null : ziel)}
        onPointerEnter={(event: PointerEvent) => event.pointerType === 'mouse' && setVorschau(ziel)}
        onPointerLeave={() => setVorschau(null)}
        className={cn(chip, 'sm24-bestaetigen relative', an ? chipAn : chipAus)}
      >
        {text}
      </button>
    );
  };

  return (
    <div className={cn('grid gap-6', className)}>
      {mehrere && (
        <div
          role="tablist"
          aria-label="Art der Schließanlage"
          className={cn(
            'gap-2 sm:grid-cols-2',
            systeme.length <= 2
              ? 'grid'
              : '-mx-rand flex overflow-x-auto overscroll-x-contain px-rand py-1 scroll-px-rand sm:mx-0 sm:grid sm:overflow-visible sm:px-0 sm:py-0 sm:scroll-px-0',
          )}
        >
          {systeme.map((s, index) => (
            <button
              key={s}
              id={`${id}-system-${s}`}
              type="button"
              role="tab"
              aria-selected={s === system}
              aria-controls={`${id}-plan`}
              tabIndex={s === system ? 0 : -1}
              onClick={() => systemWaehlen(s)}
              onKeyDown={(event) => systemTaste(event, index)}
              className={cn(segment, s === system ? chipAn : chipAus)}
            >
              {details?.[s]?.reiterName?.trim() || SYSTEM_NAMEN[s]}
            </button>
          ))}
        </div>
      )}

      <div
        id={`${id}-plan`}
        role={mehrere ? 'tabpanel' : undefined}
        aria-labelledby={mehrere ? `${id}-system-${system}` : undefined}
        className="grid gap-6"
      >
        {/* Ohne Kartenrahmen: unter 640 px bis an den Rand (der Rand kommt von der Hülle `shell`, px-rand; der einzige Aufrufer steht darin). */}
        <div className="-mx-rand overflow-hidden bg-area-soft/40 sm:mx-0 sm:rounded-lg">
          {/* Unter 640 px die schmale Fassung mit größerer Schrift, darüber die breite (Muster zylinder-mass-live). */}
          <div key={system}>
            <div className="sm:hidden">
              <SchliessplanGrafik params={{ ...params, format: 'schmal' }} title="" />
            </div>
            <div className="hidden sm:block">
              <SchliessplanGrafik params={params} title="" />
            </div>
          </div>
        </div>

        <div className="grid gap-5">
          <fieldset className="min-w-0">
            <legend className="font-mono text-caption uppercase tracking-label text-foreground-muted">Schlüssel wählen</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {schluessel.map((s) => wahlChip({ art: 'schluessel', kennung: s.kennung }, s.kuerzel))}
            </div>
            {abkuerzungen && <p className="mt-3 text-small text-foreground-muted">{abkuerzungen}</p>}
          </fieldset>

          <fieldset className="min-w-0">
            <legend className="font-mono text-caption uppercase tracking-label text-foreground-muted">Tür wählen</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {tuerListe.map((t) => wahlChip({ art: 'tuer', kennung: t }, tuerName(t)))}
            </div>
          </fieldset>
        </div>

        {/* Platz für zwei Zeilen: Beim Zeigen mit der Maus springt der Inhalt darunter nicht. */}
        <p aria-live="polite" className="min-h-14 border-l-2 border-area pl-4 text-body text-foreground">
          {ansage}
        </p>

        {detail && (
          <div className="border-t border-border pt-6">
            <div className="flex items-start justify-between gap-3">
              <h3 className="min-w-0 text-title-sm font-bold text-foreground [overflow-wrap:anywhere]">{detail.name}</h3>
              {detail.infoTip}
            </div>
            <p className="mt-3 max-w-measure text-body leading-relaxed text-foreground-muted">{detail.beschreibung}</p>
            <ul className="mt-5 grid max-w-measure gap-2.5">
              {detail.haken.map((haken, index) => (
                <li key={`${index}-${haken}`} className="flex gap-2.5 text-small leading-relaxed text-foreground-muted">
                  <GlyphHaken size={16} className="mt-0.5 shrink-0 text-area-strong" />
                  {haken}
                </li>
              ))}
            </ul>
            <div className="mt-6 max-w-measure border-t border-border pt-4">
              <p className="font-mono text-caption uppercase tracking-label text-foreground-muted">Geeignet für</p>
              <p className="mt-1.5 text-small leading-relaxed text-foreground">{detail.geeignetFuer}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
