import { describe, expect, it } from 'vitest';

import type { BusinessRecord, PaymentInfo } from '@/lib/types';

import { terminNochBezahlbar, zahlungsAnsicht } from './ansicht';
import { VERLAUF } from './uebergaenge';

const JETZT = new Date('2026-10-24T12:00:00.000Z');
const UMFELD = { online: true, abbruch: false, rueckkehr: false, jetzt: JETZT };

function vorgang(teil: Partial<BusinessRecord> = {}, zahlung: Partial<PaymentInfo> = {}): BusinessRecord {
  return {
    id: '7',
    reference: 'SM24-B-2026-0007',
    kind: 'bestellung',
    area: 'schluessel-nach-code',
    process: 'direktkauf',
    status: 'neu',
    createdAt: '2026-10-24T11:50:00.000Z',
    updatedAt: '2026-10-24T11:50:00.000Z',
    contact: { firstName: 'Erika', lastName: 'Muster', email: 'erika@example.org', phone: '0301234567', country: 'Deutschland' },
    payload: {},
    summary: [],
    uploads: [],
    internalNotes: [],
    timeline: [],
    payment: { scope: 'gesamt', amountCents: 3070, status: 'offen', checkoutSessionId: 'cs_1', expiresAt: '2026-10-25T10:50:00.000Z', ...zahlung },
    ...teil,
  };
}

const termin = (teil: Partial<BusinessRecord> = {}, zahlung: Partial<PaymentInfo> = {}) =>
  vorgang({ kind: 'termin', ...teil }, { scope: 'anzahlung', expiresAt: '2026-10-24T12:21:00.000Z', ...zahlung });

describe('zahlungsAnsicht', () => {
  it('bietet bei offener Bestellung „Jetzt bezahlen“ und nach Ablauf „Erneut bezahlen“', () => {
    expect(zahlungsAnsicht(vorgang(), UMFELD)).toMatchObject({ titel: 'Zahlung noch offen', knopf: 'jetzt' });
    expect(zahlungsAnsicht(vorgang({}, { expiresAt: '2026-10-24T11:00:00.000Z' }), UMFELD)).toMatchObject({
      titel: 'Zahlungslink abgelaufen',
      knopf: 'erneut',
    });
    expect(zahlungsAnsicht(vorgang({}, { checkoutSessionId: undefined, expiresAt: undefined }), UMFELD)?.knopf).toBe('jetzt');
  });

  it('zeigt Abbruch und Rückkehr', () => {
    expect(zahlungsAnsicht(vorgang(), { ...UMFELD, abbruch: true })).toMatchObject({ titel: 'Zahlung abgebrochen', knopf: 'jetzt' });
    const rueckkehr = zahlungsAnsicht(vorgang(), { ...UMFELD, rueckkehr: true });
    expect(rueckkehr?.titel).toBe('Zahlung wird bestätigt');
    expect(rueckkehr?.knopf).toBeUndefined();
    expect(zahlungsAnsicht(vorgang({}, { status: 'bezahlt' }), { ...UMFELD, rueckkehr: true })?.ton).toBe('success');
    expect(zahlungsAnsicht(vorgang({}, { status: 'bezahlt' }), UMFELD)).toBeNull();
  });

  it('zeigt beim Termin die Reservierung und danach „neu buchen“', () => {
    const offen = zahlungsAnsicht(termin(), UMFELD);
    expect(offen).toMatchObject({ titel: 'Anzahlung noch offen', knopf: 'jetzt' });
    expect(offen?.text).toContain('bis 14:21 Uhr');
    expect(zahlungsAnsicht(termin({}, { expiresAt: '2026-10-24T11:59:00.000Z' }), UMFELD)).toMatchObject({
      titel: 'Reservierung abgelaufen',
      neuBuchen: true,
    });
    expect(zahlungsAnsicht(termin({}, { status: 'fehlgeschlagen' }), UMFELD)).toMatchObject({ neuBuchen: true });
    expect(zahlungsAnsicht(termin({ status: 'storniert' }, { status: 'fehlgeschlagen' }), UMFELD)?.knopf).toBeUndefined();
  });

  it('bietet bei einem schon bearbeiteten Termin mit offener Anzahlung keine Neubuchung an (E6-OPUS-04)', () => {
    const ansicht = zahlungsAnsicht(termin({ status: 'terminiert' }), UMFELD);
    expect(ansicht).toMatchObject({ titel: 'Anzahlung offen', text: expect.stringContaining('melden wir uns') });
    expect(ansicht?.neuBuchen).toBeUndefined();
    expect(ansicht?.knopf).toBeUndefined();
  });

  it('ruft bei einem schon bearbeiteten Termin nicht zum Neubuchen auf, wie die Mail (E6-OPUS-04)', () => {
    const ansicht = zahlungsAnsicht(termin({ status: 'terminiert' }, { status: 'fehlgeschlagen' }), UMFELD);
    expect(ansicht).toMatchObject({ titel: 'Anzahlung nicht eingegangen', text: expect.stringContaining('Wir melden uns bei Ihnen') });
    expect(ansicht?.neuBuchen).toBeUndefined();
    expect(ansicht?.knopf).toBeUndefined();
  });

  it('bleibt ohne Online-Zahlung beim bisherigen Hinweis', () => {
    expect(zahlungsAnsicht(vorgang({}, { checkoutSessionId: undefined }), { ...UMFELD, online: false })).toMatchObject({
      titel: 'Zahlung noch offen',
      ton: 'info',
    });
    expect(zahlungsAnsicht(vorgang({}, { checkoutSessionId: undefined }), { ...UMFELD, online: false })?.knopf).toBeUndefined();
  });

  it('kündigt nach dem Storno keine Zahlung mehr an, auch ohne Online-Zahlung (E-08)', () => {
    for (const online of [true, false]) {
      expect(zahlungsAnsicht(vorgang({ status: 'storniert' }), { ...UMFELD, online })).toMatchObject({ titel: 'Storniert', text: 'Eine Zahlung ist nicht mehr nötig. Sie müssen nichts mehr tun.' });
      expect(zahlungsAnsicht(termin({ status: 'storniert' }), { ...UMFELD, online })).toMatchObject({ titel: 'Termin nicht mehr reserviert', neuBuchen: true });
    }
  });

  it('lässt einen Termin aus der Zeit ohne Online-Zahlung nicht verfallen, wenn sie später dazukommt (E-08)', () => {
    const alt = termin(
      { createdAt: '2026-10-22T12:00:00.000Z', timeline: [{ at: '2026-10-22T12:00:00.000Z', actor: 'system', message: VERLAUF.ohneAnbindung }] },
      { checkoutSessionId: undefined, expiresAt: undefined },
    );
    const ansicht = zahlungsAnsicht(alt, UMFELD);
    expect(ansicht).toMatchObject({ ton: 'info', titel: 'Zahlung noch offen' });
    expect(ansicht?.text).toContain('Wir melden uns bei Ihnen');
    expect(ansicht?.neuBuchen).toBeUndefined();
    expect(zahlungsAnsicht({ ...alt, status: 'terminiert' }, UMFELD)?.titel).toBe('Anzahlung offen');
    expect(zahlungsAnsicht({ ...alt, timeline: [] }, UMFELD)?.titel).toBe('Reservierung abgelaufen');
  });
});

