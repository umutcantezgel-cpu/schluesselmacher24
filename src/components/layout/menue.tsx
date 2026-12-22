'use client';

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type Dispatch,
  type MouseEvent as ReactMouseEvent,
  type RefObject,
  type SetStateAction,
} from 'react';
import Link from 'next/link';

import { GROSSSTAEDTE_BEREICH } from '@/components/lokal/grossstaedte-menue';
import { Seitensuche } from '@/components/suche/seitensuche';
import { GlyphKalender } from '@/components/visual/glyphen/kalender';
import { GlyphKreuz } from '@/components/visual/glyphen/kreuz';
import { GlyphPfeilLinks } from '@/components/visual/glyphen/pfeil-links';
import { GlyphPfeilRechts } from '@/components/visual/glyphen/pfeil-rechts';
import { GlyphTelefon } from '@/components/visual/glyphen/telefon';
import { GlyphUhr } from '@/components/visual/glyphen/uhr';
import { GlyphWinkelRechts } from '@/components/visual/glyphen/winkel-rechts';
import { motionStyle } from '@/components/visual/motion/motion-style';
import { SM24_CADENCE } from '@/components/visual/motion/springs';
import { KONTO_LINK, aktiverEintrag, rubrikAbschnitte, type NavGruppe, type ShopMenue } from '@/lib/navigation';
import { formatNumber } from '@/lib/format';
import { cn } from '@/lib/cn';

/* ==========================================================================
   Menü (Fusionslauf F2; Dokument 07, Abschnitt 3; Dokument 03, Abschnitt 4.3; Dokument 11, Abschnitt 4)
   Der Menüknopf öffnet ein Panel, das von rechts hereinfährt (translateX, 300 ms); die Seite dahinter
   liegt unter einem Schleier mit 70 % Deckung. Ab 1024 px drei Spalten im Drill-down (Spalte 1 auf der
   dunklen Fläche, Spalten 2 und 3 weiß, „Alle anzeigen“), darunter Vollbild von rechts mit Ebenen, die
   ebenfalls von rechts nachschieben, Zurück-Zeile oben, am Ende die Erreichbarkeit und „Anrufen“.
   Reiner Text: keine Fach-Icons, keine Bereichs-Icons. Daten aus `navigationsGruppen()`; jedes Ziel des
   bisherigen Menüs bleibt erreichbar. Der Inhalt wird erst beim Öffnen eingehängt (Dokument 11, 14).
   ========================================================================== */

/** Kennung des Panels; die Menüknöpfe im Kopf verweisen mit `aria-controls` darauf. */
export const MENUE_ID = 'menue';

/** Zwischentitel der Rubriken einer Gruppe ohne eigene Zwischenzeile (Bestand des Megamenüs). */
export const RUBRIKEN_TITEL = 'Bestellen und anfragen';
/** Zwischentitel der weiteren Seiten unter „Mehr“ (Bestand des Megamenüs). */
export const WEITERE_TITEL = 'Außerdem';

/** Ab dieser Breite stehen die drei Spalten nebeneinander (Umbruchpunkt `lg`). */
const BREIT_AB = '(min-width: 1024px)';

export interface MenueLink {
  href: string;
  label: string;
}

export interface MenueKategorie {
  key: string;
  label: string;
  links: MenueLink[];
}

export interface MenueBereich {
  key: string;
  label: string;
  /** Seite des Bereichs für „Alle anzeigen“; „Mehr“ hat keine. */
  href?: string;
  /** Laienerklärung (G-09), mobil unter dem Namen. */
  zusatz?: string;
  /** Nächster Schritt des Bereichs als Textlink. */
  hinweis?: MenueLink;
  kategorien: MenueKategorie[];
}

export interface MenueAuswahl {
  bereich: string;
  kategorie: string;
  /** Sichtbare Ebene des schmalen Menüs: 1 Bereiche, 2 Kategorien, 3 Einträge. */
  ebene: 1 | 2 | 3;
}

/**
 * Baum des Menüs aus den fünf Gruppen: je Gruppe die Spalten des Bereichs (Leistungen, Systeme …), dann die
 * Rubriken (ohne die Seite der Gruppe selbst, die über „Alle anzeigen“ erreichbar ist) in ihren Abschnitten,
 * dann die weiteren Seiten. Nur Bezeichnungen, keine Beschreibungen.
 */
