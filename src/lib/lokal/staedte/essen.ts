/*
 * Hub Essen (Welle 3 des Auftrags „Lokal“). Jede Aussage ist an der genannten Quelle nachgelesen (Abruf 12.12.2026);
 * Rechercheprotokoll in _werkstatt/lokal/protokolle/recherche-essen.md. `{werkstatt}` setzt die Seite aus den
 * Einstellungen ein.
 *
 * Gliederung für Essen: Die Feuerwehr Essen beschreibt ihre Schließung auf eigenen Seiten statt in einem Merkblatt. Darum
 * zuerst die drei Schließgruppen, dann der Berechtigungsschein als Bestellweg, dann Zufahrten ohne Brandmeldeanlage und
 * die Fristen der Aufschaltung. Danach die denkmalrechtliche Erlaubnis mit dem Welterbe Zollverein und zuletzt der Bestand
 * der größten Vermieterin und der Hochschule. Die Technischen Anschaltbedingungen selbst waren nicht lesbar und werden
 * nicht wiedergegeben. Keine Umlandzeichnung.
 */

import type { StadtHub } from '../typen';

export const ESSEN: StadtHub = {
  slug: 'essen',
  gemeindeschluessel: '05113000',
  stand: '2026-12-12',
  titel: 'Schließanlagen für Essen: Berechtigungsschein, Feuerwehrzufahrt und Denkmal',
  kurzantwort:
    'In Essen bestellen Betreiber die Zylinder der Feuerwehrschließung mit einem Berechtigungsschein, den die Brandmeldetechnik der Feuerwehr freigibt, und an baurechtlich geforderten Zufahrten genügt auch ein Verschluss nach DIN 3223. Ihre eigene Schließanlage schicken wir als Paket aus unserer Werkstatt in {werkstatt}; Feuerwehrzylinder gibt es nur über die Feuerwehr.',
  informationsgewinn: [
    'Welche drei Schließgruppen die Feuerwehr Essen ausgibt und in welchen Bauteilen sie sitzen.',
    'Was auf dem Berechtigungsschein stehen muss, warum vor dem Versand bezahlt wird und was mit ausgebauten Feuerwehrzylindern geschieht.',
    'Was an Toren, Schranken und Sperrpfosten einer Feuerwehrzufahrt ohne Brandmeldeanlage gilt und wann ein Schlüsseltresor außen in Frage kommt.',
    'Wie früh die Unterlagen für die Aufschaltung einer Brandmeldeanlage bei der Feuerwehr Essen liegen müssen, auch beim Betreiberwechsel.',
    'Wofür die Essener Denkmalbehörde eine Erlaubnis verlangt und wer die Gebäude auf dem Welterbe Zollverein erhält und betreibt.',
    'Wie groß der Bestand der Allbau ist, wie oft dort Mieter wechseln und wie viele Studierende die Universität Duisburg-Essen zählt.',
  ],
  kopfzeichnung: null,
  umland: {
    radiusKm: 25,
    mindestEinwohner: 50_000,
  },
  abschnitte: [
    {
      id: 'schliessgruppen-essen',
      titel: 'Drei Schließgruppen der Feuerwehr Essen',
      lead: 'Wer eine Brandmeldeanlage betreibt, muss der Feuerwehr gewaltfreien Zugang auf das Gelände und in die Gebäude sichern. In Essen geschieht das mit einer eigenen Feuerwehrschließung und Schlüsseldepots.',
      teile: [
        {
          art: 'tabelle',
          titel: 'Schließgruppen nach Angabe der Feuerwehr Essen',
          spalten: ['Schließgruppe', 'Wo sie eingebaut wird'],
          zeilen: [
            {
              zellen: ['FSD 3', 'nur im Feuerwehr-Schlüsseldepot der Schutzklasse 3'],
              belege: ['e-fw-schliesssysteme'],
            },
            {
              zellen: ['FSD 1', 'in Freischaltelementen, Türen, Toren an Feuerwehrzufahrten, Schranken und Schlüsselschaltern'],
              belege: ['e-fw-schliesssysteme'],
            },
            {
              zellen: ['FBF', 'in Feuerwehrbedienfeldern und im Feuerwehr-Informations- und Bediensystem'],
              belege: ['e-fw-schliesssysteme'],
            },
          ],
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Die Feuerwehrzylinder baut der Betreiber gemeinsam mit der Feuerwehr ein. Dafür meldet er sich selbst bei der Brandmeldetechnik, sobald die Zylinder da sind.',
              belege: ['e-fw-schliesssysteme'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Ein Gebäude mit Brandmeldeanlage hat damit zwei Schließungen nebeneinander. Die der Feuerwehr sitzt in Depot, Freischaltelement, Bedienfeld und an den Zugängen, die sie festlegt, die eigene an den übrigen Türen. Die Schlüssel Ihrer Anlage, die im Depot liegen, planen Sie im Schließplan als eigene Position ein.',
        },
      ],
    },
    {
      id: 'berechtigungsschein-essen',
      titel: 'Der Berechtigungsschein: so kommen Feuerwehrzylinder nach Essen',
      lead: 'Verbindlich bestellt werden Feuerwehrzylinder in Essen nur mit einem Berechtigungsschein, den die Feuerwehr stempelt und freigibt.',
      teile: [
        {
          art: 'schritte',
          titel: 'Bestellung nach der Seite der Feuerwehr Essen',
          schritte: [
            {
              titel: 'Bauteil und Schließgruppe benennen',
              text: 'Sie geben an, um welches Tor, welche Schranke oder Tür es geht. Das steht oft schon in der Stellungnahme der Feuerwehr. Bei einer Brandmeldeanlage nennen Sie die passende Schließgruppe.',
              belege: ['e-fw-schliesssysteme'],
            },
            {
              titel: 'Zylindertyp und Maße eintragen',
              text: 'Auf den Schein gehören verbindlich der Typ, also Profilhalbzylinder oder Profildoppelzylinder, und die Maße in Millimetern. Dazu kommen Rechnungsanschrift, Lieferadresse und ein Kontakt für Rückfragen.',
              belege: ['e-fw-schliesssysteme'],
            },
            {
              titel: 'Freigabe abwarten',
              text: 'Den ausgefüllten Schein senden Sie digital an die Brandmeldetechnik der Feuerwehr. Dort wird er gestempelt, freigegeben und an Sie zurückgeschickt.',
              belege: ['e-fw-schliesssysteme', 'e-fw-brandmeldetechnik'],
            },
            {
              titel: 'Bei der Fachfirma kaufen',
              text: 'Welche Fachfirma liefert, steht auf dem aktuellen Schein. Die Rechnung zahlen Sie vorab, danach kommen die Zylinder per Post an die Lieferadresse. Die Preise stehen im Anhang der Technischen Anschaltbedingungen.',
              belege: ['e-fw-schliesssysteme'],
            },
            {
              titel: 'Einbau und Rückgabe',
              text: 'Am Tag der Abnahme stellen Sie die Zylinder bereit. Unverbaute Feuerwehrzylinder dürfen nicht bei Privatpersonen bleiben, und ausgebaute gehen an die Feuerwehr zurück.',
              belege: ['e-fw-schliesssysteme', 'e-fw-brandmeldetechnik'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Rat: Messen Sie vor dem Eintragen nach. Ein Profildoppelzylinder hat zwei Maße, außen und innen, jeweils von der Mitte der Befestigungsschraube bis zur Stirnseite, ein Profilhalbzylinder hat eines. Den Feuerwehrzylinder selbst liefern wir nicht.',
        },
      ],
    },
    {
      id: 'feuerwehrzufahrt-essen',
      titel: 'Tor, Schranke, Sperrpfosten: Feuerwehrzufahrt ohne Brandmeldeanlage',
      lead: 'Auch ohne Brandmeldeanlage kann die Bauaufsicht verlangen, dass die Feuerwehr gewaltfrei auf ein Grundstück kommt.',
      teile: [
        {
          art: 'regeln',
          regeln: [
            {
              fundstelle: 'Feuerwehr Essen, Feuerwehrschließsysteme, Abschnitt 2',
              geltung: 'baurechtlich geforderte Zufahrten und Zugänge',
              text: 'Tore, Schranken, Türen und Sperrpfosten bekommen einen Verschluss nach DIN 3223, etwa einen Dreikant, oder eine Feuerwehrüberschließung. Der Feuerwehrzylinder dafür ist aus der Schließgruppe FSD 1.',
              belege: ['e-fw-schliesssysteme'],
            },
            {
              fundstelle: 'Feuerwehr Essen, Feuerwehrschließsysteme, Abschnitt 2',
              geltung: 'Sonderlösung',
              text: 'Nur nach zusätzlicher Absprache und im Einzelfall darf der Schlüssel außen am Zugang in einem gekennzeichneten Tresor der Schließgruppe FSD 1 liegen.',
              belege: ['e-fw-schliesssysteme'],
            },
          ],
          hinweis: 'Zusammengefasst nach der Seite der Feuerwehr Essen. Maßgeblich ist die Stellungnahme der Feuerwehr zu Ihrem Vorhaben.',
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Mit einem Verschluss nach DIN 3223 entfällt der Feuerwehrzylinder samt Berechtigungsschein. Wählen Sie die Feuerwehrüberschließung, klären Sie vor der Bestellung, welches Schloss im Tor sitzt und welchen Zylinder es aufnimmt, denn Typ und Maß stehen verbindlich auf dem Schein.',
        },
      ],
    },
    {
      id: 'aufschaltung-essen',
      titel: 'Aufschaltung und Betreiberwechsel: acht bis zwölf Wochen Vorlauf',
      lead: 'Für die Aufschaltung oder Übernahme einer Brandmeldeanlage verlangt die Feuerwehr Essen eine Reihe von Formularen.',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Anträge und Formulare für Aufschaltung und Übernahme sind acht bis zwölf Wochen vor dem gewünschten Termin digital einzureichen. Das gilt auch, wenn der Betreiber wechselt. Zu den Unterlagen gehört eine Vereinbarung zum Schlüsseldepot.',
              belege: ['e-fw-brandmeldetechnik'],
            },
            {
              text: 'Bei einer neuen Aufschaltung und bei jeder Änderung einer bestehenden Anlage liegt der Feuerwehr vorher ein aktuelles Brandmelde- und Alarmierungskonzept vor.',
              belege: ['e-fw-brandmeldetechnik'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Übernehmen Sie eine Liegenschaft mit Brandmeldeanlage und wollen die eigene Schließanlage tauschen, planen Sie den Tausch in diese Frist. Den Wechsel der Schlüssel im Depot stimmen Sie dabei mit der Brandmeldetechnik der Feuerwehr ab.',
        },
      ],
    },
    {
      id: 'denkmal-zollverein-essen',
      titel: 'Erlaubnis am Baudenkmal und Gebäude auf Zollverein',
      lead: 'Als kreisfreie Stadt ist Essen selbst Untere Denkmalbehörde. Die Erlaubnispflicht gilt auch für Erneuerungen und für Arbeiten im Inneren.',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Für bauliche und gestalterische Veränderungen und für Erneuerungen an einem Baudenkmal oder in seiner näheren Umgebung holen Sie vorher eine denkmalrechtliche Erlaubnis ein. Die Stadt nennt als Beispiele den Fassadenanstrich, neue Fenster und Renovierungen im Inneren.',
              belege: ['e-baudenkmalpflege', 'e-denkmalschutz'],
            },
            {
              text: 'Der Antrag geht schriftlich mit allen Unterlagen an die Denkmalbehörde, formlos, mit dem Formular oder über das Serviceportal. Für Zuschüsse und Steuervorteile gilt: Die Maßnahme darf nicht vor der Förderzusage oder der Abstimmung beginnen.',
              belege: ['e-baudenkmalpflege'],
            },
            {
              text: 'Die Zeche Zollverein schloss am 23. Dezember 1986; erste Teile von Schacht XII kamen kurz vor der Schließung unter Denkmalschutz. 2001 folgten Kokerei und Gründerschachtanlage 1/2/8, und im selben Jahr nahm die UNESCO den Industriekomplex in die Welterbeliste auf.',
              belege: ['zv-basis-pi'],
            },
            {
              text: 'Die Gebäude auf dem rund 100 Hektar großen Gelände erhält und betreibt die Stiftung Zollverein. Museen, Ateliers und rund 60 junge Unternehmen nutzen die früheren Betriebsgebäude.',
              belege: ['zv-welterbe', 'zv-basis-pi'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Eine neue Haustür oder ein anderer Beschlag am Denkmal fällt nach unserem Verständnis unter die Erneuerungen, die die Stadt nennt. Fragen Sie die Denkmalbehörde, bevor Sie bestellen. Wer auf Zollverein mietet, stimmt Änderungen an Türen und Schlössern zuerst mit der Stiftung ab.',
        },
      ],
    },
    {
      id: 'bestand-essen',
      titel: 'Größte Vermieterin und Hochschule: Zahlen zu Essen',
      teile: [
        {
          art: 'zahlen',
          hinweis: 'Die Zahlen zeigen den Bestand der größten Vermieterin und die Größe der Hochschule, nicht unsere Aufträge.',
          eintraege: [
            {
              art: 'allbau-wohnungen',
              zahl: 'rund 17.400',
              einheit: 'Wohnungen der Allbau im Geschäftsjahr 2025',
              text: 'Damit ist die Allbau nach ihrem Lagebericht größte Vermieterin in Essen. Rund ein Viertel der Wohnungen ist öffentlich gefördert und belegungsgebunden.',
              belege: ['allbau-gb-2025'],
            },
            {
              art: 'allbau-fluktuation',
              zahl: '6,64 %',
              einheit: 'Fluktuation der Allbau-Wohnungen im Jahresdurchschnitt 2025',
              text: 'Im Jahr davor lag der Wert bei 6,7 Prozent.',
              belege: ['allbau-gb-2025'],
              folge: 'Bei 6,64 Prozent wechselt rechnerisch etwa jede fünfzehnte Allbau-Wohnung im Jahr die Mieter. Fehlt danach ein Schlüssel einer Schließanlage, tauschen Sie alle Zylinder, die er schließt, auch an Haus- und Kellertür, und vermerken ihn im Schließplan als verloren.',
            },
            {
              art: 'ude-studierende',
              zahl: '37.298',
              einheit: 'Studierende der Universität Duisburg-Essen am 31. Dezember 2025',
              text: 'Die Zahl gilt für beide Campus zusammen. Das Studierendenwerk Essen-Duisburg bietet in 19 Wohnheimen in Essen, Duisburg und Mülheim mehr als 2.000 Zimmer an, neun der Wohnheime liegen in Essen.',
              belege: ['ude-daten', 'stw-edu-standorte'],
            },
          ],
        },
      ],
    },
    {
      id: 'bestellung-aus-essen',
      titel: 'Eigene Zylinder und Schließanlage für Essen anfragen',
      lead: 'Ihre eigenen Zylinder neben dem Feuerwehrzylinder, eine Schließanlage für ein Mehrfamilienhaus oder Schlüssel nach Code bestellen Sie im Shop oder per vollständiger Anfrage.',
      teile: [{ art: 'wege' }, { art: 'ablauf' }],
    },
    {
      id: 'versand-essen',
      titel: 'Paket aus {werkstatt} nach Essen',
      teile: [{ art: 'versandarten' }, { art: 'werkstatt' }],
    },
  ],
  belege: [
    {
      id: 'e-fw-schliesssysteme',
      titel: 'Feuerwehrschließsysteme',
      herausgeber: 'Stadt Essen, Feuerwehr',
      url: 'https://www.essen.de/leben/sicherheit_und_ordnung/feuerwehr/schliesssysteme.de.html',
      abgerufen: '2026-12-12',
      art: 'seite',
    },
    {
      id: 'e-fw-brandmeldetechnik',
      titel: 'Formulare und Anträge zur Brandmeldetechnik',
      herausgeber: 'Stadt Essen, Feuerwehr',
      url: 'https://www.essen.de/leben/sicherheit_und_ordnung/feuerwehr/brandmeldetechnik.de.html',
      abgerufen: '2026-12-12',
      art: 'seite',
    },
    {
      id: 'e-baudenkmalpflege',
      titel: 'Baudenkmalpflege: denkmalrechtliche Erlaubnis und Förderung',
      herausgeber: 'Stadt Essen, Untere Denkmalbehörde',
      url: 'https://www.essen.de/leben/planen_bauen_und_wohnen/denkmalpflege/baudenkmalpflege.de.html',
      abgerufen: '2026-12-12',
      art: 'seite',
    },
    {
      id: 'e-denkmalschutz',
      titel: 'Denkmalschutz und Denkmalpflege',
      herausgeber: 'Stadt Essen',
      url: 'https://www.essen.de/leben/planen_bauen_und_wohnen/denkmalpflege/denkmalschutz__denkmalpflege.de.html',
      abgerufen: '2026-12-12',
      art: 'seite',
    },
    {
      id: 'zv-basis-pi',
      titel: 'Basis-Presseinformation: Das UNESCO-Welterbe Zollverein',
      herausgeber: 'Stiftung Zollverein',
      url: 'https://www.zollverein.de/app/uploads/2026/02/260110_UNESCO-Welterbe_Basis_PI_kurz_deutsch.pdf',
      stand: 'veröffentlicht 02/2026',
      abgerufen: '2026-12-12',
      art: 'dokument',
    },
    {
      id: 'zv-welterbe',
      titel: 'Welterbe Zollverein',
      herausgeber: 'Stiftung Zollverein',
      url: 'https://www.zollverein.de/ueber-zollverein/welterbe/',
      abgerufen: '2026-12-12',
      art: 'seite',
    },
    {
      id: 'allbau-gb-2025',
      titel: 'Geschäftsbericht 2025, Lagebericht',
      herausgeber: 'Allbau GmbH',
      url: 'https://www.allbau.de/fileadmin/user_upload/Download/Allbau_Geschaeftsbericht_2025.pdf',
      stand: 'Geschäftsjahr 2025',
      abgerufen: '2026-12-12',
      art: 'dokument',
    },
    {
      id: 'ude-daten',
      titel: 'Daten und Fakten',
      herausgeber: 'Universität Duisburg-Essen',
      url: 'https://www.uni-due.de/de/universitaet/ueberblick.php',
      stand: 'Stand 31.12.2025',
      abgerufen: '2026-12-12',
      art: 'statistik',
    },
    {
      id: 'stw-edu-standorte',
      titel: 'Wohnheime: Standorte',
      herausgeber: 'Studierendenwerk Essen-Duisburg',
      url: 'https://www.stw-edu.de/wohnen-internationales/wohnen/fuer-bewerberinnen/standorte/',
      abgerufen: '2026-12-12',
      art: 'seite',
    },
  ],
};
