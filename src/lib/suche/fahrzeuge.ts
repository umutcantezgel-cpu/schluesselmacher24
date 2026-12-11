/*
 * Fahrzeuge in der Seitensuche (FZ-28, A-119): Reihen aus dem Fahrzeugkatalog beider Klassen (Pkw und Kraftrad) als
 * Vorschläge mit demselben Ziel wie in der Fahrzeugübersicht (`reiheZiel`). Der Katalog steht nicht im Suchindex; das
 * Feld lädt ihn erst beim Tippen nach (dieselben statischen Adressen wie Assistent und Übersicht). Gesucht wird im
 * Browser, der Suchbegriff geht nie hinaus. Reine Funktionen bis auf `ladeFahrzeugKataloge`.
 */

import { KATALOG_ADRESSE, type KatalogEintrag } from '@/components/autoschluessel/fahrzeug-ziel';
import { ANFRAGE_FORMULAR } from '@/lib/fahrzeuge/anfrage-klassen';
import { MARKEN_ALIAS, normalisiere as fahrzeugNormal, sucheFahrzeuge, UNTERMARKEN } from '@/lib/fahrzeuge/suche';
import { klasseDes, reiheZiel, zuordnungFuer, type ReiheZielArt, type ZielMarke } from '@/lib/fahrzeuge/uebersicht';
import { normalisiere, type SucheEintrag } from './index';

/** Hinweis je Ziel: Art des Fahrzeugs und wohin der Vorschlag führt. Keine Preise (R9). */
export const REIHEN_HINWEIS: Readonly<Record<ReiheZielArt, string>> = {
  gepflegt: 'Auto, Modellseite',
  marke: 'Auto, Anfrage',
  anfrage: 'Auto, Anfrage',
  kraftrad: 'Motorrad oder Roller, Anfrage',
};

/** Katalog beider Klassen mit dem gepflegten Bestand, einmal vorbereitet (die Zuordnung der Marken kostet). */
export interface FahrzeugQuelle {
  katalog: readonly KatalogEintrag[];
  marken: readonly ZielMarke[];
  zuordnung: ReadonlyMap<string, string>;
  /** Krafträder nur, solange die Rubrik Motorradschlüssel läuft (sonst führte der Vorschlag auf eine pausierte Anfrage). */
  kraftrad: boolean;
}

/** Bereitet Katalog und Bestand für `fahrzeugTreffer` vor. */
export function fahrzeugQuelle(
  katalog: readonly KatalogEintrag[],
  marken: readonly ZielMarke[],
  { kraftrad = true }: { kraftrad?: boolean } = {},
): FahrzeugQuelle {
  return { katalog, marken, zuordnung: zuordnungFuer(katalog, marken), kraftrad };
}

/** Läuft die Rubrik Motorradschlüssel? Im Index steht ihre Seite nur dann (Leistungen nur aus Rubriken „live“). */
export function kraftradImIndex(index: readonly Pick<SucheEintrag, 'bereich' | 'href'>[]): boolean {
  const einstieg = ANFRAGE_FORMULAR.motorrad.einstieg;
  return index.some((e) => e.bereich === 'Leistungen' && e.href === einstieg);
}

/**
 * Gepflegter Bestand aus den Fahrzeug-Einträgen des Suchindex (Adressen `/autoschluessel/marken/{marke}/{modell}`).
 * Das Feld kennt die Automarken nur über den Index; mehr als die Slugs braucht das Ziel nicht.
 */