export function menueBaum(gruppen: readonly NavGruppe[]): MenueBereich[] {
  return gruppen
    .map((gruppe) => {
      const kategorien: MenueKategorie[] = [];
      gruppe.spalten.forEach((spalte, index) => {
        kategorien.push({
          key: `${gruppe.key}-s${index}`,
          label: spalte.title,
          links: spalte.links.map(({ href, label }) => ({ href, label })),
        });
      });
      rubrikAbschnitte(gruppe.rubriken.filter((rubrik) => rubrik.href !== gruppe.href)).forEach((abschnitt, index) => {
        kategorien.push({
          key: `${gruppe.key}-r${index}`,
          label: abschnitt.titel ?? RUBRIKEN_TITEL,
          links: abschnitt.rubriken.map(({ href, label }) => ({ href, label })),
        });
      });
      if (gruppe.weitere.length > 0) {
        kategorien.push({
          key: `${gruppe.key}-w`,
          label: WEITERE_TITEL,
          links: gruppe.weitere.map(({ href, label }) => ({ href, label })),
        });
      }
      return {
        key: gruppe.key,
        label: gruppe.label,
        href: gruppe.href,
        zusatz: gruppe.zusatz,
        hinweis: gruppe.hinweis ? { href: gruppe.hinweis.href, label: gruppe.hinweis.label } : undefined,
        kategorien: kategorien.filter((kategorie) => kategorie.links.length > 0),
      };
    })
    .filter((bereich) => bereich.kategorien.length > 0 || bereich.href !== undefined);
}

/** Pfad ohne Anker, Abfrage und Schrägstrich am Ende. */
function pfadVon(adresse: string): string {
  return adresse.split(/[?#]/)[0].replace(/\/+$/, '') || '/';
}

/** Zeigt der Link genau auf die aktuelle Seite? Anker-Links (Abschnitt einer Seite) zählen nicht. */
export function istSeite(pathname: string, href: string): boolean {
  return !href.includes('#') && pfadVon(pathname) === pfadVon(href);
}

/**
 * Auswahl beim Öffnen: Bereich und Kategorie der aktuellen Seite (der genaueste Treffer; die Seite einer
 * Gruppe und ihre Rubriken gehen den Querverweisen anderer Gruppen vor), sonst der erste Bereich.
 */
export function startAuswahl(baum: readonly MenueBereich[], pathname: string): MenueAuswahl {
  const kandidaten: Array<{ href: string; bereich: MenueBereich; kategorie?: MenueKategorie }> = [];
  for (const bereich of baum) if (bereich.href) kandidaten.push({ href: pfadVon(bereich.href), bereich });
  for (const rubriken of [true, false]) {
    for (const bereich of baum) {
      for (const kategorie of bereich.kategorien) {
        if (kategorie.key.startsWith(`${bereich.key}-r`) !== rubriken) continue;
        for (const link of kategorie.links) kandidaten.push({ href: pfadVon(link.href), bereich, kategorie });
      }
    }
  }
  const treffer = aktiverEintrag(pathname, kandidaten.map((k) => k.href));
  const fund = treffer === undefined ? undefined : kandidaten.find((k) => k.href === treffer);
  const bereich = fund?.bereich ?? baum[0];
  const kategorie = fund?.kategorie ?? bereich?.kategorien[0];
  return { bereich: bereich?.key ?? '', kategorie: kategorie?.key ?? '', ebene: 1 };
}

/** Fokussierbare Elemente im Panel, ohne die verborgenen Ebenen (Fokusfalle). */
function fokussierbare(wurzel: HTMLElement | null): HTMLElement[] {
  if (!wurzel) return [];
  return Array.from(
    wurzel.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled]), [tabindex]'),
  ).filter(
    (element) =>
      element.getAttribute('tabindex') !== '-1' &&
      element.closest('[inert], [hidden], [aria-hidden="true"]') === null,
  );
}

function breitAbonnieren(melden: () => void): () => void {
  const liste = window.matchMedia(BREIT_AB);
  liste.addEventListener('change', melden);
  return () => liste.removeEventListener('change', melden);
}
const breitJetzt = () => window.matchMedia(BREIT_AB).matches;
const breitServer = () => false;

/* --------------------------------------------------------------------------
   Klassen
   -------------------------------------------------------------------------- */

/** Fokusring in Zeilen über die volle Breite nach innen, damit der Bildlauf der Spalte ihn nicht abschneidet. */
const RING_INNEN = 'focus-visible:ring-inset focus-visible:ring-offset-0';
const UEBERGANG = 'transition-colors duration-quick ease-standard';

