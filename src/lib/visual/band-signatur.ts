/**
 * Signaturmotive des dunklen Bandes (Runde 7, A-133; DESIGN.md „Bildsprache“): Jeder Bereich zeigt im Abschlussband
 * ein eigenes Teil seiner Mechanik statt derselben Zylinderzeichnung auf allen Seiten. Die Motive sind Graustufen auf
 * Schwarz und mischen sich aufhellend mit dem Band. Die Zuordnung geht über den ersten Pfadteil; Bereiche ohne Eintrag
 * (Standorte, Partner) behalten die bisherige Bühne.
 */
export type BandSignatur =
  | 'schliessbart'
  | 'profilnuten'
  | 'rohlingsfaecher'
  | 'stiftsaeulen'
  | 'kern'
  | 'stiftkreis'
  | 'raendelband'
  | 'guilloche'
  | 'federachse';

const NACH_BEREICH: Record<string, BandSignatur> = {
  autoschluessel: 'schliessbart',
  motorradschluessel: 'schliessbart',
  'roller-und-kleinstfahrzeuge': 'schliessbart',
  'e-scooter': 'schliessbart',
  seniorenmobile: 'schliessbart',
  fahrradschluessel: 'schliessbart',
  'schluessel-nach-code': 'profilnuten',
  'schluessel-nach-vorlage': 'rohlingsfaecher',
  'schluessel-einschicken': 'rohlingsfaecher',
  shop: 'rohlingsfaecher',
  artikel: 'rohlingsfaecher',
  'gleichschliessende-zylinder': 'stiftsaeulen',
  'bks-pz-88': 'stiftsaeulen',
  'abus-magtec': 'stiftsaeulen',
  schliessanlagen: 'kern',
  'elektronische-zutrittsloesungen': 'stiftkreis',
  'tuer-und-schliesstechnik': 'raendelband',
  sicherheitstechnik: 'guilloche',
  'service-und-termin': 'federachse',
  kundenservice: 'federachse',
  informationsportal: 'federachse',
  ratgeber: 'federachse',
  tutorials: 'federachse',
};

/** Motiv zum Pfad (`/autoschluessel/marken` → `schliessbart`) oder `null`, wenn der Bereich keins hat. */
export function signaturFuer(pfad: string | null | undefined): BandSignatur | null {
  const bereich = (pfad ?? '').split('/').filter(Boolean)[0];
  return (bereich && NACH_BEREICH[bereich]) || null;
}
