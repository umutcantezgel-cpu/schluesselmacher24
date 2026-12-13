/*
 * Hub Salzgitter (Welle 15 des Auftrags „Lokal“). Jede Aussage ist an der genannten Quelle nachgelesen (Abruf
 * 13.12.2026); Rechercheprotokoll in _werkstatt/lokal/protokolle/recherche-salzgitter.md. `{werkstatt}` setzt die
 * Seite aus den Einstellungen ein.
 *
 * Gliederung für Salzgitter: Die Anschlussbedingungen der Feuerwehr vom Dezember 2022 regeln das Depot sehr genau,
 * bis zu zwei gleichen Objektschlüsseln, passiven Transpondern und Schächten im Umkreis. Danach folgen Einzug und
 * Verlust der Feuerwehrschließung, die Gebühren, die Denkmalbehörde mit Steuerbescheinigung und der Bestand der
 * Wohnungsbaugesellschaft. Eine Gestaltungssatzung mit Regeln zu Türen oder Toren wurde nicht gefunden. Der
 * Lieferant der Feuerwehrschließung fehlt bewusst (R12).
 */

import type { StadtHub } from '../typen';

export const SALZGITTER: StadtHub = {
  slug: 'salzgitter',
  gemeindeschluessel: '03102000',
  stand: '2026-12-13',
  titel: 'Zwei gleiche Schlüssel im Depot, nur passive Transponder, Feuerwehrschließung über die Feuerwehr: so regelt es Salzgitter',
  kurzantwort:
    'In Salzgitter gehören ins Feuerwehrschlüsseldepot mindestens zwei Objektschlüssel mit gleicher Berechtigung, und Transponder im Depot müssen ohne Batterie arbeiten. Schließanlagen und Zylinder entstehen in {werkstatt} und gehen per Paket nach Salzgitter; Objektschlüssel einer Anlage fertigen wir nur gegen ihre Sicherungskarte.',
  informationsgewinn: [
    'Dass im Salzgitter Depot zwei getrennte Objektschlüssel in zwei überwachten Zylindern mit derselben Berechtigung liegen müssen.',
    'Dass ab mehr als drei Objektschlüsseln ein Feuerwehr-Schlüsselschrank nötig ist.',
    'Dass nur passive Transponder ohne Batterie zulässig sind.',
    'Dass im Umkreis von einem Meter um das Depot kein Schacht liegen darf, in den ein Schlüssel fällt.',
    'Dass die Feuerwehr ihre Schlösser bei Aufgabe einzieht und bei Verlust alle Schließungen auf Kosten des Verursachers tauschen kann.',
    'Was ein Fehlalarm eines Löschzugs nach der Gebührensatzung kostet.',
    'Dass die Steuerbescheinigung für ein Denkmal eine vorab erteilte Genehmigung voraussetzt und mindestens 100 Euro kostet.',
    'Wie viele Wohnungswechsel die Wohnungsbaugesellschaft 2024 hatte und dass sie in Fahrradgaragen investiert.',
  ],
  kopfzeichnung: null,
  umland: { radiusKm: 30, mindestEinwohner: 50_000 },
  abschnitte: [
    {
      id: 'depot-salzgitter',
      titel: 'Zwei gleiche Objektschlüssel, nur passive Transponder, kein Schacht in der Nähe: das Depot in Salzgitter',
      lead: 'Die Technischen Anschlussbedingungen für Brandmeldeanlagen gibt der Fachdienst Feuerwehr der Stadt heraus, Stand Dezember 2022. Ein Depot der Klasse 3 gehört danach grundsätzlich zu jeder Brandmeldeanlage.',
      teile: [
        {
          art: 'regeln',
          hinweis: 'Technische Anschlussbedingungen für Brandmeldeanlagen in der Stadt Salzgitter, Stand Dezember 2022.',
          regeln: [
            {
              fundstelle: 'Abschnitt 2.2',
              geltung: 'Objektschlüssel',
              text: 'Im Depot liegen mindestens zwei getrennte Objektschlüssel in zwei überwachten Zylindern, beide mit derselben Zugangsberechtigung. Je überwachtem Steckplatz sind höchstens drei weitere Objektschlüssel zulässig.',
              belege: ['sz-tab'],
            },
            {
              fundstelle: 'Abschnitt 2.2',
              geltung: 'Schlüsselschrank',
              text: 'Werden mehr als drei Objektschlüssel gebraucht, ist ein Feuerwehr-Schlüsselschrank zu installieren.',
              belege: ['sz-tab'],
            },
            {
              fundstelle: 'Abschnitt 2.2',
              geltung: 'Transponder',
              text: 'Bei elektronischen Schließsystemen sind grundsätzlich nur passive Transponder ohne Batterie zulässig.',
              belege: ['sz-tab'],
            },
            {
              fundstelle: 'Abschnitt 2.2',
              geltung: 'Anhänger und Protokoll',
              text: 'Jeder Schlüssel bekommt einen Anhänger mit Kennzeichnung. Über die hinterlegten Schlüssel führt die Feuerwehr ein Schlüsselprotokoll.',
              belege: ['sz-tab'],
            },
            {
              fundstelle: 'Abschnitt 2.2',
              geltung: 'Änderung der Anlage',
              text: 'Dass die hinterlegten Schlüssel und Transponder aktuell sind und schließen, muss der Betreiber sicherstellen. Jede Veränderung an der Schließanlage meldet er der Feuerwehr unverzüglich.',
              belege: ['sz-tab'],
            },
            {
              fundstelle: 'Abschnitt 2.2',
              geltung: 'Umfeld',
              text: 'Im Umkreis von mindestens einem Meter um das Depot darf kein Kanal- oder Lichtschacht liegen, in den ein Schlüssel fallen könnte.',
              belege: ['sz-tab'],
            },
            {
              fundstelle: 'Abschnitt 2.1',
              geltung: 'Tor und Schranke',
              text: 'Ist das Objekt wegen einer Einfriedung nur durch Tor oder Schranke erreichbar, braucht auch dieser Weg einen gewaltfreien Zugang. Als Beispiel nennt die Feuerwehr einen Torschlüssel in einem Depot der Klasse 1.',
              belege: ['sz-tab'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Fürs Depot brauchen Sie also mindestens zwei Schlüssel mit derselben Schließberechtigung und für ein Tor oft einen eigenen. Für das Depot kommen nur passive Transponder infrage.',
        },
      ],
    },
    {
      id: 'schliessung-salzgitter',
      titel: 'Schlösser nur über die Feuerwehr, Einzug bei Aufgabe, Tausch auf Kosten des Verursachers: die Feuerwehrschließung',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Umstellschloss, Freischaltelement und Profilhalbzylinder der Feuerwehrschließung gibt es nur mit Freigabebescheinigung der Feuerwehr, und nur bei einem einzigen Lieferanten.',
              belege: ['sz-tab'],
            },
            {
              text: 'Geliefert werden die Schlösser an die Feuerwehr, die sie bei der Aufschaltung aushändigt. Einbauen muss sie der Errichter der Anlage.',
              belege: ['sz-tab'],
            },
            {
              text: 'Das Freischaltelement sitzt im Handbereich bis 1,80 m Höhe. Es darf keine Brandfallsteuerung wie Rauchabzug, Lüftung oder Aufzüge auslösen.',
              belege: ['sz-tab'],
            },
            {
              text: 'Wird ein Depot aufgegeben, auch nur zeitweise, erhält allein der Betreiber oder sein benannter Vertreter die Objektschlüssel zurück.',
              belege: ['sz-tab'],
            },
            {
              text: 'Schlösser und Zylinder der Feuerwehr, die nicht mehr gebraucht werden, zieht die Feuerwehr ein. Gehen sie verloren, behält sie sich den Austausch sämtlicher Schließungen auf Kosten des Verursachers vor.',
              belege: ['sz-tab'],
            },
            {
              text: 'Änderungen oder Erweiterungen der Brandmeldeanlage meldet der Betreiber spätestens vier Wochen vorher.',
              belege: ['sz-tab'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Schlösser und Halbzylinder der Feuerwehr bekommen Sie in Salzgitter nur auf diesem Weg, wir liefern sie nicht. Unser Teil sind die Objektschlüssel Ihrer eigenen Anlage, die im Depot liegen.',
        },
      ],
    },
    {
      id: 'kosten-salzgitter',
      titel: 'Abnahme, Depotprüfung, Schlüsseltausch: was die Feuerwehr Salzgitter berechnet',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Die Aufschaltungsabnahme, die Überprüfung des Depots, ein Schlüsseltausch und Wiederholungsabnahmen nach Mängeln kosten Gebühren nach der Satzung der Stadt.',
              belege: ['sz-tab'],
            },
            {
              text: 'Kosten aus Falschalarmen stellt die Stadt dem Betreiber grundsätzlich in Rechnung, auch wenn Dritte den Alarm ausgelöst haben.',
              belege: ['sz-tab'],
            },
          ],
        },
        {
          art: 'tabelle',
          titel: 'Ausgewählte Posten der Gebührensatzung der Feuerwehr',
          spalten: ['Tarifstelle', 'Leistung', 'Euro'],
          zeilen: [
            { zellen: ['1.1', 'Je Einsatzkraft der Berufsfeuerwehr, Laufbahngruppe 1, je Stunde', '70'], belege: ['sz-gebuehr'] },
            { zellen: ['6.1', 'Fehlalarmierung eines Löschzugs durch eine Brandmeldeanlage, pauschal', '992'], belege: ['sz-gebuehr'] },
          ],
          fussnote:
            'Nicht amtliche Lesefassung, Ratsbeschluss vom 30.10.2024, in Kraft seit 01.01.2025. Eine eigene Tarifstelle für Depotprüfung oder Schlüsseltausch enthält sie nicht.',
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Rat: Legen Sie den Schlüsseltausch im Depot auf denselben Termin wie den Zylindertausch Ihrer Anlage. Jeder Einsatz der Feuerwehr dafür kostet nach der Satzung.',
        },
      ],
    },
    {
      id: 'denkmal-salzgitter',
      titel: 'Genehmigung vor dem Umbau, Unterlagen doppelt, Steuervorteil nur mit Genehmigung: Denkmalschutz in Salzgitter',
      lead: 'Denkmalrechtliche Genehmigungen erteilt in Salzgitter die Stadt selbst, im Fachdienst Stadtplanung, Umwelt, Bauordnung und Denkmalschutz. Eingetragen werden die Denkmale vom Niedersächsischen Landesamt für Denkmalpflege.',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Wer ein denkmalgeschütztes Gebäude umbaut oder renoviert, braucht in jedem Fall eine denkmalrechtliche Genehmigung, unter Umständen auch eine Baugenehmigung.',
              belege: ['sz-denkmal'],
            },
            {
              text: 'Die Behörde rät, vor dem Antrag frühzeitig Kontakt aufzunehmen und die Maßnahme gemeinsam zu besprechen.',
              belege: ['sz-denkmal'],
            },
            {
              text: 'Der Antrag geht schriftlich in zweifacher Ausfertigung ein. Dazu gehören Formular, Lageplan, Baubeschreibung, Bauzeichnungen, Detailzeichnungen und Fotos des Bestands.',
              belege: ['sz-denkmal'],
            },
            {
              text: 'Steuerlich absetzbar sind Arbeiten am Denkmal nur mit gültiger denkmalrechtlicher Genehmigung. Die Bescheinigung dafür kostet mindestens 100 Euro.',
              belege: ['sz-denkmal'],
            },
            {
              text: 'Ob ein Gebäude unter Denkmalschutz steht, beantwortet die Behörde auf Anfrage.',
              belege: ['sz-denkmal'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Wer an einem Denkmal Haustür, Schloss und Beschlag erneuert, sollte die Genehmigung vor dem Auftrag haben. Sonst fehlt später auch die Grundlage für die Steuerbescheinigung.',
        },
      ],
    },
    {
      id: 'bestand-salzgitter',
      titel: 'Fast fünfhundert Wohnungswechsel im Jahr: die Wohnungsbaugesellschaft Salzgitter 2024',
      lead: 'Die Stadt hält 39,35 Prozent der Anteile und 61,1 Prozent der Stimmen an der Wohnungsbaugesellschaft mbH Salzgitter. Die folgenden Werte für 2024 stehen im Abschnitt 3.3 des städtischen Berichts über die Beteiligungen.',
      teile: [
        {
          art: 'zahlen',
          eintraege: [
            {
              art: 'wohnungswechsel',
              zahl: '484',
              einheit: 'Wohnungswechsel 2024, nach 504 im Vorjahr',
              text: 'Gemessen am Bestand wechselte damit knapp jede zehnte Wohnung den Mieter, die Quote lag bei 9,7 nach 10,1 Prozent.',
              belege: ['sz-bb'],
              folge: 'Fehlt nach einem Auszug ein Schlüssel einer Anlage, fertigen wir Ersatz nur gegen die Sicherungskarte, die beim Eigentümer liegt.',
            },
            {
              art: 'investitionen',
              zahl: '11.481',
              einheit: 'Tausend Euro für Unterhalt und Verbesserung 2024, nach 11.355 Tausend Euro im Vorjahr',
              text: 'Schwerpunkte waren Balkone, Treppenhausrenovierungen und barrierearme Terrassen, dazu Fahrradgaragen und Balkonkraftwerke.',
              belege: ['sz-bb'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Rat: Bekommt Ihr Haus eine neue Fahrradgarage, nehmen Sie deren Zylinder gleich in die Schließanlage auf. Dann öffnet der Hausschlüssel auch die Garage, und kein Extraschlüssel geht verloren.',
        },
      ],
    },
    {
      id: 'stellen-salzgitter',
      titel: 'Wer in Salzgitter Depot, Schließung und Denkmal bearbeitet',
      teile: [
        {
          art: 'zustaendigkeiten',
          titel: 'Stellen in Salzgitter',
          eintraege: [
            {
              thema: 'Depot, Feuerwehrschließung und Aufschaltung',
              stelle: 'Fachdienst Feuerwehr, Fachgebiet Vorbeugende Gefahrenabwehr',
              hinweis: 'Stimmt den Montageort des Depots ab und stellt die Freigabebescheinigung aus.',
              belege: ['sz-tab'],
            },
            {
              thema: 'Denkmalrechtliche Genehmigung und Denkmalstatus',
              stelle: 'Fachdienst Stadtplanung, Umwelt, Bauordnung und Denkmalschutz',
              hinweis: 'Berät vor dem Antrag und bescheinigt genehmigte Arbeiten für die Steuer.',
              belege: ['sz-denkmal'],
            },
            {
              thema: 'Eintragung als Denkmal',
              stelle: 'Niedersächsisches Landesamt für Denkmalpflege',
              hinweis: 'Trägt Bau-, Boden- und Naturdenkmale ein.',
              belege: ['sz-denkmal'],
            },
          ],
        },
      ],
    },
    {
      id: 'auftrag-salzgitter',
      titel: 'Bestellen für Salzgitter: zwei gleiche Objektschlüssel fürs Depot, Torschlüssel, Zylinder für die Fahrradgarage',
      lead: 'Auch die Objektschlüssel fürs Depot fertigen wir nur gegen die Sicherungskarte der Anlage. Schlösser der Feuerwehrschließung laufen allein über Freigabe und Lieferung an die Feuerwehr.',
      teile: [{ art: 'wege' }, { art: 'ablauf' }],
    },
    {
      id: 'versand-salzgitter',
      titel: 'Versand nach Salzgitter: Zylinder und Schlüssel als Paket',
      teile: [{ art: 'versandarten' }, { art: 'werkstatt' }],
    },
  ],
  belege: [
    {
      id: 'sz-tab',
      titel: 'Technische Anschlussbedingungen für Brandmeldeanlagen in der Stadt Salzgitter',
      herausgeber: 'Stadt Salzgitter, Fachdienst Feuerwehr, Vorbeugende Gefahrenabwehr',
      url: 'https://www.salzgitter.de/feuerwehr/medien/downloads/Anschlussbedingungen_BMA_2022.pdf',
      stand: 'Stand Dezember 2022',
      abgerufen: '2026-12-13',
      art: 'richtlinie',
      gebiet: 'Stadt Salzgitter',
    },
    {
      id: 'sz-gebuehr',
      titel: 'Satzung über die Erhebung von Gebühren für Dienst- und Sachleistungen der Feuerwehr der Stadt Salzgitter, nicht amtliche Lesefassung',
      herausgeber: 'Stadt Salzgitter',
      url: 'https://preview.salzgitter.de/rathaus/downloads/or-rso/Nicht-amtliche-Lesefassung-010125.pdf',
      stand: 'Ratsbeschluss 30.10.2024, in Kraft seit 01.01.2025',
      abgerufen: '2026-12-13',
      art: 'dokument',
      gebiet: 'Stadt Salzgitter',
    },
    {
      id: 'sz-denkmal',
      titel: 'Denkmalschutz',
      herausgeber: 'Stadt Salzgitter, Untere Denkmalschutzbehörde',
      url: 'https://www.salzgitter.de/leben/bauordnung-denkmalschutz/denkmalschutz/denkmalschutz',
      abgerufen: '2026-12-13',
      art: 'seite',
      gebiet: 'Stadt Salzgitter',
    },
    {
      id: 'sz-bb',
      titel: 'Beteiligungsbericht 2024 der Stadt Salzgitter, Abschnitt Wohnungsbaugesellschaft mbH Salzgitter',
      herausgeber: 'Stadt Salzgitter',
      url: 'https://www.salzgitter.de/rathaus/downloads/Beteiligungsbericht-2024.pdf',
      stand: 'Berichtsjahr 2024, Abschnitt 3.3',
      abgerufen: '2026-12-13',
      art: 'dokument',
      gebiet: 'Stadt Salzgitter',
    },
  ],
};