/** Zeile der Spalte 1 auf der dunklen Fläche: 16/24 nach Dokument 07, Innenabstand 12 × 16 px. */
const SPALTE1_ZEILE = cn(
  'relative flex min-h-12 w-full items-center justify-between gap-3 px-4 py-3 text-left text-body font-medium text-foreground',
  UEBERGANG,
  'zeiger:hover:bg-surface-muted',
  RING_INNEN,
);
/** Zeile der weißen Spalten 2 und 3. */
const ZEILE_HELL = cn('flex min-h-12 w-full items-center px-4 py-3 text-left text-body', UEBERGANG, 'zeiger:hover:bg-surface-muted', RING_INNEN);
/** Zeile des schmalen Menüs: 24 px Rand (Dokument 11, Abschnitt 4). */
const ZEILE_SCHMAL = cn('flex min-h-12 w-full items-center gap-4 px-6 py-3 text-left text-body', UEBERGANG, 'zeiger:hover:bg-surface-muted', RING_INNEN);
/** Textlink in Akzentfarbe mit Pfeil (nächster Schritt, „Alle anzeigen“). */
const PFEIL_LINK = 'font-semibold text-accent';
/**
 * Motion-Paket M5: Einträge fahren bei jedem Öffnen gestaffelt ein (das Menü hängt je Öffnen neu ein),
 * Takt `SM24_CADENCE.micro` nach 80 ms. Panel und Ebenen behalten ihre 300 ms (Dokument 11).
 */
function staffel(index: number) {
  return motionStyle(0.08 + Math.min(index, 10) * SM24_CADENCE.micro, 0.45);
}

/**
 * Ebene des schmalen Menüs; die Ebenen schieben von rechts nach. In der ruhigen Fassung bekommen alle Elemente
 * 0,01 ms Übergang (globals.css), bei Listen ohne eigene Übergangseigenschaft auch die geerbte Sichtbarkeit: Der
 * Eintrag wäre beim Fokussieren nach „Zurück“ noch unsichtbar, und der Fokus fiele auf BODY (Gegenprüfung A-132).
 * Darum laufen die Nachfahren der Ebenen dort ganz ohne Übergang.
 */
const EBENE =
  'absolute inset-0 overflow-y-auto overscroll-contain bg-surface pb-safe-area duration-base ease-standard ruhig:transition-none ruhig:[&_*]:!transition-none';

/**
 * Sichtbar wird eine Ebene sofort, unsichtbar erst nach dem Gleiten: Der Fokus folgt im selben Bild auf „Zurück“
 * oder den Eintrag, und eine noch unsichtbare Ebene nähme ihn nicht an (Browserprüfung A-131).
 */
function ebeneKlassen(nummer: MenueAuswahl['ebene'], aktuell: MenueAuswahl['ebene']): string {
  if (nummer === aktuell) return 'visible translate-x-0 transition-transform';
  // Darunterliegende Ebenen bleiben stehen; die neue schiebt sich darüber.
  if (nummer < aktuell) return 'invisible translate-x-0 transition-[transform,visibility]';
  return 'invisible translate-x-full transition-[transform,visibility]';
}

/* --------------------------------------------------------------------------
   Menü
   -------------------------------------------------------------------------- */

export interface MenueProps {
  offen: boolean;
  onSchliessen: () => void;
  /** Die fünf Gruppen nach G-08 (`navigationsGruppen` aus den Rubriken). */
  gruppen: readonly NavGruppe[];
  pathname: string;
  /** Erreichbarkeit im Wortlaut der Einstellungen; steht am Ende des schmalen Menüs. */
  erreichbarkeit?: { kernaussage: string; zeilen: readonly string[] } | null;
  /** Telefon aus den Einstellungen; ohne `href` entfällt „Anrufen“. */
  telefon?: { anzeige: string; href: string | null } | null;
  /** Block „Shop“ (A-110) am Anfang des schmalen Menüs; ohne Kategorien entfällt er. */
  shop?: ShopMenue | null;
  /** Zugang zum Kundenkonto (E-14); nur, wenn es eingerichtet ist. */
  konto?: boolean;
  /** Bekommt beim Schließen den Fokus zurück: der Menüknopf, der das Menü geöffnet hat. */
  rueckfokus?: RefObject<HTMLElement | null>;
}

