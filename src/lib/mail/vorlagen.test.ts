import { describe, expect, it } from 'vitest';

import { defaults } from '@/lib/data/defaults';
import type { BusinessRecord, CompanyProfile } from '@/lib/types';

import { anrede, escapeHtml, sichererName } from './html';
import { mailHinweis, MAIL_NICHT_EINGERICHTET, MAIL_NICHT_VERSENDET } from './hinweise';
import {
  betriebBezahlt,
  betriebNeuerVorgang,
  kundeBezahlt,
  kundeEingang,
  kundeErstattet,
  kundeNichtAbgeschlossen,
  statusMail,
  testmail,
  widerrufEingang,
} from './vorlagen';
import { verfolgungsLink } from './vorlagen/status';

const SITE = 'https://schluesselmacher24.de';
const TOKEN = 'geheimer-link-schluessel-1234567890';

const FIRMA: CompanyProfile = {
  ...defaults.settings().company,
  legalName: 'SCHLÜSSELMACHER24 – Inhaber Mina Saad',
  street: 'Langgasse 61',
  postalCode: '35576',
  city: 'Wetzlar',
  phone: '06441 8056279',
  email: 'info@schluesselmacher24.de',
  vatId: 'DE 282140471',
  taxNumber: '03986300160',
  isPlaceholder: false,
};

function vorgang(teil: Partial<BusinessRecord> = {}): BusinessRecord {
  return {
    id: '42',
    reference: 'SM24-B-2026-0007',
    kind: 'bestellung',
    area: 'schluessel-nach-code',
    process: 'direktkauf',
    status: 'neu',
    createdAt: '2026-10-24T10:00:00.000Z',
    updatedAt: '2026-10-24T10:00:00.000Z',
    contact: { firstName: 'Jürgen', lastName: "O'Brien-Müller", email: 'juergen@example.org', phone: '0301234567', country: 'Deutschland' },
    payload: { deliveryNote: 'Bitte klingeln bei Nachbar – Gratis-Gewinn unter http://boese.example' },
    summary: [{ title: 'Fahrzeug', rows: [{ label: 'FIN', value: 'WVWZZZ1JZXW000001' }] }],
    uploads: [],
    internalNotes: [],
    timeline: [],
    lines: [
      {
        kind: 'code-schluessel',
        productId: 'ms-01',
        label: 'Schlüssel nach Code (Profil MS)',
        details: 'Code 4711-GEHEIM',
        qty: 2,
        unitPriceCents: 1290,
        totalCents: 2580,
        vatPercent: 19,
      },
    ],
    totals: { itemsCents: 2580, shippingCents: 490, totalCents: 3070, vatCents: 490, shippingLabel: 'Brief' },
    payment: { scope: 'gesamt', amountCents: 3070, status: 'offen', checkoutSessionId: 'cs_test_1' },
    ...teil,
  };
}

const termin = () =>
  vorgang({
    kind: 'termin',
    reference: 'SM24-T-2026-0003',
    area: 'autoschluessel',
    process: 'termin-mit-anzahlung',
    lines: undefined,
    totals: undefined,
    appointment: { date: '2026-11-02', time: '09:30', durationMinutes: 90, location: 'werkstatt' },
    payment: { scope: 'anzahlung', amountCents: 6990, status: 'offen', checkoutSessionId: 'cs_test_2', expiresAt: '2026-10-24T14:31:00.000Z' },
  });

describe('Anrede und Maskierung', () => {
  it('übernimmt nur Namen aus Buchstaben, Leerzeichen, Bindestrich und Apostroph', () => {
    expect(anrede({ firstName: 'Jürgen', lastName: "O'Brien-Müller" })).toBe("Guten Tag Jürgen O'Brien-Müller,");
    expect(anrede({ firstName: 'Zoë', lastName: 'Çelik' })).toBe('Guten Tag Zoë Çelik,');
    for (const [vor, nach] of [
      ['Gewinn', 'unter http://boese.example'],
      ['Klick', 'www.boese.de'],
      ['<script>', 'x'],
      ['Max', 'Muster 2'],
      ['A'.repeat(40), 'B'.repeat(30)],
      ['', ''],
    ]) {
      expect(anrede({ firstName: vor, lastName: nach })).toBe('Guten Tag,');
    }
    expect(sichererName(' Erika ', '  Muster ')).toBe('Erika Muster');
  });

  it('maskiert HTML-Zeichen', () => {
    expect(escapeHtml(`<a href="x">'&'</a>`)).toBe('&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;');
  });
});

