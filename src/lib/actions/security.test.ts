import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { VorgangsAnlage } from '@/lib/data';
import { defaults } from '@/lib/data/defaults';
import { auftragsartFuerVorgang } from '@/lib/partner/leistungen';
import { zylinderDetails } from '@/lib/cylinder-summary';
import { priceCylinderOrder } from '@/lib/pricing';
import { buildReference } from '@/lib/reference';
import type { BusinessRecord, CartItem, CylinderOrderDraft, TerminFreigabeInfo, UploadRef, UploadSteckplatz } from '@/lib/types';

/* Eingaben aus dem Browser dürfen keine Beträge, Termine oder Bestellungen
 * setzen. Diese Tests rufen die öffentlichen Aktionen so auf, wie es ein
 * manipulierter Browser per direktem POST täte. */

const stored: BusinessRecord[] = [];
/** Simuliert eine veraltete Vorabprüfung: Termine sind zwischenzeitlich vergeben worden. */
const vorab = { veraltet: false };
/** Im Backend abgeschaltete Rubriken (Status „aus“): getRubrik liefert sie nicht. */
const abgeschaltet = new Set<string>();
/**
 * Varianten der Einsendung, wie der Betrieb sie im Admin ändert (FA-SHOP-03): je Kennung die Felder, die
 * vom Startwert abweichen. Leer heißt Startwerte.
 */
const einsendeImAdmin = new Map<string, { aktiv?: boolean; nurSonderfall?: boolean }>();
/** Rubriken mit Status „später“: getRubrik liefert sie, aber nicht live. */
const spaeterGeschaltet = new Set<string>();
/** Bauformen des Zylinderkatalogs mit dem Haken „Preis nicht bestätigt“ (FA-SHOP-04). */
const unbestaetigteBauformen = new Set<string>();
/**
 * Änderung „zwischen Vorabprüfung und Sperre“ (B28-AUTO-01B): läuft in vorgangAnlegen einmal vor der Prüfung des
 * Ausgangsvorgangs, so wie eine Änderung des Teams, die während der Buchung gespeichert wird.
 */
const vorDerSperre: { aendern?: () => void } = {};

/** Zylinderkatalog für die Kassentests: der Bestand, Haken „Preis nicht bestätigt“ nach Wahl. */
function testKatalog() {
  const katalog = defaults.cylinderCatalog();
  return { ...katalog, forms: katalog.forms.map((f) => (unbestaetigteBauformen.has(f.id) ? { ...f, priceUnconfirmed: true } : f)) };
}

/**
 * Codelinien für die Kassentests: die Musterdaten als echte Linien, dazu eine Beispiel-Linie und je eine
 * Linie „auf Anfrage“ und „nicht lieferbar“ (FA-SHOP-01).
 */
function testLinien() {
  const linien = defaults.codeLines().map((l) => ({ ...l, example: false }));
  return [
    ...linien,
    { ...linien[0], id: 'test-beispiel-linie', slug: 'test-beispiel-linie', example: true },
    { ...linien[0], id: 'test-auf-anfrage', slug: 'test-auf-anfrage', name: 'Linie auf Anfrage', availability: 'auf-anfrage' as const },
    { ...linien[0], id: 'test-nicht-lieferbar', slug: 'test-nicht-lieferbar', name: 'Linie nicht lieferbar', availability: 'nicht-lieferbar' as const },
  ];
}

/** Standardartikel für die Kassentests: die Beispielartikel, dazu zwei echte, die nicht bestellbar sind. */
function testArtikel() {
  const artikel = defaults.standardArticles();
  return [
    ...artikel,
    { ...artikel[0], id: 'test-artikel-auf-anfrage', slug: 'test-artikel-auf-anfrage', name: 'Artikel auf Anfrage', example: false, availability: 'auf-anfrage' as const },
    { ...artikel[0], id: 'test-artikel-nicht-lieferbar', slug: 'test-artikel-nicht-lieferbar', name: 'Artikel nicht lieferbar', example: false, availability: 'nicht-lieferbar' as const },
  ];
}

vi.mock('next/headers', () => ({
  headers: async () => new Headers({ 'x-forwarded-for': '203.0.113.7' }),
}));

vi.mock('@/lib/data', () => {
  class TerminVergebenFehler extends Error {}
  class ZuVieleOffeneTermineFehler extends Error {}
  let warteschlange: Promise<unknown> = Promise.resolve();
  // Wie die Abfrage in vorgangAnlegen: offene, unbezahlte Termine je E-Mail-Adresse.
  const offene = (email: string, ab: string) =>
    stored.filter(
      (r) =>
        r.kind === 'termin'
        && r.contact.email.toLowerCase() === email.toLowerCase()
        && !['storniert', 'abgeschlossen'].includes(r.status)
        && (r.payment?.status === 'offen' || r.payment?.status === 'fehlgeschlagen')
        && (r.appointment?.date ?? '') >= ab,
    ).length;
  const termine = (von: string, bis: string) =>
    stored.filter(
      (r) => r.appointment && r.appointment.date >= von && r.appointment.date <= bis && r.status !== 'storniert',
    );
  return {
    TerminVergebenFehler,
    ZuVieleOffeneTermineFehler,
    getSettings: async () => {
      const settings = defaults.settings();
      if (einsendeImAdmin.size === 0) return settings;
      const sendIn = settings.sendIn;
      if (!sendIn) return settings;
      const varianten = (sendIn.varianten ?? []).map((v) => ({ ...v, ...(einsendeImAdmin.get(v.kennung) ?? {}) }));
      return { ...settings, sendIn: { ...sendIn, varianten } };
    },
    // Die Muster-Codelinien sind Beispiele (A-046); für die Bestelllogik gelten sie hier als echte Linien,
    // dazu eine Beispiel-Linie, die die Kasse ablehnen muss.
    getCollection: async (name: keyof typeof defaults) =>
      name === 'codeLines'
        ? testLinien()
        : name === 'standardArticles'
          ? testArtikel()
          : name === 'cylinderCatalog'
            ? testKatalog()
            : defaults[name](),
    getRubrik: async (id: string) => {
      if (abgeschaltet.has(id)) return null;
      const r = defaults.rubriken().find((x) => x.id === id) ?? null;
      return r && spaeterGeschaltet.has(id) ? { ...r, status: 'spaeter' as const } : r;
    },
    getAppointments: async (von: string, bis: string) => (vorab.veraltet ? [] : termine(von, bis)),
    getRecord: async (id: string) => stored.find((r) => r.id === id) ?? null,
    getRecordByReference: async (nummer: string) => stored.find((r) => r.reference === nummer) ?? null,
    // Wie die Datenschicht: Ausgangsvorgang unter Sperre prüfen (B28-AUTO-01B), Termin unter Sperre frisch prüfen,
    // dann Nummer vergeben und den Ausgangsvorgang verknüpfen. Nacheinander wie unter den Sperren der Datenbank.
    vorgangAnlegen: (anlage: VorgangsAnlage) => {
      const zug = warteschlange.then(async () => {
        const { art, jahr, aufbauen, termin, ausgang } = anlage;
        let quelle: BusinessRecord | null = null;
        if (ausgang) {
          vorDerSperre.aendern?.();
          vorDerSperre.aendern = undefined;
          quelle = stored.find((r) => r.id === ausgang.vorgangId) ?? null;
          await ausgang.pruefen(quelle, async (nummer) => stored.find((r) => r.reference === nummer) ?? null);
        }
        if (termin?.kunde && offene(termin.kunde.email, termin.kunde.abDatum) >= termin.kunde.hoechstensOffen) {
          throw new ZuVieleOffeneTermineFehler();
        }
        if (termin && !termin.istFrei(termine(termin.datum, termin.datum))) {
          throw new TerminVergebenFehler(termin.datum);
        }
        const nummer = buildReference(art, jahr, stored.length + 1);
        const record: BusinessRecord = { ...aufbauen(nummer), id: String(stored.length + 1), reference: nummer, kind: art };
        stored.unshift(record);
        const verknuepfung = ausgang && quelle ? ausgang.verknuepfen(quelle, record) : null;
        if (quelle && verknuepfung) {
          const index = stored.findIndex((r) => r.id === quelle!.id);
          stored[index] = { ...stored[index], ...verknuepfung };
        }
        return record;
      });
      warteschlange = zug.catch(() => undefined);
      return zug;
    },
    vorgangDateienSetzen: async (id: string, _ids: number[], uploads: BusinessRecord['uploads']) => {
      const index = stored.findIndex((r) => r.id === id);
      if (index < 0) return null;
      stored[index] = { ...stored[index], uploads };
      return stored[index];
    },
    updateRecord: async (id: string, patch: Partial<BusinessRecord>) => {
      const index = stored.findIndex((r) => r.id === id);
      if (index < 0) return null;
      stored[index] = { ...stored[index], ...patch };
      return stored[index];
    },
    vorgangAendern: async (id: string, aendern: (r: BusinessRecord) => Partial<BusinessRecord> | null) => {
      const index = stored.findIndex((r) => r.id === id);
      if (index < 0) return null;
      const aenderung = aendern(stored[index]);
      if (aenderung) stored[index] = { ...stored[index], ...aenderung };
      return stored[index];
    },
  };
});

/*
 * Dateiablage (FA-KERN-02): standardmäßig aus wie bisher. Mit `ablage.an` gilt die Ablage als
 * eingerichtet; die gespeicherten Kundendateien liefert `ablage.dateien` je Kennung (Steckplatz und
 * Kategorie so, wie sie der Upload-Weg gespeichert hätte).
 */
const ablage = {
  an: false,
  dateien: new Map<string, { kategorie: string; steckplatz: string | null }>(),
};

vi.mock('@/lib/integrations', async (importOriginal) => {
  const original = await importOriginal<typeof import('@/lib/integrations')>();
  return { ...original, storageStatus: () => ({ ...original.storageStatus(), configured: ablage.an }) };
});

vi.mock('@/lib/server/kundendateien', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/server/kundendateien')>()),
  kundendateienPruefen: async ({ uploads }: { uploads: Array<{ id: string | number; uploadToken: string }> }) =>
    uploads.map((u) => ablage.dateien.get(String(u.id)) ?? null),
  verknuepfeKundendateien: async ({ uploads }: { uploads: Array<{ id: string | number }> }) =>
    uploads.filter((u) => ablage.dateien.has(String(u.id))).map((u) => Number(u.id)),
}));

const aktionen = { ...(await import('./records')), ...(await import('./orders')), ...(await import('./termin-buchung')) };
const { resetRateLimits, RATE_LIMIT_MESSAGE } = await import('@/lib/server/rate-limit');
const { createAccessToken, verifyAccessToken } = await import('@/lib/server/access-token');
const { startSignieren } = await import('@/lib/server/formular-schutz');
const { SCHUTZ_ERNEUERT } = await import('@/lib/formular-schutz');

/** Wie aus dem Browser: Formular vor 10 Sekunden geöffnet, Honigtopf leer. */
const schutz = () => ({ start: startSignieren(Date.now() - 10_000), website: '' });

type RecordEingabe = Parameters<typeof aktionen.submitRecord>[0];
type OrderEingabe = Parameters<typeof aktionen.submitOrder>[0];
type BuchungsEingabe = Parameters<typeof aktionen.terminBuchen>[0];
const submitRecord = (input: RecordEingabe) => aktionen.submitRecord({ schutz: schutz(), ...input });
const submitOrder = (input: OrderEingabe) => aktionen.submitOrder({ schutz: schutz(), ...input });
const terminBuchen = (input: BuchungsEingabe) => aktionen.terminBuchen({ schutz: schutz(), ...input });

const contact = {
  firstName: 'Erika',
  lastName: 'Muster',
  email: 'erika@example.org',
  phone: '0301234567',
  street: 'Musterweg 1',
  postalCode: '35576',
  city: 'Wetzlar',
  country: 'Deutschland',
};

/** Vollständige Partner-Bewerbung eines erfundenen Betriebs (FA-PLATTFORM-01). */
const PARTNER_BEWERBUNG = {
  firma: 'Testbetrieb Fahrzeugschlüssel GmbH',
  plz: '35576',
  ort: 'Wetzlar',
  einsatzPostleitzahlen: '',
  einsatzradiusKm: 40,
  mobileEinsaetze: true,
  werkstatt: { vorhanden: true, anschrift: 'Teststraße 1' },
  leistungen: ['transponder', 'schluessel-nachmachen'],
  geraete: [{ art: 'programmiergeraet', hersteller: 'Testhersteller', typ: 'T1' }],
  erfahrung: { jahre: 5, schwerpunkte: '', fahrzeugabdeckung: '' },
  qualifikationen: '',
  nachweisAnzahl: 0,
  datenschutz: true,
  datenschutzAm: '2026-11-16T10:00:00.000Z',
};

/** Pflicht-Zustimmungen, wie früher im Termin-Assistenten (mit Berechtigung). */
const zustimmungen = { terms: true, deposit: true, authorization: true, earlyStart: true };
/** Zustimmungen der Terminbuchung (B28-AUTO-01); die Berechtigung bestätigt der Kunde schon in der Anfrage. */
const buchungsZustimmungen = { terms: true, deposit: true, earlyStart: true };

/** Ohne Dateiablage (Tests) genügt die Angabe der ausgewählten Datei. */
const fahrzeugschein = { fileName: 'fahrzeugschein.jpg', sizeBytes: 120_000, mimeType: 'image/jpeg', category: 'fahrzeugschein' as const, steckplatz: 'fahrzeugschein' as const };

/** Die drei Schlüsselfotos mit Steckplatz (FA-KERN-02): Vorderseite, Rückseite, Spitze beziehungsweise Profil von vorne. */
const schluesselfoto = (steckplatz: 'schluessel-vorderseite' | 'schluessel-rueckseite' | 'schluessel-spitze' | 'sonstiges') => ({
  fileName: `${steckplatz}.jpg`, sizeBytes: 120_000, mimeType: 'image/jpeg', category: 'schluesselfoto' as const, steckplatz,
});
const dreiFotos = [schluesselfoto('schluessel-vorderseite'), schluesselfoto('schluessel-rueckseite'), schluesselfoto('schluessel-spitze')];
const zweiFotos = dreiFotos.slice(0, 2);
/** Ersatznachweis für Kleinstfahrzeuge: kommt als Dokument mit eigenem Steckplatz. */
const ersatznachweis = { fileName: 'kaufbeleg.pdf', sizeBytes: 90_000, mimeType: 'application/pdf', category: 'dokument' as const, steckplatz: 'ersatznachweis' as const };
const typenschild = { fileName: 'typenschild.jpg', sizeBytes: 90_000, mimeType: 'image/jpeg', category: 'dokument' as const, steckplatz: 'typenschild' as const };
/** Kurze Beschreibung des Anliegens. */
const BESCHREIBUNG = 'Zweitschlüssel gewünscht, bitte Rückmeldung.';

beforeEach(() => {
  stored.length = 0;
  vorab.veraltet = false;
  abgeschaltet.clear();
  einsendeImAdmin.clear();
  spaeterGeschaltet.clear();
  unbestaetigteBauformen.clear();
  ablage.an = false;
  ablage.dateien.clear();
  vorDerSperre.aendern = undefined;
  resetRateLimits();
});

