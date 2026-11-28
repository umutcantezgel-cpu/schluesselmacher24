/*
 * Erfundene Eingaben für die Tests der Projektanfragen (Paket B28-OBJEKT-01, G4): jedes Feld mit einem eigenen,
 * unverwechselbaren Wert. Genutzt von den Tests in `src/lib/projektanfrage/` (auch `projektanfrage.db.test.ts`).
 * Nur für Tests; keine Seite und keine Aktion importiert diese Datei.
 */

import { defaults } from '@/lib/data/defaults';
import { INITIAL as SCHLIESSANLAGE_INITIAL, type ProjectData } from '@/lib/projektanfrage/schliessanlage';
import type { ZutrittData } from '@/lib/projektanfrage/zutritt';
import type { UploadRef } from '@/lib/types';

/** Erste aktive Bauform des Katalogs, wie im Konfigurator. */
export const FORM = defaults.cylinderCatalog().forms.find((f) => f.active)!;

export const SCHLIESSANLAGE_KONTAKT = {
  salutation: 'Frau',
  firstName: 'Erika',
  lastName: 'Muster',
  company: 'Testfirma Muster',
  email: 'erika@example.org',
  phone: '0301234567',
  street: 'Musterweg 1',
  postalCode: '35576',
  city: 'Wetzlar',
  country: 'Deutschland',
};

export const SCHLIESSANLAGE_EINGABE: ProjectData = {
  ...SCHLIESSANLAGE_INITIAL,
  customerType: 'mehrere-liegenschaften',
  organisation: 'Wohnbau Testgenossenschaft',
  objektart: 'anderes',
  objektartAnders: 'Ferienanlage Testdorf',
  standort: '35576 Wetzlar-Testviertel',
  buildings: 2,
  properties: 3,
  areas: 7,
  doorCount: 11,
  lockPoints: 13,
  objectNote: 'Tiefgarage mit Rolltor Testnotiz',
  crossPropertyKeys: 'ja',
  userCount: 17,
  keyHolders: 19,
  rolesNote: 'Leitung und Hausmeister Testrolle',
  differentRights: 'ja',
  hasExisting: 'ja',
  existingManufacturer: 'Testhersteller Alpha',
  existingSystem: 'Anlage T-4711',
  securityCard: 'unbekannt',
  desiredSystem: 'bks',
  expandDoors: true,
  expandUsers: false,
  expandProperties: true,
  expansionHorizon: 'absehbar',
  expansionNote: 'Dachgeschoss Testausbau',
  doors: [
    { uid: 't-a', label: 'Haustür Test', type: FORM.id, measureA: '30', measureB: '35', qty: 2, note: 'Panikfunktion Testtür' },
    { uid: 't-b', label: 'Keller Test', type: '', measureA: '', measureB: '', qty: 1, note: '' },
  ],
  masterKeyWanted: 'unklar',
  groups: [
    { uid: 'g-a', name: 'Geschäftsführung Test', doors: 'Briefkasten Test', people: 3 },
    { uid: 'g-b', name: 'Reinigung Test', doors: '', people: 4 },
  ],
  access: { 'g-a': ['t-a', 't-b'], 'g-b': ['t-b'] },
  hierarchyNote: 'Leitung über allen Testgruppen',
  keys: [
    { uid: 's-a', holder: 'Hausmeister Test', count: 5 },
    { uid: 's-b', holder: 'Mieter Test', count: 8 },
  ],
  keyNote: 'Zwei Reserveschlüssel Test',
  installation: 'ja',
  consultation: 'vor-ort',
  timeframe: 'naechste-monate',
  einbautermin: 'vor dem Einzug am 1. Juni',
  budget: 'bis 9.000 Euro Testrahmen',
  serviceNote: 'Bitte vorher Testanruf',
  contact: SCHLIESSANLAGE_KONTAKT,
  consent: true,
};

export const SCHLIESSANLAGE_UPLOADS: Array<Omit<UploadRef, 'id' | 'uploadedAt'>> = [
  { fileName: 'karte-test.jpg', sizeBytes: 1000, mimeType: 'image/jpeg', category: 'dokument' },
  { fileName: 'skizze-test.pdf', sizeBytes: 1000, mimeType: 'application/pdf', category: 'grundriss' },
  { fileName: 'tuer-test.jpg', sizeBytes: 1000, mimeType: 'image/jpeg', category: 'objektfoto' },
];

export const ZUTRITT_EINGABE: ZutrittData = {
  objekt: 'anderes',
  objektAnders: 'Testwohnheim Nord',
  gebaeude: 3,
  etagen: 6,
  tueren: '16-40',
  nutzer: '51-200',
  umfangNotiz: 'Davon zwei Fluchttüren Testnotiz',
  erweiterung: 'beides',
  erweiterungUmfang: 'etwa neun Testtüren',
  medien: ['karte', 'pin'],
  loesung: ['wandleser', 'software'],
  verwaltung: 'online',
  mitarbeitende: '42',
  gaeste: '120',
  gruppen: '5',
  berechtigungen: ['gruppen', 'uhrzeiten'],
  berechtigungenNotiz: 'Gäste nur Zimmer und Testsauna',
  standorte: 'mehrere',
  standorteNotiz: 'Zwei Testadressen',
  vorhandeneTechnik: ['mechanisch', 'leser'],
  bekannteProdukte: 'BKS Testzylinder',
  integration: 'ja',
  integrationNotiz: 'Sicherungskarte Testbestand',
  besondereTueren: ['garagentor', 'fluchtweg', 'technikraum'],
  tuerenNotiz: 'Tor mit Testantrieb',
  planungsstand: 'ausschreibung',
  wunschzeitraum: 'naechste-monate',
  wunschtermin: 'Eröffnung am Testtag',
  service: ['montage', 'einweisung'],
  serviceNotiz: 'Montage nach Testschluss',
  anrede: 'Herr',
  vorname: 'Max',
  nachname: 'Mustermann',
  firma: 'Testhotel GmbH',
  email: 'max@example.org',
  telefon: '0641123456',
  strasse: 'Teststraße 5',
  plz: '35390',
  ort: 'Gießen',
  objektAdresse: 'Hotelweg 9, 35578 Wetzlar',
  nachricht: 'Bitte Rückruf Testnachricht',
};

/** Kontakt, wie der Browser ihn aus den Feldern bildet. */
export function zutrittKontakt(d: ZutrittData) {
  return {
    salutation: d.anrede || undefined,
    firstName: d.vorname,
    lastName: d.nachname,
    company: d.firma || undefined,
    email: d.email,
    phone: d.telefon,
    street: d.strasse || undefined,
    postalCode: d.plz || undefined,
    city: d.ort || undefined,
    country: 'Deutschland',
  };
}

export const ZUTRITT_UPLOADS: Array<Omit<UploadRef, 'id' | 'uploadedAt'>> = [
  { fileName: 'grundriss-test.pdf', sizeBytes: 1000, mimeType: 'application/pdf', category: 'grundriss' },
  { fileName: 'tor-test.jpg', sizeBytes: 1000, mimeType: 'image/jpeg', category: 'objektfoto' },
  { fileName: 'tuerliste-test.pdf', sizeBytes: 1000, mimeType: 'application/pdf', category: 'dokument' },
];
