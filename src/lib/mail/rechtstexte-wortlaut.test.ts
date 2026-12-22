import { describe, expect, it } from 'vitest';

import { abschnitteAlsText, agbAbschnitte, ausschlussSonderanfertigung, erloeschenDienstleistung, musterWiderrufsformular, widerrufsbelehrung } from '@/lib/rechtliches/texte';
import { echteEinstellungen } from '@/lib/rechtliches/test-hilfen';
import { SITE, mustermails } from '@/test/mustermails';

/* Rechtsbausteine und Pflichttexte im Wortlaut (REQ-55, R10): Eine neue Gestaltung darf kein Wort ändern. Die Sätze
 * unten sind der Stand vor der Neugestaltung vom 22.12.2026; wer sie ändert, braucht die Freigabe des Inhabers. */

const settings = echteEinstellungen();
const MAILS = new Map(mustermails().map((m) => [m.name, m.mail]));
const glatt = (text: string) => text.replace(/\s+/g, ' ');
const text = (name: string) => glatt(MAILS.get(name)!.text);
const html = (name: string) => glatt(MAILS.get(name)!.html.replace(/<br>|<\/?(p|div)\b[^>]*>/g, ' '));

const AUFBEWAHREN = 'Bitte bewahren Sie diese E-Mail auf: Sie enthält die Vertragsdaten, unsere AGB, die Widerrufsbelehrung und das Muster-Widerrufsformular.';
const GEMEINSAM = [
  AUFBEWAHREN,
  '– Alle Preise sind Endpreise einschließlich 19 % Umsatzsteuer.',
  '– Es gelten die gesetzlichen Mängelrechte; unsere Haftung richtet sich nach § 14 der AGB.',
  '– Es gilt deutsches Recht; Vertragssprache ist Deutsch.',
  'Den vollständigen Wortlaut finden Sie am Ende dieser E-Mail und jederzeit online.',
  'Ende der Widerrufsbelehrung',
  `Ihren Widerruf können Sie auch online erklären: ${SITE}/rechtliches/widerruf/erklaeren`,
  'Unsere AGB im Wortlaut',
];

const WORTLAUT: Array<[mail: string, saetze: string[]]> = [
  [
    'vertrag-bestellung',
    [
      ...GEMEINSAM,
      'vielen Dank für Ihre Bestellung. Hiermit nehmen wir sie an und bestätigen Ihnen den Vertrag.',
      'Kein Widerrufsrecht bei Anfertigungen nach Ihren Angaben',
      'Diese Positionen fertigen wir eigens nach Ihren Angaben: Schlüssel nach Code (Profil MS). Für sie besteht nach § 312g Abs. 2 Nr. 1 BGB kein Widerrufsrecht.',
      '– Versandkosten richten sich nach der gewählten Versandart; wir liefern nur an Anschriften in Deutschland.',
      '– Schlüssel nach Code und gleichschließende Zylinder fertigen wir nach Ihren Angaben; für deren Richtigkeit sind Sie verantwortlich. Für solche Anfertigungen besteht kein Widerrufsrecht.',
      '– Die Ware bleibt bis zur vollständigen Bezahlung unser Eigentum.',
    ],
  ],
  [
    'vertrag-zylinder',
    [
      'Bitte prüfen Sie Ihre Maße innerhalb von 48 Stunden. Stimmt etwas nicht, antworten Sie auf diese E-Mail. Danach beginnen wir mit der Anfertigung. Ihre gesetzlichen Rechte, etwa bei Mängeln, bleiben davon unberührt.',
    ],
  ],
  [
    'vertrag-termin',
    [
      ...GEMEINSAM,
      'vielen Dank für Ihre Buchung. Hiermit bestätigen wir Ihnen den Vertrag über Ihren Termin.',
      '– Die Anzahlung wird vollständig mit dem Endpreis verrechnet; der Restbetrag ist mit Abschluss der Leistung fällig.',
      '– Wir arbeiten nur für Berechtigte. Bitte bringen Sie die Zulassungsbescheinigung Teil I mit.',
      '– Ergibt sich bei der Arbeit, dass eine andere Leistung nötig ist, führen wir sie nur mit Ihrer Zustimmung zu einem vorher genannten Preis aus.',
    ],
  ],
  [
    'vertrag-foto',
    [
      ...GEMEINSAM,
      'vielen Dank für Ihren Auftrag. Mit Ihrer Zahlung haben Sie unser Angebot aus der Freigabe angenommen; hiermit bestätigen wir Ihnen den Vertrag.',
      'Diesen Schlüssel fertigen wir eigens nach Ihrer Vorlage. Für ihn besteht nach § 312g Abs. 2 Nr. 1 BGB kein Widerrufsrecht.',
      '– Inhalt, Umfang und Preis richten sich nach unserem Angebot aus der Freigabe; mit Ihrer Zahlung haben Sie es angenommen.',
      '– Schlüssel nach Vorlage fertigen wir eigens nach Ihrer Vorlage; für die Richtigkeit Ihrer Angaben sind Sie verantwortlich. Für solche Anfertigungen besteht kein Widerrufsrecht.',
    ],
  ],
  [
    'freigabe-foto',
    [
      'Diese Freigabe ist noch keine Fertigungszusage und noch kein Auftrag. Den Auftrag erteilen Sie, indem Sie den Preis bezahlen. Erst mit Ihrer Zahlung kommt der Vertrag zustande; danach fertigen wir Ihren Schlüssel.',
      `Wir fertigen den Schlüssel eigens nach Ihrer Vorlage. Für solche Anfertigungen besteht kein Widerrufsrecht (§ 312g Abs. 2 Nr. 1 BGB). Es gelten unsere AGB: ${SITE}/rechtliches/agb`,
    ],
  ],
  [
    'eingang-bestellung',
    [
      'Mit dieser E-Mail bestätigen wir, dass sie bei uns eingegangen ist. Wir prüfen Ihre Angaben und melden uns, falls etwas fehlt. Diese Eingangsbestätigung ist noch keine Annahme Ihrer Bestellung.',
    ],
  ],
  ['eingang-autoanfrage', ['Ohne diesen Nachweis fertigen wir keinen Schlüssel.']],
  [
    'widerruf',
    [
      'Ihre Widerrufserklärung ist am 21.12.2026, 11:00 Uhr bei uns eingegangen. Mit dieser E-Mail bestätigen wir den Eingang und den Inhalt Ihrer Erklärung.',
      'Wir bearbeiten Ihren Widerruf und melden uns mit den nächsten Schritten.',
    ],
  ],
  [
    'team-widerruf',
    [
      'über den Widerrufsbutton der Website ist eine Widerrufserklärung eingegangen. Sie ist mit dem Zugang wirksam; bitte prüfen und bearbeiten. Es wird nichts automatisch storniert oder erstattet.',
    ],
  ],
];

