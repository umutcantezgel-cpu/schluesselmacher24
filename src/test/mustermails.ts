/* ==========================================================================
   Musterpost für Tests: jede Mailvorlage mit erfundenen Daten (G4)
   src/lib/mail/vorlagen-tabelle.test.ts prüft Kopf, Betreff, HTML und Klartext
   über alle Einträge, rechtstexte-wortlaut.test.ts die Pflichttexte. `eingabe`
   setzt einen Text in jedes freie Feld, um die Maskierung zu prüfen.
   ========================================================================== */

import type { MailInhalt } from '@/lib/mail/html';
import { vorlageFuer } from '@/lib/mail/nachricht-vorlagen';
import { ausfuehrungBestaetigenMail } from '@/lib/mail/vorlagen/ausfuehrung';
import { betriebNeuerVorgang } from '@/lib/mail/vorlagen/betrieb-neuer-vorgang';
import { kundeErinnerung } from '@/lib/mail/vorlagen/erinnerung';
import { kontoErinnerungMail, kontoLinkMail } from '@/lib/mail/vorlagen/konto';
import { kundeEingang } from '@/lib/mail/vorlagen/kunde-eingang';
import { kundenNachricht } from '@/lib/mail/vorlagen/nachricht';
import { statusMail, type StatusMailDaten } from '@/lib/mail/vorlagen/status';
import { betriebAnzahlungOffen, betriebNachweisHochgeladen, betriebRueckrufEmpfohlen } from '@/lib/mail/vorlagen/team-hinweis';
import { testmail } from '@/lib/mail/vorlagen/testmail';
import { vertragsbestaetigung } from '@/lib/mail/vorlagen/vertragsbestaetigung';
import { betriebWiderrufEingang, widerrufEingang } from '@/lib/mail/vorlagen/widerruf-eingang';
import { betriebBezahlt, kundeBezahlt, kundeErstattet, kundeNichtAbgeschlossen } from '@/lib/mail/vorlagen/zahlung';
import { SCHLIESSANLAGE_QUELLE } from '@/lib/projektanfrage/schliessanlage-daten';
import { echteEinstellungen } from '@/lib/rechtliches/test-hilfen';
import type { BusinessRecord, ContactDetails, RecordStatus } from '@/lib/types';

import { FORM, SCHLIESSANLAGE_EINGABE } from './projektanfrage-eingaben';

export const SITE = 'https://schluesselmacher24.de';
const ADMIN = `${SITE}/admin/collections/vorgaenge/42`;
const AM = '2026-12-21T10:00:00.000Z';

export interface Mustermail {
  /** Eindeutiger Name, zugleich Dateiname der Ansicht. */
  name: string;
  /** Datei der Vorlage unter `vorlagen/` (ohne Endung). */
  datei: string;
  an: 'kunde' | 'team';
  /** Erwarteter Bereich im Kopf. */
  bereich: string;
  /** Erwartete Vorgangsnummer; `null` nur mit Begründung in `ohneNummer`. */
  nummer: string | null;
  ohneNummer?: string;
  mail: MailInhalt;
}

