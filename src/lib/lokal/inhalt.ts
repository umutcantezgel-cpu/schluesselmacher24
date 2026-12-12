/*
 * Durchlauf durch die Abschnitte und Teile eines Hubs: Texte, Belege und belegpflichtige Stellen. Grundlage für
 * Prüfung (pruefung.ts), Nummerierung der Belege (belege.ts) und Strukturdaten (strukturdaten.ts). Reine Funktionen,
 * nur relative Importe.
 */

import type { HubAbschnitt, StadtHub, Teil, TeilArt } from './typen';

/** Teile, die die Seite aus Rubriken-Modell, Einstellungen und Ortsstamm füllt (kein Hub-Text). */
export const FAKTEN_TEILE: readonly TeilArt[] = ['wege', 'ablauf', 'versandarten', 'werkstatt', 'umlandtabelle'];

/** Sichtbare Redaktionstexte eines Teils (ohne die Fakten aus der Datenschicht). */
export function teilTexte(teil: Teil): string[] {
  switch (teil.art) {
    case 'absaetze':
      return teil.aussagen.map((aussage) => aussage.text);
    case 'zwischentitel':
      return [teil.text];
    case 'einschaetzung':
      return [teil.text];
    case 'regeln':
      return [...teil.regeln.flatMap((regel) => [regel.fundstelle, regel.geltung, regel.text]), teil.hinweis];
    case 'zahlen':
      return [...teil.eintraege.flatMap((eintrag) => [eintrag.zahl, eintrag.einheit, eintrag.text, ...(eintrag.folge ? [eintrag.folge] : [])]), ...(teil.hinweis ? [teil.hinweis] : [])];
    case 'zustaendigkeiten':
      return [teil.titel, ...teil.eintraege.flatMap((eintrag) => [eintrag.thema, eintrag.stelle, eintrag.hinweis])];
    case 'schritte':
      return [teil.titel, ...teil.schritte.flatMap((schritt) => [schritt.titel, schritt.text])];
    case 'tabelle':
      return [teil.titel, ...teil.spalten, ...teil.zeilen.flatMap((zeile) => zeile.zellen), ...(teil.fussnote ? [teil.fussnote] : [])];
    case 'verweis':
      return [teil.text, ...(teil.erklaerung ? [teil.erklaerung] : [])];
    case 'wege':
    case 'ablauf':
    case 'versandarten':
    case 'werkstatt':
    case 'umlandtabelle':
      return [];
  }
}

/** Belegkennungen eines Teils in Anzeigereihenfolge. */
export function teilBelege(teil: Teil): string[] {
  switch (teil.art) {
    case 'absaetze':
      return teil.aussagen.flatMap((aussage) => aussage.belege);
    case 'regeln':
      return teil.regeln.flatMap((regel) => regel.belege);
    case 'zahlen':
      return teil.eintraege.flatMap((eintrag) => eintrag.belege);
    case 'zustaendigkeiten':
      return teil.eintraege.flatMap((eintrag) => eintrag.belege);
    case 'schritte':
      return teil.schritte.flatMap((schritt) => schritt.belege ?? []);
    case 'tabelle':
      return teil.zeilen.flatMap((zeile) => zeile.belege);
    default:
      return [];
  }
}

/** Belegpflichtige Stellen eines Teils ohne Beleg, als lesbare Fundstellen. */
export function teilUnbelegt(teil: Teil, ort: string): string[] {
  const ohne: string[] = [];
  const pruefe = (stelle: string, belege: readonly string[]) => {
    if (belege.length === 0) ohne.push(`${ort}, ${stelle}`);
  };
  switch (teil.art) {
    case 'absaetze':
      teil.aussagen.forEach((aussage, index) => pruefe(`Absatz ${index + 1}`, aussage.belege));
      break;
    case 'regeln':
      teil.regeln.forEach((regel) => pruefe(`Regel „${regel.fundstelle}“`, regel.belege));
      break;
    case 'zahlen':
      teil.eintraege.forEach((eintrag) => pruefe(`Zahl „${eintrag.einheit}“`, eintrag.belege));
      break;
    case 'zustaendigkeiten':
      teil.eintraege.forEach((eintrag) => pruefe(`Zuständigkeit „${eintrag.thema}“`, eintrag.belege));
      break;
    case 'tabelle':
      teil.zeilen.forEach((zeile, index) => pruefe(`Tabelle „${teil.titel}“, Zeile ${index + 1}`, zeile.belege));
      break;
    default:
      break;
  }
  return ohne;
}

/** Alle sichtbaren Redaktionstexte eines Abschnitts. */
export function abschnittTexte(abschnitt: HubAbschnitt): string[] {
  return [abschnitt.titel, ...(abschnitt.lead ? [abschnitt.lead] : []), ...abschnitt.teile.flatMap(teilTexte)];
}

/** Alle sichtbaren Redaktionstexte eines Hubs (ohne Belegliste und ohne Texte aus dem Rubriken-Modell). */
export function hubTexte(hub: StadtHub): string[] {
  return [hub.titel, hub.kurzantwort, ...hub.abschnitte.flatMap(abschnittTexte)];
}

/** Belegkennungen in der Reihenfolge, in der die Seite sie zeigt, ohne Doppelte. */
export function verwendeteBelege(hub: StadtHub): string[] {
  return [...new Set(hub.abschnitte.flatMap((abschnitt) => abschnitt.teile.flatMap(teilBelege)))];
}

/** Belegpflichtige Stellen des Hubs ohne Beleg. */
export function unbelegteStellen(hub: StadtHub): string[] {
  return hub.abschnitte.flatMap((abschnitt) => abschnitt.teile.flatMap((teil) => teilUnbelegt(teil, `„${abschnitt.titel}“`)));
}

/** Arten der Teile, die der Hub irgendwo verwendet. */
export function verwendeteTeilArten(hub: StadtHub): Set<TeilArt> {
  return new Set(hub.abschnitte.flatMap((abschnitt) => abschnitt.teile.map((teil) => teil.art)));
}

/** Interne Verweise des Hubs (Teile `verweis`). */
export function interneVerweise(hub: StadtHub): string[] {
  return hub.abschnitte.flatMap((abschnitt) => abschnitt.teile.flatMap((teil) => (teil.art === 'verweis' ? [teil.href] : [])));
}