export function zielMarkenAusIndex(index: readonly Pick<SucheEintrag, 'bereich' | 'href'>[]): ZielMarke[] {
  const marken = new Map<string, Set<string>>();
  for (const e of index) {
    if (e.bereich !== 'Fahrzeuge') continue;
    const teile = /^\/autoschluessel\/marken\/([^/?#]+)(?:\/([^/?#]+))?$/.exec(e.href);
    if (!teile) continue;
    const make = decodeURIComponent(teile[1]);
    const modelle = marken.get(make) ?? new Set<string>();
    if (teile[2]) modelle.add(decodeURIComponent(teile[2]));
    marken.set(make, modelle);
  }
  return [...marken].map(([slug, modelle]) => ({ slug, models: [...modelle].map((m) => ({ slug: m })) }));
}

/**
 * Trifft mindestens ein Wort der Eingabe ein Wort der Reihe genau (Marke, Kurzform, Reihe, weiterer Name, Generation,
 * Handelsname)? Die Fahrzeugsuche lässt Wortanfänge und Tippfehler gelten; in der Seitensuche ergäbe das bei
 * allgemeinen Begriffen („Tür“ → „Turismo“) Fahrzeuge, nach denen niemand gesucht hat.
 */
export function trifftGenau(eingabe: string, e: KatalogEintrag): boolean {
  const woerter = fahrzeugNormal(eingabe)
    .split(' ')
    .filter(Boolean)
    .flatMap((w) => [w, ...fahrzeugNormal(MARKEN_ALIAS[w] ?? '').split(' '), UNTERMARKEN[w] ?? ''])
    .filter(Boolean);
  const text = fahrzeugNormal(
    [e.marke, e.reihe, ...(e.alias ?? []), ...(e.generationen ?? []).map((g) => g.bezeichnung), e.suchwoerter ?? ''].join(' '),
  );
  const eigene = new Set([...text.split(' '), fahrzeugNormal(e.reihe).replace(/ /g, '')]);
  return woerter.some((w) => eigene.has(w));
}

/**
 * Vorschläge aus dem Katalog zur Eingabe (ab zwei Zeichen), beste zuerst, höchstens `hoechstens`: Titel „Marke Reihe“,
 * Typ „Fahrzeug“, Ziel wie in der Übersicht (Modellseite, Assistent mit Reihe, Anfrage).
 */
export function fahrzeugTreffer(eingabe: string, quelle: FahrzeugQuelle, hoechstens = Number.POSITIVE_INFINITY): SucheEintrag[] {
  if (normalisiere(eingabe).length < 2 || hoechstens <= 0) return [];
  const ergebnis: SucheEintrag[] = [];
  for (const { reihe } of sucheFahrzeuge(eingabe, quelle.katalog, { hoechstens: Number.POSITIVE_INFINITY })) {
    if (!quelle.kraftrad && klasseDes(reihe) === 'kraftrad') continue;
    if (!trifftGenau(eingabe, reihe)) continue;
    const ziel = reiheZiel(reihe, quelle.marken, quelle.zuordnung);
    const titel = `${reihe.marke} ${reihe.reihe}`;
    ergebnis.push({ titel, bereich: 'Fahrzeuge', href: ziel.href, suchtext: normalisiere(titel), typ: 'Fahrzeug', hinweis: REIHEN_HINWEIS[ziel.art] });
    if (ergebnis.length >= hoechstens) break;
  }
  return ergebnis;
}

let kataloge: Promise<KatalogEintrag[]> | undefined;

/**
 * Pkw- und Kraftrad-Katalog aus den statischen Adressen, einmal je Seite. Schlägt eine fehl, fehlen nur ihre Reihen;
 * schlagen beide fehl, gibt es keine Fahrzeug-Vorschläge, und der nächste Aufruf versucht es erneut.
 */
export function ladeFahrzeugKataloge(): Promise<KatalogEintrag[]> {
  kataloge ??= Promise.all(
    [KATALOG_ADRESSE.pkw, KATALOG_ADRESSE.kraftrad].map(async (adresse) => {
      try {
        const antwort = await fetch(adresse, { headers: { Accept: 'application/json' } });
        if (!antwort.ok) return null;
        const daten: unknown = await antwort.json();
        return Array.isArray(daten) ? (daten as KatalogEintrag[]) : null;
      } catch {
        return null;
      }
    }),
  ).then((teile) => {
    if (teile.every((t) => t === null)) kataloge = undefined;
    return teile.flatMap((t) => t ?? []);
  });
  return kataloge;
}
