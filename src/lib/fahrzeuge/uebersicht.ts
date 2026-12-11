/*
 * Öffentliche Fahrzeugübersicht (A-047, FZ-11, FZ-12, FZ-14, FZ-27): Marken und Modellreihen des Katalogs als
 * durchsuchbare Übersicht auf bestehenden Seiten, ohne eigene Seite je Reihe (R2, R3). Reine Funktionen für Browser
 * und Server: Reihen nach Marke, Suche nach Marke gruppiert, Ziel je Reihe, belegte Angaben je Reihe und die
 * Quellenvermerke. Gezeigt wird nur, was KBA und Wikidata belegen (R4); keine Preise für Katalogreihen (R9).
 */

import {
  anfrageHref,
  fahrzeugZiel,
  KATALOG_QUELLE,
  KRAFTRAD_QUELLE,
  markenZuordnung,
  reihenJeBestandsmarke,
  type KatalogEintrag,
} from '@/components/autoschluessel/fahrzeug-ziel';
import { ANFRAGE_FORMULAR } from '@/lib/fahrzeuge/anfrage-klassen';
import { generationText } from '@/lib/fahrzeuge/auswahl';
import { sucheFahrzeuge } from '@/lib/fahrzeuge/suche';
import { VARIANTEN_QUELLE } from '@/lib/fahrzeuge/varianten';
import { formatNumber } from '@/lib/format';
import type { FahrzeugKlasse, VehicleMake } from '@/lib/types';

/** Natürliche Folge wie in den Auswahllisten: „2er“ vor „10“, „A3“ vor „A10“. */
const sortierer = new Intl.Collator('de', { numeric: true, sensitivity: 'base' });

/** Klasse eines Katalogeintrags; ohne Angabe Pkw (wie im Katalog). */
export function klasseDes(e: Pick<KatalogEintrag, 'klasse'>): FahrzeugKlasse {
  return e.klasse ?? 'pkw';
}

/* ---------- Gruppierung ----------------------------------------------------- */

/** Eine Marke mit ihren Reihen. */
export interface MarkenGruppe<T> {
  marke: string;
  reihen: T[];
}

/** Sichtbare Reihen einer Klasse nach Marke: Marken von A bis Z, Reihen in natürlicher Folge. */
export function nachMarke<T extends KatalogEintrag>(katalog: readonly T[], klasse: FahrzeugKlasse): MarkenGruppe<T>[] {
  const jeMarke = new Map<string, T[]>();
  for (const e of katalog) {
    if (!e.sichtbar || klasseDes(e) !== klasse) continue;
    const liste = jeMarke.get(e.marke);
    if (liste) liste.push(e);
    else jeMarke.set(e.marke, [e]);
  }
  return [...jeMarke]
    .sort(([a], [b]) => sortierer.compare(a, b))
    .map(([marke, reihen]) => ({ marke, reihen: reihen.sort((a, b) => sortierer.compare(a.reihe, b.reihe) || (a.id < b.id ? -1 : 1)) }));
}

/** Ergebnis der Suche: Treffer nach Marke gruppiert, Marken in der Folge ihres besten Treffers. */
export interface UebersichtSuche<T> {
  gruppen: MarkenGruppe<T>[];
  anzahl: number;
}

/** Mindestlänge der Eingabe, ab der die Übersicht sucht (wie die Fahrzeugsuche). */
export const SUCHE_AB = 2;

/**
 * Suche über alle Reihen einer Klasse mit der Fahrzeugsuche (Tippfehler, Kurzformen, Generationen), die Treffer nach
 * Marke gruppiert. Innerhalb einer Marke bleibt die Folge der Suche (bester Treffer zuerst).
 */