export function Menue({ offen, onSchliessen, gruppen, pathname, erreichbarkeit, telefon, shop, konto = false, rueckfokus }: MenueProps) {
  // Großstädte als eigener Bereich nach den fünf Gruppen (L-063, Auftrag „Lokal“).
  const baum = useMemo(() => [...menueBaum(gruppen), GROSSSTAEDTE_BEREICH], [gruppen]);
  const breit = useSyncExternalStore(breitAbonnieren, breitJetzt, breitServer);
  const basis = useId();

  const [auswahl, setAuswahl] = useState<MenueAuswahl>(() => startAuswahl(baum, pathname));
  // Der Inhalt hängt erst beim ersten Öffnen ein; jedes Öffnen beginnt frisch (Ebene 1, Auswahl der Seite).
  const [durchlauf, setDurchlauf] = useState(offen ? 1 : 0);
  const [warOffen, setWarOffen] = useState(offen);
  if (offen !== warOffen) {
    setWarOffen(offen);
    if (offen) {
      setDurchlauf((zahl) => zahl + 1);
      setAuswahl(startAuswahl(baum, pathname));
    }
  }

  const panelRef = useRef<HTMLDivElement>(null);
  const schliessenRef = useRef<HTMLButtonElement>(null);
  const fokusZurueck = useRef(false);

  // Offen: Seite dahinter scrollt nicht; der Fokus geht ein Bild später auf „Menü schließen“.
  useEffect(() => {
    if (!offen) return;
    document.body.style.overflow = 'hidden';
    const bild = requestAnimationFrame(() => schliessenRef.current?.focus({ preventScroll: true }));
    return () => {
      cancelAnimationFrame(bild);
      document.body.style.overflow = '';
    };
  }, [offen]);

  // Geschlossen: Fokus zurück zum Menüknopf, sofern er im Panel lag oder verloren ist.
  useEffect(() => {
    if (offen) {
      fokusZurueck.current = true;
      return;
    }
    if (!fokusZurueck.current) return;
    fokusZurueck.current = false;
    const aktiv = document.activeElement;
    if (!aktiv || aktiv === document.body || panelRef.current?.contains(aktiv)) {
      rueckfokus?.current?.focus({ preventScroll: true });
    }
  }, [offen, rueckfokus]);

  // Escape schließt, außer die Suche hat die Taste schon verbraucht (Vorschläge zu, Eingabe leeren).
  useEffect(() => {
    if (!offen) return;
    const taste = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      event.preventDefault();
      onSchliessen();
    };
    document.addEventListener('keydown', taste);
    return () => document.removeEventListener('keydown', taste);
  }, [offen, onSchliessen]);

  // Fokusfalle: Tab und Umschalt+Tab bleiben im Panel. Sie hört auf dem Dokument, damit sie auch greift, wenn der
  // Fokus auf der Seite (BODY) oder dem Panel selbst liegt, etwa nach einem Klick auf eine freie Stelle im Panel
  // (A-111, Folgepaket): Dann führt Tab zum ersten, Umschalt+Tab zum letzten Element des Panels.
  useEffect(() => {
    if (!offen) return;
    const taste = (event: KeyboardEvent) => {
      if (event.key !== 'Tab' || event.defaultPrevented) return;
      const elemente = fokussierbare(panelRef.current);
      if (elemente.length === 0) return;
      const erstes = elemente[0];
      const letztes = elemente[elemente.length - 1];
      const aktiv = document.activeElement;
      const drinnen = elemente.some((element) => element === aktiv);
      if (event.shiftKey && (aktiv === erstes || !drinnen)) {
        event.preventDefault();
        letztes.focus();
      } else if (!event.shiftKey && (aktiv === letztes || !drinnen)) {
        event.preventDefault();
        erstes.focus();
      }
    };
    document.addEventListener('keydown', taste);
    return () => document.removeEventListener('keydown', taste);
  }, [offen]);

  // Ein Klick auf einen Link schließt (auch Anker auf derselben Seite, bei denen sich der Pfad nicht ändert).
  const beiLinkKlick = (event: ReactMouseEvent<HTMLElement>) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (event.target instanceof Element && event.target.closest('a[href]')) onSchliessen();
  };

  const teile: InhaltProps = {
    baum,
    auswahl,
    setAuswahl,
    pathname,
    basis,
    schliessenRef,
    onSchliessen,
    beiLinkKlick,
    konto,
  };

  return (
    <>
      {/* Schleier: deckt die Seite zu 70 % ab; ein Klick darauf schließt. */}
      <div
        aria-hidden="true"
        data-nicht-drucken=""
        onClick={onSchliessen}
        className={cn(
          'fixed inset-0 z-overlay bg-surface-ink/70 transition-[opacity,visibility] duration-base ease-standard ruhig:transition-none',
          offen ? 'visible opacity-100' : 'invisible opacity-0',
        )}
      />
      <div
        ref={panelRef}
        id={MENUE_ID}
        role="dialog"
        aria-modal="true"
        aria-label="Menü"
        inert={!offen}
        // Ein Klick auf eine freie Stelle setzt den Fokus aufs Panel statt auf die Seite dahinter.
        tabIndex={-1}
        data-nicht-drucken=""
        // Sichtbarkeit beim Öffnen sofort, beim Schließen erst nach dem Hinausgleiten: Mit Übergang auf `visibility`
        // wäre das Panel im ersten Bild noch unsichtbar, und der Fokus auf „Menü schließen“ ginge ins Leere
        // (Browserprüfung A-131, Folgepaket A-111).
        className={cn(
          'fixed inset-y-0 right-0 z-drawer flex w-full flex-col bg-surface pt-safe outline-hidden md:w-[28rem] lg:w-[820px]',
          'duration-base ease-standard ruhig:transition-none',
          offen ? 'visible translate-x-0 shadow-overlay transition-transform' : 'invisible translate-x-full transition-[transform,visibility]',
        )}
      >
        {durchlauf > 0 &&
          (breit ? (
            <BreitesMenue key={durchlauf} {...teile} />
          ) : (
            <SchmalesMenue key={durchlauf} {...teile} erreichbarkeit={erreichbarkeit} telefon={telefon} shop={shop} />
          ))}
      </div>
    </>
  );
}