describe('zahlungsAnsicht: Fotoanfrage', () => {
  const foto = (teil: Partial<BusinessRecord> = {}, zahlung: Partial<PaymentInfo> = {}) =>
    vorgang(
      { kind: 'anfrage', area: 'schluessel-nach-vorlage', process: 'gefuehrte-anfrage', status: 'freigegeben', ...teil },
      { checkoutSessionId: undefined, expiresAt: undefined, ...zahlung },
    );

  it('bietet nach der Freigabe „Jetzt bezahlen“ und sagt, dass erst die Zahlung den Auftrag auslöst', () => {
    expect(zahlungsAnsicht(foto(), UMFELD)).toMatchObject({ titel: 'Freigegeben, Zahlung offen', knopf: 'jetzt' });
    expect(zahlungsAnsicht(foto({}, { checkoutSessionId: 'cs_1', expiresAt: '2026-10-25T10:50:00.000Z' }), UMFELD)?.text).toContain(
      'Mit der Zahlung erteilen Sie den Auftrag',
    );
    expect(zahlungsAnsicht(foto(), { ...UMFELD, abbruch: true })?.text).toContain('Ihre Freigabe bleibt bestehen.');
    expect(zahlungsAnsicht(foto({}, { status: 'bezahlt' }), { ...UMFELD, rueckkehr: true })?.text).toContain('Auftrag erteilt');
  });

  it('zeigt keinen Zahlknopf bei Rückfrage oder Absage', () => {
    expect(zahlungsAnsicht(foto({ status: 'wartet-auf-kunde' }), UMFELD)).toMatchObject({ titel: 'Zahlung derzeit nicht möglich' });
    expect(zahlungsAnsicht(foto({ status: 'nicht-moeglich' }), UMFELD)?.knopf).toBeUndefined();
  });
});

describe('terminNochBezahlbar', () => {
  it('erlaubt ohne Sitzung nur kurz nach der Buchung und nur im Status „neu“', () => {
    const ohneSitzung = termin({}, { checkoutSessionId: undefined, expiresAt: undefined });
    expect(terminNochBezahlbar(ohneSitzung, JETZT)).toBe(true);
    expect(terminNochBezahlbar({ ...ohneSitzung, createdAt: '2026-10-24T11:00:00.000Z' }, JETZT)).toBe(false);
    expect(terminNochBezahlbar({ ...ohneSitzung, status: 'terminiert' }, JETZT)).toBe(false);
    expect(terminNochBezahlbar(termin(), JETZT)).toBe(true);
  });
});