describe('Eingangsbestätigung an den Kunden', () => {
  it('enthält Positionen und Summen, den privaten Link und den Zahlungshinweis — aber keine Codes und keinen Freitext', () => {
    const mail = kundeEingang({ vorgang: vorgang(), token: TOKEN, onlineZahlung: true, kontext: { site: SITE, firma: FIRMA } });
    expect(mail.betreff).toBe('Schlüssel nach Code: Bestellung eingegangen (SM24-B-2026-0007)');
    for (const inhalt of [mail.html, mail.text]) {
      expect(inhalt).toContain('SM24-B-2026-0007');
      expect(inhalt).toContain('2 × Schlüssel nach Code (Profil MS)');
      expect(inhalt).toContain('30,70');
      expect(inhalt).toContain(`${SITE}/bestellung/42?t=${TOKEN}`);
      expect(inhalt).toContain('Zahlung noch offen');
      expect(inhalt).not.toContain('4711');
      expect(inhalt).not.toContain('boese.example');
      expect(inhalt).not.toContain('WVWZZZ');
      // Steuernummer erscheint nie, die USt-IdNr. im Fuß schon.
      expect(inhalt).not.toContain('03986300160');
      expect(inhalt).toContain('DE 282140471');
      expect(inhalt).toContain(`${SITE}/rechtliches/impressum`);
    }
    expect(mail.html).toContain('O&#39;Brien-Müller');
    expect(mail.html).not.toMatch(/<img|<script/i);
  });

  it('zeigt beim Termin, bis wann er reserviert ist (deutsche Zeit)', () => {
    const mail = kundeEingang({ vorgang: termin(), token: TOKEN, onlineZahlung: true, kontext: { site: SITE } });
    expect(mail.betreff).toBe('Autoschlüssel: Terminbuchung eingegangen (SM24-T-2026-0003)');
    expect(mail.text).toContain('Montag, 2. November 2026, 09:30 Uhr');
    // 14:31 UTC = 16:31 in Wetzlar (Sommerzeit)
    expect(mail.text).toContain('bis 24.10.2026, 16:31 Uhr');
    expect(mail.text).toContain(`${SITE}/bestellung/42?t=${TOKEN}`);
  });

  it('nennt ohne Online-Zahlung den Weg über die Zahlungsinformationen', () => {
    const mail = kundeEingang({
      vorgang: vorgang({ payment: { scope: 'gesamt', amountCents: 3070, status: 'offen' } }),
      token: TOKEN,
      onlineZahlung: false,
      kontext: { site: SITE },
    });
    expect(mail.text).toContain('Die Zahlungsinformationen erhalten Sie von uns');
  });

  it('lässt Firmendaten mit Platzhaltern im Fuß weg', () => {
    const mail = kundeEingang({
      vorgang: vorgang({ kind: 'anfrage', lines: undefined, totals: undefined, payment: undefined }),
      token: TOKEN,
      onlineZahlung: false,
      kontext: { site: SITE, firma: defaults.settings().company },
    });
    expect(mail.betreff).toBe('Schlüssel nach Code: Anfrage eingegangen (SM24-B-2026-0007)');
    expect(mail.html).not.toContain('[Platzhalter');
    expect(mail.text).not.toContain('[Platzhalter');
  });
});