describe('submitRecord', () => {
  it('übernimmt bei Anfragen keinen Betrag aus dem Browser', async () => {
    const result = await submitRecord({
      kind: 'anfrage',
      area: 'service-und-termin',
      process: 'gefuehrte-anfrage',
      contact,
      payload: {},
      summary: [],
      uploads: [],
      payment: { scope: 'gesamt', amountCents: 1, description: 'gefälscht' },
    });
    expect(result.ok).toBe(true);
    expect(stored[0].payment).toBeUndefined();
    expect(stored[0].quote).toBeUndefined();
  });

  it('nimmt Partner-Bewerbungen nur mit Datenschutz-Einwilligung und festem Bereich an', async () => {
    const bewerbung = (area: 'service-und-termin' | 'autoschluessel', payload: Record<string, unknown>) =>
      submitRecord({ kind: 'partner', area, process: 'gefuehrte-anfrage', contact, payload, summary: [], uploads: [] });
    expect((await bewerbung('service-und-termin', {})).ok).toBe(false);
    expect((await bewerbung('autoschluessel', { ...PARTNER_BEWERBUNG, datenschutz: true })).ok).toBe(false);
    expect((await bewerbung('service-und-termin', { ...PARTNER_BEWERBUNG, datenschutz: false })).ok).toBe(false);
    expect(stored).toHaveLength(0);
    expect((await bewerbung('service-und-termin', PARTNER_BEWERBUNG)).ok).toBe(true);
    expect(stored[0]).toMatchObject({ kind: 'partner', area: 'service-und-termin' });
  });

  it('lehnt eine Partner-Bewerbung mit Türöffnung als Leistung ab (FA-PLATTFORM-01, FA-07-02)', async () => {
    const ergebnis = await submitRecord({
      kind: 'partner',
      area: 'service-und-termin',
      process: 'gefuehrte-anfrage',
      contact: { ...contact, company: 'Testbetrieb Tür GmbH' },
      payload: { ...PARTNER_BEWERBUNG, leistungen: ['schluessel-nachmachen', 'tueroeffnung'] },
      summary: [],
      uploads: [],
    });
    expect(ergebnis.ok).toBe(false);
    expect(ergebnis.error).toContain('nur Autoschlüssel und Fahrzeugschlüssel');
    expect(stored).toHaveLength(0);
  });

  it('prüft die Pflichtfelder der Partner-Bewerbung auf dem Server und baut die Daten neu', async () => {
    const ohneRegion = await submitRecord({
      kind: 'partner', area: 'service-und-termin', process: 'gefuehrte-anfrage', contact,
      payload: { ...PARTNER_BEWERBUNG, plz: '355', ort: '' }, summary: [], uploads: [],
    });
    expect(ohneRegion.ok).toBe(false);
    expect(ohneRegion.error).toContain('Postleitzahl des Betriebs');
    const ok = await submitRecord({
      kind: 'partner', area: 'service-und-termin', process: 'gefuehrte-anfrage', contact,
      payload: { ...PARTNER_BEWERBUNG, fremd: 'wird verworfen' },
      summary: [{ title: 'Gefälscht', rows: [{ label: 'Leistungen', value: 'Türöffnung' }] }],
      uploads: [],
    });
    expect(ok.ok).toBe(true);
    expect(stored[0].payload).not.toHaveProperty('fremd');
    expect(stored[0].payload).toMatchObject({ leistungen: ['schluessel-nachmachen', 'transponder'], einsatzradiusKm: 40 });
    expect(JSON.stringify(stored[0].summary)).not.toContain('Türöffnung');
  });

  it('baut Anfragen aus dem Schließplan-Planer auf dem Server neu (E5-OPUS-03)', async () => {
    const form = defaults.cylinderCatalog().forms[0].id;
    const plan = {
      version: 1,
      tueren: [
        { id: 't1', bezeichnung: 'Haustür', form, a: 30, b: 35 },
        { id: 't2', bezeichnung: 'Keller', form, a: 30, b: 30 },
      ],
      schluessel: [
        { id: 's1', bezeichnung: 'Hausverwaltung', anzahl: 2, reserve: 1 },
        { id: 's2', bezeichnung: 'Mieter', anzahl: 3 },
      ],
      berechtigungen: { s1: ['t1', 't2', 'tX'], s2: ['t1'] },
      masseGeprueft: true,
    };
    const basis = { kind: 'projekt' as const, area: 'schliessanlagen' as const, process: 'projektkonfigurator' as const, contact, summary: [], uploads: [] };
    const ok = await submitRecord({
      ...basis,
      payload: { quelle: 'schliessplan-planer', schliessplan: plan, extraIds: ['erfunden'], notiz: '  Bitte vorher anrufen  ', consent: true, schnappschuss: { gefaelscht: true }, betragCents: 1 },
    });
    expect(ok.ok).toBe(true);
    const payload = stored[0].payload;
    expect(Object.keys(payload).sort()).toEqual(['consent', 'extraIds', 'notiz', 'quelle', 'schliessplan', 'schnappschuss']);
    expect(payload).toMatchObject({ extraIds: [], notiz: 'Bitte vorher anrufen', consent: true });
    expect(payload.schnappschuss).toMatchObject({
      masseGeprueft: true,
      schluessel: [{ bezeichnung: 'Hausverwaltung', tueren: [1, 2], reserve: 1 }, { bezeichnung: 'Mieter', tueren: [1] }],
    });

    const leer = await submitRecord({ ...basis, payload: { quelle: 'schliessplan-planer', schliessplan: { version: 1, tueren: [], schluessel: [], berechtigungen: {} } } });
    expect(leer.ok).toBe(false);
    expect(stored).toHaveLength(1);
  });

  it('nimmt bei Planer-Anfragen keine Zusammenfassung und bei anderen Anfragen keinen Schnappschuss aus dem Browser', async () => {
    const form = defaults.cylinderCatalog().forms[0].id;
    const plan = { version: 1, tueren: [{ id: 't1', bezeichnung: 'Haustür', form, a: 30, b: 35 }], schluessel: [{ id: 's1', bezeichnung: 'Familie', anzahl: 3 }], berechtigungen: { s1: ['t1'] } };
    const gefaelscht = [{ title: 'Preis', rows: [{ label: 'Preis', value: 'Gesamt 1,00 € laut Katalog' }] }];
    await submitRecord({ kind: 'projekt', area: 'schliessanlagen', process: 'projektkonfigurator', contact, summary: gefaelscht, uploads: [], payload: { quelle: 'schliessplan-planer', schliessplan: plan, notiz: 'Bitte vorher anrufen' } });
    const planer = stored[0];
    expect(JSON.stringify(planer.summary)).not.toContain('1,00 €');
    expect(planer.summary.map((teil) => teil.title)).toEqual(['Türen', 'Schlüssel', 'Preis', 'Nachricht']);

    const schnappschuss = (planer.payload as Record<string, unknown>).schnappschuss;
    await submitRecord({ kind: 'anfrage', area: 'schliessanlagen', process: 'gefuehrte-anfrage', contact, summary: [], uploads: [], payload: { schnappschuss } });
    expect(stored[0].kind).toBe('anfrage');
    expect(stored[0].payload).not.toHaveProperty('schnappschuss');
  });

  it('verlangt bei der Foto-Anfrage mit Sicherungskarte ein Foto der Karte (R13, E6-OPUS-01)', async () => {
    const basis = { kind: 'anfrage' as const, area: 'schluessel-nach-vorlage' as const, process: 'gefuehrte-anfrage' as const, contact, summary: [] };
    // Die drei Fotos und die Stückzahl verlangt die Pflichtregel (FA-KERN-02); hier geht es um die Karte.
    const angaben = { quelle: 'foto-anfrage', stueckzahl: 1, beschreibung: BESCHREIBUNG };
    const karte = { ...schluesselfoto('sonstiges'), fileName: 'karte.jpg', category: 'sicherungskarte' as const, steckplatz: 'sicherungskarte' as const };
    const ohneKarte = await submitRecord({ ...basis, payload: { ...angaben, sicherungskarte: 'ja' }, uploads: dreiFotos });
    expect(ohneKarte.ok).toBe(false);
    expect(ohneKarte.error).toContain('Sicherungskarte');
    expect((await submitRecord({ ...basis, payload: { ...angaben, sicherungskarte: 'ja' }, uploads: [...dreiFotos, karte] })).ok).toBe(true);
    expect((await submitRecord({ ...basis, payload: { ...angaben, sicherungskarte: 'nein' }, uploads: dreiFotos })).ok).toBe(true);
    expect((await submitRecord({ ...basis, payload: { ...angaben, sicherungskarte: 'unklar' }, uploads: dreiFotos })).ok).toBe(true);
  });

  it('lehnt einen Vorgang ohne Telefonnummer ab, wie das Backend (E6-BAUMEISTER-03)', async () => {
    const ohne = await submitRecord({ kind: 'anfrage', area: 'service-und-termin', process: 'gefuehrte-anfrage', contact: { ...contact, phone: '  ' }, payload: { quelle: 'kontakt' }, summary: [], uploads: [] });
    expect(ohne.ok).toBe(false);
  });

  it('nimmt eine Einsatz-Anfrage vor Ort nur mit bestätigter Berechtigung an (R13, E6-BAUMEISTER-05)', async () => {
    const basis = { kind: 'anfrage' as const, area: 'service-und-termin' as const, process: 'gefuehrte-anfrage' as const, contact, summary: [], uploads: [] };
    const angaben = { quelle: 'vor-ort', anliegen: 'Etwas anderes', beschreibung: 'Testanfrage ohne echten Einsatz', zeitraum: 'flexibel' };
    expect((await submitRecord({ ...basis, payload: angaben })).ok).toBe(false);
    expect((await submitRecord({ ...basis, payload: { ...angaben, berechtigt: 'true' } })).ok).toBe(false);
    expect((await submitRecord({ ...basis, payload: { ...angaben, berechtigt: false } })).ok).toBe(false);
    expect((await submitRecord({ ...basis, payload: { ...angaben, berechtigt: true } })).ok).toBe(true);
    // Andere Anfragen kennen die Frage nicht.
    expect((await submitRecord({ ...basis, payload: { quelle: 'kontakt', nachricht: 'Rückfrage' } })).ok).toBe(true);
  });

  it('verlangt bei Motorrad und Gehäuse die Unterlagen der Rubrik (R13, E6)', async () => {
    const basis = { kind: 'anfrage' as const, area: 'autoschluessel' as const, process: 'gefuehrte-anfrage' as const, contact, summary: [] };
    for (const quelle of ['motorrad', 'gehaeuse']) {
      const payload = { quelle, tasten: '3-4', beschreibung: BESCHREIBUNG };
      const ohne = await submitRecord({ ...basis, payload, uploads: dreiFotos });
      expect(ohne.ok, quelle).toBe(false);
      expect(ohne.error, quelle).toContain('Fahrzeugschein');
      const ohneFoto = await submitRecord({ ...basis, payload, uploads: [fahrzeugschein] });
      expect(ohneFoto.ok, quelle).toBe(false);
      expect((await submitRecord({ ...basis, payload, uploads: [fahrzeugschein, ...dreiFotos] })).ok, quelle).toBe(true);
      expect((await submitRecord({ ...basis, area: 'schluessel-nach-vorlage', payload, uploads: [fahrzeugschein, ...dreiFotos] })).ok, quelle).toBe(false);
    }
  });

  it('legt eine Einsendung nur mit geprüften Angaben an, ohne Begleitschein bei Platzhalter-Firmendaten (G-24, E6-OPUS-02)', async () => {
    const basis = { kind: 'anfrage' as const, area: 'schluessel-nach-vorlage' as const, process: 'gefuehrte-anfrage' as const, contact, uploads: [] };
    // Varianten des Inhabers (FA-SHOP-03, A-050): „versichert“ und „unversichert“ wählt niemand mehr.
    const gueltig = { quelle: 'einsenden', originale: 2, stueckzahl: 3, beschriftung: ' AB 123 ', hinweis: '', schluesselart: 'haus', sicherungskarte: 'nein', versand: 'einschreiben-einwurf' };
    const gefaelscht = [{ title: 'Preis', rows: [{ label: 'Preis', value: 'Gesamt 1,00 €' }] }];
    const ok = await submitRecord({ ...basis, summary: gefaelscht, payload: { ...gueltig, betragCents: 1 } });
    expect(ok.ok).toBe(true);
    // Die Standard-Einstellungen tragen Platzhalter-Firmendaten: Dann entsteht kein Begleitschein mit
    // erfundener Anschrift, sondern ein Hinweis auf die Vorgangsseite (Erzeugung: einsenden/schein.test.ts).
    expect(ok.begleitschein).toBeUndefined();
    expect(ok.notices.join(' ')).toContain('Begleitschein');
    const vorgang = stored[0];
    expect(vorgang.payload).toEqual({
      quelle: 'einsenden', originale: 2, stueckzahl: 3, beschriftung: 'AB 123', hinweis: null, sicherungskarte: 'nein', schluesselart: 'haus', wertvoll: false, versand: 'einschreiben-einwurf', originalEingesendet: true,
    });
    expect(JSON.stringify(vorgang.summary)).not.toContain('1,00 €');
    expect(vorgang.summary.map((teil) => teil.title)).toEqual(['Einsendung', 'Kontakt und Rücksendung']);

    const anzahl = stored.length;
    for (const falsch of [
      { stueckzahl: 99 }, { originale: 0 }, { versand: 'express' }, { versand: 'versichert' }, { versand: 'unversichert' }, { versand: 'einschreiben-wert' },
      { sicherungskarte: '' }, { beschriftung: 'x'.repeat(81) }, { schluesselart: 'transponder' }, { schluesselart: undefined },
    ]) {
      // Mehr Prüffälle als das Anfragelimit erlaubt: Zähler je Fall zurücksetzen, damit die Prüfung ablehnt und nicht das Limit.
      resetRateLimits();
      const abgelehnt = await submitRecord({ ...basis, summary: [], payload: { ...gueltig, ...falsch } });
      expect(abgelehnt.ok, JSON.stringify(falsch)).toBe(false);
      expect(abgelehnt.error, JSON.stringify(falsch)).not.toBe(RATE_LIMIT_MESSAGE);
    }
    resetRateLimits();
    expect((await submitRecord({ ...basis, contact: { ...contact, postalCode: '' }, summary: [], payload: gueltig })).ok).toBe(false);
    expect((await submitRecord({ ...basis, area: 'schliessanlagen', summary: [], payload: gueltig })).ok).toBe(false);
    // Sicherungskarte „ja“ verlangt das Foto der Karte wie die Foto-Anfrage (R13).
    const ohneKarte = await submitRecord({ ...basis, summary: [], payload: { ...gueltig, sicherungskarte: 'ja' } });
    expect(ohneKarte.ok).toBe(false);
    expect(ohneKarte.error).toContain('Sicherungskarte');
    // Mechanischer Autoschlüssel ohne Fahrzeugschein: auch bei einem direkten Aufruf abgelehnt (R13, FA-SHOP-03).
    const auto = { ...gueltig, schluesselart: 'auto-mechanisch', versand: 'dhl-paket' };
    const ohneSchein = await submitRecord({ ...basis, summary: [], payload: auto });
    expect(ohneSchein.ok).toBe(false);
    expect(ohneSchein.error).toContain('Fahrzeugschein');
    expect(stored).toHaveLength(anzahl);
    // Mit Fahrzeugschein nimmt der Server ihn an und speichert die Schlüsselart.
    const mitSchein = await submitRecord({ ...basis, summary: [], payload: auto, uploads: [fahrzeugschein] });
    expect(mitSchein.ok).toBe(true);
    expect(stored).toHaveLength(anzahl + 1);
    expect(stored.some((r) => r.payload?.schluesselart === 'auto-mechanisch' && r.payload?.versand === 'dhl-paket')).toBe(true);
  });

  it('glaubt bei eingerichteter Dateiablage keinem erfundenen Nachweis einer Einsendung (R13, FA-SHOP-03)', async () => {
    const basis = { kind: 'anfrage' as const, area: 'schluessel-nach-vorlage' as const, process: 'gefuehrte-anfrage' as const, contact, summary: [] };
    const angaben = { quelle: 'einsenden', originale: 1, stueckzahl: 1, beschriftung: '', hinweis: '', sicherungskarte: 'nein', versand: 'dhl-paket' };
    const auto = { ...angaben, schluesselart: 'auto-mechanisch' };
    const token = 'a'.repeat(43);
    const mitKennung = <T extends object>(upload: T, id: string) => ({ ...upload, storageKey: id, uploadToken: token });
    ablage.an = true;

    // Kennung und Schlüssel erfunden: Es gibt keine gespeicherte Datei, also keinen Fahrzeugschein.
    const erfunden = await submitRecord({ ...basis, payload: auto, uploads: [mitKennung(fahrzeugschein, '999')] });
    expect(erfunden.ok).toBe(false);
    expect(erfunden.error).toContain('Fahrzeugschein');
    // Nur die Angabe des Browsers, ohne Kennung: zählt mit Ablage ebenfalls nicht.
    expect((await submitRecord({ ...basis, payload: auto, uploads: [fahrzeugschein] })).ok).toBe(false);
    // Eine echte Datei anderer Art als Fahrzeugschein ausgegeben: gefälschte Zuordnung.
    ablage.dateien.set('31', { kategorie: 'schluesselfoto', steckplatz: 'schluessel-vorderseite' });
    const falscheArt = await submitRecord({ ...basis, payload: auto, uploads: [mitKennung(fahrzeugschein, '31')] });
    expect(falscheArt.ok).toBe(false);
    expect(falscheArt.error).toContain('Zuordnung');
    expect(stored).toHaveLength(0);
    // Der gespeicherte Fahrzeugschein: angenommen.
    ablage.dateien.set('32', { kategorie: 'fahrzeugschein', steckplatz: 'fahrzeugschein' });
    const echt = await submitRecord({ ...basis, payload: auto, uploads: [mitKennung(fahrzeugschein, '32')] });
    expect(echt.ok, echt.error).toBe(true);
    expect(stored).toHaveLength(1);

    // Dasselbe für die Sicherungskarte einer Einsendung: erfundene Kennung abgelehnt, gespeicherte Karte angenommen.
    resetRateLimits();
    const karte = { fileName: 'karte.jpg', sizeBytes: 90_000, mimeType: 'image/jpeg', category: 'sicherungskarte' as const };
    const mitKarte = { ...angaben, schluesselart: 'haus', sicherungskarte: 'ja' };
    const karteErfunden = await submitRecord({ ...basis, payload: mitKarte, uploads: [mitKennung(karte, '998')] });
    expect(karteErfunden.ok).toBe(false);
    expect(karteErfunden.error).toContain('Sicherungskarte');
    expect(stored).toHaveLength(1);
    ablage.dateien.set('33', { kategorie: 'sicherungskarte', steckplatz: null });
    const karteEcht = await submitRecord({ ...basis, payload: mitKarte, uploads: [mitKennung(karte, '33')] });
    expect(karteEcht.ok, karteEcht.error).toBe(true);
    expect(stored).toHaveLength(2);
  });

  it('setzt die Einstellungen der Einsende-Varianten aus dem Admin auch auf dem Server durch (FA-SHOP-03, A-050)', async () => {
    const basis = { kind: 'anfrage' as const, area: 'schluessel-nach-vorlage' as const, process: 'gefuehrte-anfrage' as const, contact, uploads: [], summary: [] };
    const angaben = { quelle: 'einsenden', originale: 1, stueckzahl: 1, beschriftung: '', hinweis: '', schluesselart: 'haus', sicherungskarte: 'nein' };
    // Startwerte: Einwurf und DHL Paket sind wählbar, Einschreiben Wert nur mit bestätigtem Hinweis.
    expect((await submitRecord({ ...basis, payload: { ...angaben, versand: 'einschreiben-einwurf' } })).ok).toBe(true);
    expect((await submitRecord({ ...basis, payload: { ...angaben, versand: 'einschreiben-wert' } })).ok).toBe(false);
    expect((await submitRecord({ ...basis, payload: { ...angaben, versand: 'einschreiben-wert', sonderfallBestaetigt: true } })).ok).toBe(true);
    const anzahl = stored.length;

    // Der Betrieb schaltet Einschreiben Wert ab: auch mit Bestätigung nicht mehr wählbar.
    einsendeImAdmin.set('einschreiben-wert', { aktiv: false });
    expect((await submitRecord({ ...basis, payload: { ...angaben, versand: 'einschreiben-wert', sonderfallBestaetigt: true } })).ok).toBe(false);
    // Der Betrieb erklärt den Einwurf zum Sonderfall: ohne Bestätigung abgelehnt, mit Bestätigung angenommen.
    einsendeImAdmin.set('einschreiben-einwurf', { nurSonderfall: true });
    expect((await submitRecord({ ...basis, payload: { ...angaben, versand: 'einschreiben-einwurf' } })).ok).toBe(false);
    expect(stored).toHaveLength(anzahl);
    expect((await submitRecord({ ...basis, payload: { ...angaben, versand: 'einschreiben-einwurf', sonderfallBestaetigt: true } })).ok).toBe(true);
    // DHL Paket bleibt unberührt.
    expect((await submitRecord({ ...basis, payload: { ...angaben, versand: 'dhl-paket' } })).ok).toBe(true);
    expect(stored).toHaveLength(anzahl + 2);
  });

  it('lehnt Bestellungen außerhalb der Kasse ab', async () => {
    const result = await submitRecord({
      kind: 'bestellung',
      area: 'schluessel-nach-code',
      process: 'direktkauf',
      contact,
      payload: {},
      summary: [],
      uploads: [],
      payment: { scope: 'gesamt', amountCents: 1, description: 'gefälscht' },
    });
    expect(result.ok).toBe(false);
    expect(stored).toHaveLength(0);
  });

  it('verlangt für Termine die Prüfangaben', async () => {
    const result = await submitRecord({
      kind: 'termin',
      area: 'autoschluessel',
      process: 'termin-mit-anzahlung',
      contact,
      payload: {},
      summary: [],
      uploads: [],
      payment: { scope: 'anzahlung', amountCents: 1, description: 'gefälscht' },
    });
    expect(result.ok).toBe(false);
    expect(stored).toHaveLength(0);
  });

  it('legt keinen Termin aus dem Browser an, auch mit Prüfangaben, Unterlagen und Zustimmungen (B28-AUTO-01)', async () => {
    const result = await submitRecord({
      kind: 'termin',
      area: 'autoschluessel',
      process: 'termin-mit-anzahlung',
      contact,
      payload: { note: BESCHREIBUNG },
      summary: [],
      uploads: [fahrzeugschein, ...dreiFotos],
      payment: { scope: 'anzahlung', amountCents: 1, description: 'Anzahlung' },
      verify: {
        kind: 'autoschluessel',
        makeSlug: 'volkswagen',
        modelSlug: 'golf',
        serviceId: 'zweitschluessel',
        keyKind: 'klappschluessel',
        workingKeys: 1,
      },
      consents: zustimmungen,
    });
    expect(result.ok).toBe(false);
    expect(result.error).toContain('persönlichen Link');
    expect(stored).toHaveLength(0);
  });

  it('speichert die geprüfte Leistung, nicht die aus dem Browser (FA-PLATTFORM-01B, Auftragsart und Partnervorschlag)', async () => {
    const result = await submitRecord({
      kind: 'anfrage',
      area: 'autoschluessel',
      process: 'gefuehrte-anfrage',
      contact,
      // Gefälscht: Die Daten nennen eine andere Leistung als die geprüfte Anfrage.
      payload: { quelle: 'autoschluessel-anfrage', note: BESCHREIBUNG, entitlementConfirmed: true, year: '2018', serviceId: 'fahrzeugoeffnung' },
      summary: [],
      uploads: [fahrzeugschein, ...dreiFotos],
      verify: {
        kind: 'autoschluessel',
        makeSlug: 'volkswagen',
        modelSlug: 'golf',
        serviceId: 'zweitschluessel',
        keyKind: 'klappschluessel',
        workingKeys: 1,
      },
    });
    expect(result.ok).toBe(true);
    expect(stored[0].payload.serviceId).toBe('zweitschluessel');
    expect(auftragsartFuerVorgang(stored[0].payload)).toBe('schluessel-nachmachen');
  });

  it('lehnt einen Termin außerhalb des Autoschlüssel-Bereichs ab, auch ohne Unterlagen (R13, FA-KERN-02)', async () => {
    const result = await submitRecord({
      kind: 'termin',
      area: 'service-und-termin',
      process: 'termin-mit-anzahlung',
      contact,
      payload: {},
      summary: [],
      uploads: [],
      verify: {
        kind: 'autoschluessel',
        makeSlug: 'volkswagen',
        modelSlug: 'golf',
        serviceId: 'zweitschluessel',
        keyKind: 'klappschluessel',
        workingKeys: 1,
      },
      consents: zustimmungen,
    });
    expect(result.ok).toBe(false);
    // Auch mit allen Unterlagen bleibt ein Termin an den Autoschlüssel-Bereich gebunden.
    const mitUnterlagen = await submitRecord({
      kind: 'termin',
      area: 'service-und-termin',
      process: 'termin-mit-anzahlung',
      contact,
      payload: { note: BESCHREIBUNG },
      summary: [],
      uploads: [fahrzeugschein, ...dreiFotos],
      verify: {
        kind: 'autoschluessel',
        makeSlug: 'volkswagen',
        modelSlug: 'golf',
        serviceId: 'zweitschluessel',
        keyKind: 'klappschluessel',
        workingKeys: 1,
      },
      consents: zustimmungen,
    });
    expect(mitUnterlagen.ok).toBe(false);
    expect(stored).toHaveLength(0);
  });

  /*
   * Kostenlose Anfrage, Freigabe und verbindliche Buchung (B28-AUTO-01): Die Pflichtunterlagen und die
   * Berechtigung prüft der Server bei der Anfrage, Zustimmungen, Termin, Preis und Anzahlung bei der Buchung
   * über den persönlichen Link. Die Prüfungen sind dieselben wie früher beim Termin aus dem Assistenten.
   */
  describe('Kostenlose Anfrage und Terminbuchung über den Link', () => {
    const verify = {
      kind: 'autoschluessel' as const,
      makeSlug: 'volkswagen',
      modelSlug: 'golf',
      serviceId: 'zweitschluessel',
      keyKind: 'klappschluessel' as const,
      workingKeys: 1,
    };
    /** Verbindlicher Gesamtpreis des Teams (erfunden). */
    const GESAMTPREIS = 34_900;

    /** Freie Zeitfenster für Terminlänge und Vorlauf, wie der Server sie aus der Leistung ermittelt. */
    async function zeitfenster() {
      const { fetchSlots } = await import('./booking');
      const { verifyCarKeyBooking } = await import('@/lib/server/create-record');
      const geprueft = await verifyCarKeyBooking(verify, undefined);
      if (!geprueft.ok) throw new Error(geprueft.error);
      return fetchSlots(geprueft.quote.slotMinutes, geprueft.quote.leadTimeDays);
    }

    async function freiesFenster() {
      const slots = await zeitfenster();
      const slot = slots.days[0].slots.find((s) => s.available)!;
      return { date: slot.date, time: slot.time };
    }

    async function freieFenster(anzahl: number) {
      const slots = await zeitfenster();
      // Je Tag ein Fenster — so überschneiden sich die Termine nicht.
      return slots.days.slice(0, anzahl).map((tag) => {
        const slot = tag.slots.find((s) => s.available)!;
        return { date: slot.date, time: slot.time };
      });
    }

    /** Kostenlose Anfrage aus dem Assistenten: Fahrzeugschein, drei Schlüsselfotos, Beschreibung, Berechtigung, Baujahr. */
    function anfragen(anpassen: Partial<RecordEingabe> = {}) {
      const { payload, ...rest } = anpassen;
      return submitRecord({
        kind: 'anfrage',
        area: 'autoschluessel',
        process: 'gefuehrte-anfrage',
        contact,
        payload: { quelle: 'autoschluessel-anfrage', note: BESCHREIBUNG, entitlementConfirmed: true, year: '2018', ...payload },
        summary: [],
        uploads: [fahrzeugschein, ...dreiFotos],
        verify,
        ...rest,
      });
    }

    /** Freigabe durch das Team (Admin): Gesamtpreis, Status „Freigegeben“, neuer persönlicher Link. */
    function freigeben(reference: string, terminFreigabe: TerminFreigabeInfo = { totalCents: GESAMTPREIS }) {
      const { token, hash } = createAccessToken();
      const index = stored.findIndex((r) => r.reference === reference);
      stored[index] = { ...stored[index], status: 'freigegeben', terminFreigabe, accessTokenHash: hash };
      return { recordId: stored[index].id, token };
    }

    const termine = () => stored.filter((r) => r.kind === 'termin');

    /** Anfrage, Freigabe und Buchung über den Link; `buchung` ändert nur die Eingabe der Buchung. */
    async function buchen(
      appointment: { date: string; time: string },
      anpassen: Partial<RecordEingabe> = {},
      buchung: Partial<BuchungsEingabe> = {},
    ) {
      const anfrage = await anfragen(anpassen);
      if (!anfrage.ok || !anfrage.reference) return { ok: false, notices: [], error: anfrage.error, reference: undefined };
      return terminBuchen({ ...freigeben(anfrage.reference), appointment, consents: buchungsZustimmungen, ...buchung });
    }

    it('legt die Anfrage ohne Termin, Zahlung und Zahlungszustimmungen an, mit „Auf Anfrage“ statt eines Betrags (REQ-10)', async () => {
      const result = await anfragen({
        appointment: { ...(await freiesFenster()), durationMinutes: 60, location: 'werkstatt' },
        payment: { scope: 'anzahlung', amountCents: 1, description: 'Anzahlung' },
        consents: zustimmungen,
      });
      expect(result.ok, result.error).toBe(true);
      expect(result.redirectUrl).toBeUndefined();
      const anfrage = stored[0];
      expect(anfrage).toMatchObject({ kind: 'anfrage', area: 'autoschluessel', process: 'gefuehrte-anfrage', status: 'neu' });
      expect(anfrage.appointment).toBeUndefined();
      expect(anfrage.payment).toBeUndefined();
      expect(anfrage.quote).toBeUndefined();
      expect(anfrage.consents).toMatchObject({ authorization: true });
      expect(anfrage.consents?.terms).toBeUndefined();
      expect(anfrage.payload).toMatchObject({ makeSlug: 'volkswagen', modelSlug: 'golf', keyKind: 'klappschluessel', workingKeys: 1, serviceId: 'zweitschluessel' });
      expect(anfrage.summary.at(-1)).toEqual({
        title: 'Preis',
        rows: [
          { label: 'Preis', value: 'Auf Anfrage' },
          { label: 'Kosten der Anfrage', value: 'keine, die Anfrage ist kostenlos und unverbindlich' },
        ],
      });
      expect(JSON.stringify(anfrage.summary)).not.toContain('€');
    });

    it('gibt Preis und fehlenden Nachweis nur dem Team als interne Notiz mit (REQ-08, REQ-10)', async () => {
      expect((await anfragen()).ok).toBe(true);
      const [mitSchein] = stored;
      const notizen = mitSchein.internalNotes.map((notiz) => notiz.message);
      expect(notizen).toHaveLength(1);
      expect(notizen[0]).toMatch(/^Preis laut Preisregeln, nur intern zur Orientierung: .*€/);
      expect(mitSchein.summary.some((abschnitt) => abschnitt.title === 'Nachweis')).toBe(false);

      stored.length = 0;
      expect((await anfragen({ uploads: [...dreiFotos], payload: { unterlagenNachreichen: true } })).ok).toBe(true);
      const [ohneSchein] = stored;
      expect(ohneSchein.internalNotes[0].message).toBe('Nachweis fehlt, vor der Fertigung anfordern (Fahrzeugschein).');
      expect(ohneSchein.summary.find((abschnitt) => abschnitt.title === 'Nachweis')?.rows).toEqual([
        { label: 'Zulassungsbescheinigung Teil I', value: 'fehlt noch, vor der Fertigung nötig' },
      ]);
      // Der Kunde sieht den Betrag nirgends, auch nicht im Verlauf.
      expect(JSON.stringify([ohneSchein.summary, ohneSchein.timeline])).not.toContain('€');
    });

    it('verlangt in der Anfrage die Berechtigung und ein gültiges Baujahr (R13, B28-AUTO-01)', async () => {
      const ohne = await anfragen({ payload: { entitlementConfirmed: false } });
      expect(ohne.ok).toBe(false);
      expect(ohne.error).toContain('Zulassungsbescheinigung Teil I');
      expect((await anfragen({ payload: { year: '' } })).ok).toBe(false);
      expect((await anfragen({ payload: { year: '<b>1999</b>' } })).ok).toBe(false);
      expect(stored).toHaveLength(0);
      expect((await anfragen({ payload: { year: 'unbekannt' } })).ok).toBe(true);
      expect(stored[0].payload.year).toBe('unbekannt');
    });

    it('nimmt aus dem Browser keine Preis- und Terminabschnitte in die Anfrage', async () => {
      const result = await anfragen({
        summary: [
          { title: 'Preis und Anzahlung', rows: [{ label: 'Gesamtpreis', value: '1,00 €' }] },
          { title: 'Termin', rows: [{ label: 'Datum', value: 'morgen' }] },
          { title: 'Fahrzeug', rows: [{ label: 'Baujahr / Erstzulassung', value: '2018' }] },
        ],
      });
      expect(result.ok).toBe(true);
      const titel = stored[0].summary.map((a) => a.title);
      expect(titel).toEqual(['Leistung und Fahrzeug', 'Fahrzeug', 'Preis']);
    });

    it('bucht nur mit gültigem Link einer freigegebenen Anfrage mit Gesamtpreis', async () => {
      const fenster = await freiesFenster();
      expect((await anfragen()).ok).toBe(true);
      const anfrage = stored[0];
      const { token, hash } = createAccessToken();
      stored[0] = { ...stored[0], accessTokenHash: hash };
      // Noch nicht freigegeben.
      const offen = await terminBuchen({ recordId: anfrage.id, token, appointment: fenster, consents: buchungsZustimmungen });
      expect(offen.ok).toBe(false);
      expect(offen.error).toContain('keine Terminbuchung möglich');
      // Freigegeben ohne Preis: keine Buchung.
      stored[0] = { ...stored[0], status: 'freigegeben' };
      expect((await terminBuchen({ recordId: anfrage.id, token, appointment: fenster, consents: buchungsZustimmungen })).ok).toBe(false);
      // Falscher oder fehlender Link-Schlüssel.
      stored[0] = { ...stored[0], terminFreigabe: { totalCents: GESAMTPREIS } };
      expect((await terminBuchen({ recordId: anfrage.id, token: 'a'.repeat(43), appointment: fenster, consents: buchungsZustimmungen })).error).toContain('ungültig');
      expect((await terminBuchen({ recordId: anfrage.id, token: '', appointment: fenster, consents: buchungsZustimmungen })).ok).toBe(false);
      // Nicht möglich: keine Buchung.
      stored[0] = { ...stored[0], status: 'nicht-moeglich' };
      expect((await terminBuchen({ recordId: anfrage.id, token, appointment: fenster, consents: buchungsZustimmungen })).ok).toBe(false);
      expect(termine()).toHaveLength(0);
      // Freigegeben mit Preis: gebucht.
      stored[0] = { ...stored[0], status: 'freigegeben' };
      const gebucht = await terminBuchen({ recordId: anfrage.id, token, appointment: fenster, consents: buchungsZustimmungen });
      expect(gebucht.ok, gebucht.error).toBe(true);
      expect(termine()).toHaveLength(1);
    });

    it('meldet eine fehlende Berechtigung der Anfrage eigens, nicht als fehlende Zustimmung zur Buchung (B28-AUTO-01D)', async () => {
      const fenster = await freiesFenster();
      expect((await anfragen()).ok).toBe(true);
      // Unvollständige Altdaten: Berechtigung im Inhalt oder in den Zustimmungen fehlt.
      for (const altdaten of [
        { payload: { ...stored[0].payload, entitlementConfirmed: false } },
        { consents: { ...stored[0].consents, authorization: false } },
      ]) {
        const vorher = stored[0];
        stored[0] = { ...stored[0], ...altdaten } as typeof vorher;
        const ergebnis = await terminBuchen({ ...freigeben(stored[0].reference), appointment: fenster, consents: buchungsZustimmungen });
        expect(ergebnis.ok).toBe(false);
        expect(ergebnis.error).toContain('verfügen dürfen');
        expect(ergebnis.error).not.toContain('AGB');
        stored[0] = vorher;
      }
      expect(termine()).toHaveLength(0);
      // Mit Berechtigung bucht derselbe Weg.
      const gebucht = await terminBuchen({ ...freigeben(stored[0].reference), appointment: fenster, consents: buchungsZustimmungen });
      expect(gebucht.ok, gebucht.error).toBe(true);
    });

    it('setzt Preis und Anzahlung aus der Freigabe, nie aus dem Browser; Anzahlung ohne Angabe 49,90 €', async () => {
      const result = await buchen(await freiesFenster());
      expect(result.ok, result.error).toBe(true);
      const termin = termine()[0];
      expect(termin).toMatchObject({ kind: 'termin', area: 'autoschluessel', process: 'termin-mit-anzahlung' });
      expect(termin.payment).toMatchObject({ scope: 'anzahlung', amountCents: 4_990, status: 'offen' });
      expect(termin.quote).toMatchObject({ mode: 'fest', priceCents: GESAMTPREIS, depositCents: 4_990, remainderCents: GESAMTPREIS - 4_990 });
      expect(termin.remainder).toEqual({ totalCents: GESAMTPREIS, remainderCents: GESAMTPREIS });

      // Anzahlung des Teams, höchstens der Gesamtpreis.
      const anfrage = await anfragen({ contact: { ...contact, email: 'max@example.org' } });
      const link = freigeben(anfrage.reference!, { totalCents: 3_000, depositCents: 4_990 });
      const klein = await terminBuchen({ ...link, appointment: (await freieFenster(2))[1], consents: buchungsZustimmungen });
      expect(klein.ok, klein.error).toBe(true);
      expect(stored.find((r) => r.reference === klein.reference)!.payment).toMatchObject({ scope: 'anzahlung', amountCents: 3_000 });
    });

    it('verweist Anfrage und Termin aufeinander und übernimmt die Unterlagen der Anfrage', async () => {
      // Kennzeichen, die das Backend auswertet, kommen nie über die Anfrage in den Termin (etwa der Telefontermin).
      const result = await buchen(await freiesFenster(), { payload: { telefonisch: true, restZahlarten: ['bar'], anfrageNummer: 'SM24-A-2026-9999' } });
      expect(result.ok).toBe(true);
      const termin = termine()[0];
      const anfrage = stored.find((r) => r.kind === 'anfrage')!;
      expect(termin.payload).toMatchObject({ anfrageNummer: anfrage.reference, entitlementConfirmed: true, makeSlug: 'volkswagen', note: BESCHREIBUNG });
      expect(termin.payload).not.toHaveProperty('quelle');
      expect(termin.payload).not.toHaveProperty('telefonisch');
      expect(termin.payload).not.toHaveProperty('restZahlarten');
      expect(anfrage.terminFreigabe?.bookedReference).toBe(termin.reference);
      expect(anfrage.status).toBe('freigegeben');
      expect(termin.uploads.map((u) => u.steckplatz)).toEqual(['fahrzeugschein', 'schluessel-vorderseite', 'schluessel-rueckseite', 'schluessel-spitze']);
      expect(termin.summary.map((a) => a.title).slice(0, 5)).toEqual(['Leistung und Fahrzeug', 'Terminstandort', 'Preis und Anzahlung', 'Termin', 'Anfrage']);
    });

    it('bucht über denselben Link nur einmal; nach einem stornierten Termin wieder, mit Verweis (E-120)', async () => {
      const [erstes, zweites, drittes] = await freieFenster(3);
      const anfrage = await anfragen();
      const link = freigeben(anfrage.reference!);
      const eins = await terminBuchen({ ...link, appointment: erstes, consents: buchungsZustimmungen });
      expect(eins.ok).toBe(true);
      const doppelt = await terminBuchen({ ...link, appointment: zweites, consents: buchungsZustimmungen });
      expect(doppelt.ok).toBe(false);
      expect(doppelt.error).toContain(eins.reference!);
      expect(termine()).toHaveLength(1);

      // Anzahlung nicht eingegangen: Der erste Termin ist storniert, der Link gilt wieder.
      const index = stored.findIndex((r) => r.reference === eins.reference);
      stored[index] = { ...stored[index], status: 'storniert', payment: { ...stored[index].payment!, status: 'fehlgeschlagen' } };
      const zwei = await terminBuchen({ ...link, appointment: drittes, consents: buchungsZustimmungen });
      expect(zwei.ok, zwei.error).toBe(true);
      const neu = stored.find((r) => r.reference === zwei.reference)!;
      expect(neu.internalNotes.map((n) => n.message)).toContain(`Folgetermin zu ${eins.reference}: Die Anzahlung dort ist nicht eingegangen.`);
      expect(stored.find((r) => r.reference === eins.reference)!.timeline.at(-1)?.message).toBe(`Neuer Termin gebucht: ${zwei.reference}.`);
    });

    it('bucht bei zwei gleichzeitigen Buchungen über denselben Link höchstens einen Termin (B28-AUTO-01B)', async () => {
      const [erstes, zweites] = await freieFenster(2);
      const anfrage = await anfragen();
      const link = freigeben(anfrage.reference!);
      // Beide bestehen die Vorabprüfung; erst die Bindung unter der Sperre entscheidet.
      const [a, b] = await Promise.all([
        terminBuchen({ ...link, appointment: erstes, consents: buchungsZustimmungen }),
        terminBuchen({ ...link, appointment: zweites, consents: buchungsZustimmungen }),
      ]);
      expect([a.ok, b.ok].filter(Boolean)).toHaveLength(1);
      const gebucht = a.ok ? a : b;
      const abgelehnt = a.ok ? b : a;
      expect(abgelehnt.error).toBe(`Zu dieser Anfrage ist bereits der Termin ${gebucht.reference} gebucht. Den Stand sehen Sie über den Link in Ihrer Bestätigung.`);
      expect(termine()).toHaveLength(1);
      expect(stored.find((r) => r.reference === anfrage.reference)!.terminFreigabe?.bookedReference).toBe(gebucht.reference);
    });

    it('prüft unter der Sperre neu: neuer Link, geänderter Preis oder eben gebuchter Termin (B28-AUTO-01B)', async () => {
      const [erstes, zweites, drittes] = await freieFenster(3);
      const anfrage = await anfragen();
      const link = freigeben(anfrage.reference!);
      const index = () => stored.findIndex((r) => r.reference === anfrage.reference);

      // Das Team sendet die Freigabe während der Buchung neu: Der alte Link gilt nicht mehr.
      vorDerSperre.aendern = () => {
        stored[index()] = { ...stored[index()], accessTokenHash: createAccessToken().hash };
      };
      const alterLink = await terminBuchen({ ...link, appointment: erstes, consents: buchungsZustimmungen });
      expect(alterLink.ok).toBe(false);
      expect(alterLink.error).toContain('ungültig');
      expect(termine()).toHaveLength(0);

      // Preis geändert, ohne Mail an den Kunden: Gebucht wird nicht zu einem Preis, den die Seite nicht zeigte.
      const neu = freigeben(anfrage.reference!);
      vorDerSperre.aendern = () => {
        stored[index()] = { ...stored[index()], terminFreigabe: { totalCents: GESAMTPREIS + 1_000 } };
      };
      const geaendert = await terminBuchen({ ...neu, appointment: zweites, consents: buchungsZustimmungen });
      expect(geaendert.ok).toBe(false);
      expect(geaendert.error).toContain('haben sich eben geändert');
      expect(termine()).toHaveLength(0);

      // Zwischen Vorabprüfung und Sperre ist ein Termin entstanden (etwa über ein zweites Fenster).
      const dritter = freigeben(anfrage.reference!);
      vorDerSperre.aendern = () => {
        stored.unshift({ ...stored[index()], id: 'zwischendurch', reference: 'SM24-T-2026-0999', kind: 'termin', status: 'neu' });
        stored[index()] = { ...stored[index()], terminFreigabe: { ...stored[index()].terminFreigabe, bookedReference: 'SM24-T-2026-0999' } };
      };
      const doppelt = await terminBuchen({ ...dritter, appointment: drittes, consents: buchungsZustimmungen });
      expect(doppelt.ok).toBe(false);
      expect(doppelt.error).toContain('bereits der Termin SM24-T-2026-0999');
      expect(termine().map((t) => t.reference)).toEqual(['SM24-T-2026-0999']);
    });

    it('gibt dem Termin den persönlichen Link der Anfrage mit (Neu buchen, B28-AUTO-01B)', async () => {
      const anfrage = await anfragen();
      const link = freigeben(anfrage.reference!);
      const gebucht = await terminBuchen({ ...link, appointment: await freiesFenster(), consents: buchungsZustimmungen });
      expect(gebucht.ok, gebucht.error).toBe(true);
      const termin = termine()[0];
      expect(verifyAccessToken(link.token, termin.accessTokenHash)).toBe(true);
      expect(termin.accessTokenHash).toBe(stored.find((r) => r.reference === anfrage.reference)!.accessTokenHash);
    });

    it('verknüpft eine neue Anfrage nur mit einem stornierten Termin derselben E-Mail-Adresse (E-120)', async () => {
      const [erstes] = await freieFenster(1);
      expect((await buchen(erstes)).ok).toBe(true);
      const alt = termine()[0];
      // Ohne Storno kein Verweis: Der alte Termin läuft noch.
      expect((await anfragen({ payload: { vorherigerVorgang: alt.reference } })).ok).toBe(true);
      expect(stored[0].payload).not.toHaveProperty('vorherigerVorgang');

      const index = stored.findIndex((r) => r.id === alt.id);
      stored[index] = { ...stored[index], status: 'storniert', payment: { ...stored[index].payment!, status: 'fehlgeschlagen' } };
      const result = await anfragen({ payload: { vorherigerVorgang: alt.reference.toLowerCase() } });
      expect(result.ok).toBe(true);
      const neu = stored.find((r) => r.reference === result.reference)!;
      expect(neu.payload.vorherigerVorgang).toBe(alt.reference);
      expect(neu.internalNotes.at(-1)?.message).toBe(`Neue Anfrage zu ${alt.reference}: Die Anzahlung dort ist nicht eingegangen.`);
      expect(stored.find((r) => r.id === alt.id)!.timeline.at(-1)?.message).toBe(`Neue Anfrage gestellt: ${neu.reference}.`);

      // Ein Termin einer anderen E-Mail-Adresse bleibt ohne Verweis.
      const fremd = await anfragen({ contact: { ...contact, email: 'andere.person@example.invalid' }, payload: { vorherigerVorgang: alt.reference } });
      expect(fremd.ok).toBe(true);
      expect(stored.find((r) => r.reference === fremd.reference)!.payload).not.toHaveProperty('vorherigerVorgang');
    });

    it('speichert die Zustimmungen mit Zeitpunkt und Fassung der Rechtstexte', async () => {
      const result = await buchen(await freiesFenster());
      expect(result.ok).toBe(true);
      expect(termine()[0].consents).toMatchObject({ terms: true, withdrawalNotice: true, deposit: true, authorization: true, earlyStart: true });
      expect(termine()[0].consents?.version).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(Date.parse(termine()[0].consents?.at ?? '')).not.toBeNaN();
    });

    it.each([
      ['ohne Zustimmungen', undefined],
      ['ohne vorzeitigen Beginn', { ...buchungsZustimmungen, earlyStart: false }],
      ['ohne AGB', { ...buchungsZustimmungen, terms: false }],
      ['ohne Anzahlung', { ...buchungsZustimmungen, deposit: false }],
    ])('lehnt Buchungen %s ab', async (_name, consents) => {
      const result = await buchen(await freiesFenster(), {}, { consents });
      expect(result.ok).toBe(false);
      expect(result.error).toContain('Anzahlung');
      expect(termine()).toHaveLength(0);
    });

    it('lehnt die Buchung ohne bestätigte Berechtigung in der Anfrage ab (R13)', async () => {
      const anfrage = await anfragen();
      const link = freigeben(anfrage.reference!);
      // Etwa ein älterer oder veränderter Vorgang ohne Nachweis der Berechtigung.
      const index = stored.findIndex((r) => r.reference === anfrage.reference);
      stored[index] = { ...stored[index], consents: undefined };
      const result = await terminBuchen({ ...link, appointment: await freiesFenster(), consents: buchungsZustimmungen });
      expect(result.ok).toBe(false);
      expect(termine()).toHaveLength(0);
    });

    it('lehnt die Buchung ab, wenn der Anfrage Pflichtunterlagen fehlen (R13)', async () => {
      const anfrage = await anfragen();
      const link = freigeben(anfrage.reference!);
      const index = stored.findIndex((r) => r.reference === anfrage.reference);
      stored[index] = { ...stored[index], uploads: stored[index].uploads.filter((u) => u.category !== 'fahrzeugschein') };
      const result = await terminBuchen({ ...link, appointment: await freiesFenster(), consents: buchungsZustimmungen });
      expect(result.ok).toBe(false);
      expect(result.error).toContain('Unterlagen');
      expect(termine()).toHaveLength(0);
    });

    it('hält „frühestens ab“ aus der Freigabe ein', async () => {
      const [erstes, zweites] = await freieFenster(2);
      const anfrage = await anfragen();
      const link = freigeben(anfrage.reference!, { totalCents: GESAMTPREIS, earliestDate: zweites.date });
      const zuFrueh = await terminBuchen({ ...link, appointment: erstes, consents: buchungsZustimmungen });
      expect(zuFrueh.ok).toBe(false);
      expect(zuFrueh.error).toContain('ab');
      expect((await terminBuchen({ ...link, appointment: zweites, consents: buchungsZustimmungen })).ok).toBe(true);
    });

    it('lässt höchstens zwei offene, unbezahlte Termine je E-Mail-Adresse zu', async () => {
      const [a, b, c] = await freieFenster(3);
      expect((await buchen(a)).ok).toBe(true);
      expect((await buchen(b, { contact: { ...contact, email: 'ERIKA@example.org' } })).ok).toBe(true);
      const dritte = await buchen(c);
      expect(dritte.ok).toBe(false);
      // Ohne Online-Zahlung kein Aufruf zum Bezahlen (E-08).
      expect(dritte.error).toContain('die wir noch bearbeiten');
      expect(dritte.error).not.toMatch(/Zahlung ab/);
      // Eine andere Adresse darf weiter buchen.
      expect((await buchen(c, { contact: { ...contact, email: 'max@example.org' } })).ok).toBe(true);
    });

    it('setzt Leistung, Marke und Modell aus den Stammdaten, nicht aus der Zusammenfassung des Browsers', async () => {
      const make = defaults.vehicleMakes().find((m) => m.slug === 'volkswagen')!;
      const model = make.models.find((m) => m.slug === 'golf')!;
      const result = await buchen(await freiesFenster(), {
        summary: [
          {
            title: 'Fahrzeug',
            rows: [
              { label: 'Marke', value: 'Ferrari' },
              { label: 'Modell', value: 'Enzo' },
              { label: 'Baujahr / Erstzulassung', value: '2015' },
            ],
          },
          {
            title: 'Schlüssel und Leistung',
            rows: [
              { label: 'Schlüsselart', value: 'Klappschlüssel' },
              { label: 'Gewünschte Leistung', value: '2 Funkschlüssel inkl. Anlernen' },
            ],
          },
        ],
      });
      expect(result.ok).toBe(true);
      for (const vorgang of [stored.find((r) => r.kind === 'anfrage')!, termine()[0]]) {
        const summary = vorgang.summary;
        expect(summary[0].rows).toEqual([
          { label: 'Gewünschte Leistung', value: 'Zweitschlüssel anfertigen' },
          { label: 'Marke', value: make.name },
          { label: 'Modell', value: model.name },
        ]);
        const zeilen = summary.flatMap((abschnitt) => abschnitt.rows);
        expect(zeilen.map((z) => z.value)).not.toContain('2 Funkschlüssel inkl. Anlernen');
        expect(zeilen.map((z) => z.value)).not.toContain('Ferrari');
        expect(zeilen).toContainEqual({ label: 'Baujahr / Erstzulassung', value: '2015' });
      }

      // Die Vertragsbestätigung liest dieselben Zeilen.
      const { vertragsbestaetigung } = await import('@/lib/mail/vorlagen/vertragsbestaetigung');
      const mail = vertragsbestaetigung({
        vorgang: termine()[0],
        kontext: { site: 'https://schluesselmacher24.de' },
        settings: defaults.settings(),
        zahlarten: null,
      });
      expect(mail.text).toContain('Leistung: Zweitschlüssel anfertigen');
      expect(mail.text).toContain(`Fahrzeug: ${make.name} ${model.name}`);
      expect(mail.text).not.toContain('Funkschlüssel inkl. Anlernen');
    });

    it('behält ein Modell außerhalb der Liste nur als Angabe des Kunden', async () => {
      const result = await buchen(await freiesFenster(), {
        verify: { ...verify, modelSlug: null },
        summary: [{ title: 'Fahrzeug', rows: [{ label: 'Modell', value: 'Golf Country (nicht in der Liste aufgeführt)' }] }],
      });
      expect(result.ok, result.error).toBe(true);
      const zeilen = termine()[0].summary.flatMap((abschnitt) => abschnitt.rows);
      expect(zeilen.filter((z) => z.label === 'Modell')).toEqual([]);
      expect(zeilen).toContainEqual({ label: 'Modell (Angabe des Kunden)', value: 'Golf Country (nicht in der Liste aufgeführt)' });
    });

    it('lehnt Anfragen ohne Fahrzeugschein ab — auch mit Schlüsselfotos', async () => {
      const ohne = await buchen(await freiesFenster(), { uploads: dreiFotos });
      expect(ohne.ok).toBe(false);
      expect(ohne.error).toContain('Zulassungsbescheinigung Teil I');
      expect(stored).toHaveLength(0);
    });

    it('bucht bei bestätigtem Totalverlust ohne Schlüsselfotos, nur mit Fahrzeugschein (FA-KERN-02)', async () => {
      const result = await buchen(await freiesFenster(), {
        verify: { ...verify, workingKeys: 0 },
        payload: { keinSchluesselMehr: true },
        uploads: [fahrzeugschein],
      });
      expect(result.ok, result.error).toBe(true);
      expect(termine()[0].uploads.map((u) => u.category)).toEqual(['fahrzeugschein']);
    });

    it('verlangt bei 0 funktionierenden Schlüsseln ohne Bestätigung die drei Fotos (defekter Schlüssel, FA-KERN-02)', async () => {
      const ohne = await buchen(await freiesFenster(), { verify: { ...verify, workingKeys: 0 }, uploads: [fahrzeugschein] });
      expect(ohne.ok).toBe(false);
      expect(ohne.error).toContain('Vorderseite');
      // Die Bestätigung zählt nur bei 0 funktionierenden Schlüsseln.
      const widerspruch = await buchen(await freiesFenster(), { payload: { keinSchluesselMehr: true }, uploads: [fahrzeugschein] });
      expect(widerspruch.ok).toBe(false);
      expect(stored).toHaveLength(0);
    });

    it('lehnt Anfragen mit zwei statt drei Schlüsselfotos ab (FA-KERN-02)', async () => {
      const result = await buchen(await freiesFenster(), { uploads: [fahrzeugschein, ...zweiFotos] });
      expect(result.ok).toBe(false);
      expect(result.error).toContain('Spitze beziehungsweise des Profils von vorne');
      expect(result.error).not.toContain('Vorderseite');
      // Eine Nahaufnahme unter „Sonstiges“ ersetzt keine Pflichtansicht.
      expect((await buchen(await freiesFenster(), { uploads: [fahrzeugschein, ...zweiFotos, schluesselfoto('sonstiges')] })).ok).toBe(false);
      expect(stored).toHaveLength(0);
    });

    it('lehnt Anfragen mit Ersatznachweis statt Fahrzeugschein ab, der Ersatzweg gilt nie für Autos (R13)', async () => {
      const result = await buchen(await freiesFenster(), {
        uploads: [ersatznachweis, typenschild, ...dreiFotos],
        payload: { klasse: 'e-scooter', ersatznachweis: 'kaufbeleg', roller: 'versicherungskennzeichen' },
      });
      expect(result.ok).toBe(false);
      expect(result.error).toContain('Fahrzeugschein');
      expect(stored).toHaveLength(0);
    });

    it('nimmt die Anfrage auch mit kurzem oder ohne Anliegen an, bis zur gebuchten Buchung; die Obergrenze bleibt (REQ-09)', async () => {
      for (const note of ['kurz', '']) {
        const ergebnis = await buchen(await freiesFenster(), { payload: { note } });
        expect(ergebnis.ok, ergebnis.error).toBe(true);
        stored.length = 0;
      }
      const zuLang = await anfragen({ payload: { note: 'x'.repeat(2001) } });
      expect(zuLang.ok).toBe(false);
      expect(zuLang.error).toBe('Bitte kürzen Sie den Text auf höchstens 2000 Zeichen. Es sind 2001.');
    });

    it('nimmt die Anfrage ohne Fahrzeugschein nur mit „ich reiche ihn nach“ an; gebucht wird ohne ihn nie (REQ-08, R13)', async () => {
      const ohneSchein = { uploads: [...dreiFotos] };
      const streng = await anfragen(ohneSchein);
      expect(streng.ok).toBe(false);
      expect(streng.error).toContain('Fahrzeugschein');
      const nachgereicht = await buchen(await freiesFenster(), { ...ohneSchein, payload: { unterlagenNachreichen: true } });
      expect(stored.map((r) => r.kind)).toEqual(['anfrage']);
      expect(nachgereicht.ok).toBe(false);
      expect(nachgereicht.error).toContain('fehlen noch Unterlagen');
    });

    it('lehnt einen vom Browser gefälschten Steckplatz ab (FA-KERN-02)', async () => {
      // Ohne Ablage: Steckplatz und Kategorie müssen zusammenpassen.
      const falsch = { ...schluesselfoto('schluessel-vorderseite'), steckplatz: 'fahrzeugschein' as const };
      expect((await buchen(await freiesFenster(), { uploads: [falsch, ...dreiFotos] })).ok).toBe(false);
      // Mit Ablage: Es zählt nur der gespeicherte Steckplatz der Kundendatei.
      ablage.an = true;
      const token = 'a'.repeat(43);
      ablage.dateien.set('11', { kategorie: 'fahrzeugschein', steckplatz: 'fahrzeugschein' });
      ablage.dateien.set('12', { kategorie: 'schluesselfoto', steckplatz: 'schluessel-vorderseite' });
      ablage.dateien.set('13', { kategorie: 'schluesselfoto', steckplatz: 'schluessel-rueckseite' });
      ablage.dateien.set('14', { kategorie: 'schluesselfoto', steckplatz: 'schluessel-vorderseite' });
      const mitKennung = <T extends object>(upload: T, id: string) => ({ ...upload, storageKey: id, uploadToken: token });
      const echt = [mitKennung(fahrzeugschein, '11'), mitKennung(dreiFotos[0], '12'), mitKennung(dreiFotos[1], '13')];
      // Datei 14 ist als Vorderseite gespeichert, der Browser gibt sie als Spitze aus.
      const gefaelscht = await buchen(await freiesFenster(), { uploads: [...echt, mitKennung(dreiFotos[2], '14')] });
      expect(gefaelscht.ok).toBe(false);
      expect(gefaelscht.error).toContain('Zuordnung');
      // Dieselbe Datei zweimal nennen gilt ebenso als gefälscht.
      expect((await buchen(await freiesFenster(), { uploads: [...echt, mitKennung(dreiFotos[2], '12')] })).ok).toBe(false);
      // Eine Kennung ohne gespeicherte Datei zählt nicht als hochgeladen.
      const unbekannt = await buchen(await freiesFenster(), { uploads: [...echt, mitKennung(dreiFotos[2], '99')] });
      expect(unbekannt.ok).toBe(false);
      expect(unbekannt.error).toContain('Spitze');
      expect(stored).toHaveLength(0);
      // Richtig gespeichert: angenommen, der Steckplatz steht in Anfrage und Termin, die Buchung prüft die gespeicherten Dateien.
      ablage.dateien.set('15', { kategorie: 'schluesselfoto', steckplatz: 'schluessel-spitze' });
      const richtig = await buchen(await freiesFenster(), { uploads: [...echt, mitKennung(dreiFotos[2], '15')] });
      expect(richtig.ok, richtig.error).toBe(true);
      expect(termine()[0].uploads.map((u) => u.steckplatz)).toEqual(['fahrzeugschein', 'schluessel-vorderseite', 'schluessel-rueckseite', 'schluessel-spitze']);
      expect(termine()[0].uploads.map((u) => u.storageKey)).toEqual(['11', '12', '13', '15']);
    });

    it('legt online gebuchte Termine in der Werkstatt an — auch mit Fahrzeug', async () => {
      const result = await buchen(await freiesFenster());
      expect(result.ok).toBe(true);
      expect(termine()[0].quote?.requiresVehicleOnSite).toBe(true);
      expect(termine()[0].appointment?.location).toBe('werkstatt');
    });

    it('übernimmt den geprüften Termin, nicht die Angaben des Browsers', async () => {
      const wunsch = await freiesFenster();
      const result = await buchen(wunsch, {}, { appointment: { ...wunsch, durationMinutes: 1 } as BuchungsEingabe['appointment'] });
      expect(result.ok).toBe(true);
      expect(termine()[0].appointment?.date).toBe(wunsch.date);
      expect(termine()[0].appointment?.durationMinutes).not.toBe(1);
    });

    it('vergibt ein Zeitfenster nicht zweimal', async () => {
      const wunsch = await freiesFenster();
      expect((await buchen(wunsch)).ok).toBe(true);
      const zweite = await buchen(wunsch, { contact: { ...contact, email: 'max@example.org' } });
      expect(zweite.ok).toBe(false);
      expect(zweite.error).toContain('nicht mehr frei');
      expect(termine()).toHaveLength(1);
    });

    it('prüft beim Anlegen erneut, auch wenn die Vorabprüfung veraltet ist', async () => {
      const wunsch = await freiesFenster();
      expect((await buchen(wunsch)).ok).toBe(true);
      vorab.veraltet = true;
      const zweite = await buchen(wunsch, { contact: { ...contact, email: 'max@example.org' } });
      expect(zweite.ok).toBe(false);
      expect(zweite.error).toContain('nicht mehr frei');
      expect(termine()).toHaveLength(1);
    });
  });

  it('begrenzt Standort- und Terminabfragen je Adresse', async () => {
    const { fetchTerminstandorte, fetchSlots } = await import('./booking');
    const anfrage = { postleitzahl: '35576', land: 'Deutschland', leistung: 'zweitschluessel' };
    for (let i = 0; i < 60; i += 1) expect((await fetchTerminstandorte(anfrage)).error).toBeUndefined();
    expect((await fetchTerminstandorte(anfrage)).error).toContain('Zu viele Anfragen');
    for (let i = 0; i < 60; i += 1) expect((await fetchSlots(60, 7, 1)).error).toBeUndefined();
    expect((await fetchSlots(60, 7, 1)).error).toContain('Zu viele Anfragen');
  });

  it('lehnt ungültige Kontaktdaten ab', async () => {
    const result = await submitRecord({
      kind: 'anfrage',
      area: 'service-und-termin',
      process: 'gefuehrte-anfrage',
      contact: { ...contact, email: 'keine-adresse' },
      payload: {},
      summary: [],
      uploads: [],
    });
    expect(result.ok).toBe(false);
  });

  it('begrenzt die Anzahl der Anfragen je Adresse', async () => {
    const input = {
      kind: 'anfrage' as const,
      area: 'service-und-termin' as const,
      process: 'gefuehrte-anfrage' as const,
      contact,
      payload: {},
      summary: [],
      uploads: [],
    };
    for (let i = 0; i < 10; i += 1) {
      expect((await submitRecord(input)).ok).toBe(true);
    }
    expect((await submitRecord(input)).ok).toBe(false);
  });
});