/** Alle Vorlagen in ihren Zweigen. */
export function mustermails(eingabe = ''): Mustermail[] {
  const settings = echteEinstellungen();
  const kontext = { site: SITE, firma: settings.company };
  const mit = (text: string) => `${text}${eingabe}`;

  const kontakt: ContactDetails = {
    salutation: mit('Frau'),
    firstName: mit('Erika'),
    lastName: 'Muster',
    email: 'erika@example.org',
    phone: mit('0301234567'),
    street: mit('Prüfweg 1'),
    postalCode: '35576',
    city: mit('Wetzlar'),
    country: 'Deutschland',
  };
  const vorgang = (teil: Partial<BusinessRecord>): BusinessRecord => ({
    id: '42',
    reference: 'SM24-A-2026-0011',
    kind: 'anfrage',
    area: 'autoschluessel',
    process: 'gefuehrte-anfrage',
    status: 'neu',
    createdAt: AM,
    updatedAt: AM,
    contact: kontakt,
    payload: {},
    summary: [],
    uploads: [],
    internalNotes: [],
    timeline: [],
    ...teil,
  });

  const fahrzeug = [
    { label: 'Gewünschte Leistung', value: mit('Zweitschlüssel anfertigen') },
    { label: 'Marke', value: mit('Volkswagen') },
    { label: 'Modell', value: mit('Golf') },
  ];
  const bestellung = vorgang({
    reference: 'SM24-B-2026-0007',
    kind: 'bestellung',
    area: 'schluessel-nach-code',
    process: 'direktkauf',
    lines: [
      { kind: 'code-schluessel', productId: 'ms-01', label: mit('Schlüssel nach Code (Profil MS)'), details: mit('Code 4711'), qty: 2, unitPriceCents: 1290, totalCents: 2580, vatPercent: 19 },
      { kind: 'standard', productId: 'spray', label: mit('Pflegespray für Schließzylinder'), details: '', qty: 1, unitPriceCents: 790, totalCents: 790, vatPercent: 19 },
    ],
    totals: { itemsCents: 3370, shippingCents: 495, totalCents: 3865, vatCents: 617, shippingLabel: mit('Brief') },
    payment: { scope: 'gesamt', amountCents: 3865, status: 'offen', checkoutSessionId: 'cs_test_1' },
    consents: { terms: true, withdrawalNotice: true, customMade: true, at: AM, version: '2026-10-24' },
  });
  const bezahlt = { ...bestellung, payment: { scope: 'gesamt' as const, amountCents: 3865, status: 'bezahlt' as const, paidAt: AM } };
  const zylinder = vorgang({
    ...bezahlt,
    reference: 'SM24-B-2026-0008',
    area: 'gleichschliessende-zylinder',
    payload: { massePruefung: { entscheidung: 'abwarten', am: AM } },
    lines: [
      { kind: 'zylinder-schliessung', productId: 'bks-pz88-sperr', label: mit('BKS PZ 88 gleichschließend'), details: mit('Haustür: außen 31 mm / innen 40 mm'), qty: 1, unitPriceCents: 7000, totalCents: 7000, vatPercent: 19 },
    ],
  });
  const termin = vorgang({
    reference: 'SM24-T-2026-0003',
    kind: 'termin',
    process: 'termin-mit-anzahlung',
    summary: [{ title: 'Leistung und Fahrzeug', rows: fahrzeug }],
    appointment: { date: '2027-01-12', time: '09:30', durationMinutes: 90, location: 'werkstatt' },
    quote: { mode: 'fest', priceCents: 24900, depositCents: 6990, remainderCents: 17910, slotMinutes: 90, leadTimeDays: 7, requiresVehicleOnSite: true },
    payment: { scope: 'anzahlung', amountCents: 6990, status: 'offen', checkoutSessionId: 'cs_test_2', expiresAt: '2026-12-21T10:31:00.000Z' },
    consents: { terms: true, withdrawalNotice: true, deposit: true, authorization: true, earlyStart: true, at: AM, version: '2026-10-24' },
  });
  const terminBezahlt = { ...termin, payment: { scope: 'anzahlung' as const, amountCents: 6990, status: 'bezahlt' as const, paidAt: AM } };
  const autoAnfrage = vorgang({
    payload: { quelle: 'autoschluessel-anfrage', year: '2018', note: '', unterlagenNachreichen: true },
    summary: [{ title: 'Leistung und Fahrzeug', rows: fahrzeug }],
    terminFreigabe: { totalCents: 24900, depositCents: 6990, restMethods: ['bar', 'karte'], note: mit('Bitte beide Schlüssel mitbringen.') },
  });
  const foto = vorgang({
    reference: 'SM24-A-2026-0012',
    area: 'schluessel-nach-vorlage',
    payload: { quelle: 'foto-anfrage', stueckzahl: 2, beschriftungen: mit('AB 1234') },
    approval: { priceCents: 2490, sendInRequired: true, note: mit('Rohling lieferbar.'), approvedAt: AM },
    payment: { scope: 'gesamt', amountCents: 2490, status: 'offen' },
  });
  const fotoBezahlt = { ...foto, status: 'in-fertigung' as RecordStatus, payment: { scope: 'gesamt' as const, amountCents: 2490, status: 'bezahlt' as const, paidAt: AM } };
  const einsendung = vorgang({
    reference: 'SM24-A-2026-0013',
    area: 'schluessel-nach-vorlage',
    payload: { quelle: 'einsenden', stueckzahl: 2, versand: 'dhl-paket' },
  });
  const projekt = vorgang({
    reference: 'SM24-P-2026-0004',
    kind: 'projekt',
    area: 'schliessanlagen',
    process: 'projektkonfigurator',
    payload: { ...SCHLIESSANLAGE_EINGABE, quelle: SCHLIESSANLAGE_QUELLE, bauformen: { [FORM.id]: FORM.label }, objectNote: mit('Bitte vorher anrufen.') },
  });
  const kontaktformular = vorgang({
    reference: 'SM24-A-2026-0014',
    area: 'service-und-termin',
    payload: { quelle: 'kontakt', nachricht: mit('Ist mein Schlüssel fertig?') },
  });
  const einsatz = vorgang({ reference: 'SM24-A-2026-0015', area: 'service-und-termin', payload: { quelle: 'vor-ort', berechtigt: true, beschreibung: mit('Tür klemmt') } });
  const partnerAnfrage = vorgang({
    reference: 'SM24-A-2026-0016',
    auftragsweg: 'partner',
    payment: { scope: 'gesamt', amountCents: 31900, status: 'offen' },
  });
  const bewerbung = vorgang({
    reference: 'SM24-N-2026-0001',
    kind: 'partner',
    area: 'service-und-termin',
    contact: { ...kontakt, company: mit('Schlüsseldienst Nord GmbH') },
  });

  // Projektanfragen kommen mit dem Schließplan als Anhang (REQ-37).
  const eingang = (v: BusinessRecord) =>
    kundeEingang({ vorgang: v, token: 'link-schluessel-1234567890', onlineZahlung: Boolean(v.payment), kontext, schliessplanAngehaengt: v.kind === 'projekt' });
  const team = (v: BusinessRecord) => betriebNeuerVorgang({ vorgang: v, adminUrl: ADMIN, kontext, anhang: 'angehaengt' });
  const status = (v: BusinessRecord, s: StatusMailDaten['status'], teil: Partial<StatusMailDaten> = {}) =>
    statusMail({ vorgang: { ...v, status: s }, status: s, nachricht: mit('Vielen Dank für Ihre Geduld.'), kontext, ...teil });
  const vertrag = (v: BusinessRecord) => vertragsbestaetigung({ vorgang: v, kontext, settings, zahlarten: ['Kreditkarte'] });
  const widerruf = (vorgangsnummer?: string) => ({
    name: mit('Erika Muster'),
    email: 'erika@example.org',
    vorgangsnummer,
    angaben: mit('Bestellung vom Montag'),
    eingegangenAm: AM,
    kontext,
  });

  const liste: Array<[name: string, datei: string, an: 'kunde' | 'team', bereich: string, vorgang: BusinessRecord, mail: MailInhalt]> = [
    ['eingang-bestellung', 'kunde-eingang', 'kunde', 'Schlüssel nach Code', bestellung, eingang(bestellung)],
    ['eingang-termin', 'kunde-eingang', 'kunde', 'Autoschlüssel', termin, eingang(termin)],
    ['eingang-autoanfrage', 'kunde-eingang', 'kunde', 'Autoschlüssel', autoAnfrage, eingang(autoAnfrage)],
    ['eingang-foto', 'kunde-eingang', 'kunde', 'Schlüssel nach Vorlage', foto, eingang({ ...foto, approval: undefined, payment: undefined })],
    ['eingang-einsendung', 'kunde-eingang', 'kunde', 'Schlüssel einschicken', einsendung, eingang(einsendung)],
    ['eingang-projekt', 'kunde-eingang', 'kunde', 'Schließanlagen', projekt, eingang(projekt)],
    ['eingang-kontakt', 'kunde-eingang', 'kunde', 'Kontaktformular', kontaktformular, eingang(kontaktformular)],
    ['eingang-partner', 'kunde-eingang', 'kunde', 'Partner werden', bewerbung, eingang(bewerbung)],
    ['team-bestellung', 'betrieb-neuer-vorgang', 'team', 'Schlüssel nach Code', bestellung, team(bestellung)],
    ['team-autoanfrage', 'betrieb-neuer-vorgang', 'team', 'Autoschlüssel', autoAnfrage, team(autoAnfrage)],
    ['team-projekt', 'betrieb-neuer-vorgang', 'team', 'Schließanlagen', projekt, team(projekt)],
    ['team-einsatz-vor-ort', 'betrieb-neuer-vorgang', 'team', 'Einsatz vor Ort', einsatz, team(einsatz)],
    ['team-partner', 'betrieb-neuer-vorgang', 'team', 'Partner werden', bewerbung, team(bewerbung)],
    ['status-freigegeben', 'status', 'kunde', 'Schließanlagen', projekt, status(projekt, 'freigegeben')],
    ['status-nicht-moeglich', 'status', 'kunde', 'Schließanlagen', projekt, status(projekt, 'nicht-moeglich')],
    ['status-wartet', 'status', 'kunde', 'Schlüssel nach Code', bestellung, status(bestellung, 'wartet-auf-kunde')],
    ['status-wartet-nachweis', 'status', 'kunde', 'Autoschlüssel', autoAnfrage, status(autoAnfrage, 'wartet-auf-kunde', { nachweisLink: `${SITE}/bestellung/42?t=link-schluessel` })],
    ['status-terminiert', 'status', 'kunde', 'Autoschlüssel', termin, status(termin, 'terminiert')],
    ['status-versendet', 'status', 'kunde', 'Schlüssel nach Code', bestellung, status({ ...bestellung, shipment: { carrier: 'dhl', trackingNumber: mit('00340434161234567890') } }, 'versendet')],
    ['status-storniert', 'status', 'kunde', 'Autoschlüssel', termin, status(termin, 'storniert')],
    [
      'freigabe-foto',
      'freigabe',
      'kunde',
      'Schlüssel nach Vorlage',
      foto,
      status(foto, 'freigegeben', { zahlungsLink: `${SITE}/bestellung/42?t=link-schluessel`, einsendeAnschrift: [mit('SCHLÜSSELMACHER24'), 'Langgasse 61', '35576 Wetzlar'] }),
    ],
    ['freigabe-absage', 'freigabe', 'kunde', 'Schlüssel nach Vorlage', foto, status(foto, 'nicht-moeglich')],
    ['freigabe-rueckfrage', 'freigabe', 'kunde', 'Schlüssel einschicken', einsendung, status(einsendung, 'wartet-auf-kunde')],
    ['terminfreigabe', 'termin-freigabe', 'kunde', 'Autoschlüssel', autoAnfrage, status(autoAnfrage, 'freigegeben', { terminLink: `${SITE}/autoschluessel/termin-buchen/42?t=link-schluessel` })],
    ['terminfreigabe-absage', 'termin-freigabe', 'kunde', 'Autoschlüssel', autoAnfrage, status(autoAnfrage, 'nicht-moeglich')],
    ['partnerfreigabe', 'partner-freigabe', 'kunde', 'Autoschlüssel', partnerAnfrage, status(partnerAnfrage, 'freigegeben', { zahlungsLink: `${SITE}/bestellung/42?t=link-schluessel` })],
    ['ausfuehrung-bestaetigen', 'ausfuehrung', 'kunde', 'Autoschlüssel', termin, ausfuehrungBestaetigenMail({ vorgang: termin, kontext, link: `${SITE}/auftrag-bestaetigen/42?k=einmal-schluessel`, telefon: '06441 8056279' })],
    ['erinnerung', 'erinnerung', 'kunde', 'Autoschlüssel', terminBezahlt, kundeErinnerung({ vorgang: terminBezahlt, kontext })],
    ['nachricht', 'nachricht', 'kunde', 'Schlüssel nach Code', bestellung, kundenNachricht({ vorgang: bestellung, kontext, betreff: 'Rückfrage zu Ihrem Auftrag SM24-B-2026-0007', text: mit('zu Ihrem Auftrag haben wir eine kurze Frage:\n\nWelche Farbe soll der Schlüsselkopf haben?') })],
    [
      'nachricht-nachweis-fehlt',
      'nachricht',
      'kunde',
      'Autoschlüssel',
      autoAnfrage,
      kundenNachricht({ vorgang: autoAnfrage, kontext, ...vorlageFuer('nachweis-fehlt', autoAnfrage.reference)!, nachweisLink: `${SITE}/bestellung/42?t=link-schluessel` }),
    ],
    ['nachricht-unterlagen-fehlen', 'nachricht', 'kunde', 'Autoschlüssel', autoAnfrage, kundenNachricht({ vorgang: autoAnfrage, kontext, ...vorlageFuer('unterlagen-fehlen', autoAnfrage.reference)! })],
    ['zahlung-erhalten', 'zahlung', 'kunde', 'Autoschlüssel', terminBezahlt, kundeBezahlt({ vorgang: terminBezahlt, kontext })],
    ['zahlung-erhalten-team', 'zahlung', 'team', 'Schlüssel nach Code', bezahlt, betriebBezahlt({ vorgang: bezahlt, kontext, adminUrl: ADMIN })],
    ['zahlung-nicht-abgeschlossen', 'zahlung', 'kunde', 'Autoschlüssel', termin, kundeNichtAbgeschlossen({ vorgang: termin, kontext, terminFreigegeben: true })],
    ['erstattung', 'zahlung', 'kunde', 'Schlüssel nach Code', bezahlt, kundeErstattet({ vorgang: bezahlt, kontext, betragCent: 1000 })],
    ['team-rueckruf', 'team-hinweis', 'team', 'Autoschlüssel', termin, betriebRueckrufEmpfohlen({ vorgang: termin, kontext, adminUrl: ADMIN })],
    ['team-anzahlung-offen', 'team-hinweis', 'team', 'Autoschlüssel', termin, betriebAnzahlungOffen({ vorgang: termin, kontext, adminUrl: ADMIN })],
    ['team-nachweis', 'team-hinweis', 'team', 'Autoschlüssel', autoAnfrage, betriebNachweisHochgeladen({ vorgang: autoAnfrage, kontext, adminUrl: ADMIN, art: 'Fahrzeugschein' })],
    ['vertrag-bestellung', 'vertragsbestaetigung', 'kunde', 'Schlüssel nach Code', bezahlt, vertrag(bezahlt)],
    ['vertrag-zylinder', 'vertragsbestaetigung', 'kunde', 'Zylinder BKS PZ 88', zylinder, vertrag(zylinder)],
    ['vertrag-termin', 'vertragsbestaetigung', 'kunde', 'Autoschlüssel', terminBezahlt, vertrag(terminBezahlt)],
    ['vertrag-foto', 'vertragsbestaetigung', 'kunde', 'Schlüssel nach Vorlage', fotoBezahlt, vertrag(fotoBezahlt)],
  ];
  const nummer = 'SM24-B-2026-0007';
  const ohne = 'Der Kunde hat keine gültige Vorgangsnummer angegeben; das steht bei den Angaben.';
  return [
    ...liste.map(([name, datei, an, bereich, v, mail]) => ({ name, datei, an, bereich, nummer: v.reference, mail })),
    { name: 'widerruf', datei: 'widerruf-eingang', an: 'kunde', bereich: 'Widerruf', nummer, mail: widerrufEingang(widerruf(nummer)) },
    { name: 'widerruf-ohne-nummer', datei: 'widerruf-eingang', an: 'kunde', bereich: 'Widerruf', nummer: null, ohneNummer: ohne, mail: widerrufEingang(widerruf()) },
    { name: 'team-widerruf', datei: 'widerruf-eingang', an: 'team', bereich: 'Widerruf', nummer, mail: betriebWiderrufEingang({ ...widerruf(nummer), zugeordnet: true, adminUrl: ADMIN }) },
    {
      name: 'team-widerruf-ohne-nummer',
      datei: 'widerruf-eingang',
      an: 'team',
      bereich: 'Widerruf',
      nummer: null,
      ohneNummer: ohne,
      mail: betriebWiderrufEingang({ ...widerruf(), zugeordnet: false, adminUrl: ADMIN }),
    },
    { name: 'testmail', datei: 'testmail', an: 'team', bereich: 'Testmail', nummer: null, ohneNummer: 'Prüft den Versand, gehört zu keinem Vorgang.', mail: testmail({ kontext, jetzt: AM }) },
    {
      name: 'konto-link',
      datei: 'konto',
      an: 'kunde',
      bereich: 'Mein Konto',
      nummer: null,
      ohneNummer: 'Die Anmeldung gilt für alle Vorgänge zur Adresse, nicht für einen.',
      mail: kontoLinkMail({ kontext, link: `${SITE}/konto/anmelden?t=einmal-schluessel` }),
    },
    {
      name: 'konto-erinnerung',
      datei: 'konto',
      an: 'kunde',
      bereich: 'Mein Konto',
      nummer: null,
      ohneNummer: 'Es geht um das Konto, nicht um einen Vorgang.',
      mail: kontoErinnerungMail({ kontext, letzteAnmeldung: '2026-01-10', loeschungAb: '2027-01-10' }),
    },
  ];
}
