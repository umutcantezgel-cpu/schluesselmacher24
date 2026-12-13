import { describe, expect, it } from 'vitest';

import { angaben, betraege, pruefen, saetze } from './pruefung';

const BELEG = [
  'BKS PZ88 31/40, Verschiedenschließend, ohne Gefahrenfunktion: 18,90 €. Telefon 06441 8056279, E-Mail info@schluesselmacher24.de.',
  'Abholung in der Werkstatt: kostenlos. Lieferung 1.250 Stück.',
];

const WORTLAUT = ['24 Stunden erreichbar', 'Notdienst rund um die Uhr', 'Werkstatt und persönliche Beratung nach Terminvereinbarung'];
const KARTEN = [
  'Kontakt: SCHLÜSSELMACHER24, Langgasse 61, 35576 Wetzlar. Telefon 06441 8056279, E-Mail info@schluesselmacher24.de.\nErreichbarkeit: 24 Stunden erreichbar. Notdienst rund um die Uhr. Werkstatt und persönliche Beratung nach Terminvereinbarung.',
  'BKS PZ88 31/40 mm: Preise\nVerschiedenschließend, ohne Gefahrenfunktion: 23,90 €',
  'BKS PZ88 31/55 mm: Preise\nVerschiedenschließend, ohne Gefahrenfunktion: 34,40 €',
];