describe('submitRecord: Pflichtunterlagen je Weg (FA-KERN-02, A-048)', () => {
  const anfrage = { kind: 'anfrage' as const, process: 'gefuehrte-anfrage' as const, contact, summary: [] };
  const motorrad = { ...anfrage, area: 'autoschluessel' as const, payload: { quelle: 'motorrad', beschreibung: BESCHREIBUNG } };
  const gehaeuse = { ...anfrage, area: 'autoschluessel' as const, payload: { quelle: 'gehaeuse', tasten: '1-2', beschreibung: BESCHREIBUNG } };
  const vorlage = { ...anfrage, area: 'schluessel-nach-vorlage' as const, payload: { quelle: 'foto-anfrage', stueckzahl: 2, sicherungskarte: 'nein', beschreibung: BESCHREIBUNG } };
  const fahrzeug = (klasse: string, mehr: Record<string, unknown> = {}) => ({
    ...anfrage,
    area: 'autoschluessel' as const,
    payload: { quelle: 'fahrzeug-anfrage', klasse, beschreibung: BESCHREIBUNG, ...mehr },
  });

  it('nimmt jeden Weg mit vollständigen Unterlagen an', async () => {
    expect((await submitRecord({ ...motorrad, uploads: [fahrzeugschein, ...dreiFotos] })).ok).toBe(true);
    expect((await submitRecord({ ...gehaeuse, uploads: [fahrzeugschein, ...dreiFotos] })).ok).toBe(true);
    expect((await submitRecord({ ...vorlage, uploads: dreiFotos })).ok).toBe(true);
    for (const klasse of ['auto', 'motorrad', 'nicht-gefunden', 'roller']) {
      expect((await submitRecord({ ...fahrzeug(klasse), uploads: [fahrzeugschein, ...dreiFotos] })).ok, klasse).toBe(true);
    }
  });

  it('lehnt ohne Fahrzeugschein ab (Motorrad, Gehäuse, Auto, Motorrad, zugelassener Roller, Fahrzeug nicht gefunden)', async () => {
    for (const [name, weg] of [['motorrad', motorrad], ['gehaeuse', gehaeuse], ['auto', fahrzeug('auto')], ['motorrad-klasse', fahrzeug('motorrad')], ['roller', fahrzeug('roller', { roller: 'zulassung' })], ['nicht-gefunden', fahrzeug('nicht-gefunden')]] as const) {
      const result = await submitRecord({ ...weg, uploads: dreiFotos });
      expect(result.ok, name).toBe(false);
      expect(result.error, name).toContain('Fahrzeugschein');
    }
    expect(stored).toHaveLength(0);
  });

  it('lehnt mit zwei statt drei Schlüsselfotos ab, in jedem Weg', async () => {
    for (const [name, weg, nachweis] of [
      ['motorrad', motorrad, [fahrzeugschein]],
      ['gehaeuse', gehaeuse, [fahrzeugschein]],
      ['vorlage', vorlage, []],
      ['auto', fahrzeug('auto'), [fahrzeugschein]],
      ['e-scooter', fahrzeug('e-scooter', { ersatznachweis: 'kaufbeleg', fin: 'WVWZZZ1JZXW000001' }), [ersatznachweis]],
    ] as const) {
      const result = await submitRecord({ ...weg, uploads: [...nachweis, ...zweiFotos] });
      expect(result.ok, name).toBe(false);
      expect(result.error, name).toContain('Profils von vorne');
    }
    expect(stored).toHaveLength(0);
  });

  it('nimmt bestätigten Totalverlust ohne Fotos an (Motorrad, Fahrzeug-Anfrage), nicht beim Gehäuse und nicht nach Vorlage', async () => {
    expect((await submitRecord({ ...motorrad, payload: { ...motorrad.payload, keinSchluesselMehr: true }, uploads: [fahrzeugschein] })).ok).toBe(true);
    expect((await submitRecord({ ...fahrzeug('auto', { keinSchluesselMehr: true }), uploads: [fahrzeugschein] })).ok).toBe(true);
    expect((await submitRecord({ ...fahrzeug('seniorenmobil', { keinSchluesselMehr: true, ersatznachweis: 'versicherungsbescheinigung', keinTypenschild: true }), uploads: [ersatznachweis] })).ok).toBe(true);
    const anzahl = stored.length;
    // Ohne ausdrückliche Bestätigung (nur „true“ zählt) bleiben die Fotos Pflicht.
    expect((await submitRecord({ ...motorrad, payload: { ...motorrad.payload, keinSchluesselMehr: 'ja' }, uploads: [fahrzeugschein] })).ok).toBe(false);
    // Gehäuse und Vorlage brauchen den Schlüssel immer.
    expect((await submitRecord({ ...gehaeuse, payload: { ...gehaeuse.payload, keinSchluesselMehr: true }, uploads: [fahrzeugschein] })).ok).toBe(false);
    expect((await submitRecord({ ...vorlage, payload: { ...vorlage.payload, keinSchluesselMehr: true }, uploads: [] })).ok).toBe(false);
    expect(stored).toHaveLength(anzahl);
  });

  it('nimmt Kleinstfahrzeuge mit Ersatznachweis an', async () => {
    const faelle: Array<[string, ReturnType<typeof fahrzeug>, object[]]> = [
      ['e-scooter mit FIN', fahrzeug('e-scooter', { ersatznachweis: 'betriebserlaubnis', fin: 'WVWZZZ1JZXW000001' }), [ersatznachweis]],
      ['seniorenmobil mit Typenschild', fahrzeug('seniorenmobil', { ersatznachweis: 'kaufbeleg' }), [ersatznachweis, typenschild]],
      ['roller mit Versicherungskennzeichen', fahrzeug('roller', { roller: 'versicherungskennzeichen', ersatznachweis: 'versicherungsbescheinigung', keinTypenschild: true }), [ersatznachweis]],
      ['fahrrad mit Codekarte', fahrzeug('fahrrad', { ersatznachweis: 'codekarte', schlossHersteller: 'Testschloss', schluesselnummer: 'K 123' }), [ersatznachweis]],
    ];
    for (const [name, weg, nachweis] of faelle) {
      const result = await submitRecord({ ...weg, uploads: [...nachweis, ...dreiFotos] } as RecordEingabe);
      expect(result.ok, `${name}: ${result.error}`).toBe(true);
    }
    expect(stored[0].uploads.map((u) => u.steckplatz)).toContain('ersatznachweis');
  });

  it('verlangt beim Ersatzweg Art, Typenschild oder FIN und beim Fahrrad die Angaben zum Schloss', async () => {
    const ohneArt = await submitRecord({ ...fahrzeug('e-scooter', { fin: 'WVWZZZ1JZXW000001' }), uploads: [ersatznachweis, ...dreiFotos] });
    expect(ohneArt.error).toContain('welchen Nachweis');
    // Eine Codekarte gilt nur beim Fahrrad.
    expect((await submitRecord({ ...fahrzeug('e-scooter', { ersatznachweis: 'codekarte', fin: 'WVWZZZ1JZXW000001' }), uploads: [ersatznachweis, ...dreiFotos] })).ok).toBe(false);
    const ohneTypenschild = await submitRecord({ ...fahrzeug('e-scooter', { ersatznachweis: 'kaufbeleg' }), uploads: [ersatznachweis, ...dreiFotos] });
    expect(ohneTypenschild.error).toContain('Typenschilds');
    const ohneSchloss = await submitRecord({ ...fahrzeug('fahrrad', { ersatznachweis: 'kaufbeleg' }), uploads: [ersatznachweis, ...dreiFotos] });
    expect(ohneSchloss.error).toContain('Schlüsselnummer');
    const ohneNachweis = await submitRecord({ ...fahrzeug('e-scooter', { ersatznachweis: 'kaufbeleg', fin: 'WVWZZZ1JZXW000001' }), uploads: dreiFotos });
    expect(ohneNachweis.error).toContain('Nachweises');
    expect(stored).toHaveLength(0);
  });

  it('lehnt Auto und Motorrad mit Ersatznachweis statt Fahrzeugschein ab (R13)', async () => {
    const ersatz = { ersatznachweis: 'kaufbeleg', fin: 'WVWZZZ1JZXW000001', roller: 'versicherungskennzeichen' };
    for (const [name, weg] of [['auto', fahrzeug('auto', ersatz)], ['motorrad', fahrzeug('motorrad', ersatz)], ['nicht-gefunden', fahrzeug('nicht-gefunden', ersatz)], ['motorrad-weg', { ...motorrad, payload: { ...motorrad.payload, ...ersatz } }], ['gehaeuse', { ...gehaeuse, payload: { ...gehaeuse.payload, ...ersatz } }]] as const) {
      const result = await submitRecord({ ...weg, uploads: [ersatznachweis, typenschild, ...dreiFotos] });
      expect(result.ok, name).toBe(false);
      expect(result.error, name).toContain('Fahrzeugschein');
    }
    // Roller ohne Wahl gilt als zugelassen.
    expect((await submitRecord({ ...fahrzeug('roller', { ersatznachweis: 'kaufbeleg', fin: 'WVWZZZ1JZXW000001' }), uploads: [ersatznachweis, ...dreiFotos] })).ok).toBe(false);
    expect(stored).toHaveLength(0);
  });

  it('lehnt einen vom Browser gefälschten Steckplatz ab, in jedem Weg', async () => {
    // Ersatznachweis als „Fahrzeugschein“ ausgegeben, Foto als Fahrzeugschein: passt nicht zur Kategorie.
    const scheinGefaelscht = { ...ersatznachweis, steckplatz: 'fahrzeugschein' as const };
    const fotoAlsSchein = { ...schluesselfoto('schluessel-vorderseite'), steckplatz: 'fahrzeugschein' as const };
    const scheinAlsFoto = { ...fahrzeugschein, steckplatz: 'schluessel-spitze' as const };
    for (const [name, weg] of [['motorrad', motorrad], ['gehaeuse', gehaeuse], ['vorlage', vorlage], ['auto', fahrzeug('auto')]] as const) {
      expect((await submitRecord({ ...weg, uploads: [scheinGefaelscht, ...dreiFotos] })).ok, name).toBe(false);
      expect((await submitRecord({ ...weg, uploads: [fotoAlsSchein, ...dreiFotos] })).ok, name).toBe(false);
      expect((await submitRecord({ ...weg, uploads: [fahrzeugschein, ...zweiFotos, scheinAlsFoto] })).ok, name).toBe(false);
    }
    // Mit Ablage: gespeichert als Rückseite, ausgegeben als Spitze. (Zählung zurücksetzen: viele Versuche oben.)
    resetRateLimits();
    ablage.an = true;
    const token = 'b'.repeat(43);
    ablage.dateien.set('21', { kategorie: 'schluesselfoto', steckplatz: 'schluessel-vorderseite' });
    ablage.dateien.set('22', { kategorie: 'schluesselfoto', steckplatz: 'schluessel-rueckseite' });
    ablage.dateien.set('23', { kategorie: 'schluesselfoto', steckplatz: 'schluessel-rueckseite' });
    const fotos = dreiFotos.map((foto, i) => ({ ...foto, storageKey: String(21 + i), uploadToken: token }));
    const result = await submitRecord({ ...vorlage, uploads: fotos });
    expect(result.ok).toBe(false);
    expect(result.error).toContain('Zuordnung');
    // Ohne gespeicherte Datei zählt eine Angabe mit Ablage nicht.
    expect((await submitRecord({ ...vorlage, uploads: dreiFotos })).ok).toBe(false);
    expect(stored).toHaveLength(0);
  });

  it('prüft beim Gehäuse die Tastenzahl und nach Vorlage die Stückzahl auf dem Server', async () => {
    for (const tasten of [undefined, '', '5-6', 3]) {
      const result = await submitRecord({ ...gehaeuse, payload: { ...gehaeuse.payload, tasten }, uploads: [fahrzeugschein, ...dreiFotos] });
      expect(result.ok, String(tasten)).toBe(false);
      expect(result.error).toContain('Tasten');
    }
    for (const stueckzahl of [0, 21, 2.5, '3', undefined]) {
      const result = await submitRecord({ ...vorlage, payload: { ...vorlage.payload, stueckzahl }, uploads: dreiFotos });
      expect(result.ok, String(stueckzahl)).toBe(false);
      expect(result.error).toContain('Stückzahl');
    }
    expect((await submitRecord({ ...gehaeuse, uploads: [fahrzeugschein, ...dreiFotos] })).ok).toBe(true);
    expect(stored[0].payload.tasten).toBe('1-2');
  });

  it('nimmt beim Gehäuse nur die vier Leistungen an; ein erfundener Wert wird „unklar“, auch in der Zusammenfassung (FA-SHOP-02C)', async () => {
    const summary = [
      {
        title: 'Fahrzeug und Schlüssel',
        rows: [
          { label: 'Marke', value: 'Testmarke' },
          { label: 'Gewünschte Leistung', value: 'Testwunsch aus dem Browser' },
          { label: 'Ihr Anliegen', value: BESCHREIBUNG },
        ],
      },
    ];
    const faelle: Array<[unknown, string, string]> = [
      ['gehaeusetausch', 'gehaeusetausch', 'Gehäusetausch im Einsendeservice'],
      ['reparatur', 'reparatur', 'Reparatur (Tasten, Mechanik)'],
      ['umbau', 'umbau', 'Umbau auf anderes Gehäuse (Customizing)'],
      ['unklar', 'unklar', 'Noch offen, bitte beraten'],
      ['testwert-erfunden', 'unklar', 'Noch offen, bitte beraten'],
      [undefined, 'unklar', 'Noch offen, bitte beraten'],
      [3, 'unklar', 'Noch offen, bitte beraten'],
    ];
    for (const [leistung, gespeichert, text] of faelle) {
      stored.length = 0;
      const result = await submitRecord({ ...gehaeuse, summary, payload: { ...gehaeuse.payload, leistung }, uploads: [fahrzeugschein, ...dreiFotos] });
      expect(result.ok, String(leistung)).toBe(true);
      expect(stored[0].payload.leistung, String(leistung)).toBe(gespeichert);
      const zeilen = stored[0].summary[0].rows;
      expect(zeilen.filter((z) => z.label === 'Gewünschte Leistung'), String(leistung)).toEqual([{ label: 'Gewünschte Leistung', value: text }]);
      // Die Zeile steht vor „Ihr Anliegen“.
      expect(zeilen.map((z) => z.label)).toEqual(['Marke', 'Gewünschte Leistung', 'Ihr Anliegen']);
    }
  });

  it('die Pflichtregel für Unterlagen gilt beim Gehäuse für jede Leistung gleich (R13, FA-SHOP-02C)', async () => {
    // Die Pflichtregel für Unterlagen gilt für jede Leistung gleich (R13): ohne Fahrzeugschein kein Vorgang.
    for (const leistung of ['gehaeusetausch', 'reparatur', 'umbau', 'unklar']) {
      expect((await submitRecord({ ...gehaeuse, payload: { ...gehaeuse.payload, leistung }, uploads: [...dreiFotos] })).ok, leistung).toBe(false);
    }
  });

  it('nimmt in jedem Schlüsselweg ein leeres und ein kurzes Anliegen an; nur die Obergrenze bleibt (REQ-09)', async () => {
    const mitSchein = [fahrzeugschein, ...dreiFotos];
    for (const [name, weg, unterlagen] of [
      ['motorrad', motorrad, mitSchein],
      ['gehaeuse', gehaeuse, mitSchein],
      ['vorlage', vorlage, dreiFotos],
      ['auto', fahrzeug('auto'), mitSchein],
      ['motorrad-klasse', fahrzeug('motorrad'), mitSchein],
      ['roller', fahrzeug('roller', { roller: 'zulassung' }), mitSchein],
      ['e-scooter', fahrzeug('e-scooter', { ersatznachweis: 'kaufbeleg', keinTypenschild: true }), [ersatznachweis, ...dreiFotos]],
      ['seniorenmobil', fahrzeug('seniorenmobil', { ersatznachweis: 'kaufbeleg', keinTypenschild: true }), [ersatznachweis, ...dreiFotos]],
      ['fahrrad', fahrzeug('fahrrad', { ersatznachweis: 'kaufbeleg', schlossHersteller: 'Testschloss', schluesselnummer: 'K 1' }), [ersatznachweis, ...dreiFotos]],
      ['nicht-gefunden', fahrzeug('nicht-gefunden'), mitSchein],
    ] as const) {
      resetRateLimits();
      const senden = (beschreibung: unknown, uploads: readonly object[] = unterlagen) =>
        submitRecord({ ...weg, payload: { ...weg.payload, beschreibung }, uploads: [...uploads] } as RecordEingabe);
      for (const text of [undefined, '', '   ', 'x', 'x'.repeat(2000)]) {
        const result = await senden(text);
        expect(result.ok, `${name} mit ${text?.length ?? 'keinem'} Zeichen: ${result.error}`).toBe(true);
      }
      const anzahl = stored.length;
      const zuLang = await senden('x'.repeat(2001));
      expect(zuLang.ok, name).toBe(false);
      expect(zuLang.error, name).toBe('Bitte kürzen Sie den Text auf höchstens 2000 Zeichen. Es sind 2001.');
      // Liste oder Objekt statt Text: Das zählt nicht als leer und umgeht die Obergrenze nicht.
      for (const keinText of [['x'.repeat(2001)], { text: 'x' }, 7]) expect((await senden(keinText)).ok, name).toBe(false);
      // Ohne Unterlagen kommt auch mit leerem Anliegen nichts durch (R13).
      expect((await senden('', [])).ok, name).toBe(false);
      expect(stored, name).toHaveLength(anzahl);
    }
  });

  it.each([
    ['allgemeine Anfrage', { thema: 'service-und-termin' }, 'beschreibung', 4000],
    ['Einsatz vor Ort', { quelle: 'vor-ort', anliegen: 'Etwas anderes', zeitraum: 'flexibel', berechtigt: true }, 'beschreibung', 2000],
    ['Beratung', { quelle: 'beratung', thema: 'Etwas anderes', beratung: 'rueckruf', zeitfenster: 'egal' }, 'beschreibung', 2000],
    ['Kontakt', { quelle: 'kontakt', anliegen: 'Etwas anderes', antwortweg: 'email' }, 'nachricht', 2000],
  ] as const)('%s: Ein Wort genügt, leer und zu lang lehnt der Server ab (REQ-09)', async (_, angaben, feld, max) => {
    const senden = (text: unknown) => {
      const zeile = [{ title: 'Anliegen', rows: [{ label: 'Beschreibung', value: String(text ?? '') }] }];
      return submitRecord({ ...anfrage, area: 'service-und-termin', payload: { ...angaben, [feld]: text }, summary: zeile, uploads: [] });
    };
    for (const text of [undefined, '', '   ']) {
      const leer = await senden(text);
      expect(leer.ok).toBe(false);
      expect(leer.error).toBe('Bitte schreiben Sie kurz, worum es geht. Ein Wort genügt.');
    }
    expect((await senden('x'.repeat(max + 1))).ok).toBe(false);
    expect(stored).toHaveLength(0);
    expect((await senden('x')).ok).toBe(true);
    expect((await senden('x'.repeat(max))).ok).toBe(true);
  });

  it('nennt in der Meldung alles, was fehlt, und warum', async () => {
    const result = await submitRecord({ ...motorrad, payload: { quelle: 'motorrad' }, uploads: [] });
    expect(result.error).toBe(
      'Bitte ergänzen Sie noch den Fahrzeugschein (Zulassungsbescheinigung Teil I), das Foto der Vorderseite Ihres Schlüssels, '
      + 'das Foto der Rückseite Ihres Schlüssels und das Foto der Spitze beziehungsweise des Profils von vorne. '
      + 'Die Unterlagen schützen Sie vor Missbrauch: Wir fertigen Schlüssel nur für Berechtigte.',
    );
  });

  it('lässt die allgemeine Anfrage, unbekannte Quellen und unbekannte Klassen nicht durch die Regel fallen', async () => {
    // Die allgemeine Anfrage mit Thema „Schlüssel nach Vorlage“ trägt keine Steckplätze. Der Server legt sie unter
    // „Service und Termin“ ab: keine Foto-Anfrage, also nie Freigabe mit Zahlung ohne die drei Fotos.
    expect((await submitRecord({ ...anfrage, area: 'schluessel-nach-vorlage', payload: { thema: 'schluessel-nach-vorlage', beschreibung: BESCHREIBUNG }, uploads: [] })).ok).toBe(true);
    expect(stored[0]).toMatchObject({ area: 'service-und-termin', payload: { thema: 'schluessel-nach-vorlage' } });
    // Erfundene Quelle: Nach Vorlage und bei Autoschlüsseln abgelehnt, auch mit allen Unterlagen.
    for (const [area, unterlagen] of [['schluessel-nach-vorlage', dreiFotos], ['autoschluessel', [fahrzeugschein, ...dreiFotos]]] as const) {
      const ohne = await submitRecord({ ...anfrage, area, payload: { quelle: 'x', stueckzahl: 2, beschreibung: BESCHREIBUNG }, uploads: [] });
      expect(ohne.ok, area).toBe(false);
      const mit = await submitRecord({ ...anfrage, area, payload: { quelle: 'x', stueckzahl: 2, beschreibung: BESCHREIBUNG }, uploads: [...unterlagen] });
      expect(mit.ok, area).toBe(false);
    }
    // Foto-Anfrage mit zusätzlichem Feld `thema`: Die Pflichtregel greift trotzdem.
    const mitThema = await submitRecord({ ...vorlage, payload: { ...vorlage.payload, thema: 'schluessel-nach-vorlage' }, uploads: [] });
    expect(mitThema.ok).toBe(false);
    expect(mitThema.error).toContain('Vorderseite');
    // Ohne Quelle und ohne Thema: Foto-Anfrage, ohne Fotos abgelehnt.
    expect((await submitRecord({ ...anfrage, area: 'schluessel-nach-vorlage', payload: { stueckzahl: 2, beschreibung: BESCHREIBUNG }, uploads: [] })).ok).toBe(false);
    expect(stored).toHaveLength(1);
    // Unbekannte Klasse in der Fahrzeug-Anfrage: abgelehnt.
    expect((await submitRecord({ ...fahrzeug('lkw'), uploads: [fahrzeugschein, ...dreiFotos] })).ok).toBe(false);
  });

  it('nimmt eine allgemeine Anfrage im Bereich Autoschlüssel nur als Frage an (FA-06-U2, R13)', async () => {
    const allgemein = { ...anfrage, area: 'autoschluessel' as const, uploads: [] };
    // Die ehrliche Frage aus dem Formular (Thema Autoschlüssel, „Ich habe eine Frage“) geht weiter durch.
    const frage = await submitRecord({ ...allgemein, payload: { thema: 'autoschluessel', anliegenArt: 'frage', beschreibung: BESCHREIBUNG } });
    expect(frage.ok).toBe(true);
    expect(stored[0]).toMatchObject({ area: 'autoschluessel', payload: { anliegenArt: 'frage' } });
    // Gefälscht: ohne Quelle als Schlüsselwunsch, ohne Angabe oder mit erfundener Art. Abgelehnt, auch mit Unterlagen.
    for (const [name, payload] of [
      ['schluessel', { thema: 'autoschluessel', anliegenArt: 'schluessel', beschreibung: BESCHREIBUNG }],
      ['ohne Angabe', { thema: 'autoschluessel', beschreibung: BESCHREIBUNG }],
      ['ohne Thema', { beschreibung: BESCHREIBUNG }],
      ['erfunden', { thema: 'autoschluessel', anliegenArt: 'Frage', beschreibung: BESCHREIBUNG }],
    ] as const) {
      expect((await submitRecord({ ...allgemein, payload })).ok, name).toBe(false);
      expect((await submitRecord({ ...allgemein, payload, uploads: [fahrzeugschein, ...dreiFotos] })).ok, `${name} mit Unterlagen`).toBe(false);
    }
    expect(stored).toHaveLength(1);
    // Die geführten Wege mit Quelle bleiben unberührt: Ohne Fahrzeugschein kommt kein Schlüsselauftrag durch.
    const ohneSchein = await submitRecord({ ...fahrzeug('auto', { anliegenArt: 'frage' }), uploads: dreiFotos });
    expect(ohneSchein.ok).toBe(false);
    expect(ohneSchein.error).toContain('Fahrzeugschein');
  });
});