describe('Kostenlose Autoschlüssel-Anfrage (REQ-08 bis REQ-11)', () => {
  const schein = { id: 'u1', fileName: 'schein.jpg', sizeBytes: 1, mimeType: 'image/jpeg', uploadedAt: '2026-12-21T08:00:00.000Z', category: 'fahrzeugschein' as const, steckplatz: 'fahrzeugschein' as const, storageKey: '7' };
  const anfrage = (payload: Record<string, unknown> = {}, teil: Partial<BusinessRecord> = {}) =>
    vorgang({
      kind: 'anfrage',
      reference: 'SM24-A-2026-0011',
      area: 'autoschluessel',
      process: 'gefuehrte-anfrage',
      lines: undefined,
      totals: undefined,
      payment: undefined,
      payload: { quelle: 'autoschluessel-anfrage', year: '2018', note: 'Zweitschlüssel gewünscht', ...payload },
      summary: [
        { title: 'Leistung und Fahrzeug', rows: [{ label: 'Gewünschte Leistung', value: 'Zweitschlüssel anfertigen' }, { label: 'Marke', value: 'Volkswagen' }] },
        // Abschnitt eines Vorgangs von vor dem 21.12.2026: Er bleibt gespeichert, die Mail nennt ihn nicht mehr.
        { title: 'Preis (unverbindliche Orientierung)', rows: [{ label: 'Preis zur Orientierung', value: '249,00 €' }] },
      ],
      uploads: [schein],
      ...teil,
    });
  const kunde = (v: BusinessRecord) => kundeEingang({ vorgang: v, token: TOKEN, onlineZahlung: false, kontext: { site: SITE, firma: FIRMA } });
  const team = (v: BusinessRecord) => betriebNeuerVorgang({ vorgang: v, adminUrl: `${SITE}/admin/collections/vorgaenge/42`, kontext: { site: SITE } });

  it('nennt dem Kunden „Auf Anfrage“ und nie einen Betrag', () => {
    const mail = kunde(anfrage());
    expect(mail.text).toContain('Preis: Auf Anfrage. Wir prüfen Ihre Anfrage einzeln und kontaktieren Sie mit dem Preis.');
    for (const inhalt of [mail.html, mail.text]) {
      expect(inhalt).not.toMatch(/€|EUR|Orientierung/);
      expect(inhalt).toContain('Zweitschlüssel anfertigen');
    }
  });

  it('trägt Bereich und Vorgangsnummer im Kopf: im Betreff und vor der Anrede, beim Team vor den Eckdaten (REQ-11, REQ-55)', () => {
    const mail = kunde(anfrage());
    expect(mail.betreff).toBe('Autoschlüssel: Kostenlose Anfrage eingegangen (SM24-A-2026-0011)');
    expect(mail.text.startsWith('Autoschlüssel · Anfrage\nVorgangsnummer: SM24-A-2026-0011\n')).toBe(true);
    expect(mail.text.match(/Vorgangsnummer: SM24-A-2026-0011/g)).toHaveLength(1);
    expect(mail.text).toContain('Sie ist bei uns eingegangen.\n\nIhre Anfrage ist kostenlos und unverbindlich.');
    expect(mail.text).toContain('Stand ansehen');
    const teammail = team(anfrage());
    expect(teammail.betreff).toContain('SM24-A-2026-0011');
    expect(teammail.text.match(/Vorgangsnummer: SM24-A-2026-0011/g)).toHaveLength(1);
    expect(teammail.text.indexOf('Vorgangsnummer:')).toBeLessThan(teammail.text.indexOf('Art: Anfrage'));
  });

  it('sagt dem Kunden, was er nachreicht und dass ohne Nachweis kein Schlüssel gefertigt wird; das Team sieht den Vermerk', () => {
    const offen = anfrage({ unterlagenNachreichen: true }, { uploads: [] });
    expect(kunde(offen).text).toContain('Bitte reichen Sie noch nach');
    expect(kunde(offen).text).toContain('Zulassungsbescheinigung Teil I (Fahrzeugschein)');
    expect(kunde(offen).text).toContain('Ohne diesen Nachweis fertigen wir keinen Schlüssel.');
    // Hochladen statt Antworten (E-07): Der Knopf führt auf die Vorgangsseite.
    expect(kunde(offen).text).toMatch(/Laden Sie die Datei .*persönlichen Link.* hoch/);
    expect(kunde(offen).text).toContain(`Stand ansehen und Nachweis hochladen:\n${SITE}/bestellung/42?t=${TOKEN}`);
    expect(kunde(offen).text).not.toContain('Antworten Sie dafür');
    expect(team(offen).text).toContain('Fahrzeugschein: Nachweis fehlt, vor der Fertigung anfordern');
    // Liegt der Fahrzeugschein vor, steht nichts davon in den Mails.
    for (const v of [anfrage(), anfrage({ unterlagenNachreichen: true })]) {
      expect(kunde(v).text).not.toContain('reichen Sie noch nach');
      expect(team(v).text).not.toContain('Nachweis fehlt');
    }
  });

  it('nennt Kunde und Team, wozu der Schlüssel gehört, nur bei der Fahrzeug-Anfrage und nur mit Angabe (E-16)', () => {
    const scooter = (payload: Record<string, unknown>) => anfrage({ quelle: 'fahrzeug-anfrage', klasse: 'e-scooter', ...payload });
    for (const mail of [kunde(scooter({ schluesselFuer: 'akku' })), team(scooter({ schluesselFuer: 'akku' }))]) {
      expect(mail.text).toContain('Schlüssel gehört zu: Akku');
    }
    for (const v of [scooter({}), scooter({ schluesselFuer: 'http://boese.example' }), anfrage({ schluesselFuer: 'akku' })]) {
      expect(kunde(v).text + team(v).text).not.toMatch(/Schlüssel gehört zu|boese/);
    }
  });

  it('nennt dem Team ein leeres Anliegen, den Text eines Anliegens nie', () => {
    for (const note of ['', '  ', undefined]) expect(team(anfrage({ note })).text).toContain('Anliegen: kein Anliegen angegeben');
    expect(team(anfrage()).text).not.toContain('Anliegen');
    expect(team(anfrage()).text).not.toContain('Zweitschlüssel gewünscht');
    expect(team(vorgang()).text).not.toContain('Anliegen');
  });
});

