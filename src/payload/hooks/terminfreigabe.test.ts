import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { einstellungenZuPayload } from '../../lib/data/payload-mapping';
import { formatCents } from '../../lib/format';
import { einstellungenMitWerkstatt } from '../../lib/rechtliches/test-hilfen';
import { hashToken } from '../../lib/server/access-token';
import type { Vorgaenge } from '../../payload-types';
import { terminfreigabeVorAenderung } from './terminfreigabe';
import { vorgangNachAenderung, vorgangVorAenderung } from './vorgang-benachrichtigen';

/* Terminfreigabe der kostenlosen Autoschlüssel-Anfrage (B28-AUTO-01) mit nachgebildetem `req`:
 * Prüfung beim Freigeben, Anzahlung aus den Einstellungen, erneute Mail bei geänderten Angaben,
 * Sperre bei laufendem Termin und die Mail mit dem persönlichen Link zur Terminbuchung. Resend über fetch. */

const TEAM = { id: 1, email: 'mina@schluesselmacher24.de', name: 'Mina Saad', rollen: ['inhaber'] };

function anfrage(teil: Partial<Vorgaenge> = {}): Vorgaenge {
  return {
    id: 42,
    nummer: 'SM24-A-2026-0021',
    art: 'anfrage',
    bereich: 'autoschluessel',
    prozess: 'gefuehrte-anfrage',
    status: 'in-pruefung',
    kundeInformieren: true,
    nachrichtAnKunde: null,
    kontakt: { vorname: 'Erika', nachname: 'Muster', email: 'erika@example.org', telefon: '0301234567', land: 'Deutschland', plz: '35576' },
    daten: { quelle: 'autoschluessel-anfrage', year: '2018', makeSlug: 'volkswagen', modelSlug: 'golf', serviceId: 'zweitschluessel' },
    zusammenfassung: [
      {
        titel: 'Leistung und Fahrzeug',
        zeilen: [
          { label: 'Gewünschte Leistung', wert: 'Zweitschlüssel anfertigen' },
          { label: 'Marke', wert: 'Volkswagen' },
          { label: 'Modell', wert: 'Golf' },
        ],
      },
      { titel: 'Fahrzeug', zeilen: [{ label: 'Modell (Angabe des Kunden)', wert: '<a href="https://example.invalid">Klick</a>' }] },
    ],
    terminfreigabe: { gesamtpreisCent: null, anzahlungCent: null },
    notizen: [],
    verlauf: [],
    mails: [],
    updatedAt: '2026-11-28T12:00:00.000Z',
    createdAt: '2026-11-28T10:00:00.000Z',
    ...teil,
  } as Vorgaenge;
}

const update = vi.fn();
const find = vi.fn();
function req() {
  return {
    user: TEAM,
    context: {} as Record<string, unknown>,
    payload: {
      update,
      find,
      findByID: vi.fn(),
      findGlobal: vi.fn(async () => einstellungenZuPayload(einstellungenMitWerkstatt()) as never),
      logger: { warn: vi.fn(), error: vi.fn() },
    },
  };
}

type Args = { data: Partial<Vorgaenge>; originalDoc: Vorgaenge; req: ReturnType<typeof req> };
/** Beide Hooks in der Reihenfolge der Sammlung: erst die Statusmails, dann die Terminfreigabe. */
async function speichern({ data, originalDoc, req: r }: Args): Promise<Partial<Vorgaenge>> {
  const args = { data, originalDoc, operation: 'update', req: r };
  const nachStatus = vorgangVorAenderung(args as never) as Partial<Vorgaenge>;
  return (await terminfreigabeVorAenderung({ ...args, data: nachStatus } as never)) as Partial<Vorgaenge>;
}

async function fehlerVon(aufruf: () => Promise<unknown>) {
  try {
    await aufruf();
  } catch (error) {
    return error as { status?: number; message: string };
  }
  return undefined;
}

const gesendet: Array<{ betreff: string; text: string }> = [];