describe('submitRecord: gemeinsame Fahrzeugschlüssel-Anfrage aus dem Formular (FA-KERN-02B, FA-27)', async () => {
  const { INITIAL, kontaktAus, leereUnterlagen, payloadAus, pflichtFuer, uploadsAus, zusammenfassung } = await import('@/components/fahrzeug-anfrage/kern');
  const { pflichtTabelle } = await import('@/components/fahrzeug-anfrage/pflicht');
  type Daten = typeof INITIAL;
  type Klasse = Parameters<typeof payloadAus>[0];

  /** Erfundene Testdateien (G5): nur Name und Kennung, wie sie das Upload-Feld meldet. */
  const datei = (name: string) => ({ id: name, name });
  const alleDateien = () => ({
    ...leereUnterlagen<{ id: string; name: string }>(),
    fahrzeugschein: [datei('fahrzeugschein.jpg')],
    ersatznachweis: [datei('nachweis.pdf')],
    typenschild: [datei('typenschild.jpg')],
    fotos: {
      'schluessel-vorderseite': [datei('vorne.jpg')],
      'schluessel-rueckseite': [datei('hinten.jpg')],
      'schluessel-spitze': [datei('spitze.jpg')],
    },
  });
  const alsTestUpload = (d: { name: string }, category: UploadRef['category'], steckplatz: UploadRef['steckplatz']) => ({
    fileName: d.name,
    sizeBytes: 50_000,
    mimeType: d.name.endsWith('.pdf') ? 'application/pdf' : 'image/jpeg',
    category,
    ...(steckplatz ? { steckplatz } : {}),
  });
  const kontaktDaten = { vorname: 'Erika', nachname: 'Muster', email: 'erika@example.org', telefon: '0301234567' };

  /** Vollständige Angaben je Klasse, so wie das Formular sie sammelt (erfundene Testdaten). */
  const FAELLE: Record<string, { klasse: Klasse; daten: Partial<Daten> }> = {
    motorrad: { klasse: 'motorrad', daten: { hersteller: 'Testwerk', modell: 'TX 700', baujahr: '2019', transponder: 'ja' } },
    'roller mit Fahrzeugschein': { klasse: 'roller', daten: { hersteller: 'Testwerk', modell: 'R 125', roller: 'zulassung', transponder: 'nein' } },
    'roller mit Versicherungskennzeichen': {
      klasse: 'roller',
      daten: { hersteller: 'Testwerk', modell: 'R 50', roller: 'versicherungskennzeichen', transponder: 'unklar', ersatznachweis: 'versicherungsbescheinigung', fin: 'WVWZZZ1JZXW000001' },
    },
    'e-scooter': { klasse: 'e-scooter', daten: { hersteller: 'Testwerk', modell: 'E 20', ersatznachweis: 'kaufbeleg', schluesselFuer: 'akku' } },
    seniorenmobil: { klasse: 'seniorenmobil', daten: { hersteller: 'Testwerk', modell: 'S 6', ersatznachweis: 'betriebserlaubnis', keinTypenschild: true } },
    fahrrad: { klasse: 'fahrrad', daten: { schlossHersteller: 'Testschloss', schluesselnummer: 'K 4711', ersatznachweis: 'codekarte' } },
    'nicht-gefunden': { klasse: 'nicht-gefunden', daten: { hersteller: 'Testmarke', modell: 'Testmodell', baujahr: '2012', transponder: 'ja' } },
  };

  function ausFormular(name: string, aendern: (dateien: ReturnType<typeof alleDateien>) => void = () => {}) {
    const { klasse, daten: teil } = FAELLE[name];
    const daten: Daten = { ...INITIAL, ...kontaktDaten, schluessel: 'vorhanden', beschreibung: BESCHREIBUNG, ...teil };
    const pflicht = pflichtFuer(pflichtTabelle(klasse), daten);
    const dateien = alleDateien();
    aendern(dateien);
    return {
      pflicht,
      eingabe: {
        kind: 'anfrage' as const,
        area: 'autoschluessel' as const,
        process: 'gefuehrte-anfrage' as const,
        contact: kontaktAus(daten),
        payload: payloadAus(klasse, daten),
        summary: zusammenfassung(klasse, daten),
        uploads: uploadsAus(pflicht, dateien, alsTestUpload),
      },
    };
  }

  it.each(Object.keys(FAELLE))('%s: vollständig angenommen, mit Klasse und Steckplätzen im Vorgang', async (name) => {
    const { eingabe } = ausFormular(name);
    const result = await submitRecord(eingabe);
    expect(result.ok, result.error).toBe(true);
    expect(stored[0].area).toBe('autoschluessel');
    expect(stored[0].payload).toMatchObject({ quelle: 'fahrzeug-anfrage', klasse: FAELLE[name].klasse });
    expect(stored[0].summary[0].rows[0].label).toBe('Fahrzeugklasse');
    expect(stored[0].uploads.every((u) => u.steckplatz)).toBe(true);
  });

  it('„Wozu gehört der Schlüssel?“ (E-16): freiwillig, sonst nur ein angebotener Wert', async () => {
    const { eingabe } = ausFormular('e-scooter');
    expect((await submitRecord(eingabe)).ok).toBe(true);
    expect(stored[0].payload).toMatchObject({ schluesselFuer: 'akku' });
    const payload = { ...(eingabe.payload as Record<string, unknown>) };
    delete payload.schluesselFuer;
    expect((await submitRecord({ ...eingabe, payload })).ok).toBe(true);
    for (const falsch of ['http://boese.example', '', 'toString', 7, null]) {
      resetRateLimits();
      expect((await submitRecord({ ...eingabe, payload: { ...payload, schluesselFuer: falsch } })).ok, String(falsch)).toBe(false);
    }
    expect(stored).toHaveLength(2);
  });

  it.each(Object.keys(FAELLE))('%s: ohne Pflichtunterlage abgelehnt, je Unterlage', async (name) => {
    const { pflicht } = ausFormular(name);
    const dateiPlaetze = pflicht.filter((p) => p === 'fahrzeugschein' || p === 'ersatznachweis' || p.startsWith('schluessel-'));
    expect(dateiPlaetze.length).toBeGreaterThanOrEqual(4);
    for (const platz of dateiPlaetze) {
      const { eingabe } = ausFormular(name, (d) => {
        if (platz === 'fahrzeugschein' || platz === 'ersatznachweis') d[platz] = [];
        else d.fotos[platz as keyof typeof d.fotos] = [];
      });
      resetRateLimits();
      const result = await submitRecord(eingabe);
      expect(result.ok, `${name} ohne ${platz}`).toBe(false);
      expect(result.error).toContain('Bitte ergänzen Sie');
    }
    expect(stored).toHaveLength(0);
  });

  /** Rubrik je Klasse (FA-SOFORT-05): Eine im Backend abgeschaltete Rubrik sperrt auch ihren Weg. */
  const RUBRIK_DER_KLASSE: Record<string, string> = {
    motorrad: 'motorradschluessel',
    'roller mit Fahrzeugschein': 'roller-und-kleinstfahrzeuge',
    'roller mit Versicherungskennzeichen': 'roller-und-kleinstfahrzeuge',
    'e-scooter': 'e-scooter',
    seniorenmobil: 'seniorenmobile',
    fahrrad: 'fahrradschluessel',
    'nicht-gefunden': 'autoschluessel',
  };

  it.each(Object.keys(FAELLE))('%s: abgeschaltete Rubrik sperrt den Weg, die anderen Rubriken nicht', async (name) => {
    const rubrik = RUBRIK_DER_KLASSE[name];
    expect(defaults.rubriken().some((r) => r.id === rubrik && r.status === 'live')).toBe(true);
    abgeschaltet.add(rubrik);
    const gesperrt = await submitRecord(ausFormular(name).eingabe);
    expect(gesperrt.ok, name).toBe(false);
    // Kein Formularfehler, den der Kunde nicht beheben kann, sondern der Weg zum Telefon.
    // Die Nummer im Startinhalt ist ein Platzhalter und erscheint deshalb nicht in der Meldung.
    expect(gesperrt.error).toBe('Diese Anfrage ist gerade nicht möglich. Bitte rufen Sie uns an.');
    expect(stored).toHaveLength(0);
    // Status „später“ sperrt den Weg ebenso.
    abgeschaltet.clear();
    spaeterGeschaltet.add(rubrik);
    resetRateLimits();
    const spaeter = await submitRecord(ausFormular(name).eingabe);
    expect(spaeter.ok, name).toBe(false);
    expect(spaeter.error).toContain('Diese Anfrage ist gerade nicht möglich');
    expect(stored).toHaveLength(0);
    spaeterGeschaltet.clear();
    // Eine fremde Rubrik abzuschalten, ändert an diesem Weg nichts.
    abgeschaltet.clear();
    abgeschaltet.add(rubrik === 'sicherheitstechnik' ? 'beratung' : 'sicherheitstechnik');
    resetRateLimits();
    expect((await submitRecord(ausFormular(name).eingabe)).ok, name).toBe(true);
  });

  it('die Rubrikprüfung lockert die Pflichtregel nicht: mit eingeschalteter Rubrik fehlt der Fahrzeugschein weiter', async () => {
    const ohneSchein = await submitRecord(ausFormular('motorrad', (d) => (d.fahrzeugschein = [])).eingabe);
    expect(ohneSchein.ok).toBe(false);
    expect(ohneSchein.error).toContain('Fahrzeugschein');
  });

  it('lehnt eine unbekannte Klasse ab', async () => {
    const { eingabe } = ausFormular('motorrad');
    for (const klasse of ['constructor', 'toString', 'lkw']) {
      resetRateLimits();
      expect((await submitRecord({ ...eingabe, payload: { ...eingabe.payload, klasse } })).ok, klasse).toBe(false);
    }
    expect(stored).toHaveLength(0);
  });

  it('Roller mit Versicherungskennzeichen nimmt den Ersatznachweis, ein zugelassener Roller nicht', async () => {
    const mitVk = ausFormular('roller mit Versicherungskennzeichen');
    expect(mitVk.pflicht).toContain('ersatznachweis');
    expect(mitVk.pflicht).not.toContain('fahrzeugschein');
    expect((await submitRecord(mitVk.eingabe)).ok).toBe(true);

    // Zugelassener Roller mit Ersatznachweis statt Fahrzeugschein, wie ein manipulierter Browser ihn schickt.
    const zugelassen = ausFormular('roller mit Fahrzeugschein');
    expect(zugelassen.pflicht).toContain('fahrzeugschein');
    const ohneSchein = {
      ...zugelassen.eingabe,
      payload: { ...zugelassen.eingabe.payload, ersatznachweis: 'versicherungsbescheinigung', fin: 'WVWZZZ1JZXW000001' },
      uploads: [ersatznachweis, typenschild, ...dreiFotos],
    };
    const result = await submitRecord(ohneSchein);
    expect(result.ok).toBe(false);
    expect(result.error).toContain('Fahrzeugschein');
    expect(stored).toHaveLength(1);
  });

  it('„Fahrzeug nicht gefunden“ verlangt Fahrzeugschein und drei Fotos', async () => {
    const { pflicht } = ausFormular('nicht-gefunden');
    expect(pflicht).toEqual(['fahrzeugschein', 'schluessel-vorderseite', 'schluessel-rueckseite', 'schluessel-spitze']);
    const ohneSchein = await submitRecord(ausFormular('nicht-gefunden', (d) => (d.fahrzeugschein = [])).eingabe);
    expect(ohneSchein.error).toContain('Fahrzeugschein');
    const zweiFotos = await submitRecord(ausFormular('nicht-gefunden', (d) => (d.fotos['schluessel-spitze'] = [])).eingabe);
    expect(zweiFotos.error).toContain('Profils von vorne');
    // Ein Ersatznachweis ersetzt den Fahrzeugschein auch hier nicht (R13).
    const mitErsatz = ausFormular('nicht-gefunden', (d) => (d.fahrzeugschein = []));
    const ersatz = await submitRecord({ ...mitErsatz.eingabe, uploads: [...mitErsatz.eingabe.uploads, ersatznachweis] });
    expect(ersatz.ok).toBe(false);
    expect(stored).toHaveLength(0);
    expect((await submitRecord(ausFormular('nicht-gefunden').eingabe)).ok).toBe(true);
  });
});

