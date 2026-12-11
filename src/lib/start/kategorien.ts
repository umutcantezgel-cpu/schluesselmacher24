/*
 * Kategorieraster der Startseite (Dokument 08, Abschnitt 6; Dokument 12, Abschnitt 3.2): zwölf Ziele in
 * zwei Reihen. Titel sind Entwürfe zur Freigabe durch den Inhaber; „Gehäuse-Reparatur“ heißt nach F-08-3
 * „Reparatur von Gehäusen“. Die Ziele weichen bewusst vom Feld `ziel` in content/kategorien.json ab, das
 * für den Shop gilt. Keine Artikelzahlen (R4); `hinweis` nur, wo die Seite heute „Individuelle Anfrage“ zeigt.
 */

export interface StartKategorie {
  id: string;
  titel: string;
  href: string;
  /** Bild-ID im Bildregister (Familie K); fehlt das Bild, zeigt der Rahmen den Platzhalter. */
  bildId: string;
  hinweis?: string;
}

export const START_KATEGORIEN: readonly StartKategorie[] = [
  { id: 'autoschluessel', titel: 'Autoschlüssel', href: '/autoschluessel', bildId: 'K03' },
  { id: 'schluessel-nach-code', titel: 'Schlüssel nach Code', href: '/schluessel-nach-code', bildId: 'K01' },
  { id: 'schluessel-nach-vorlage', titel: 'Schlüssel nach Vorlage', href: '/schluessel-nach-vorlage', bildId: 'K02' },
  { id: 'gleichschliessende-zylinder', titel: 'Gleichschließende Zylinder', href: '/gleichschliessende-zylinder', bildId: 'K07' },
  { id: 'schliessanlagen', titel: 'Schließanlagen', href: '/schliessanlagen', bildId: 'K08' },
  { id: 'zutritt', titel: 'Zutrittslösungen', href: '/elektronische-zutrittsloesungen', bildId: 'K09' },
  { id: 'gehaeuse-teile', titel: 'Gehäuse und Ersatzteile', href: '/autoschluessel/gehaeuse/teile', bildId: 'K04' },
  { id: 'gehaeuse-reparatur', titel: 'Reparatur von Gehäusen', href: '/autoschluessel/gehaeuse', bildId: 'K05' },
  { id: 'customizing', titel: 'Customizing', href: '/autoschluessel/customizing', bildId: 'K06' },
  { id: 'panikschloesser', titel: 'Panikschlösser', href: '/artikel/kategorie/panikschloesser', bildId: 'K10', hinweis: 'Auf Anfrage' },
  { id: 'tuergarnituren', titel: 'Türgarnituren und Beschläge', href: '/artikel/kategorie/tuergarnituren', bildId: 'K11', hinweis: 'Auf Anfrage' },
  { id: 'sicherheitstechnik', titel: 'Sicherheitstechnik', href: '/sicherheitstechnik', bildId: 'K14' },
];