beforeEach(() => {
  gesendet.length = 0;
  update.mockReset();
  update.mockImplementation(async ({ data }: { data: Partial<Vorgaenge> }) => ({ ...anfrage(), ...data }));
  find.mockReset();
  vi.stubEnv('MAIL_PROVIDER', 'resend');
  vi.stubEnv('MAIL_API_KEY', 're_test');
  vi.stubEnv('MAIL_FROM_ADDRESS', 'info@schluesselmacher24.de');
  vi.stubEnv('VERCEL_ENV', '');
  vi.stubGlobal(
    'fetch',
    vi.fn(async (_url: string, init: RequestInit) => {
      const body = JSON.parse(init.body as string);
      gesendet.push({ betreff: body.subject, text: body.text });
      return new Response(JSON.stringify({ id: 're_1' }), { status: 200 });
    }),
  );
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('terminfreigabeVorAenderung', () => {
  it('lehnt die Freigabe ohne verbindlichen Gesamtpreis mit einer Meldung in Klartext ab', async () => {
    const original = anfrage();
    const fehler = await fehlerVon(() => speichern({ data: { ...original, status: 'freigegeben' }, originalDoc: original, req: req() }));
    expect(fehler?.status).toBe(400);
    expect(fehler?.message).toContain('verbindlichen Gesamtpreis');
  });

  it('trägt beim Freigeben die Anzahlung aus den Einstellungen ein (49,90 €) und vermerkt die Freigabe', async () => {
    const r = req();
    const original = anfrage();
    const data = await speichern({
      data: { ...original, status: 'freigegeben', terminfreigabe: { gesamtpreisCent: 34_900 } },
      originalDoc: original,
      req: r,
    });
    expect(data.terminfreigabe).toMatchObject({ gesamtpreisCent: 34_900, anzahlungCent: 4_990, freigegebenAm: expect.any(String) });
    expect(data.notizen?.map((n) => n.text)).toContain(`Terminbuchung freigegeben: Gesamtpreis ${formatCents(34_900)}, Anzahlung ${formatCents(4_990)} (Mina Saad).`);
    // Die Freigabe-Mail hat der Statuswechsel vorgemerkt; der Kunde sieht den Schritt im Verlauf.
    expect(r.context['sm24Vorhaben:42']).toEqual({ statusMail: { status: 'freigegeben' } });
    expect(data.verlauf?.at(-1)?.text).toContain('Link zur Terminbuchung');
  });

  it.each([
    ['höher als der Gesamtpreis', { gesamtpreisCent: 4_000, anzahlungCent: 4_500 }, 'nicht höher'],
    ['über der Obergrenze', { gesamtpreisCent: 34_900, anzahlungCent: 9_000 }, 'höchstens'],
    ['unter der Untergrenze', { gesamtpreisCent: 34_900, anzahlungCent: 1_000 }, 'mindestens'],
  ])('lehnt eine Anzahlung %s ab', async (_name, terminfreigabe, meldung) => {
    const original = anfrage();
    const fehler = await fehlerVon(() => speichern({ data: { ...original, status: 'freigegeben', terminfreigabe }, originalDoc: original, req: req() }));
    expect(fehler?.message).toContain(meldung);
  });

  it('nimmt eine Anzahlung in Höhe eines kleinen Gesamtpreises an', async () => {
    const original = anfrage();
    const data = await speichern({
      data: { ...original, status: 'freigegeben', terminfreigabe: { gesamtpreisCent: 3_000, anzahlungCent: 3_000 } },
      originalDoc: original,
      req: req(),
    });
    expect(data.terminfreigabe?.anzahlungCent).toBe(3_000);
  });

  it('schickt die Freigabe erneut, wenn Preis oder Datum sich danach ändern; unverändert nicht', async () => {
    const freigegeben = anfrage({ status: 'freigegeben', terminfreigabe: { gesamtpreisCent: 34_900, anzahlungCent: 4_990, freigegebenAm: '2026-11-28T11:00:00.000Z' } });
    const r = req();
    const data = await speichern({
      data: { ...freigegeben, nachrichtAnKunde: 'Neuer Preis nach Rücksprache.', terminfreigabe: { ...freigegeben.terminfreigabe, gesamtpreisCent: 29_900 } },
      originalDoc: freigegeben,
      req: r,
    });
    expect(r.context['sm24Vorhaben:42']).toEqual({ statusMail: { status: 'freigegeben', nachricht: 'Neuer Preis nach Rücksprache.' } });
    expect(data.nachrichtAnKunde).toBe('');
    expect(data.notizen?.at(-1)?.text).toContain(`Angaben zur Terminbuchung geändert: Gesamtpreis ${formatCents(29_900)}`);

    const r2 = req();
    await speichern({ data: { ...freigegeben }, originalDoc: freigegeben, req: r2 });
    expect(r2.context).toEqual({});
  });

  it('sperrt Preis und Anzahlung, solange der gebuchte Termin läuft; nach dessen Storno nicht mehr', async () => {
    const gebucht = anfrage({
      status: 'freigegeben',
      terminfreigabe: { gesamtpreisCent: 34_900, anzahlungCent: 4_990, terminNummer: 'SM24-T-2026-0005' },
    });
    const daten = { ...gebucht, terminfreigabe: { ...gebucht.terminfreigabe, gesamtpreisCent: 10_000 } };
    find.mockResolvedValueOnce({ docs: [{ id: 7, nummer: 'SM24-T-2026-0005', status: 'neu' }] });
    const fehler = await fehlerVon(() => speichern({ data: daten, originalDoc: gebucht, req: req() }));
    expect(fehler?.message).toContain('SM24-T-2026-0005');

    find.mockResolvedValueOnce({ docs: [{ id: 7, nummer: 'SM24-T-2026-0005', status: 'storniert' }] });
    expect((await speichern({ data: daten, originalDoc: gebucht, req: req() })).terminfreigabe?.gesamtpreisCent).toBe(10_000);
  });

  it('lässt andere Vorgänge unberührt', async () => {
    const foto = anfrage({ bereich: 'schluessel-nach-vorlage', daten: {} });
    const r = req();
    const data = await speichern({ data: { ...foto, status: 'freigegeben' }, originalDoc: foto, req: r });
    expect(data.terminfreigabe).toEqual(foto.terminfreigabe);
    // Eine Autoschlüssel-Anfrage anderer Quelle (etwa Motorrad) auch.
    const motorrad = anfrage({ daten: { quelle: 'motorrad' } });
    expect((await speichern({ data: { ...motorrad, status: 'freigegeben' }, originalDoc: motorrad, req: req() })).terminfreigabe).toEqual(motorrad.terminfreigabe);
  });
});

describe('Freigabe-Mail mit Link zur Terminbuchung', () => {
  it('sendet Preis, Anzahlung und persönlichen Link, auch ohne Online-Zahlung, und ersetzt den Hash erst nach dem Versand', async () => {
    const r = req();
    r.context['sm24Vorhaben:42'] = { statusMail: { status: 'freigegeben' } };
    const gespeichert = anfrage({
      status: 'freigegeben',
      zugriffsHash: 'alt',
      terminfreigabe: { gesamtpreisCent: 34_900, anzahlungCent: 4_990, restZahlarten: ['bar', 'karte'], hinweis: 'Bitte das Fahrzeug mitbringen.' },
    });
    await vorgangNachAenderung({ doc: gespeichert, operation: 'update', req: r } as never);

    expect(gesendet).toHaveLength(1);
    const { betreff, text } = gesendet[0];
    expect(betreff).toBe('Autoschlüssel: Anfrage geprüft, Termin jetzt buchen (SM24-A-2026-0021)');
    const link = text.match(/https?:\/\/\S+\/autoschluessel\/termin-buchen\/42\?t=([\w-]+)/);
    expect(link).not.toBeNull();
    for (const teil of [formatCents(34_900), formatCents(4_990), formatCents(29_910), 'bar oder mit Karte', 'Bitte das Fahrzeug mitbringen.', 'Zweitschlüssel anfertigen', 'Volkswagen Golf', '2018']) {
      expect(text).toContain(teil);
    }
    expect(text).toContain('Verbindlich wird es erst');
    // Freitext des Kunden (Modell außerhalb der Liste) gehört nicht in die Mail.
    expect(text).not.toContain('example.invalid');
    const daten = update.mock.calls[0][0].data as Partial<Vorgaenge>;
    expect(daten.zugriffsHash).toBe(hashToken(link![1]));
    expect(daten.mails?.[0]).toMatchObject({ art: 'freigabe', ergebnis: 'gesendet' });
    expect(daten.notizen?.at(-1)?.text).toContain('Link zur Terminbuchung');

    // Scheitert die Mail, bleibt der bisherige Link gültig.
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ name: 'validation_error' }), { status: 422 })));
    update.mockClear();
    r.context['sm24Vorhaben:42'] = { statusMail: { status: 'freigegeben' } };
    await vorgangNachAenderung({ doc: gespeichert, operation: 'update', req: r } as never);
    expect((update.mock.calls[0][0].data as Partial<Vorgaenge>).zugriffsHash).toBeUndefined();
  });

  it('nennt bei „Nicht möglich“ die Begründung und dass keine Kosten entstehen, ohne Link', async () => {
    const r = req();
    r.context['sm24Vorhaben:42'] = { statusMail: { status: 'nicht-moeglich' } };
    await vorgangNachAenderung({
      doc: anfrage({ status: 'nicht-moeglich', zugriffsHash: 'alt', terminfreigabe: { hinweis: 'Für dieses Modell gibt es keinen Rohling.' } }),
      operation: 'update',
      req: r,
    } as never);
    expect(gesendet).toHaveLength(1);
    expect(gesendet[0].text).toContain('Für dieses Modell gibt es keinen Rohling.');
    expect(gesendet[0].text).toContain('keine Kosten');
    expect(gesendet[0].text).not.toContain('termin-buchen');
    expect((update.mock.calls[0][0].data as Partial<Vorgaenge>).zugriffsHash).toBeUndefined();
  });
});