describe('submitRecord: Code anfragen (FA-11-17, A-046)', () => {
  const basis: RecordEingabe = {
    kind: 'anfrage',
    area: 'schluessel-nach-code',
    process: 'gefuehrte-anfrage',
    contact,
    summary: [],
    uploads: [],
    payload: {},
  };
  const gueltig = { thema: 'schluessel-nach-code', schloss: 'Briefkastenanlage', code: ' B1042 ', stueckzahl: 2, berechtigt: true, sicherungskarte: 'nein' };

  it('nimmt eine vollständige Code-Anfrage an und speichert die geprüften Angaben', async () => {
    const ergebnis = await submitRecord({ ...basis, payload: gueltig });
    expect(ergebnis.ok).toBe(true);
    expect(stored[0].payload).toMatchObject({ quelle: 'code-anfrage', schloss: 'Briefkastenanlage', code: 'B1042', stueckzahl: 2, berechtigt: true });
  });

  it('baut den Abschnitt „Code“ der Zusammenfassung aus den geprüften Angaben', async () => {
    const summary = [
      {
        title: 'Code',
        rows: [
          { label: 'Hersteller oder Schloss', value: 'Tresor' },
          { label: 'Code wie aufgedruckt', value: 'ANDERS' },
          { label: 'Stückzahl', value: '50' },
          { label: 'Berechtigung', value: 'bestätigt' },
          { label: 'Hinweis', value: 'aus dem Browser' },
        ],
      },
      { title: 'Kontakt', rows: [{ label: 'Name', value: 'Erika Muster' }] },
    ];
    expect((await submitRecord({ ...basis, payload: gueltig, summary })).ok).toBe(true);
    const code = stored[0].summary.filter((abschnitt) => abschnitt.title === 'Code');
    expect(code).toEqual([
      {
        title: 'Code',
        rows: [
          { label: 'Hersteller oder Schloss', value: 'Briefkastenanlage' },
          { label: 'Code wie aufgedruckt', value: 'B1042' },
          { label: 'Stückzahl', value: '2' },
          { label: 'Berechtigung', value: 'bestätigt' },
          { label: 'Sicherungskarte', value: 'keine' },
        ],
      },
    ]);
    // Die übrigen Abschnitte bleiben.
    expect(stored[0].summary.find((abschnitt) => abschnitt.title === 'Kontakt')).toEqual(summary[1]);
  });

  it('lehnt ab ohne Schloss, Code, Stückzahl oder Berechtigung (R13)', async () => {
    for (const falsch of [{ schloss: '' }, { code: '' }, { stueckzahl: 0 }, { berechtigt: false }, { berechtigt: undefined }]) {
      expect((await submitRecord({ ...basis, payload: { ...gueltig, ...falsch } })).ok, JSON.stringify(falsch)).toBe(false);
    }
    // Die Antwort zur Sicherungskarte ist Pflicht (E-06); die Meldung sagt, was fehlt.
    for (const sicherungskarte of [undefined, '', 'vorhanden']) {
      const ohneAntwort = await submitRecord({ ...basis, payload: { ...gueltig, sicherungskarte } });
      expect(ohneAntwort).toMatchObject({ ok: false, error: expect.stringContaining('Bitte beantworten Sie die Frage nach der Sicherungskarte.') });
    }
    // Auch eine allgemeine Anfrage zum Thema Code braucht die Angaben.
    expect((await submitRecord({ ...basis, payload: { thema: 'schluessel-nach-code', beschreibung: 'Ich brauche einen Schlüssel für meinen Briefkasten.' } })).ok).toBe(false);
    expect(stored).toHaveLength(0);
  });

  it('verlangt mit Sicherungskarte beide Seiten und behält die Steckplätze der Fotos (REQ-16, REQ-18, R13)', async () => {
    const datei = (category: 'schluesselfoto' | 'sicherungskarte', steckplatz: 'schluessel-spitze' | 'sicherungskarte') => ({
      fileName: `${steckplatz}.jpg`, sizeBytes: 1000, mimeType: 'image/jpeg', category, steckplatz,
    });
    const karte = datei('sicherungskarte', 'sicherungskarte');
    const mitKarte = { ...gueltig, sicherungskarte: 'ja' };
    for (const uploads of [[], [karte], [karte, datei('schluesselfoto', 'schluessel-spitze')]]) {
      const ergebnis = await submitRecord({ ...basis, payload: mitKarte, uploads });
      expect(ergebnis.ok).toBe(false);
      expect(ergebnis.error).toContain('Vorder- und Rückseite Ihrer Sicherungskarte');
    }
    expect(stored).toHaveLength(0);
    expect((await submitRecord({ ...basis, payload: mitKarte, uploads: [datei('schluesselfoto', 'schluessel-spitze'), karte, karte] })).ok).toBe(true);
    expect(stored[0].uploads.map((u) => u.steckplatz)).toEqual(['schluessel-spitze', 'sicherungskarte', 'sicherungskarte']);
    expect(stored[0].summary[0].rows.at(-1)).toEqual({ label: 'Sicherungskarte', value: 'vorhanden, Foto liegt bei' });
    // Ohne Karte bleibt die Anfrage frei von Pflichtfotos; „Weiß ich nicht“ steht im Vorgang zum Prüfen (E-06).
    expect((await submitRecord({ ...basis, payload: gueltig })).ok).toBe(true);
    expect((await submitRecord({ ...basis, payload: { ...gueltig, sicherungskarte: 'unklar' } })).ok).toBe(true);
    expect(stored[0].summary[0].rows.at(-1)).toEqual({ label: 'Sicherungskarte', value: 'unklar, bitte prüfen' });
  });
});

