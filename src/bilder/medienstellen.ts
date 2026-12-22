import { bildAusRegister } from './register';

/* ==========================================================================
   Plätze für das Medien-Paket vom 21.12.2026 (REQ-02, REQ-19, REQ-64)

   Je Katalogeintrag ein Platz mit fester Kennung im Bildregister und festem Seitenverhältnis. Bis zur Lieferung zeigt
   die Stelle ihre vorhandene Zeichnung oder ihr vorhandenes Bild; steht die Kennung im Register, zeigt sie das neue
   (`Medienbild`). Die Kennungen folgen den Familien des Einlese-Werkzeugs: K und F sind Freisteller, L sind Szenen.
   Eine Katalognummer ist keine Registerkennung: `A01` heißt im Register schon die Aufgaben-Kachel.

   Einlesen, Alternativtexte und Abnahme: _werkstatt/meeting-2026-12-21/medien-paket/EINLESEN.md.
   Nur auf dem Server verwenden (Bildregister); Bilder in Formularen stehen in `formularbilder.ts`.
   ========================================================================== */

export interface Medienstelle {
  /** Kennung im Bildregister, unter der das gelieferte Bild eingetragen wird. */
  bildId: string;
  /** Seitenverhältnis der Fläche, vor und nach der Lieferung gleich. */
  ratio: '1/1' | '4/3' | '16/9';
  /** Seite, auf der das Bild steht. */
  seite: string;
  /** Freisteller der Familie L (16:9): ganz zeigen statt beschneiden. */
  einpassen?: 'contain';
  /** Registerkennung der deckungsgleichen zweiten Ansicht: Beide erscheinen nur zusammen. */
  paar?: string;
  /** Mitte des Rings um die gezeigte Stelle, in Prozent des Bildes; erst am gelieferten Bild gemessen. */
  ring?: { x: number; y: number };
  /** Kennung der Marke aus content/vehicles.json; später der Slug einer Marke aus content/fahrzeugkatalog.json. */
  fahrzeug?: string;
}

const CODE = '/schluessel-nach-code';
const FOTOS = '/autoschluessel/anfrage';
const ANLAGEN = '/schliessanlagen';
const BKS = '/bks-pz-88';
const ABUS = '/abus-magtec';

/** Fahrzeug ohne Markenzeichen auf der Seite einer Marke. */
const auto = (bildId: string, fahrzeug: string): Medienstelle => ({
  bildId,
  ratio: '4/3',
  seite: `/autoschluessel/marken/${fahrzeug}`,
  fahrzeug,
});

const STELLEN = {
  // Los L01: Codeseite, Fundstelle, Foto-Anleitung
  M01: { bildId: 'K50', ratio: '1/1', seite: CODE },
  M02: { bildId: 'K51', ratio: '1/1', seite: CODE },
  M03: { bildId: 'K52', ratio: '1/1', seite: CODE },
  M04: { bildId: 'K53', ratio: '1/1', seite: CODE },
  M05: { bildId: 'L59', ratio: '4/3', seite: CODE },
  M06: { bildId: 'L60', ratio: '4/3', seite: CODE },
  M07: { bildId: 'L61', ratio: '4/3', seite: FOTOS },
  M08: { bildId: 'L62', ratio: '4/3', seite: '/service-und-termin/anfrage' },
  // Vorschlag für zwei fehlende Einträge: Seite 1 und Seite 2 des Schlüssels
  M09: { bildId: 'L70', ratio: '4/3', seite: FOTOS },
  M10: { bildId: 'L71', ratio: '4/3', seite: FOTOS },

  // Los L02: Zylinder mit Schnitt, Schließanlagen
  Z01: { bildId: 'L63', ratio: '16/9', seite: BKS, einpassen: 'contain', paar: 'L64' },
  'Z01-X': { bildId: 'L64', ratio: '16/9', seite: BKS, einpassen: 'contain', paar: 'L63' },
  Z02: { bildId: 'L65', ratio: '16/9', seite: ABUS, einpassen: 'contain', paar: 'L66' },
  'Z02-X': { bildId: 'L66', ratio: '16/9', seite: ABUS, einpassen: 'contain', paar: 'L65' },
  Z03: { bildId: 'L67', ratio: '16/9', seite: ANLAGEN, einpassen: 'contain' },
  Z04: { bildId: 'L68', ratio: '4/3', seite: ANLAGEN },
  Z05: { bildId: 'L69', ratio: '16/9', seite: ANLAGEN, einpassen: 'contain' },

  // Los L03: je Marke ein Fahrzeug
  A01: auto('F07', 'volkswagen'),
  A02: auto('F08', 'bmw'),
  A03: auto('F09', 'mercedes-benz'),
  A04: auto('F10', 'audi'),
  A05: auto('F11', 'opel'),
  A06: auto('F12', 'ford'),
  A07: auto('F13', 'skoda'),
  A08: auto('F14', 'seat'),
  A09: auto('F15', 'renault'),
  A10: auto('F16', 'toyota'),
  A11: auto('F17', 'fiat'),
  A12: auto('F18', 'hyundai'),

  // Los L04: Panikschloss, Zubehör, Aufmaß
  P01: { bildId: 'K54', ratio: '16/9', seite: '/ratgeber/panikschloss-welche-funktion' },
  P02: { bildId: 'K55', ratio: '4/3', seite: `${BKS}/konfigurator` },
  P03: { bildId: 'K56', ratio: '4/3', seite: `${BKS}/konfigurator` },
  P04: { bildId: 'K57', ratio: '1/1', seite: `${BKS}/konfigurator` },
} satisfies Record<string, Medienstelle>;

/** Nummer im Katalog des Medien-Pakets. */
export type MedienId = keyof typeof STELLEN;

export const MEDIENSTELLEN: Readonly<Record<MedienId, Medienstelle>> = STELLEN;

/** Registerkennung des gelieferten Bildes; `undefined`, solange es (oder seine zweite Ansicht) fehlt. */
export function gelieferteBildId(id: MedienId): string | undefined {
  const { bildId, paar } = MEDIENSTELLEN[id];
  if (!bildAusRegister(bildId) || (paar && !bildAusRegister(paar))) return undefined;
  return bildId;
}

/** Platz für das Fahrzeugbild einer Marke, gesucht über ihre Kennung aus content/vehicles.json. */
export function platzDerMarke(kennung: string): MedienId | undefined {
  return (Object.keys(MEDIENSTELLEN) as MedienId[]).find((id) => MEDIENSTELLEN[id].fahrzeug === kennung);
}