export function sucheNachMarke<T extends KatalogEintrag>(text: string, katalog: readonly T[], klasse: FahrzeugKlasse): UebersichtSuche<T> {
  if (text.trim().length < SUCHE_AB) return { gruppen: [], anzahl: 0 };
  const treffer = sucheFahrzeuge(text, katalog, { hoechstens: Number.POSITIVE_INFINITY, klasse });
  const jeMarke = new Map<string, T[]>();
  for (const { reihe } of treffer) {
    const liste = jeMarke.get(reihe.marke);
    if (liste) liste.push(reihe);
    else jeMarke.set(reihe.marke, [reihe]);
  }
  return { gruppen: [...jeMarke].map(([marke, reihen]) => ({ marke, reihen })), anzahl: treffer.length };
}

/**
 * Gruppen bis zu `grenze` Reihen (INP: bei 1.910 Krafträdern nie alles auf einmal): ganze Gruppen in ihrer Folge,
 * die letzte gekürzt. `weitere` zählt die Reihen, die nicht gezeigt werden.
 */
export function begrenzeGruppen<T>(gruppen: readonly MarkenGruppe<T>[], grenze: number): { gruppen: MarkenGruppe<T>[]; weitere: number } {
  const sichtbar: MarkenGruppe<T>[] = [];
  let rest = Math.max(0, grenze);
  let weitere = 0;
  for (const g of gruppen) {
    if (rest <= 0) {
      weitere += g.reihen.length;
      continue;
    }
    const teil = g.reihen.slice(0, rest);
    sichtbar.push(teil.length === g.reihen.length ? g : { marke: g.marke, reihen: teil });
    weitere += g.reihen.length - teil.length;
    rest -= teil.length;
  }
  return { gruppen: sichtbar, weitere };
}

/* ---------- Ziel je Reihe ---------------------------------------------------- */

/**
 * Was die Ziele vom gepflegten Bestand brauchen: die Slugs der Marken und ihrer Modelle. Mehr geht nicht an den
 * Browser (keine Preise, Texte oder Fotos).
 */
export interface ZielMarke {
  slug: string;
  models: ReadonlyArray<{ slug: string }>;
}

/** Schlanker Bestand für den Browser aus den gepflegten Marken (content/vehicles.json bzw. Backend). */
export function zielMarken(makes: readonly VehicleMake[]): ZielMarke[] {
  return makes.map((m) => ({ slug: m.slug, models: m.models.map((x) => ({ slug: x.slug })) }));
}

/**
 * `fahrzeugZiel` und `markenZuordnung` lesen vom Bestand nur die Slugs von Marke und Modell. Der schlanke Bestand
 * wird ihnen deshalb unverändert gereicht; der Test „gleiches Ziel wie mit dem vollen Bestand“ sichert das ab.
 */
function alsMarken(marken: readonly ZielMarke[]): readonly VehicleMake[] {
  return marken as readonly VehicleMake[];
}

/** Katalogmarke → Marken-Slug des Bestands (nur über verknüpfte Reihen, wie `markenZuordnung`). */
export function zuordnungFuer(katalog: readonly KatalogEintrag[], marken: readonly ZielMarke[]): Map<string, string> {
  return markenZuordnung(katalog, alsMarken(marken));
}

/** Anker des Abschnitts mit der Übersicht auf /autoschluessel/marken und /motorradschluessel (kein Filter in der Adresse). */
export const UEBERSICHT_ANKER = 'fahrzeug-finder';

/** Kraftrad-Übersicht auf der Seite Motorradschlüssel; Roller und Kleinstfahrzeuge verweisen dorthin (R2: keine neue Seite). */
export const KRAFTRAD_UEBERSICHT_ADRESSE = `${ANFRAGE_FORMULAR.motorrad.einstieg ?? '/motorradschluessel'}#${UEBERSICHT_ANKER}`;

/** Adresse des Autoschlüssel-Assistenten. */
export const ASSISTENT_ADRESSE = '/autoschluessel/anfrage';

/** Adresse der Anfrage für Motorrad und zugelassene Roller (Kraftrad-Katalog). */
export const KRAFTRAD_ANFRAGE_ADRESSE = ANFRAGE_FORMULAR.motorrad.anfrage;

/** Modellseite eines gepflegten Modells. */
export function modellSeite(makeSlug: string, modelSlug: string): string {
  return `/autoschluessel/marken/${encodeURIComponent(makeSlug)}/${encodeURIComponent(modelSlug)}`;
}