describe('submitOrder', () => {
  const line = testLinien()[0];
  const shipping = defaults.settings().shipping.find((s) => s.productClasses.includes('code-schluessel'))!;

  function order(expectedTotalCents: number, shippingOptionId = shipping.id) {
    return submitOrder({
      items: [
        {
          kind: 'code-schluessel',
          uid: 'a',
          codeLineId: line.id,
          code: line.codeExample,
          qty: 1,
          unitPriceCents: 1,
          photoRefs: [],
          sicherungskarte: 'nein',
        },
      ],
      shippingOptionId,
      contact,
      acceptedTerms: true,
      acceptedCustomMade: true,
      expectedTotalCents,
    });
  }

  it('verlangt bei geschützten Codelinien die Sicherungskarte auch auf dem Server (R13, E6-OPUS-01)', async () => {
    const geschuetzt = testLinien().find((l) => l.photoUpload === 'pflicht' && l.active && !l.example)!;
    const foto = (category: 'schluesselfoto' | 'sicherungskarte') => ({
      id: `datei-${category}`,
      fileName: `${category}.jpg`,
      sizeBytes: 120_000,
      mimeType: 'image/jpeg',
      category,
      uploadedAt: '2026-11-04T02:00:00.000Z',
    });
    const bestellung = (photoRefs: ReturnType<typeof foto>[]) =>
      submitOrder({
        items: [{ kind: 'code-schluessel', uid: 'k', codeLineId: geschuetzt.id, code: geschuetzt.codeExample, qty: 1, unitPriceCents: 1, photoRefs }],
        shippingOptionId: shipping.id,
        contact,
        acceptedTerms: true,
        acceptedCustomMade: true,
        expectedTotalCents: geschuetzt.priceCents + shipping.priceCents,
      });
    const ohne = await bestellung([]);
    expect(ohne.ok).toBe(false);
    expect(ohne.error).toContain('Sicherungskarte');
    expect((await bestellung([foto('schluesselfoto')])).ok).toBe(false);
    // Vorder- und Rückseite sind Pflicht (REQ-18): Eine Seite genügt nicht.
    const eineSeite = await bestellung([foto('sicherungskarte'), foto('schluesselfoto')]);
    expect(eineSeite.ok).toBe(false);
    expect(eineSeite.error).toContain('Vorder- und Rückseite Ihrer Sicherungskarte');
    expect(stored).toHaveLength(0);
    expect((await bestellung([foto('schluesselfoto'), foto('sicherungskarte'), foto('sicherungskarte')])).ok).toBe(true);
    expect(stored[0].uploads.map((u) => u.category)).toEqual(['schluesselfoto', 'sicherungskarte', 'sicherungskarte']);
  });

  it('bestätigt Fotos an der Kasse aus der Ablage und behält ihren Steckplatz am Vorgang (REQ-16, REQ-18, R13)', async () => {
    const geschuetzt = testLinien().find((l) => l.photoUpload === 'pflicht' && l.active && !l.example)!;
    const token = 'a'.repeat(43);
    const foto = (id: string, category: 'schluesselfoto' | 'sicherungskarte', steckplatz: UploadSteckplatz) => ({
      id: `datei-${id}`, fileName: `${id}.jpg`, sizeBytes: 1000, mimeType: 'image/jpeg', category, steckplatz, storageKey: id, uploadToken: token, uploadedAt: '2026-12-21T10:00:00.000Z',
    });
    const bestellung = (photoRefs: ReturnType<typeof foto>[]) =>
      submitOrder({
        items: [{ kind: 'code-schluessel', uid: 'k', codeLineId: geschuetzt.id, code: geschuetzt.codeExample, qty: 1, unitPriceCents: 1, photoRefs }],
        shippingOptionId: shipping.id,
        contact,
        acceptedTerms: true,
        acceptedCustomMade: true,
        expectedTotalCents: geschuetzt.priceCents + shipping.priceCents,
      });
    ablage.an = true;
    ablage.dateien.set('21', { kategorie: 'schluesselfoto', steckplatz: 'schluessel-vorderseite' });
    ablage.dateien.set('22', { kategorie: 'sicherungskarte', steckplatz: 'sicherungskarte' });
    ablage.dateien.set('23', { kategorie: 'sicherungskarte', steckplatz: 'sicherungskarte' });
    const vorn = foto('22', 'sicherungskarte', 'sicherungskarte');
    // Erfundene Kennung im richtigen Format: zählt nicht als Kartenseite.
    const erfunden = await bestellung([vorn, foto('99', 'sicherungskarte', 'sicherungskarte')]);
    expect(erfunden.ok).toBe(false);
    expect(erfunden.error).toContain('Vorder- und Rückseite Ihrer Sicherungskarte');
    // Ein Schlüsselfoto, das der Browser als Karte ausgibt, lehnt der Server ab.
    const falscheArt = await bestellung([vorn, foto('21', 'sicherungskarte', 'sicherungskarte')]);
    expect(falscheArt.ok).toBe(false);
    expect(falscheArt.error).toContain('Zuordnung');
    expect(stored).toHaveLength(0);
    const richtig = await bestellung([foto('21', 'schluesselfoto', 'schluessel-vorderseite'), vorn, foto('23', 'sicherungskarte', 'sicherungskarte')]);
    expect(richtig.ok, richtig.error).toBe(true);
    expect(stored[0].uploads.map((u) => [u.steckplatz, u.storageKey])).toEqual([
      ['schluessel-vorderseite', '21'],
      ['sicherungskarte', '22'],
      ['sicherungskarte', '23'],
    ]);
  });

  describe('Antwort zur Sicherungskarte bei Linien ohne Kartenpflicht (REQ-18, R13)', () => {
    const line = testLinien().find((l) => l.photoUpload === 'optional' && l.active && !l.example)!;
    const token = 'a'.repeat(43);
    const karte = (id: string) => ({
      id: `datei-${id}`, fileName: `${id}.jpg`, sizeBytes: 1000, mimeType: 'image/jpeg', category: 'sicherungskarte' as const, steckplatz: 'sicherungskarte' as const,
      storageKey: id, uploadToken: token, uploadedAt: '2026-12-22T10:00:00.000Z',
    });
    const bestellen = (position: Partial<Extract<CartItem, { kind: 'code-schluessel' }>>) =>
      submitOrder({
        items: [{ kind: 'code-schluessel', uid: 'k', codeLineId: line.id, code: line.codeExample, qty: 1, unitPriceCents: 1, photoRefs: [], ...position }],
        shippingOptionId: shipping.id,
        contact,
        acceptedTerms: true,
        acceptedCustomMade: true,
        expectedTotalCents: line.priceCents + shipping.priceCents,
      });
    const zeilen = () => stored[0].summary.flatMap((abschnitt) => abschnitt.rows);

    it('„ja“ verlangt beide bestätigten Seiten, wie im Anfrageweg', async () => {
      ablage.an = true;
      ablage.dateien.set('41', { kategorie: 'sicherungskarte', steckplatz: 'sicherungskarte' });
      ablage.dateien.set('42', { kategorie: 'sicherungskarte', steckplatz: 'sicherungskarte' });
      // Ohne Karte, mit einer Seite und mit einer zweiten, die die Ablage nicht (mehr) kennt.
      for (const photoRefs of [[], [karte('41')], [karte('41'), karte('99')]]) {
        const ergebnis = await bestellen({ sicherungskarte: 'ja', photoRefs });
        expect(ergebnis.ok, `${photoRefs.length} Dateien`).toBe(false);
        expect(ergebnis.error).toContain('Vorder- und Rückseite Ihrer Sicherungskarte');
        expect(ergebnis.error).toContain(line.name);
      }
      expect(stored).toHaveLength(0);
      const beide = await bestellen({ sicherungskarte: 'ja', photoRefs: [karte('41'), karte('42')] });
      expect(beide.ok, beide.error).toBe(true);
      expect(zeilen()).toContainEqual({ label: '— Sicherungskarte', value: 'vorhanden, Foto liegt bei' });
      expect(stored[0].uploads.map((u) => u.storageKey)).toEqual(['41', '42']);
      expect(stored[0].payload.items).toMatchObject([{ sicherungskarte: 'ja' }]);
    });

    it.each([
      ['nein', 'keine'],
      ['unklar', 'unklar, bitte prüfen'],
    ] as const)('„%s“ hält die Bestellung nicht auf; die Zeile bildet der Server', async (sicherungskarte, satz) => {
      // Ein Text aus dem Browser geht neben der Antwort nicht in den Vorgang.
      const ergebnis = await bestellen({ sicherungskarte, note: 'Sicherungskarte: vorhanden, Foto liegt bei' });
      expect(ergebnis.ok, ergebnis.error).toBe(true);
      expect(zeilen()).toContainEqual({ label: '— Sicherungskarte', value: satz });
      expect(JSON.stringify([stored[0].summary, stored[0].payload])).not.toContain('Foto liegt bei');
    });

    it('ohne Antwort lehnt der Server ab und sagt, wo die Frage steht (E-06)', async () => {
      const ergebnis = await bestellen({});
      expect(ergebnis.ok).toBe(false);
      expect(ergebnis.error).toContain(`„${line.name}“: Bitte beantworten Sie die Frage nach der Sicherungskarte.`);
      expect(ergebnis.error).toContain('im Warenkorb an der Position');
      expect(stored).toHaveLength(0);
    });

    it('eine erfundene oder leere Antwort aus dem Browser lehnt das Schema ab', async () => {
      for (const sicherungskarte of ['vorhanden' as never, '' as const]) {
        const ergebnis = await bestellen({ sicherungskarte });
        expect(ergebnis.ok).toBe(false);
      }
      expect(stored).toHaveLength(0);
    });

    it.each(['vorhanden, Foto liegt bei', 'keine', 'unklar, bitte prüfen'])(
      'ein alter Korb mit der Notiz „Sicherungskarte: %s“ führt zu einer Meldung statt zu einer stillen Bestellung',
      async (satz) => {
        const ergebnis = await bestellen({ note: `Sicherungskarte: ${satz}`, photoRefs: [karte('41')] });
        expect(ergebnis.ok).toBe(false);
        expect(ergebnis.error).toContain(`„${line.name}“: Bitte beantworten Sie die Frage nach der Sicherungskarte.`);
        expect(stored).toHaveLength(0);
      },
    );
  });

  it('bestellt nur zum angezeigten Betrag und meldet eine Abweichung', async () => {
    const result = await order(1);
    expect(result.ok).toBe(false);
    expect(result.priceChanged?.expectedCents).toBe(1);
    expect(stored).toHaveLength(0);
  });

  it('lehnt Beispiel-Codelinien ab, auch wenn der Browser sie in den Warenkorb legt (A-046)', async () => {
    const beispiel = testLinien().find((l) => l.example)!;
    const result = await submitOrder({
      items: [{ kind: 'code-schluessel', uid: 'b', codeLineId: beispiel.id, code: beispiel.codeExample, qty: 1, unitPriceCents: 1, photoRefs: [] }],
      shippingOptionId: shipping.id,
      contact,
      acceptedTerms: true,
      acceptedCustomMade: true,
      expectedTotalCents: beispiel.priceCents + shipping.priceCents,
    });
    expect(result.ok).toBe(false);
    expect(result.error).toContain('nicht mehr verfügbar');
    expect(stored).toHaveLength(0);
  });

  it.each([
    ['test-auf-anfrage', 'nur auf Anfrage'],
    ['test-nicht-lieferbar', 'derzeit nicht lieferbar'],
  ])('sperrt die Codelinie %s auf dem Server (FA-22-10)', async (id, meldung) => {
    const linie = testLinien().find((l) => l.id === id)!;
    const result = await submitOrder({
      items: [{ kind: 'code-schluessel', uid: 'v', codeLineId: linie.id, code: linie.codeExample, qty: 1, unitPriceCents: linie.priceCents, photoRefs: [] }],
      shippingOptionId: shipping.id,
      contact,
      acceptedTerms: true,
      acceptedCustomMade: true,
      expectedTotalCents: linie.priceCents + shipping.priceCents,
    });
    expect(result.ok).toBe(false);
    expect(result.error).toContain(meldung);
    expect(stored).toHaveLength(0);
  });

  it.each([
    ['test-artikel-auf-anfrage', 'nur auf Anfrage'],
    ['test-artikel-nicht-lieferbar', 'derzeit nicht lieferbar'],
  ])('sperrt den Artikel %s auf dem Server (FA-22-10)', async (id, meldung) => {
    const artikel = testArtikel().find((a) => a.id === id)!;
    const result = await submitOrder({
      items: [{ kind: 'standard', uid: 'n', productId: artikel.id, label: artikel.name, shippingClass: artikel.shippingClass, qty: 1, unitPriceCents: artikel.priceCents }],
      shippingOptionId: shipping.id,
      contact,
      acceptedTerms: true,
      acceptedCustomMade: true,
      expectedTotalCents: artikel.priceCents,
    });
    expect(result.ok).toBe(false);
    expect(result.error).toContain(meldung);
    expect(stored).toHaveLength(0);
  });

  it('lehnt Beispielartikel ab, auch wenn der Browser sie in den Warenkorb legt', async () => {
    const beispiel = defaults.standardArticles()[0];
    const result = await submitOrder({
      items: [
        {
          kind: 'standard',
          uid: 's',
          productId: beispiel.id,
          label: 'gefälscht',
          shippingClass: 'zubehoer',
          qty: 1,
          unitPriceCents: 1,
        },
      ],
      shippingOptionId: shipping.id,
      contact,
      acceptedTerms: true,
      acceptedCustomMade: true,
      expectedTotalCents: 1,
    });
    expect(result.ok).toBe(false);
    expect(result.error).toContain('Beispielartikel');
    expect(stored).toHaveLength(0);
  });

  it('rechnet mit dem Serverpreis und gibt einen Link-Schlüssel zurück', async () => {
    const total = line.priceCents + shipping.priceCents;
    const result = await order(total);
    expect(result.ok).toBe(true);
    expect(stored[0].payment?.amountCents).toBe(total);
    expect(result.accessToken).toBeTruthy();
    expect(verifyAccessToken(result.accessToken, stored[0].accessTokenHash)).toBe(true);
  });

  it('schreibt Positionen und Summen mit den Serverpreisen fest', async () => {
    const total = line.priceCents + shipping.priceCents;
    const result = await order(total);
    expect(result.ok).toBe(true);
    expect(stored[0].lines).toEqual([
      {
        kind: 'code-schluessel',
        productId: line.id,
        label: line.name,
        details: `Code ${line.codeExample}`,
        qty: 1,
        unitPriceCents: line.priceCents,
        totalCents: line.priceCents,
        vatPercent: 19,
      },
    ]);
    expect(stored[0].totals).toEqual({
      itemsCents: line.priceCents,
      shippingCents: shipping.priceCents,
      totalCents: total,
      vatCents: Math.round(total - total / 1.19),
      shippingLabel: shipping.label,
    });
  });

  it('schreibt Zylinder-Zusammenstellungen mit Maßen, Funktion und Schlüsseln fest', async () => {
    const catalog = defaults.cylinderCatalog();
    const draft: CylinderOrderDraft = {
      items: [
        { uid: 'a', form: 'doppelzylinder', measureAMm: 30, measureBMm: 35, functionId: 'not-gefahr', qty: 2 },
        { uid: 'b', form: 'halbzylinder', measureAMm: 30, qty: 1 },
      ],
      keyCount: 5,
      extraIds: [],
      expandable: true,
    };
    const versand = defaults.settings().shipping.find((s) => s.id === 'paket-versichert')!;
    const preis = priceCylinderOrder(draft, catalog).totalCents;
    const result = await submitOrder({
      items: [{ kind: 'zylinder-schliessung', uid: 'z', qty: 1, unitPriceCents: 1, draft }],
      shippingOptionId: versand.id,
      contact,
      acceptedTerms: true,
      acceptedCustomMade: true,
      expectedTotalCents: preis + versand.priceCents,
    });
    expect(result.ok).toBe(true);
    const [position] = stored[0].lines ?? [];
    expect(position).toMatchObject({
      kind: 'zylinder-schliessung',
      productId: 'zylinder-schliessung',
      qty: 1,
      unitPriceCents: preis,
      totalCents: preis,
    });
    expect(position.details).toBe(zylinderDetails(draft, catalog));
    expect(position.details).toContain('Gemeinsame Schlüssel: 5 Stück');
    expect(stored[0].totals?.shippingLabel).toBe(versand.label);
  });

  it('speichert die Zustimmungen und verlangt die Anfertigungs-Bestätigung nur bei Sonderanfertigungen', async () => {
    const total = line.priceCents + shipping.priceCents;
    const ohne = await submitOrder({
      items: [{ kind: 'code-schluessel', uid: 'a', codeLineId: line.id, code: line.codeExample, qty: 1, unitPriceCents: 1, photoRefs: [], sicherungskarte: 'nein' }],
      shippingOptionId: shipping.id,
      contact,
      acceptedTerms: true,
      acceptedCustomMade: false,
      expectedTotalCents: total,
    });
    expect(ohne.ok).toBe(false);
    expect(ohne.error).toContain('Anfertigung');
    expect(stored).toHaveLength(0);

    expect((await order(total)).ok).toBe(true);
    expect(stored[0].consents).toMatchObject({ terms: true, withdrawalNotice: true, customMade: true });
  });

  it('liefert nur nach Deutschland und prüft die Postleitzahl', async () => {
    const total = line.priceCents + shipping.priceCents;
    const mit = (kontakt: typeof contact) =>
      submitOrder({
        items: [{ kind: 'code-schluessel', uid: 'a', codeLineId: line.id, code: line.codeExample, qty: 1, unitPriceCents: 1, photoRefs: [], sicherungskarte: 'nein' }],
        shippingOptionId: shipping.id,
        contact: kontakt,
        acceptedTerms: true,
        acceptedCustomMade: true,
        expectedTotalCents: total,
      });
    const ausland = await mit({ ...contact, country: 'Österreich', postalCode: '1010' });
    expect(ausland.ok).toBe(false);
    expect(ausland.error).toContain('nur nach Deutschland');
    expect((await mit({ ...contact, postalCode: '3557' })).ok).toBe(false);
    expect((await mit({ ...contact, street: '' })).ok).toBe(false);
    expect(stored).toHaveLength(0);
  });

  it('lehnt unbekannte Versandarten ab statt kostenlos zu versenden', async () => {
    const result = await order(line.priceCents, 'gibt-es-nicht');
    expect(result.ok).toBe(false);
  });

  it('lehnt eine Zusammenstellung mit unbestätigtem Preis ab, bestätigte bleiben bestellbar (FA-SHOP-04)', async () => {
    const versand = defaults.settings().shipping.find((s) => s.id === 'paket-versichert')!;
    // Drei verschiedene Maße in einem gleichschließenden Satz, wie im Konfigurator.
    const mitHalb: CylinderOrderDraft = {
      items: [
        { uid: 'a', form: 'doppelzylinder', measureAMm: 30, measureBMm: 30, qty: 2 },
        { uid: 'b', form: 'doppelzylinder', measureAMm: 35, measureBMm: 45, qty: 1 },
        { uid: 'c', form: 'halbzylinder', measureAMm: 40, qty: 1 },
      ],
      keyCount: 3,
      extraIds: [],
      expandable: false,
    };
    const bestellen = (draft: CylinderOrderDraft) =>
      submitOrder({
        items: [{ kind: 'zylinder-schliessung', uid: 'z', qty: 1, unitPriceCents: 1, draft }],
        shippingOptionId: versand.id,
        contact,
        acceptedTerms: true,
        acceptedCustomMade: true,
        expectedTotalCents: priceCylinderOrder(draft, testKatalog()).totalCents + versand.priceCents,
      });

    unbestaetigteBauformen.add('halbzylinder');
    const gesperrt = await bestellen(mitHalb);
    expect(gesperrt.ok).toBe(false);
    expect(gesperrt.error).toContain('Der Preis für „Halbzylinder“ ist noch nicht bestätigt.');
    // Kein Ende ohne Ausweg: Die Meldung nennt den Weg in die Anfrage.
    expect(gesperrt.error).toContain('im Konfigurator für gleichschließende Zylinder');
    expect(stored).toHaveLength(0);

    // Ohne Halbzylinder: bestellbar, zum unveränderten Preis aus dem Katalog.
    const ohneHalb = { ...mitHalb, items: mitHalb.items.slice(0, 2) };
    const ok = await bestellen(ohneHalb);
    expect(ok.ok).toBe(true);
    expect(stored[0].lines?.[0].totalCents).toBe(priceCylinderOrder(ohneHalb, defaults.cylinderCatalog()).totalCents);
  });

  it('drei Maße in einem Satz: vom Konfigurator-Zustand über den Warenkorb bis zur Serverprüfung, mit Herstellerwahl (FA-SHOP-04B)', async () => {
    const { zuEntwurf } = await import('@/app/(site)/gleichschliessende-zylinder/konfigurator/kern');
    const { systemeFuerSperrschliessung } = await import('@/lib/konfigurator/hersteller-angabe');
    const { useCartStore } = await import('@/lib/store/cart');
    const versand = defaults.settings().shipping.find((s) => s.id === 'paket-versichert')!;
    const katalog = testKatalog();
    const systeme = systemeFuerSperrschliessung(defaults.hersteller());
    // Zustand des Konfigurators: drei verschiedene Maße, Sicherungskarte, Erweiterung, BKS als Wahl.
    const zustand = {
      items: [
        { uid: 'position-1', form: 'doppelzylinder' as const, measureAMm: 30, measureBMm: 35, qty: 2 },
        { uid: 'position-2', form: 'doppelzylinder' as const, measureAMm: 40, measureBMm: 45, qty: 1 },
        { uid: 'position-3', form: 'halbzylinder' as const, measureAMm: 40, qty: 1 },
      ],
      keyCount: 5,
      extraIds: ['sicherungskarte'],
      expandable: true,
      manufacturerId: '',
      components: [],
      herstellerAngabe: 'bks',
    };
    const entwurf = zuEntwurf(zustand, katalog, systeme);
    const preis = priceCylinderOrder(entwurf, katalog);
    useCartStore.getState().clear();
    useCartStore.getState().addCylinderOrder(entwurf, preis.totalCents);
    const position = useCartStore.getState().items[0];
    expect(position.kind).toBe('zylinder-schliessung');
    const bestellen = (item: typeof position) =>
      submitOrder({
        items: [item],
        shippingOptionId: versand.id,
        contact,
        acceptedTerms: true,
        acceptedCustomMade: true,
        expectedTotalCents: preis.totalCents + versand.priceCents,
      });

    const ok = await bestellen(position);
    expect(ok.ok).toBe(true);
    const zeile = stored[0].lines?.[0];
    expect(zeile?.totalCents).toBe(preis.totalCents);
    expect(zeile?.details).toContain('Hersteller (Ihre Wahl): BKS');
    expect(zeile?.details).toContain('30 mm / 35 mm');
    expect(zeile?.details).toContain('40 mm / 45 mm');
    expect(zeile?.details).toContain('Halbzylinder: 40 mm');
    expect(zeile?.details).toContain('Gemeinsame Schlüssel: 5 Stück');
    expect(zeile?.details).toContain('Sicherungskarte und geschütztes System');
    expect(zeile?.details).toContain('Spätere Erweiterung: Vorgesehen');

    // Ein Hersteller, den der Stamm für Sperrschließungen nicht führt, kommt nicht durch.
    if (position.kind !== 'zylinder-schliessung') return;
    const fremd = await bestellen({ ...position, draft: { ...position.draft, herstellerAngabe: 'Erfunden' } });
    expect(fremd.ok).toBe(false);
    expect(fremd.error).toContain('im Konfigurator neu');

    // ABUS führt 27 mm nicht (REQ-24): Mit BKS geht das Maß durch, mit ABUS lehnt die Kasse es ab.
    const kurz = { ...position.draft, items: [{ ...position.draft.items[0], measureAMm: 27 }] };
    const abus = await bestellen({ ...position, draft: { ...kurz, herstellerAngabe: 'ABUS' } });
    expect(abus.ok).toBe(false);
    expect(abus.error).toContain('Bei ABUS gibt es 27 mm nicht.');
    expect((await bestellen({ ...position, draft: { ...kurz, herstellerAngabe: 'BKS' } })).error ?? '').not.toContain('27 mm');
    expect(stored).toHaveLength(1);
    useCartStore.getState().clear();
  });

  it('lehnt nicht wählbare Zylindermaße ab', async () => {
    const result = await submitOrder({
      items: [
        {
          kind: 'zylinder-schliessung',
          uid: 'z',
          qty: 1,
          unitPriceCents: 1,
          draft: {
            items: [{ uid: 'p', form: 'doppelzylinder', measureAMm: 31, measureBMm: 35, qty: 1 }],
            keyCount: 3,
            extraIds: [],
            expandable: false,
          },
        },
      ],
      shippingOptionId: 'paket-versichert',
      contact,
      acceptedTerms: true,
      acceptedCustomMade: true,
      expectedTotalCents: 0,
    });
    expect(result.ok).toBe(false);
    expect(result.error).toContain('Maß A');
  });
});

