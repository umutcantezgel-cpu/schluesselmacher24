/*
 * Seitensuche (Paket S1, Fusionslauf F2): Index über Leistungen, Produkte und Ratgeber, Normalisierung
 * und Gruppierung der Vorschläge. Reine Funktionen über die Quelldaten; `ladeIndex` lädt die Standarddaten
 * erst beim ersten Fokus im Browser nach (dynamischer Import), damit der LCP nicht belastet wird.
 * Nur sichtbare Einträge: Rubriken „live“, sichtbare Shop-Kategorien, aktive Codelinien, Ratgeber.
 */

import { ohneBeispiele } from '@/lib/beispiele';
import { kategoriePfad } from '@/lib/codelinie';
import { artikelListePfad, ersteArtikelKategorie, sichtbareKategorien } from '@/lib/data/shop';
import { navigationsGruppen } from '@/lib/navigation';
import type { CodeLine, Guide, Rubrik, ShopKategorie } from '@/lib/types';

export type SucheBereich = 'Leistungen' | 'Produkte' | 'Ratgeber' | 'Fragen';

/** Reihenfolge der Bereiche in den Vorschlägen. */
export const BEREICHE: readonly SucheBereich[] = ['Leistungen', 'Produkte', 'Ratgeber', 'Fragen'];

/** Höchstzahl der Vorschläge im Feld. */
export const VORSCHLAG_GRENZE = 8;

export interface SucheEintrag {
  titel: string;
  bereich: SucheBereich;
  href: string;
  /** Normalisierter Text, in dem gesucht wird (Titel plus Angaben wie Hersteller oder Begriff). */
  suchtext: string;
}

export interface SucheGruppe {
  bereich: SucheBereich;
  treffer: SucheEintrag[];
}

export interface SucheQuellen {
  rubriken: Rubrik[];
  kategorien: ShopKategorie[];
  codeLines: CodeLine[];
  guides: Guide[];
}

/**
 * Kleinschrift, Umlaute als ae, oe, ue, ß als ss, Akzente weg, Leerraum zusammengefasst. Anders als die
 * Fahrzeugsuche (dort wird ä zu a) folgt diese Regel der Vorgabe, damit „Schlüssel“ und „Schluessel“ gleich suchen.
 */