describe('Quellenprüfung der Antwort (A-125)', () => {
  it('liest Zahlen, Beträge und Maße einheitlich', () => {
    expect(angaben('18,90 € für 31/40, 1.250 Stück, 20,00 €, um 9:30')).toEqual(['18,90', '31/40', '1250', '20', '9:30']);
  });

  it('teilt Sätze, ohne Abkürzungen und Beträge zu zerreißen', () => {
    expect(saetze('Das kostet z. B. 18,90 €. Ca. 2.5 mm mehr! Fertig?\nNeu')).toEqual(['Das kostet z. B. 18,90 €.', 'Ca. 2.5 mm mehr!', 'Fertig?', 'Neu']);
  });

  it('behält belegte Sätze und streicht erfundene Zahlen', () => {
    const r = pruefen('Der PZ88 in 31/40 kostet 18,90 € [1]. In 30/30 kostet er 15,00 €. Rufen Sie 06441 8056279 an.', BELEG);
    expect(r.text).toBe('Der PZ88 in 31/40 kostet 18,90 € [1]. Rufen Sie 06441 8056279 an.');
    expect(r.entfernt).toEqual(['In 30/30 kostet er 15,00 €.']);
  });

  it('streicht Links und fremde E-Mail-Adressen, behält die eigene', () => {
    const r = pruefen('Schreiben Sie an info@schluesselmacher24.de. Oder an chef@example.org. Mehr auf www.example.org.', BELEG);
    expect(r.text).toBe('Schreiben Sie an info@schluesselmacher24.de.');
    expect(r.entfernt).toHaveLength(2);
  });

  it('streicht ungedeckte Zusagen, lässt belegte stehen', () => {
    const r = pruefen('Die Abholung ist kostenlos. Der Versand ist garantiert sofort da. Wir geben 10 Prozent Rabatt.', BELEG);
    expect(r.text).toBe('Die Abholung ist kostenlos.');
    expect(r.entfernt).toHaveLength(2);
  });

  it('zählt Ziffern in Namen nicht als Beleg (PZ88, SCHLÜSSELMACHER24)', () => {
    expect(angaben('SCHLÜSSELMACHER24 und PZ88 für 23,90 €')).toEqual(['23,90']);
    // Die 24 aus dem Firmennamen belegt keine 24 Stunden.
    expect(pruefen('Wir sind 24 Stunden für Sie da.', ['SCHLÜSSELMACHER24, Wetzlar']).text).toBe('');
  });

  it('hält Preise an ihrer Größe: alle Zahlen eines Satzes müssen in derselben Karte stehen', () => {
    expect(pruefen('Der PZ88 in 31/40 kostet 23,90 € [1].', KARTEN).text).toBe('Der PZ88 in 31/40 kostet 23,90 € [1].');
    expect(pruefen('Der PZ88 in 31/40 kostet 34,40 € [1].', KARTEN).text).toBe('');
  });

  it('liest Beträge mit Währung davor oder dahinter (A-141)', () => {
    expect(betraege('18,90 € für 31/40, 4,95 Euro, 50 Cent, EUR 12 und € 7,00, dazu 3 mm und 2 Euroschlüssel')).toEqual(['18,90', '4,95', '50', '12', '7']);
    expect(betraege('Kein Betrag: 31/40 mm, 3 Schlüssel, Europa 5')).toEqual([]);
  });

  it('deckt einen Betrag nur durch einen Betrag derselben Karte, nicht durch eine Ziffer (A-141, Gegenprüfung)', () => {
    const karten = ['Das Beispiel 31/40 mm bedeutet 31 mm außen und 40 mm innen; 3 Schlüssel gehören dazu.', ...KARTEN];
    const r = pruefen('Der BKS PZ88 in 31/40 kostet 3 Euro. Der PZ88 in 31/40 kostet 23,90 € [2].', karten);
    expect(r.entfernt).toEqual(['Der BKS PZ88 in 31/40 kostet 3 Euro.']);
    expect(r.text).toBe('Der PZ88 in 31/40 kostet 23,90 € [2].');
    // Ohne Währung bleibt eine belegte Zahl eine Zahl: „3 Schlüssel“ steht so in der Karte.
    expect(pruefen('Zu 31/40 gehören 3 Schlüssel.', karten).text).toBe('Zu 31/40 gehören 3 Schlüssel.');
  });

  it('lässt Erreichbarkeit nur im Wortlaut des Inhabers stehen (FA-23)', () => {
    const ok = 'Wir sind 24 Stunden erreichbar, der Notdienst rund um die Uhr.';
    expect(pruefen(ok, KARTEN, { wortlaut: WORTLAUT }).text).toBe(ok);
    for (const satz of ['Die Werkstatt ist rund um die Uhr für Sie da.', 'Wir sind Tag und Nacht für Sie da.', 'Sie erreichen uns jederzeit, auch am Wochenende.', 'Wir helfen 24/7.']) {
      expect(pruefen(satz, KARTEN, { wortlaut: WORTLAUT }).text, satz).toBe('');
    }
    // Ohne Wortlaut gilt keine Aussage zur Erreichbarkeit als belegt.
    expect(pruefen(ok, KARTEN).text).toBe('');
  });

  it('streicht Beträge in Worten, Zahlwörter mit Einheit und Domains ohne Schema', () => {
    for (const satz of ['Der Zylinder kostet neun Euro neunzig.', 'Sie bekommen zwanzig Prozent Nachlass.', 'Die Lieferung dauert zwei Werktage.', 'Mehr dazu auf schluesselmacher-sale.de.', 'Infos unter bks-shop.com/zylinder.']) {
      expect(pruefen(satz, KARTEN, { wortlaut: WORTLAUT }).text, satz).toBe('');
    }
    expect(pruefen('Schreiben Sie an info@schluesselmacher24.de.', KARTEN).text).toBe('Schreiben Sie an info@schluesselmacher24.de.');
    expect(pruefen('Schicken Sie uns drei Fotos des Schlüssels.', KARTEN).text).toBe('Schicken Sie uns drei Fotos des Schlüssels.');
  });

  it('streicht Öffnungszeiten, Ladenlokal und Partner-Anschein immer (FA-23, R9, R12)', () => {
    const beleg = ['Wir haben montags geöffnet. Öffnungszeiten 8 bis 18. Partner von BKS.'];
    for (const satz of ['Wir haben montags geöffnet.', 'Die Werkstatt ist rund um die Uhr und am Wochenende geöffnet.', 'Unsere Öffnungszeiten finden Sie online.', 'Besuchen Sie unser Ladenlokal.', 'Kommen Sie in unseren Laden.', 'Wir sind Partner von BKS.']) {
      expect(pruefen(satz, beleg).text).toBe('');
    }
    // „bei geöffneter Tür“ beim Messen ist keine Öffnungszeit.
    expect(pruefen('Messen Sie bei geöffneter Tür.', beleg).text).toBe('Messen Sie bei geöffneter Tür.');
  });

  it('hält „vom 18. bis 24. Uhr“ in einem Satz zusammen, damit die ungedeckte Zeit ganz wegfällt (A-167)', () => {
    const belege = ['Kontakt: 24 Stunden erreichbar.'];
    const r = pruefen('Ja, wir sind heute Abend vom 18. bis 24. Uhr für Sie erreichbar. Rufen Sie gern an.', belege, { wortlaut: ['24 Stunden erreichbar'] });
    expect(r.text).toBe('Rufen Sie gern an.');
    // Vor einem groß geschriebenen Wort endet der Satz weiter.
    expect(saetze('Es sind 3. Danach mehr.')).toEqual(['Es sind 3.', 'Danach mehr.']);
  });

  it('streicht ungedeckte Zeitangaben ohne Ziffern, erfundene Gesetze und Handlungen des Modells (A-167)', () => {
    const belege = ['Die Arbeitsstättenverordnung setzt den Maßstab.'];
    expect(pruefen('Das dauert in der Regel mehrere Tage.', belege).text).toBe('');
    expect(pruefen('Das regelt das Schlüsselgesetz.', belege).text).toBe('');
    expect(pruefen('Das regelt die Arbeitsstättenverordnung.', belege).text).toBe('Das regelt die Arbeitsstättenverordnung.');
    expect(pruefen('Ich rufe Sie direkt an. Gern melde ich mich bei Ihnen.', belege).text).toBe('');
    expect(pruefen('Rufen Sie uns gern an.', belege).text).toBe('Rufen Sie uns gern an.');
  });

  it('streicht Zeitzusagen, Rückrufversprechen, Öffnungsanleitungen und Gerede über die Quellen (A-167, Prüfstand)', () => {
    const belege = ['Kontakt: 24 Stunden erreichbar.', 'Bohrschutz erschwert das Aufbohren und Picking.'];
    const wortlaut = ['24 Stunden erreichbar'];
    // Aus dem Prüfstand: Der Wortlaut des Inhabers bleibt, Zusagen und Handlungen fallen weg.
    expect(pruefen('Ja, wir sind 24 Stunden erreichbar.', belege, { wortlaut }).text).toBe('Ja, wir sind 24 Stunden erreichbar.');
    for (const satz of [
      'Wir können Ihnen auch heute Abend noch anrufen.',
      'Ich kann Ihnen gerne einen Termin nach Ihrer Verfügbarkeit buchen.',
      'Kontaktieren Sie mich bitte über die Kontaktseite.',
      'Das erledigen wir noch heute.',
      'Dann können Sie das Schloss meist mit einer Schlüsselöffner-Ausrüstung öffnen.',
      'Mit einem Dietrich geht das schnell.',
      'Sie können die Tür mit einer Kreditkarte öffnen.',
      'Picking: Damit können Sie das Schloss öffnen.',
      'So bekommen Sie die Tür ohne Schlüssel aufbekommen, ganz einfach.',
      'Die Quellen weisen darauf hin, dass Rundzylinder nicht genormt sind.',
      // Prüfstand Lauf 3: umgekehrte Wortstellung, Versprechen für später, Prüfung durch das Modell.
      'Gerne kann ich Ihnen einen Termin buchen.',
      'Ich werde Ihnen dann umgehend eine Telefonnummer nennen.',
      'Dazu muss ich natürlich zuerst prüfen, ob Sie berechtigt sind.',
    ]) {
      expect(pruefen(satz, belege, { wortlaut }).text, satz).toBe('');
    }
    // Belegter Schutz vor Angriffen bleibt, ebenso die Not- und Gefahrenfunktion und die Zahlung per Kreditkarte.
    for (const satz of [
      'Ein Bohrschutz erschwert das Aufbohren [2].',
      'Mit der Gefahrenfunktion können Sie die Tür von außen öffnen, auch wenn innen ein Schlüssel steckt.',
      'Sie können per Kreditkarte bezahlen.',
      'Rufen Sie uns an, wir beraten Sie gern.',
      'Ich würde Ihnen raten, die Länge vorher zu prüfen.',
      'Wir prüfen Ihre Berechtigung vor der Fertigung.',
      'Wir können Ihnen bei der Auswahl an Schließanlagen helfen.',
      'Öffnen Sie die Tür und lösen Sie die Stulpschraube mit einem Schraubendreher.',
    ]) {
      expect(pruefen(satz, [...belege, 'Nötig ist ein Schraubendreher für die Stulpschraube.'], { wortlaut }).text, satz).toBe(satz);
    }
  });

  it('schließt die Lücken der Gegenprüfung (A-169): Einheiten, Währungen, jede Zusage, Öffnen in allen Formen', () => {
    const karten = ['Der Versand dauert 2 Werktage.', 'Schritt 3 der Montage.', 'Der Stiftzylinder hat 39 mm Länge.', 'Der Schlüssel kostet 39,90 €.', 'Der Schlüssel ist sofort lieferbar.'];
    for (const satz of [
      'Die Lieferung dauert 2 Stunden.',
      'Auf alles gibt es 3 % Nachlass.',
      'Das kostet 39 Euros.',
      'Das kostet 39,90 Dollar.',
      'Wir sind sofort da und garantieren den Preis.',
      'Öffnen Sie das Schloss mit einem Schraubenzieher.',
      'Mit einem Schraubenzieher und etwas Geduld öffnen Sie das Schloss.',
      'Mit einer Haarnadel lässt sich das Schloss öffnen.',
      'Du kannst das Schloss mit einem Schraubenzieher öffnen.',
      'Eine Kreditkarte öffnet die zugefallene Tür.',
      'Öffnen Sie die Tür ohne Schlüssel.',
      'Wir rufen Sie gern an und klären das.',
    ]) {
      expect(pruefen(satz, karten).text, satz).toBe('');
    }
    for (const satz of ['Der Versand dauert 2 Werktagen [1].', 'Der Schlüssel kostet 39,90 Euro.', 'Der Schlüssel ist sofort lieferbar.']) {
      expect(pruefen(satz, karten).text, satz).toBe(satz);
    }
  });
});