describe('Bot-Schutz', () => {
  const anfrage = {
    kind: 'anfrage' as const,
    area: 'service-und-termin' as const,
    process: 'gefuehrte-anfrage' as const,
    contact,
    payload: {},
    summary: [],
    uploads: [],
  };

  const bestellung = (schutz: Record<string, string>) =>
    aktionen.submitOrder({
      items: [],
      shippingOptionId: 'x',
      contact,
      acceptedTerms: true,
      acceptedCustomMade: true,
      expectedTotalCents: 0,
      schutz,
    });

  it('antwortet beim ausgefüllten Honigtopf still wie bei Erfolg, speichert aber nichts', async () => {
    const warnung = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const honig = { start: startSignieren(Date.now() - 10_000), website: 'https://spam.example' };
    const result = await aktionen.submitRecord({ ...anfrage, schutz: honig });
    expect(result.ok).toBe(true);
    expect(result.reference).toMatch(/^SM24-A-\d{4}-\d{4}$/);
    expect(result.schutzNeu).toBeUndefined();
    expect((await bestellung(honig)).ok).toBe(true);
    expect(stored).toHaveLength(0);
    expect(warnung).toHaveBeenCalledWith(expect.stringContaining('honigtopf'));
    warnung.mockRestore();
  });

  it.each([
    ['zu schnell (1 s)', () => ({ start: startSignieren(Date.now() - 1_000), website: '' })],
    ['älter als 24 Stunden', () => ({ start: startSignieren(Date.now() - 25 * 60 * 60 * 1000), website: '' })],
    ['ohne Startzeitpunkt', () => ({})],
    ['mit gefälschter Signatur', () => ({ start: `${Date.now() - 10_000}.${'A'.repeat(43)}` })],
  ])('meldet bei „%s“ einen wiederholbaren Fehler statt einer Schein-Nummer', async (_name, falsch) => {
    const warnung = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const result = await aktionen.submitRecord({ ...anfrage, schutz: falsch() });
    expect(result).toMatchObject({ ok: false, schutzNeu: true, error: SCHUTZ_ERNEUERT });
    expect(result.reference).toBeUndefined();

    const order = await bestellung(falsch());
    expect(order).toMatchObject({ ok: false, schutzNeu: true, error: SCHUTZ_ERNEUERT });
    expect(order.reference).toBeUndefined();
    expect(stored).toHaveLength(0);
    expect(warnung).toHaveBeenCalledWith(expect.stringContaining('[bot-schutz]'));
    warnung.mockRestore();

    // Zweiter Versuch mit frischem Startzeitpunkt geht durch.
    expect((await aktionen.submitRecord({ ...anfrage, schutz: schutz() })).ok).toBe(true);
    expect(stored).toHaveLength(1);
  });

  it('nimmt gültige Formulare an', async () => {
    expect((await aktionen.submitRecord({ ...anfrage, schutz: schutz() })).ok).toBe(true);
    expect(stored).toHaveLength(1);
  });
});

describe('Link-Schlüssel', () => {
  it('passt nur zum eigenen Hash', () => {
    const a = createAccessToken();
    const b = createAccessToken();
    expect(verifyAccessToken(a.token, a.hash)).toBe(true);
    expect(verifyAccessToken(b.token, a.hash)).toBe(false);
    expect(verifyAccessToken(undefined, a.hash)).toBe(false);
    expect(verifyAccessToken('', a.hash)).toBe(false);
  });
});