export function normalisiere(text: string): string {
  return text
    .toLowerCase()
    .replace(/ß/g, 'ss')
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function eintrag(titel: string, bereich: SucheBereich, href: string, zusatz: Array<string | undefined> = []): SucheEintrag {
  const suchtext = normalisiere([titel, ...zusatz].filter(Boolean).join(' '));
  return { titel, bereich, href, suchtext };
}

/** Baut den Index aus den Quelldaten. Reine Funktion: gleiche Eingabe, gleicher Index. */
export function baueIndex(quellen: SucheQuellen): SucheEintrag[] {
  const eintraege: SucheEintrag[] = [];

  // Leistungen: alle Ziele der Hauptnavigation (Rubriken und Verweise der Bereiche), ohne Doppelte.
  for (const gruppe of navigationsGruppen(quellen.rubriken)) {
    for (const rubrik of gruppe.rubriken) {
      eintraege.push(eintrag(rubrik.label, 'Leistungen', rubrik.href, [rubrik.zusatz, gruppe.label]));
    }
    for (const spalte of gruppe.spalten) {
      for (const link of spalte.links) {
        eintraege.push(eintrag(link.label, 'Leistungen', link.href, [link.description, spalte.title]));
      }
    }
    for (const link of gruppe.weitere) {
      eintraege.push(eintrag(link.label, 'Leistungen', link.href, [link.description]));
    }
  }

  // Produkte: sichtbare Shop-Kategorien. Artikel-Kategorien führen zu ihrer Artikelliste.
  const sichtbar = sichtbareKategorien(quellen.kategorien);
  const ersteId = ersteArtikelKategorie(quellen.kategorien)?.id;
  for (const kategorie of sichtbar) {
    const href =
      kategorie.art === 'artikel'
        ? artikelListePfad(kategorie, ersteId)
        : kategorie.art === 'codeprodukte'
          ? kategoriePfad(kategorie.slug)
          : kategorie.ziel;
    eintraege.push(eintrag(kategorie.name, 'Produkte', href, [kategorie.beschreibung]));
  }

  // Produkte: aktive Codelinien, Hersteller und Bezeichnung, Ziel ist die Produktseite.
  for (const linie of quellen.codeLines) {
    if (linie.active === false) continue;
    eintraege.push(
      eintrag(linie.name, 'Produkte', `/schluessel-nach-code/${linie.slug}`, [
        linie.manufacturer,
        linie.application,
        linie.keyType,
        linie.system,
        linie.codeSeries,
      ]),
    );
  }

  // Ratgeber.
  for (const guide of quellen.guides) {
    eintraege.push(eintrag(guide.title, 'Ratgeber', `/ratgeber/${guide.slug}`, [guide.excerpt]));
  }

  return eintraege;
}

let standardIndex: Promise<SucheEintrag[]> | undefined;

/**
 * Index aus den Standarddaten, einmal je Seite geladen. Die Musterlinien (`example`) bleiben draußen,
 * wie auf der öffentlichen Seite ohne `SM24_BEISPIELE`.
 */
export function ladeIndex(): Promise<SucheEintrag[]> {
  standardIndex ??= import('@/lib/data/defaults').then(({ defaults }) =>
    baueIndex({
      rubriken: defaults.rubriken(),
      kategorien: defaults.kategorien(),
      codeLines: ohneBeispiele(defaults.codeLines()),
      guides: defaults.guides(),
    }),
  );
  return standardIndex;
}

/** Sieht die Eingabe wie ein Schlüsselcode aus: 2 bis 12 Zeichen, Buchstaben und Ziffern, beides gemischt. */
export function istSchluesselCode(eingabe: string): boolean {
  const ohne = eingabe.trim().replace(/\s+/g, '');
  return /^[A-Za-z0-9]{2,12}$/.test(ohne) && /[A-Za-z]/.test(ohne) && /[0-9]/.test(ohne);
}

/** Vorschlag „Schlüssel nach Code: <Eingabe>“, nur wenn die Eingabe wie ein Code aussieht. */
export function codeVorschlag(eingabe: string): SucheEintrag | null {
  if (!istSchluesselCode(eingabe)) return null;
  const code = eingabe.trim();
  // Die Code-Suche auf der Übersicht liest heute keinen Adressparameter; das Ziel ist ihr Abschnitt.
  return eintrag(`Schlüssel nach Code: ${code}`, 'Produkte', '/schluessel-nach-code#codelinien');
}

/**
 * Vorschläge zur Eingabe, nach Bereichen gruppiert. Ab zwei Zeichen; höchstens `grenze` Einträge insgesamt.
 * Treffer müssen alle Wörter der Eingabe enthalten. Treffer am Anfang des Titels stehen zuerst.
 */
export function sucheGruppen(
  index: readonly SucheEintrag[],
  eingabe: string,
  grenze: number = VORSCHLAG_GRENZE,
  mitCodeVorschlag = true,
): SucheGruppe[] {
  const q = normalisiere(eingabe);
  if (q.length < 2) return [];
  const woerter = q.split(' ');

  const treffer = index
    .filter((e) => woerter.every((w) => e.suchtext.includes(w)))
    .map((e) => {
      const titel = normalisiere(e.titel);
      const rang = titel.startsWith(q) ? 0 : woerter.every((w) => titel.includes(w)) ? 1 : 2;
      return { e, rang };
    })
    .sort((a, b) => a.rang - b.rang)
    .map((x) => x.e);

  const code = mitCodeVorschlag ? codeVorschlag(eingabe) : null;
  const alle = [...(code ? [code] : []), ...treffer].slice(0, grenze);
  const reihenfolge = code ? ['Produkte' as const, ...BEREICHE.filter((b) => b !== 'Produkte')] : BEREICHE;

  return reihenfolge
    .map((bereich) => ({ bereich, treffer: alle.filter((e) => e.bereich === bereich) }))
    .filter((gruppe) => gruppe.treffer.length > 0);
}

/**
 * Teilt den Titel in Abschnitte, Treffer der Eingabe (Wortanfang oder Teil) sind markiert.
 * Umlaut-Varianten werden nur über den gleichen Text erkannt.
 */
export function markiere(titel: string, eingabe: string): Array<{ text: string; treffer: boolean }> {
  const woerter = eingabe.trim().toLowerCase().split(/\s+/).filter((w) => w.length > 0);
  const klein = titel.toLowerCase();
  const bereiche: Array<[number, number]> = [];
  for (const wort of woerter) {
    let i = klein.indexOf(wort);
    while (i >= 0) {
      bereiche.push([i, i + wort.length]);
      i = klein.indexOf(wort, i + wort.length);
    }
  }
  bereiche.sort((a, b) => a[0] - b[0]);
  const verbunden: Array<[number, number]> = [];
  for (const [von, bis] of bereiche) {
    const letzter = verbunden[verbunden.length - 1];
    if (letzter && von <= letzter[1]) letzter[1] = Math.max(letzter[1], bis);
    else verbunden.push([von, bis]);
  }
  const abschnitte: Array<{ text: string; treffer: boolean }> = [];
  let pos = 0;
  for (const [von, bis] of verbunden) {
    if (von > pos) abschnitte.push({ text: titel.slice(pos, von), treffer: false });
    abschnitte.push({ text: titel.slice(von, bis), treffer: true });
    pos = bis;
  }
  if (pos < titel.length) abschnitte.push({ text: titel.slice(pos), treffer: false });
  return abschnitte;
}
