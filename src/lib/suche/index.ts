/*
 * Seitensuche (Paket S1, Fusionslauf F2; Paket P8, A-110): Index über Leistungen, Produkte, Artikel und Ratgeber,
 * Normalisierung und Gruppierung der Vorschläge. Reine Funktionen über die Quelldaten. `ladeIndex` holt den Index
 * einmal je Seite vom Server (`/suche/index-daten`, ohne Suchbegriff) und fällt bei Fehlern auf die Standarddaten
 * zurück (dynamischer Import, damit der LCP nicht belastet wird). Suchbegriffe gehen nie hinaus.
 * Nur sichtbare Einträge: Rubriken „live“, sichtbare Shop-Kategorien, aktive Codelinien, öffentliche Artikel, Ratgeber.
 */

import { artikelPfad } from '@/lib/artikel';
import { ohneBeispiele } from '@/lib/beispiele';
import { gepflegt, istCodeUnterkategorie, kategoriePfad } from '@/lib/codelinie';
import { artikelListePfad, ersteArtikelKategorie, sichtbareKategorien } from '@/lib/data/shop';
import { navigationsGruppen } from '@/lib/navigation';
import { PZ88_POSITION } from '@/lib/bks-pz88/kern';
import { MAGTEC_POSITION } from '@/lib/abus-magtec/kern';
import type { CodeLine, Guide, Rubrik, ShopKategorie, StandardArticle, Verfuegbarkeit } from '@/lib/types';
import { artikelVerfuegbarkeit } from '@/lib/varianten';

export type SucheBereich = 'Leistungen' | 'Produkte' | 'Ratgeber' | 'Fragen';

/** Sichtbares Typ-Label eines Vorschlags (A-110, P8). */
export type SucheTyp = 'Artikel' | 'Schlüssel nach Code' | 'Kategorie' | 'Leistung' | 'Ratgeber';

/** Reihenfolge der Bereiche in den Vorschlägen. */
export const BEREICHE: readonly SucheBereich[] = ['Leistungen', 'Produkte', 'Ratgeber', 'Fragen'];

/** Adresse des Suchindex auf dem Server (Route `suche/index-daten`). */
export const INDEX_ADRESSE = '/suche/index-daten';

/** Höchstzahl der Vorschläge im Feld. */
export const VORSCHLAG_GRENZE = 8;