interface InhaltProps {
  baum: MenueBereich[];
  auswahl: MenueAuswahl;
  setAuswahl: Dispatch<SetStateAction<MenueAuswahl>>;
  pathname: string;
  basis: string;
  schliessenRef: RefObject<HTMLButtonElement | null>;
  onSchliessen: () => void;
  beiLinkKlick: (event: ReactMouseEvent<HTMLElement>) => void;
  konto: boolean;
}

/** Gewählter Bereich und gewählte Kategorie (mit Rückfall auf den ersten Eintrag). */
function gewaehlt(baum: readonly MenueBereich[], auswahl: MenueAuswahl) {
  const bereich = baum.find((b) => b.key === auswahl.bereich) ?? baum[0];
  const kategorie = bereich?.kategorien.find((k) => k.key === auswahl.kategorie) ?? bereich?.kategorien[0];
  return { bereich, kategorie };
}

/** Erste Kategorie eines Bereichs, für den Wechsel des Bereichs. */
function ersteKategorie(baum: readonly MenueBereich[], key: string): string {
  return baum.find((b) => b.key === key)?.kategorien[0]?.key ?? '';
}

function SchliessenKnopf({ knopfRef, onClick }: { knopfRef: RefObject<HTMLButtonElement | null>; onClick: () => void }) {
  return (
    <button
      ref={knopfRef}
      type="button"
      onClick={onClick}
      aria-label="Menü schließen"
      className={cn(
        'inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-knopf text-foreground',
        UEBERGANG,
        'zeiger:hover:bg-surface-muted active:bg-secondary',
      )}
    >
      <GlyphKreuz size={24} aria-hidden="true" />
    </button>
  );
}

/** „Alle anzeigen“ führt zur Seite des Bereichs; der Name nennt den Bereich. */
function AlleAnzeigen({ bereich, pathname, className }: { bereich: MenueBereich; pathname: string; className: string }) {
  if (!bereich.href) return null;
  return (
    <Link
      href={bereich.href}
      aria-current={istSeite(pathname, bereich.href) ? 'page' : undefined}
      className={cn(className, 'gap-2', PFEIL_LINK)}
    >
      Alle anzeigen
      <span className="sr-only">: {bereich.label}</span>
      <GlyphPfeilRechts size={16} aria-hidden="true" />
    </Link>
  );
}

/* --------------------------------------------------------------------------
   Ab 1024 px: drei Spalten (Dokument 07, Abschnitt 3; Dokument 03, Abschnitt 4.3)
   -------------------------------------------------------------------------- */