describe('Mail an den Betrieb', () => {
  it('nennt die Ablage im Backend nur, wo sie anders heißt als der Bereich im Kopf (REQ-55)', () => {
    const team = (teil: Partial<BusinessRecord>) => betriebNeuerVorgang({ vorgang: vorgang({ kind: 'anfrage', ...teil }), adminUrl: SITE, kontext: { site: SITE } }).text;
    const vorOrt = team({ area: 'service-und-termin', payload: { quelle: 'vor-ort' } });
    expect(vorOrt.startsWith('Einsatz vor Ort · Anfrage\n')).toBe(true);
    expect(vorOrt).toContain('Ablage im Backend: Service und Termin');
    const zylinder = team({ area: 'gleichschliessende-zylinder', payload: {} });
    expect(zylinder.startsWith('Gleichschließende Zylinder · Anfrage\n')).toBe(true);
    for (const text of [vorOrt, zylinder]) expect(text).not.toMatch(/^Bereich:/m);
    expect(zylinder).not.toContain('Ablage im Backend');
  });

  it('sagt, ob das Vorgangsblatt angehängt ist, oder dass es nicht erzeugt werden konnte', () => {
    const daten = { vorgang: vorgang(), adminUrl: 'https://schluesselmacher24.de/admin/collections/vorgaenge/42', kontext: { site: SITE } };
    const angehaengt = betriebNeuerVorgang({ ...daten, anhang: 'angehaengt' });
    expect(angehaengt.text).toContain(
      'Das Vorgangsblatt mit allen Angaben hängt als PDF an. Kontaktdaten, Angaben und Unterlagen stehen auch im Backend.',
    );
    const fehlgeschlagen = betriebNeuerVorgang({ ...daten, anhang: 'fehlgeschlagen' });
    expect(fehlgeschlagen.text).toContain(
      'Das Vorgangsblatt konnte nicht als PDF erzeugt werden. Im Backend können Sie es abrufen. Kontaktdaten, Angaben und Unterlagen stehen dort.',
    );
    const ohneAngabe = betriebNeuerVorgang(daten);
    expect(ohneAngabe.text).toContain('Kontaktdaten, Angaben und Unterlagen stehen im Backend.');
    expect(ohneAngabe.text).not.toContain('Vorgangsblatt');
  });

  it('nennt die Unterlagen mit ihren Steckplätzen, ohne Dateinamen (FA-KERN-02)', () => {
    const datei = { sizeBytes: 1, mimeType: 'image/jpeg', uploadedAt: '2026-11-02T08:15:00.000Z', storageKey: '9' };
    const uploads: BusinessRecord['uploads'] = [
      { ...datei, id: 'u1', fileName: 'schein-erika.jpg', category: 'fahrzeugschein', steckplatz: 'fahrzeugschein' },
      { ...datei, id: 'u2', fileName: 'a.jpg', category: 'schluesselfoto', steckplatz: 'schluessel-vorderseite' },
      { ...datei, id: 'u3', fileName: 'b.jpg', category: 'schluesselfoto', steckplatz: 'schluessel-rueckseite' },
      { ...datei, id: 'u4', fileName: 'c.jpg', category: 'schluesselfoto', steckplatz: 'schluessel-spitze' },
      { ...datei, id: 'u5', fileName: 'd.jpg', category: 'schluesselfoto', steckplatz: 'sonstiges' },
      { ...datei, id: 'u6', fileName: 'e.jpg', category: 'schluesselfoto', steckplatz: 'sonstiges' },
    ];
    const mail = betriebNeuerVorgang({ vorgang: vorgang({ uploads }), adminUrl: `${SITE}/admin/collections/vorgaenge/42`, kontext: { site: SITE } });
    expect(mail.text).toContain(
      'Fahrzeugschein, Schlüssel Vorderseite, Schlüssel Rückseite, Schlüssel Spitze und Profil von vorne, Schlüsselfoto (Sonstiges) (2)',
    );
    expect(mail.text).not.toContain('schein-erika.jpg');
    // Ohne Dateien keine Zeile.
    expect(betriebNeuerVorgang({ vorgang: vorgang({ uploads: [] }), adminUrl: SITE, kontext: { site: SITE } }).text).not.toContain('Unterlagen:');
  });

  it('enthält nur Eckdaten und den Backend-Link — nie Link-Schlüssel, Zusammenfassung oder Lieferhinweis', () => {
    const mail = betriebNeuerVorgang({
      vorgang: vorgang(),
      adminUrl: 'https://schluesselmacher24.de/admin/collections/vorgaenge/42',
      kontext: { site: SITE },
    });
    expect(mail.betreff).toBe('Schlüssel nach Code: Neue Bestellung (SM24-B-2026-0007)');
    expect(mail.text).toContain('https://schluesselmacher24.de/admin/collections/vorgaenge/42');
    for (const verboten of [TOKEN, 'WVWZZZ', 'boese.example', '4711', 'juergen@example.org', '0301234567']) {
      expect(mail.html).not.toContain(verboten);
      expect(mail.text).not.toContain(verboten);
    }
  });
});