/** Markenseite einer gepflegten Marke. */
export function markenSeite(makeSlug: string): string {
  return `/autoschluessel/marken/${encodeURIComponent(makeSlug)}`;
}

/**
 * Assistent mit vorbelegter Marke (`?marke=`, wie bisher) und der Katalogreihe (`?reihe=`); der Assistent prüft beides
 * gegen seine Daten und übergeht, was nicht passt.
 */
export function assistentMitReihe(makeSlug: string, reiheId: string): string {
  return `${ASSISTENT_ADRESSE}?marke=${encodeURIComponent(makeSlug)}&reihe=${encodeURIComponent(reiheId)}`;
}

/** Anfrage Motorrad oder Roller mit der Katalogreihe (`?reihe=`). */
export function kraftradAnfrage(reiheId: string): string {
  return `${KRAFTRAD_ANFRAGE_ADRESSE}?reihe=${encodeURIComponent(reiheId)}`;
}

/** Art des Ziels: gepflegtes Modell, gepflegte Marke, Anfrage „Fahrzeug nicht gefunden“ oder Kraftrad-Anfrage. */
export type ReiheZielArt = 'gepflegt' | 'marke' | 'anfrage' | 'kraftrad';

/** Text der Handlung und kurzer Hinweis, wohin sie führt. Keine Preise (R9), keine Zusagen. */
export const ZIEL_TEXT: Readonly<Record<ReiheZielArt, { knopf: string; hinweis: string }>> = {
  gepflegt: { knopf: 'Modellseite ansehen', hinweis: 'Schlüsselarten und Preise' },
  marke: { knopf: 'Anfrage stellen', hinweis: 'Preis nach Prüfung Ihrer Angaben' },
  anfrage: { knopf: 'Anfrage stellen', hinweis: 'Anfrage mit Fahrzeugschein und drei Schlüsselfotos' },
  kraftrad: { knopf: 'Anfrage stellen', hinweis: 'Anfrage mit Fahrzeugschein und drei Schlüsselfotos' },
};

export interface ReiheZiel {
  art: ReiheZielArt;
  href: string;
  knopf: string;
  hinweis: string;
}

/**
 * Wohin eine Reihe führt (Handlung der Übersicht und der Seitensuche): Kraftrad in die Motorrad-Anfrage mit
 * `?reihe=`; sonst nach `fahrzeugZiel` das gepflegte Modell auf seine Modellseite, eine Reihe einer gepflegten Marke
 * in den Assistenten mit `?reihe=`, alles übrige in die Anfrage „Fahrzeug nicht gefunden“ mit Marke und Reihe
 * (`anfrageHref`). Der Berechtigungsnachweis (R13) bleibt in jedem dieser Wege Pflicht.
 */
export function reiheZiel(e: KatalogEintrag, marken: readonly ZielMarke[], zuordnung: ReadonlyMap<string, string>): ReiheZiel {
  if (klasseDes(e) === 'kraftrad') return { art: 'kraftrad', href: kraftradAnfrage(e.id), ...ZIEL_TEXT.kraftrad };
  const ziel = fahrzeugZiel(e, alsMarken(marken), zuordnung);
  if (ziel.art === 'gepflegt') return { art: 'gepflegt', href: modellSeite(ziel.makeSlug, ziel.modelSlug), ...ZIEL_TEXT.gepflegt };
  if (ziel.art === 'marke') return { art: 'marke', href: assistentMitReihe(ziel.makeSlug, e.id), ...ZIEL_TEXT.marke };
  return { art: 'anfrage', href: anfrageHref({ marke: e.marke, reihe: e.reihe }), ...ZIEL_TEXT.anfrage };
}

/* ---------- Reihen einer gepflegten Marke ------------------------------------ */

/** Zeile der Liste „Alle Modellreihen“: Katalogeintrag mit seinem Ziel. */
export interface ModellreiheMitZiel {
  eintrag: KatalogEintrag;
  ziel: ReiheZiel;
}