export interface SucheEintrag {
  titel: string;
  bereich: SucheBereich;
  href: string;
  /** Normalisierter Text, in dem gesucht wird (Titel plus Angaben wie Hersteller oder Begriff). */
  suchtext: string;
  /** Sichtbares Typ-Label, z. B. „Artikel“ oder „Schlüssel nach Code“ (A-110, P8). */
  typ?: SucheTyp;
  /** Artikel-ID, nur bei Artikeln. */
  id?: string;
  /** Echtes Foto aus den Daten, nur mit eigener Adresse (beginnt mit „/“, nicht mit „//“); sonst fehlt das Feld. */
  bildUrl?: string;
  /** Verfügbarkeit, nur bei Artikeln (A-110, P8). Keine Preise in den Vorschlägen (R9). */
  verfuegbarkeit?: Verfuegbarkeit;
  /**
   * Zusatz neben dem Typ-Label: beim Code-Vorschlag „Passende Produkte anzeigen“, bei gleichlautenden Titeln im
   * selben Bereich der Menübereich, aus dem der Eintrag stammt (etwa zweimal „Schlüssel nachbestellen“).
   */
  hinweis?: string;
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
  /** Standardartikel (A-110, P8); Beispiel-Artikel bleiben draußen. */
  artikel?: StandardArticle[];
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

/** Zusatzfelder eines Eintrags (A-110, P8); fehlende Angaben bleiben weg. */
type Zusatz = Partial<Pick<SucheEintrag, 'typ' | 'id' | 'bildUrl' | 'verfuegbarkeit' | 'hinweis'>>;

function eintrag(
  titel: string,
  bereich: SucheBereich,
  href: string,
  zusatz: Array<string | undefined> = [],
  felder: Zusatz = {},
): SucheEintrag {
  const suchtext = normalisiere([titel, ...zusatz].filter(Boolean).join(' '));
  return { titel, bereich, href, suchtext, ...felder };
}

/**
 * Adresse eines Fotos für die Vorschläge: nur eigene Adressen, die mit „/“ beginnen und nicht mit „//“ (A-110, P8).
 * Fremde oder protokoll-relative Adressen ergeben `undefined`.
 */
export function eigeneBildAdresse(url: string | null | undefined): string | undefined {
  if (!url) return undefined;
  return url.startsWith('/') && !url.startsWith('//') ? url : undefined;
}

/**
 * Gleichlautende Titel im selben Bereich bekommen ihren Menübereich als Hinweis, damit die Vorschläge
 * unterscheidbar sind. Einträge mit eigenem Hinweis oder ohne bekannte Herkunft bleiben, wie sie sind.
 */
function mitHerkunft(eintraege: SucheEintrag[], herkunft: ReadonlyMap<SucheEintrag, string>): SucheEintrag[] {
  const schluessel = (e: SucheEintrag) => `${e.bereich}|${e.titel}`;
  const zahl = new Map<string, number>();
  for (const e of eintraege) zahl.set(schluessel(e), (zahl.get(schluessel(e)) ?? 0) + 1);
  return eintraege.map((e) => {
    const quelle = herkunft.get(e);
    return (zahl.get(schluessel(e)) ?? 0) > 1 && quelle && !e.hinweis && quelle !== e.titel ? { ...e, hinweis: quelle } : e;
  });
}

/** Baut den Index aus den Quelldaten. Reine Funktion: gleiche Eingabe, gleicher Index. */
export function baueIndex(quellen: SucheQuellen): SucheEintrag[] {
  const eintraege: SucheEintrag[] = [];
  // Menübereich je Navigationsziel; er unterscheidet gleichlautende Titel (`mitHerkunft`).
  const herkunft = new Map<SucheEintrag, string>();
  const ausNavigation = (e: SucheEintrag, bereich: string) => {
    herkunft.set(e, bereich);
    eintraege.push(e);
  };

  // Leistungen: alle Ziele der Hauptnavigation (Rubriken und Verweise der Bereiche), ohne Doppelte.
  for (const gruppe of navigationsGruppen(quellen.rubriken)) {
    for (const rubrik of gruppe.rubriken) {
      ausNavigation(eintrag(rubrik.label, 'Leistungen', rubrik.href, [rubrik.zusatz, gruppe.label], { typ: 'Leistung' }), gruppe.label);
    }
    for (const spalte of gruppe.spalten) {
      for (const link of spalte.links) {
        ausNavigation(eintrag(link.label, 'Leistungen', link.href, [link.description, spalte.title], { typ: 'Leistung' }), gruppe.label);
      }
    }
    for (const link of gruppe.weitere) {
      ausNavigation(eintrag(link.label, 'Leistungen', link.href, [link.description], { typ: 'Leistung' }), gruppe.label);
    }
  }

  // Produkte: sichtbare Shop-Kategorien. Artikel-Kategorien führen zu ihrer Artikelliste, Unterkategorien der
  // Codeprodukte zu ihrer Seite unter /schluessel-nach-code/kategorie/…, alle übrigen zu ihrem gepflegten Ziel.
  // Die Hauptkategorie „Schlüssel nach Code“ hat keine eigene Kategorieseite: ihr Ziel ist die Liste (A-110).
  const sichtbar = sichtbareKategorien(quellen.kategorien);
  const ersteId = ersteArtikelKategorie(quellen.kategorien)?.id;
  for (const kategorie of sichtbar) {
    const href =
      kategorie.art === 'artikel'
        ? artikelListePfad(kategorie, ersteId)
        : istCodeUnterkategorie(quellen.kategorien, kategorie)
          ? kategoriePfad(kategorie.slug)
          : kategorie.ziel;
    eintraege.push(eintrag(kategorie.name, 'Produkte', href, [kategorie.beschreibung], { typ: 'Kategorie' }));
  }

  // Produkte: die Zylindersysteme und der Schließplan (Plan „Direkt kaufen“ 12/2026), nur solange der Shop die
  // Zylinder zeigt (sichtbare Konfigurator-Kategorie, wie `zeigtZylinderSysteme`). Wer „bks“, „abus“ oder
  // „profilzylinder“ sucht, landet so beim Kaufweg. Texte aus den Positionsdaten, keine Preise.
  if (sichtbar.some((k) => !k.eltern && k.art === 'konfigurator' && k.ziel.startsWith('/gleichschliessende-zylinder'))) {
    const zylinder = ['Profilzylinder', 'Schließzylinder', 'Doppelzylinder', 'Knaufzylinder', 'Halbzylinder'];
    eintraege.push(eintrag('BKS PZ 88', 'Produkte', '/bks-pz-88', zylinder, { typ: 'Kategorie' }));
    eintraege.push(eintrag(PZ88_POSITION.einzel.label, 'Produkte', PZ88_POSITION.einzel.konfigurator, [PZ88_POSITION.einzel.kurz, ...zylinder], { typ: 'Kategorie' }));
    eintraege.push(eintrag(PZ88_POSITION.sperr.label, 'Produkte', PZ88_POSITION.sperr.konfigurator, [PZ88_POSITION.sperr.kurz, 'Gleichschließend'], { typ: 'Kategorie' }));
    eintraege.push(eintrag('ABUS Magtec.1500', 'Produkte', '/abus-magtec', [MAGTEC_POSITION.einzel.label, MAGTEC_POSITION.sperr.label], { typ: 'Kategorie' }));
    eintraege.push(eintrag('Schließplan selbst anlegen', 'Produkte', '/schliessanlagen/konfigurator/schliessplan', ['Schließplan', 'Gleichschließung', 'Sperrschließung'], { typ: 'Kategorie' }));
  }

  // Produkte: öffentliche Standardartikel (A-110, P8). Beispiel-Artikel erscheinen nie. Suchtext: Name,
  // gepflegte Artikelnummern der Varianten, Hersteller (nur gepflegt) und Schlagworte. Keine Preise.
  for (const artikel of ohneBeispiele(quellen.artikel ?? [])) {
    const artikelnummern = (artikel.varianten ?? []).map((v) => v.artikelnummer);
    eintraege.push(
      eintrag(artikel.name, 'Produkte', artikelPfad(artikel.slug), [...artikelnummern, gepflegt(artikel.manufacturer), ...(artikel.tags ?? [])], {
        typ: 'Artikel',
        id: artikel.id,
        bildUrl: eigeneBildAdresse(artikel.image?.bild?.url),
        verfuegbarkeit: artikelVerfuegbarkeit(artikel),
      }),
    );
  }

  // Produkte: aktive Codelinien, Hersteller und Bezeichnung, Ziel ist die Produktseite.
  for (const linie of quellen.codeLines) {
    if (linie.active === false) continue;
    eintraege.push(
      eintrag(
        linie.name,
        'Produkte',
        `/schluessel-nach-code/${linie.slug}`,
        [linie.manufacturer, linie.application, linie.keyType, linie.system, linie.codeSeries],
        { typ: 'Schlüssel nach Code' },
      ),
    );
  }

  // Ratgeber.
  for (const guide of quellen.guides) {
    eintraege.push(eintrag(guide.title, 'Ratgeber', `/ratgeber/${guide.slug}`, [guide.excerpt], { typ: 'Ratgeber' }));
  }

  return mitHerkunft(eintraege, herkunft);
}

/** Index aus den Standarddaten ohne Musterlinien und Musterartikel (Rückfall, wenn der Server nicht antwortet). */
async function ladeStandardIndex(): Promise<SucheEintrag[]> {
  const { defaults } = await import('@/lib/data/defaults');
  return baueIndex({
    rubriken: defaults.rubriken(),
    kategorien: defaults.kategorien(),
    codeLines: ohneBeispiele(defaults.codeLines()),
    guides: defaults.guides(),
    artikel: ohneBeispiele(defaults.standardArticles()),
  });
}

/** Index vom Server; `null` bei Fehler, Nicht-OK oder falscher Form. Die Anfrage trägt keinen Suchbegriff. */
async function holeServerIndex(): Promise<SucheEintrag[] | null> {
  try {
    const antwort = await fetch(INDEX_ADRESSE);
    if (!antwort.ok) return null;
    const daten: unknown = await antwort.json();
    return Array.isArray(daten) ? (daten as SucheEintrag[]) : null;
  } catch {
    return null;
  }
}

let standardIndex: Promise<SucheEintrag[]> | undefined;

/**
 * Index der Seite, einmal je Seite geladen: vom Server (`/suche/index-daten`), bei Fehlern aus den Standarddaten.
 * Gesucht wird im Browser; Suchbegriffe werden weder gesendet noch gespeichert (A-110, P8).
 */
export function ladeIndex(): Promise<SucheEintrag[]> {
  standardIndex ??= holeServerIndex().then((daten) => daten ?? ladeStandardIndex());
  return standardIndex;
}

/** Sieht die Eingabe wie ein Schlüsselcode aus: 2 bis 12 Zeichen, Buchstaben und Ziffern, beides gemischt. */
export function istSchluesselCode(eingabe: string): boolean {
  const ohne = eingabe.trim().replace(/\s+/g, '');
  return /^[A-Za-z0-9]{2,12}$/.test(ohne) && /[A-Za-z]/.test(ohne) && /[0-9]/.test(ohne);
}

/**
 * Vorschlag „Schlüssel nach Code: <Eingabe>“, nur wenn die Eingabe wie ein Code aussieht. Das Ziel ist die
 * Übersicht mit dem Adressparameter `code`, die die Codelinien dazu zeigt (P5, A-110).
 */
export function codeVorschlag(eingabe: string): SucheEintrag | null {
  if (!istSchluesselCode(eingabe)) return null;
  const code = eingabe.trim();
  return eintrag(`Schlüssel nach Code: ${code}`, 'Produkte', `/schluessel-nach-code?code=${encodeURIComponent(code)}#codelinien`, [], {
    typ: 'Schlüssel nach Code',
    hinweis: 'Passende Produkte anzeigen',
  });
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