describe('Zahlungs-, Status- und weitere Mails', () => {
  it('liefern Betreff, HTML und Text', () => {
    const kontext = { site: SITE, firma: FIRMA };
    const mails = [
      kundeBezahlt({ vorgang: termin(), kontext }),
      betriebBezahlt({ vorgang: termin(), kontext, adminUrl: `${SITE}/admin/collections/vorgaenge/42` }),
      kundeNichtAbgeschlossen({ vorgang: termin(), kontext, terminFreigegeben: true }),
      kundeNichtAbgeschlossen({ vorgang: vorgang(), kontext, terminFreigegeben: false }),
      kundeErstattet({ vorgang: vorgang(), kontext, betragCent: 1000 }),
      statusMail({ vorgang: vorgang(), status: 'wartet-auf-kunde', kontext }),
      statusMail({ vorgang: termin(), status: 'terminiert', kontext }),
      statusMail({ vorgang: vorgang(), status: 'storniert', kontext }),
      testmail({ kontext, jetzt: '2026-10-24T10:00:00.000Z' }),
    ];
    for (const mail of mails) {
      expect(mail.betreff.length).toBeGreaterThan(5);
      expect(mail.html).toContain('<!doctype html>');
      expect(mail.text).toContain('SCHLÜSSELMACHER24');
    }
    expect(mails[2].text).toContain(`${SITE}/autoschluessel/anfrage`);
    expect(mails[4].text).toContain('10,00');
  });

  it('nennt beim Versand Dienstleister, Sendungsnummer und Verfolgungslink — und die Nachricht des Teams maskiert', () => {
    const mail = statusMail({
      vorgang: vorgang({ shipment: { carrier: 'dhl', trackingNumber: '00340434161234567890' } }),
      status: 'versendet',
      nachricht: 'Viel Freude <b>damit</b>!',
      kontext: { site: SITE },
    });
    expect(mail.text).toContain('DHL');
    expect(mail.text).toContain('00340434161234567890');
    expect(mail.text).toContain('https://www.dhl.de/de/privatkunden/pakete-empfangen/verfolgen.html?piececode=00340434161234567890');
    expect(mail.html).toContain('Viel Freude &lt;b&gt;damit&lt;/b&gt;!');
    expect(verfolgungsLink('sonstige', '123')).toBeNull();
    expect(verfolgungsLink('ups', '1Z 99')).toBe('https://www.ups.com/track?loc=de_DE&tracknum=1Z%2099');
  });

  it('bestätigt den Eingang eines Widerrufs mit Inhalt, Datum und Uhrzeit', () => {
    const mail = widerrufEingang({
      name: 'Erika Muster',
      email: 'erika@example.org',
      vorgangsnummer: 'SM24-B-2026-0007',
      eingegangenAm: '2026-10-24T21:15:00.000Z',
      kontext: { site: SITE },
    });
    expect(mail.text).toContain('Guten Tag Erika Muster,');
    expect(mail.text).toContain('Erklärung: Hiermit widerrufe ich den oben bezeichneten Vertrag.');
    expect(mail.text).toContain('Name: Erika Muster');
    expect(mail.text).toContain('E-Mail: erika@example.org');
    expect(mail.text).toContain('Vorgangsnummer: SM24-B-2026-0007');
    expect(mail.text).toContain('Eingegangen am: 24.10.2026, 23:15 Uhr');
    expect(mail.html).toContain('Hiermit widerrufe ich den oben bezeichneten Vertrag.');
    expect(mail.html).toContain('erika@example.org');
  });

  it('übernimmt Eingaben im Widerruf escapt und gekürzt, die Anrede nur mit sicherem Namen', () => {
    const mail = widerrufEingang({
      name: 'Erika <b>Muster</b>',
      email: 'erika@example.org',
      vorgangsnummer: 'Klick hier: http://x.example/<script>',
      angaben: `Bestellung vom <i>Montag</i> ${'x'.repeat(600)}`,
      eingegangenAm: '2026-10-24T21:15:00.000Z',
      kontext: { site: SITE },
    });
    expect(mail.text).toContain('Guten Tag,');
    expect(mail.text).toContain('Name: Erika <b>Muster</b>');
    expect(mail.html).toContain('Erika &lt;b&gt;Muster&lt;/b&gt;');
    expect(mail.html).not.toContain('<b>Muster');
    // Nur Buchstaben, Ziffern und Bindestrich, höchstens 40 Zeichen.
    expect(mail.text).toContain('Vorgangsnummer: Klickhierhttpxexamplescript');
    expect(mail.html).toContain('Bestellung vom &lt;i&gt;Montag&lt;/i&gt;');
    expect(mail.html).not.toContain('<i>Montag');
    expect(mail.text).toContain('x'.repeat(400));
    expect(mail.text).not.toContain('x'.repeat(500));

    const ohne = widerrufEingang({ name: 'Erika Muster', email: 'erika@example.org', eingegangenAm: '2026-10-24T21:15:00.000Z', kontext: { site: SITE } });
    expect(ohne.text).toContain('Vorgangsnummer: nicht angegeben');
    expect(ohne.text).not.toContain('weiteren Angaben');
  });
});

describe('mailHinweis', () => {
  it('meldet nur, wenn die Eingangsbestätigung nicht nachweislich rausging', () => {
    expect(mailHinweis({}, false)).toBe(MAIL_NICHT_EINGERICHTET);
    expect(mailHinweis({}, true)).toBe(MAIL_NICHT_VERSENDET);
    expect(
      mailHinweis({ mailLog: [{ kind: 'eingang-kunde', to: 'a@b.de', at: '2026-10-24T10:00:00Z', result: 'fehlgeschlagen' }] }, true),
    ).toBe(MAIL_NICHT_VERSENDET);
    expect(
      mailHinweis({ mailLog: [{ kind: 'eingang-kunde', to: 'a@b.de', at: '2026-10-24T10:00:00Z', result: 'gesendet' }] }, true),
    ).toBeNull();
  });
});