describe('Rechtsbausteine und Pflichttexte bleiben wörtlich', () => {
  it.each(WORTLAUT)('%s, im Klartext und im HTML', (name, saetze) => {
    for (const satz of saetze) {
      expect(text(name), satz).toContain(glatt(satz));
      expect(html(name), satz).toContain(glatt(satz));
    }
  });

  it('Widerruf: der Inhalt der Erklärung steht vollständig bei den Angaben (§ 356a BGB)', () => {
    expect(MAILS.get('widerruf')!.text).toContain(
      'Erklärung: Hiermit widerrufe ich den oben bezeichneten Vertrag.\nName: Erika Muster\nE-Mail: erika@example.org\n'
        + 'Vorgangsnummer: SM24-B-2026-0007\nEingegangen am: 21.12.2026, 11:00 Uhr',
    );
    expect(MAILS.get('widerruf-ohne-nummer')!.text).toContain('Vorgangsnummer: nicht angegeben');
  });

  it('Zustimmungen: jede Zeile mit Zeitpunkt', () => {
    for (const zeile of [
      'AGB gelesen',
      'Widerrufsbelehrung zur Kenntnis genommen',
      'Anzahlung akzeptiert',
      'Berechtigung für das Fahrzeug bestätigt',
      'Ausdrücklich verlangt, dass wir vor Ablauf der Widerrufsfrist mit der Leistung beginnen; bestätigt, dass Sie bei vollständiger Vertragserfüllung Ihr Widerrufsrecht verlieren und bei Widerruf Wertersatz leisten',
    ]) {
      expect(text('vertrag-termin')).toContain(`${zeile}: ja, am 21.12.2026, 11:00 Uhr`);
    }
    expect(text('vertrag-bestellung')).toContain('Anfertigung nach Ihren Angaben, dafür kein Widerrufsrecht – zur Kenntnis genommen: ja, am 21.12.2026, 11:00 Uhr');
  });

  it('Belehrung, Musterformular und AGB stehen Absatz für Absatz wie auf den Rechtsseiten, auch im HTML', () => {
    const { company } = settings;
    const faelle = [
      ['vertrag-bestellung', [...widerrufsbelehrung('waren', company, SITE), ausschlussSonderanfertigung(), musterWiderrufsformular(company)]],
      ['vertrag-termin', [...widerrufsbelehrung('dienstleistung', company, SITE), erloeschenDienstleistung(), musterWiderrufsformular(company)]],
    ] as const;
    for (const [name, belehrung] of faelle) {
      const abschnitte = [...belehrung, ...agbAbschnitte({ settings, zahlarten: ['Kreditkarte'], siteUrl: SITE })];
      expect(abschnitte.length).toBeGreaterThan(20);
      for (const abschnitt of abschnitte) {
        // Ohne die Überschrift: `abschnitteAlsText` schreibt sie auf einer Ebene in Großbuchstaben.
        for (const absatz of abschnitteAlsText([abschnitt]).split('\n\n').slice(1)) {
          expect(text(name), abschnitt.ueberschrift).toContain(glatt(absatz));
          for (const zeile of absatz.split('\n')) expect(html(name).replace(/&quot;/g, '"').replace(/&amp;/g, '&'), abschnitt.ueberschrift).toContain(glatt(zeile));
        }
        expect(text(name)).toContain(abschnitt.ueberschrift);
      }
    }
  });
});