function BreitesMenue({ baum, auswahl, setAuswahl, pathname, basis, schliessenRef, onSchliessen, beiLinkKlick, konto }: InhaltProps) {
  const { bereich, kategorie } = gewaehlt(baum, auswahl);
  const spalte2 = `${basis}-spalte-2`;
  const spalte3 = `${basis}-spalte-3`;

  return (
    <>
      <div className="flex h-16 shrink-0 items-center justify-between gap-4 pl-6 pr-3">
        {/* Pfadzeile: aktives Glied 600 in Akzentfarbe */}
        <p className="flex min-w-0 items-center gap-1 text-caption text-foreground-muted">
          <span>Menü</span>
          {bereich && (
            <>
              <GlyphWinkelRechts size={16} aria-hidden="true" />
              <span className={cn(!kategorie && 'font-semibold text-accent')}>{bereich.label}</span>
            </>
          )}
          {kategorie && (
            <>
              <GlyphWinkelRechts size={16} aria-hidden="true" />
              <span className="font-semibold text-accent">{kategorie.label}</span>
            </>
          )}
        </p>
        <div className="flex shrink-0 items-center gap-2">
          {konto && (
            <Link
              href={KONTO_LINK.href}
              prefetch={false}
              aria-current={istSeite(pathname, KONTO_LINK.href) ? 'page' : undefined}
              onClick={beiLinkKlick}
              className={cn('inline-flex min-h-touch items-center px-2 text-small', PFEIL_LINK)}
            >
              {KONTO_LINK.label}
            </Link>
          )}
          <SchliessenKnopf knopfRef={schliessenRef} onClick={onSchliessen} />
        </div>
      </div>
      {/* Balken 4 px in Akzentfarbe über die volle Breite */}
      <div aria-hidden="true" className="h-1 shrink-0 bg-accent" />

      <nav aria-label="Hauptnavigation" className="flex min-h-0 flex-1" onClick={beiLinkKlick}>
        {/* Spalte 1: Hauptbereiche auf der dunklen Fläche */}
        <ul aria-label="Bereiche" className="flaeche-dunkel w-[300px] shrink-0 overflow-y-auto overscroll-contain">
          {baum.map((eintrag, index) => {
            const aktiv = eintrag.key === bereich?.key;
            return (
              <li key={eintrag.key} className="sm24-ein-teil border-b border-border" style={staffel(index)}>
                <button
                  type="button"
                  aria-expanded={aktiv}
                  aria-controls={spalte2}
                  onClick={() => setAuswahl((alt) => ({ ...alt, bereich: eintrag.key, kategorie: aktiv ? alt.kategorie : ersteKategorie(baum, eintrag.key) }))}
                  className={cn(
                    SPALTE1_ZEILE,
                    aktiv && 'bg-surface before:absolute before:inset-y-0 before:left-0 before:w-1 before:bg-accent',
                  )}
                >
                  <span className="min-w-0">{eintrag.label}</span>
                  <GlyphWinkelRechts size={16} aria-hidden="true" className="text-foreground-muted" />
                </button>
              </li>
            );
          })}
        </ul>

        {/* Spalte 2: Kategorien, darunter der nächste Schritt */}
        <div id={spalte2} className="w-[240px] shrink-0 overflow-y-auto overscroll-contain border-r border-border">
          {bereich && (
            <>
              <ul aria-label={bereich.label}>
                {bereich.kategorien.map((eintrag) => {
                  const aktiv = eintrag.key === kategorie?.key;
                  return (
                    <li key={eintrag.key} className="border-b border-transparent">
                      <button
                        type="button"
                        aria-expanded={aktiv}
                        aria-controls={spalte3}
                        onClick={() => setAuswahl((alt) => ({ ...alt, kategorie: eintrag.key }))}
                        className={cn(ZEILE_HELL, aktiv ? 'bg-surface-muted font-semibold text-accent' : 'text-foreground')}
                      >
                        {eintrag.label}
                      </button>
                    </li>
                  );
                })}
              </ul>
              {bereich.hinweis && (
                <Link href={bereich.hinweis.href} className={cn(ZEILE_HELL, 'gap-2', PFEIL_LINK)}>
                  {bereich.hinweis.label}
                  <GlyphPfeilRechts size={16} aria-hidden="true" />
                </Link>
              )}
            </>
          )}
        </div>

        {/* Spalte 3: Einträge der Kategorie, am Ende „Alle anzeigen“ */}
        <div id={spalte3} className="min-w-0 flex-1 overflow-y-auto overscroll-contain">
          {kategorie && (
            <ul aria-label={kategorie.label}>
              {kategorie.links.map((link) => {
                const aktuell = istSeite(pathname, link.href);
                return (
                  <li key={`${link.href}|${link.label}`} className="border-b border-border">
                    <Link
                      href={link.href}
                      aria-current={aktuell ? 'page' : undefined}
                      className={cn(ZEILE_HELL, aktuell ? 'font-semibold text-accent' : 'text-foreground zeiger:hover:text-accent')}
                    >
                      {link.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
          {bereich && <AlleAnzeigen bereich={bereich} pathname={pathname} className={ZEILE_HELL} />}
        </div>
      </nav>
    </>
  );
}

/* --------------------------------------------------------------------------
   Unter 1024 px: Vollbild von rechts, Ebenen schieben von rechts nach (Dokument 11, Abschnitt 4)
   -------------------------------------------------------------------------- */

interface SchmalProps extends InhaltProps {
  erreichbarkeit?: MenueProps['erreichbarkeit'];
  telefon?: MenueProps['telefon'];
  shop?: MenueProps['shop'];
}

/**
 * Block „Shop“ (A-110): die sichtbaren Hauptkategorien, darunter „Alle Kategorien“ zu /shop. Die Zahl in Klammern
 * steht nur bei Produkten (mehr als null, Feld `anzahl` nicht `null`), so wie auf /shop; „(0)“ gibt es nicht.
 * Eigene Überschrift, damit der Block als Abschnitt angesagt wird; die Zeilen sind Textlinks, keine Schalter.
 */
function ShopBlock({ shop, basis, pathname }: { shop: ShopMenue; basis: string; pathname: string }) {
  const titel = `${basis}-shop`;
  return (
    <section aria-labelledby={titel} className="border-b border-border pb-2 pt-4">
      <h3 id={titel} className="px-6 text-small font-semibold text-foreground-muted">
        Shop
      </h3>
      <ul className="mt-2 border-t border-border">
        {shop.kategorien.map((punkt) => (
          <li key={punkt.key} className="border-b border-border">
            <Link
              href={punkt.href}
              aria-current={istSeite(pathname, punkt.href) ? 'page' : undefined}
              className={cn(ZEILE_SCHMAL, 'justify-between text-foreground')}
            >
              <span className="min-w-0">{punkt.label}</span>
              {punkt.anzahl !== null && punkt.anzahl > 0 && (
                <span className="shrink-0 tabular-nums text-foreground-muted">({formatNumber(punkt.anzahl)})</span>
              )}
            </Link>
          </li>
        ))}
      </ul>
      <Link
        href={shop.alle.href}
        aria-current={istSeite(pathname, shop.alle.href) ? 'page' : undefined}
        className={cn(ZEILE_SCHMAL, 'gap-2', PFEIL_LINK)}
      >
        {shop.alle.label}
        <GlyphPfeilRechts size={20} aria-hidden="true" />
      </Link>
    </section>
  );
}

/** Kennung der Knöpfe, auf die der Fokus nach einem Ebenenwechsel springt. */
function knopfId(basis: string, art: 'bereich' | 'kategorie' | 'zurueck', key: string | number): string {
  return `${basis}-${art}-${key}`;
}

function ZurueckZeile({ id, onClick }: { id: string; onClick: () => void }) {
  return (
    <button type="button" id={id} onClick={onClick} className={cn(ZEILE_SCHMAL, 'gap-2 border-b border-border font-medium text-foreground')}>
      <GlyphPfeilLinks size={20} aria-hidden="true" />
      Zurück
    </button>
  );
}

function SchmalesMenue({
  baum,
  auswahl,
  setAuswahl,
  pathname,
  basis,
  schliessenRef,
  onSchliessen,
  beiLinkKlick,
  konto,
  erreichbarkeit,
  telefon,
  shop,
}: SchmalProps) {
  const { bereich, kategorie } = gewaehlt(baum, auswahl);
  const ebene2 = `${basis}-ebene-2`;
  const ebene3 = `${basis}-ebene-3`;

  // Nach einem Ebenenwechsel: vorwärts auf „Zurück“ der neuen Ebene, zurück auf den Eintrag, der sie geöffnet hat.
  const fokusNach = useRef<'vor' | 'zurueck' | null>(null);
  useEffect(() => {
    const richtung = fokusNach.current;
    if (!richtung) return;
    fokusNach.current = null;
    const ziel =
      richtung === 'vor'
        ? knopfId(basis, 'zurueck', auswahl.ebene)
        : auswahl.ebene === 1
          ? knopfId(basis, 'bereich', auswahl.bereich)
          : knopfId(basis, 'kategorie', auswahl.kategorie);
    document.getElementById(ziel)?.focus({ preventScroll: true });
  }, [auswahl.ebene, auswahl.bereich, auswahl.kategorie, basis]);

  const vor = (naechste: SetStateAction<MenueAuswahl>) => {
    fokusNach.current = 'vor';
    setAuswahl(naechste);
  };
  const zurueck = () => {
    fokusNach.current = 'zurueck';
    setAuswahl((alt) => ({ ...alt, ebene: alt.ebene === 3 ? 2 : 1 }));
  };

  const anruf = telefon?.href ? { href: telefon.href, anzeige: telefon.anzeige } : null;

  return (
    <>
      <div className="flex h-16 shrink-0 items-center justify-between gap-4 border-b border-border pl-6 pr-3">
        <h2 className="text-title font-semibold text-foreground">Menü</h2>
        <SchliessenKnopf knopfRef={schliessenRef} onClick={onSchliessen} />
      </div>

      <nav aria-label="Hauptnavigation" className="relative min-h-0 flex-1 overflow-hidden" onClick={beiLinkKlick}>
        {/* Ebene 1: Shop (A-110), Suche, Bereiche, Erreichbarkeit und Anrufen */}
        <div inert={auswahl.ebene !== 1} className={cn(EBENE, ebeneKlassen(1, auswahl.ebene))}>
          {shop && <ShopBlock shop={shop} basis={basis} pathname={pathname} />}
          <div className="px-6 pt-4">
            <Seitensuche variante="menue" />
          </div>
          <ul aria-label="Bereiche" className="mt-4 border-t border-border">
            {baum.map((eintrag, index) => (
              <li key={eintrag.key} className="sm24-ein-teil border-b border-border" style={staffel(index)}>
                <button
                  type="button"
                  id={knopfId(basis, 'bereich', eintrag.key)}
                  aria-expanded={auswahl.ebene > 1 && auswahl.bereich === eintrag.key}
                  aria-controls={ebene2}
                  onClick={() => vor({ bereich: eintrag.key, kategorie: ersteKategorie(baum, eintrag.key), ebene: 2 })}
                  className={cn(ZEILE_SCHMAL, 'min-h-14 justify-between')}
                >
                  <span className="min-w-0">
                    <span className="block text-title font-semibold text-foreground">{eintrag.label}</span>
                    {eintrag.zusatz && <span className="mt-0.5 block text-small text-foreground-muted">{eintrag.zusatz}</span>}
                  </span>
                  <GlyphWinkelRechts size={20} aria-hidden="true" className="text-foreground-muted" />
                </button>
              </li>
            ))}
          </ul>
          {konto && (
            <Link
              href={KONTO_LINK.href}
              prefetch={false}
              aria-current={istSeite(pathname, KONTO_LINK.href) ? 'page' : undefined}
              className={cn(ZEILE_SCHMAL, 'border-b border-border font-medium text-foreground')}
            >
              {KONTO_LINK.label}
            </Link>
          )}

          <div className="px-6 py-6">
            {erreichbarkeit && (
              <ul aria-label="Erreichbarkeit" className="space-y-2 text-small text-foreground">
                <li className="flex items-start gap-2">
                  <GlyphUhr size={16} aria-hidden="true" className="mt-1 text-foreground-muted" />
                  {erreichbarkeit.kernaussage}
                </li>
                {erreichbarkeit.zeilen.map((zeile, index) => (
                  <li key={`${index}-${zeile}`} className="flex items-start gap-2">
                    {index === 0 ? (
                      <GlyphTelefon size={16} aria-hidden="true" className="mt-1 text-foreground-muted" />
                    ) : (
                      <GlyphKalender size={16} aria-hidden="true" className="mt-1 text-foreground-muted" />
                    )}
                    {zeile}
                  </li>
                ))}
              </ul>
            )}
            {anruf && (
              <a
                href={anruf.href}
                className={cn(
                  'mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-knopf border-2 border-accent px-5 text-body font-semibold text-foreground',
                  UEBERGANG,
                  'zeiger:hover:bg-surface-muted',
                )}
              >
                <GlyphTelefon size={20} aria-hidden="true" />
                Anrufen: <span className="tabular-nums">{anruf.anzeige}</span>
              </a>
            )}
          </div>
        </div>

        {/* Ebene 2: Kategorien des Bereichs */}
        <div id={ebene2} inert={auswahl.ebene !== 2} className={cn(EBENE, ebeneKlassen(2, auswahl.ebene))}>
          {bereich && (
            <>
              <ZurueckZeile id={knopfId(basis, 'zurueck', 2)} onClick={zurueck} />
              <h3 className="px-6 pb-2 pt-6 text-title font-semibold text-foreground">{bereich.label}</h3>
              {bereich.hinweis && (
                <Link href={bereich.hinweis.href} className={cn(ZEILE_SCHMAL, 'gap-2', PFEIL_LINK)}>
                  {bereich.hinweis.label}
                  <GlyphPfeilRechts size={20} aria-hidden="true" />
                </Link>
              )}
              <ul aria-label={bereich.label} className="mt-2 border-t border-border">
                {bereich.kategorien.map((eintrag) => (
                  <li key={eintrag.key} className="border-b border-border">
                    <button
                      type="button"
                      id={knopfId(basis, 'kategorie', eintrag.key)}
                      aria-expanded={auswahl.ebene === 3 && auswahl.kategorie === eintrag.key}
                      aria-controls={ebene3}
                      onClick={() => vor((alt) => ({ ...alt, kategorie: eintrag.key, ebene: 3 }))}
                      className={cn(ZEILE_SCHMAL, 'justify-between font-medium text-foreground')}
                    >
                      {eintrag.label}
                      <GlyphWinkelRechts size={20} aria-hidden="true" className="text-foreground-muted" />
                    </button>
                  </li>
                ))}
              </ul>
              <AlleAnzeigen bereich={bereich} pathname={pathname} className={cn(ZEILE_SCHMAL, 'mb-6')} />
            </>
          )}
        </div>

        {/* Ebene 3: Einträge der Kategorie */}
        <div id={ebene3} inert={auswahl.ebene !== 3} className={cn(EBENE, ebeneKlassen(3, auswahl.ebene))}>
          {bereich && kategorie && (
            <>
              <ZurueckZeile id={knopfId(basis, 'zurueck', 3)} onClick={zurueck} />
              <h3 className="px-6 pb-2 pt-6 text-title font-semibold text-foreground">{kategorie.label}</h3>
              <ul aria-label={kategorie.label} className="mt-2 border-t border-border">
                {kategorie.links.map((link) => {
                  const aktuell = istSeite(pathname, link.href);
                  return (
                    <li key={`${link.href}|${link.label}`} className="border-b border-border">
                      <Link
                        href={link.href}
                        aria-current={aktuell ? 'page' : undefined}
                        className={cn(ZEILE_SCHMAL, aktuell ? 'font-semibold text-accent' : 'text-foreground')}
                      >
                        {link.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
              <AlleAnzeigen bereich={bereich} pathname={pathname} className={cn(ZEILE_SCHMAL, 'mb-6')} />
            </>
          )}
        </div>
      </nav>
    </>
  );
}