/**
 * Alle Pkw-Reihen einer gepflegten Marke (FZ-12): die Reihen der Katalogmarken, deren verknüpfte Reihen auf diese Marke
 * zeigen (`markenZuordnung`, kein Abgleich über ähnliche Namen), je mit Ziel. Gepflegte Modelle zuerst, sonst in der
 * natürlichen Folge der Listen.
 */
export function reihenDerBestandsmarke(index: readonly KatalogEintrag[], make: VehicleMake): ModellreiheMitZiel[] {
  const marken = zielMarken([make]);
  const zuordnung = zuordnungFuer(index, marken);
  const reihen = reihenJeBestandsmarke(index, zuordnung).get(make.slug) ?? [];
  return gepflegteZuerst(
    reihen.map((eintrag) => ({ eintrag, ziel: reiheZiel(eintrag, marken, zuordnung) })),
    (z) => z.ziel.art === 'gepflegt',
  );
}

/** Die Katalogreihe, die auf ein gepflegtes Modell verweist („volkswagen/golf“), oder null. */
export function verknuepfteReihe<T extends Pick<KatalogEintrag, 'bestandsModell' | 'klasse' | 'sichtbar'>>(
  index: readonly T[],
  makeSlug: string,
  modelSlug: string,
): T | null {
  const schluessel = `${makeSlug}/${modelSlug}`;
  return index.find((e) => e.sichtbar && klasseDes(e) === 'pkw' && e.bestandsModell === schluessel) ?? null;
}

/* ---------- Angaben je Reihe ------------------------------------------------- */

/** Bestand laut KBA als Satz; ohne Bestand (Reihen nur aus FZ 10) nichts. */
export function bestandText(bestand: number | undefined): string | null {
  return bestand && bestand > 0 ? `In Deutschland zugelassen: ${formatNumber(bestand)}` : null;
}

/** Generationen mit Bauzeitraum, soweit Wikidata ihn nennt („Golf VII (2012 bis 2021)“). */
export function generationenTexte(e: Pick<KatalogEintrag, 'generationen'>): string[] {
  return (e.generationen ?? []).map((g) => generationText(g));
}

/** Gepflegte Reihen zuerst, sonst die Folge der Liste (Markenseite: „Alle Modellreihen“). */
export function gepflegteZuerst<T>(reihen: readonly T[], istGepflegt: (e: T) => boolean): T[] {
  return [...reihen.filter(istGepflegt), ...reihen.filter((e) => !istGepflegt(e))];
}

/** Zahl mit Nomen in Einzahl oder Mehrzahl: „1 Modellreihe“, „52 Modellreihen“. */
export function anzahlText(n: number, einzahl: string, mehrzahl: string): string {
  return `${formatNumber(n)} ${n === 1 ? einzahl : mehrzahl}`;
}

/* ---------- Quellen ---------------------------------------------------------- */

/** Quellenvermerk der Generationen (wie in Assistent und Anfrage). */
export const GENERATIONEN_QUELLE = 'Quelle der Generationen: Wikidata (CC0).';

/** Quellenvermerke der Marken und Reihen einer Klasse: Pkw mit FZ 12, FZ 2 und FZ 10 (KATALOG_QUELLE), Krafträder mit FZ 2. */
export function katalogVermerke(klasse: FahrzeugKlasse): string[] {
  return [klasse === 'kraftrad' ? KRAFTRAD_QUELLE : KATALOG_QUELLE];
}

/**
 * Sichtbare Quellenvermerke der Übersicht je Klasse: die Katalogvermerke, bei Pkw dazu Generationen und auf Wunsch
 * Motorisierungen. Krafträder tragen weder Generationen noch Motorisierungen (FZ 2.6).
 */
export function quellenVermerke(klasse: FahrzeugKlasse, { motorisierungen = klasse === 'pkw' }: { motorisierungen?: boolean } = {}): string[] {
  if (klasse === 'kraftrad') return katalogVermerke(klasse);
  return [...katalogVermerke(klasse), GENERATIONEN_QUELLE, ...(motorisierungen ? [VARIANTEN_QUELLE] : [])];
}
