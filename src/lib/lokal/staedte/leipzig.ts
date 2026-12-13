/*
 * Hub Leipzig (Welle 3 des Auftrags „Lokal“). Jede Aussage ist an der genannten Quelle nachgelesen (Abruf 12.12.2026);
 * Rechercheprotokoll in _werkstatt/lokal/protokolle/recherche-leipzig.md. `{werkstatt}` setzt die Seite aus den
 * Einstellungen ein.
 *
 * Gliederung für Leipzig: Die Stadt veröffentlicht ihre Vorgaben als nummerierte Brandschutzmerkblätter. Zuerst der Weg zur
 * „Schließung Leipzig“ und was sie an welchem Bauteil verlangt, dann die Tandemschließung an Toren, die die Branddirektion
 * dem Rohrdepot vorzieht, dann der Schließplan bei Brandmeldeanlage. Danach die Information Nr. 35 zu abgeschlossenen Haustüren,
 * die Erhaltungssatzungen und kurz das Verfahren am Kulturdenkmal. Kein Zahlenabschnitt (L-031). Keine Umlandzeichnung.
 */

import type { StadtHub } from '../typen';

export const LEIPZIG: StadtHub = {
  slug: 'leipzig',
  gemeindeschluessel: '14713000',
  stand: '2026-12-12',
  titel: 'Schließanlagen für Leipzig: Schließung Leipzig, Tandemtor und Haustür',
  kurzantwort:
    'In Leipzig kommt die Feuerwehrschließung nur über die Branddirektion, die sie auch einbaut, und an Toren zieht sie eine Tandemschließung mit zwei unabhängig schließenden Zylindern einem Rohrdepot vor. Den Zylinder Ihrer Anlage für ein solches Tor, Knaufzylinder für die Haustür und ganze Schließanlagen schicken wir aus {werkstatt} nach Leipzig.',
  informationsgewinn: [
    'Der Weg zur „Schließung Leipzig“: Freigabe per E-Mail, Bestellung beim Konzessionär, Lieferung an die Branddirektion, Einbau durch sie, Gebühren.',
    'Welche Bauteile nach der Richtlinie Nr. 2 welche Schließung bekommen, warum der Hilfsschlüssel im Depot nicht zur Generalschließung gehören darf und wann ein Schlüsselschrank nötig ist.',
    'Warum die Branddirektion an Toren eine Tandemschließung dem Rohrdepot vorzieht und was für elektrische Tore mit Schlüsselschalter gilt.',
    'Was die Leipziger Anschlussbedingungen für Schlüsselsätze, Hilfsmittel verdeckter Melder und Einbruchmeldeanlagen im Schließplan bedeuten.',
    'Welche drei Lösungen die Branddirektion für abgeschlossene Haustüren in Wohnhäusern nennt.',
    'Wann im Erhaltungsgebiet auch eine verfahrensfreie Fassadensanierung einen eigenen Antrag braucht und was ihm beiliegt.',
  ],
  kopfzeichnung: null,
  umland: {
    radiusKm: 30,
    mindestEinwohner: 40_000,
  },
  abschnitte: [
    {
      id: 'schliessung-leipzig',
      titel: 'Die „Schließung Leipzig“: Freigabe, Lieferung und Einbau',
      lead: 'Seit dem 1. November 2024 gilt die Richtlinie Nr. 2 der Branddirektion. Sie regelt, wie Eigentümer und Betreiber an die Feuerwehrschließung der Stadt kommen und wo sie sitzt.',
      teile: [
        {
          art: 'schritte',
          titel: 'Ablauf nach der Richtlinie Nr. 2',
          schritte: [
            {
              titel: 'Freigabe beantragen',
              text: 'Die Freigabe beantragen Sie formlos per E-Mail bei der Branddirektion. Sie nennt den Ort, Art und Anzahl der Schließungen und den Grund, etwa eine baurechtliche Forderung oder das Brandmeldekonzept (Ziffer 4.1).',
              belege: ['lz-bsm02'],
            },
            {
              titel: 'Beim Konzessionär abrufen',
              text: 'Nach der Freigabe rufen Sie die Bestellung bei dem Konzessionär ab, den die Richtlinie nennt (Ziffer 4.1).',
              belege: ['lz-bsm02'],
            },
            {
              titel: 'Lieferung an die Branddirektion',
              text: 'Geliefert wird ausschließlich an die Branddirektion. Dort bleiben die Schließungen bis zum Einbau und sind binnen fünf Jahren abzurufen (Ziffer 4.2 und 4.3).',
              belege: ['lz-bsm02'],
            },
            {
              titel: 'Einbau durch die Branddirektion',
              text: 'Angehörige der Branddirektion setzen die Schließung nach Terminabsprache vor Ort ein. Beratung, Einbau, Schlüsseltausch, Abnahme und Inbetriebnahme sind nach der Gebührensatzung der Feuerwehr gebührenpflichtig (Ziffer 4.2 und 8.1).',
              belege: ['lz-bsm02'],
            },
          ],
        },
        {
          art: 'tabelle',
          titel: 'Was die Richtlinie Nr. 2 je Bauteil vorgibt',
          spalten: ['Bauteil', 'Vorgabe'],
          zeilen: [
            {
              zellen: ['Feuerwehr-Schlüsseldepot Klasse 3', 'für Brandmelde- und Alarmierungsanlagen; je Überwachung derselbe Satz aus höchstens drei Schließmitteln mit Anhänger, plombiert von der Branddirektion; immer mit Freischaltelement (Ziffern 6.2.1, 6.2.2 und 6.2.6)'],
              belege: ['lz-bsm02'],
            },
            {
              zellen: ['Hilfsschlüssel der Überwachung', 'eigene Schließung je Überwachungskontakt, eindeutig rot markiert; die Generalschließung ist dafür nicht zulässig (Ziffer 6.2.3)'],
              belege: ['lz-bsm02'],
            },
            {
              zellen: ['Freischaltelement', 'Spezialzylinder des Konzessionärs, höchstens 1,8 m hoch, mit Vandalismusrosette (Ziffern 6.4.1 und 6.4.2)'],
              belege: ['lz-bsm02'],
            },
            {
              zellen: ['Feuerwehr-Schlüsselschrank', 'nötig, wenn mehr als drei Schließmittel hinterlegt werden, etwa bei Mietern mit eigenem Schließsystem; zwei Halbprofilzylinder der Schließung Leipzig (Ziffern 6.3.1 und 6.3.3)'],
              belege: ['lz-bsm02'],
            },
            {
              zellen: ['Bedienfeld, Anzeigetableau, Gebäudefunk-Bedienfeld', 'immer ein Halbzylinder (Ziffer 6.5.3)'],
              belege: ['lz-bsm02'],
            },
            {
              zellen: ['Zusätzliche Laufkartenkästen', 'Betreiberschließung, deren Schlüssel im Depot liegt (Ziffer 6.5.5)'],
              belege: ['lz-bsm02'],
            },
            {
              zellen: ['Rohrdepot (Depot der Klasse 1)', 'für Schließmittel von Toren und Schranken, mit Vandalismusrosette mit schwarzem „F“ (Ziffern 6.1.1 und 6.1.2)'],
              belege: ['lz-bsm02'],
            },
          ],
          fussnote: 'In eigenen Worten. Maßgeblich ist die Richtlinie Nr. 2 mit Stand 11/2024; sie ersetzt die Fassung vom 1. April 2022.',
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Zylinder der Schließung Leipzig kommen nur über die Branddirektion, wir liefern sie nicht. Aus Ihrer eigenen Anlage stammen dagegen die Zylinder zusätzlicher Laufkartenkästen und die Schlüssel im Depot. Den Hilfsschlüssel der Überwachung planen Sie mit einer eigenen Schließung, die nicht zur Generalschließung gehört.',
        },
      ],
    },
    {
      id: 'tandemschliessung-tor-leipzig',
      titel: 'Tor mit zwei Zylindern statt Rohrdepot',
      lead: 'Für Tore und Zufahrten nennt die Richtlinie Nr. 2 mehrere Wege. Eine Tandem- oder Doppelschließung ist einem Rohrdepot nach Ziffer 6.6.2 immer vorzuziehen.',
      teile: [
        {
          art: 'regeln',
          regeln: [
            {
              fundstelle: 'Richtlinie Nr. 2, Ziffer 6.6.1',
              geltung: 'Tore und Türen',
              text: 'Feuerwehr-Profilzylinder als Doppelprofil. Ein Halbzylinder nur, wenn die andere Seite dauerhaft zugänglich und blind geschlossen ist. Alternativ kann eine Dreikantschließung nach DIN 3223 genügen.',
              belege: ['lz-bsm02'],
            },
            {
              fundstelle: 'Richtlinie Nr. 2, Ziffer 6.6.2',
              geltung: 'Tandemschließung',
              text: 'Sie öffnet Nutzern und Feuerwehr gleichermaßen. Der Betreiber kann seine eigene Schließung selbst wechseln, und niemand muss ein Depot aufbrechen.',
              belege: ['lz-bsm02'],
            },
            {
              fundstelle: 'Richtlinie Nr. 2, Ziffer 6.6.2',
              geltung: 'Kennzeichnung und Schlüssel',
              text: 'Der Feuerwehrzylinder trägt ein rotes „F“ von etwa 1 mal 2 cm. Beide Schlüssel müssen sich in auf- und zugeschlossenem Zustand abziehen lassen, und jeder Zylinder muss sich unabhängig vom anderen schließen lassen. Bei Transponderschließung mit Drehknauf braucht das Schloss mindestens 45 mm Abstand zwischen den Zylindern, bevorzugt in senkrechter Bauweise.',
              belege: ['lz-bsm02'],
            },
            {
              fundstelle: 'Richtlinie Nr. 2, Ziffer 6.6.3',
              geltung: 'Elektrische Tore und Schranken',
              text: 'Sie können zusätzlich über einen Schlüsselschalter bedient werden, der als Feuerwehr-Schlüsselschalter gekennzeichnet ist, etwa mit Schild „F“. Auch bei Stromausfall oder Defekt muss der Zugang ohne Fachkenntnis möglich sein, eine Notentriegelung am Motor erreichbar und ohne Werkzeug bedienbar.',
              belege: ['lz-bsm02'],
            },
          ],
          hinweis: 'In eigenen Worten nach der Richtlinie Nr. 2 der Branddirektion Leipzig.',
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Bei der Tandemschließung sitzen am Tor zwei Zylinder: einer der Feuerwehr, einer Ihrer Anlage. Ihren Zylinder können Sie bei uns bestellen und bei Bedarf selbst tauschen. Prüfen Sie vorher, ob das Schloss des Tors zwei Zylinder aufnimmt, die jeder für sich schließen, und beide Schlüssel in jeder Stellung abziehen lässt.',
        },
      ],
    },
    {
      id: 'schliessplan-brandmeldeanlage-leipzig',
      titel: 'Schließplan bei Brandmeldeanlage: Schlüsselsätze, Melder, Einbruchschutz',
      lead: 'Die Anschlussbedingungen der Branddirektion, Richtlinie Nr. 5 mit Stand 11/2024, berühren die Schließanlage an mehreren Stellen.',
      teile: [
        {
          art: 'regeln',
          regeln: [
            {
              fundstelle: 'Richtlinie Nr. 5, Ziffer 3.7',
              geltung: 'Depot statt Schlüsselträger',
              text: 'Das Depot darf die persönliche Vorhaltung der Schlüssel ersetzen, wenn der Zugang zum Gebäude und die Erreichbarkeit des Betreibers jederzeit gesichert sind.',
              belege: ['lz-bsm05'],
            },
            {
              fundstelle: 'Richtlinie Nr. 5, Ziffer 4.2.1',
              geltung: 'Schlüsselsätze',
              text: 'Mindestens zwei komplette Schlüsselsätze für die Einsatzkräfte, im Depot jeder mit eigenem Überwachungskontakt. Die Branddirektion kann weitere verlangen.',
              belege: ['lz-bsm05'],
            },
            {
              fundstelle: 'Richtlinie Nr. 5, Ziffer 4.3',
              geltung: 'Verdeckte Melder',
              text: 'Revisionsöffnungen bekommen keine zusätzliche Schließung. Leitern und Bodenheber sind für die Feuerwehr allein zu sichern, etwa mit Feuerwehrschließung, separater Schließung oder einer eigenen Schließgruppe ohne Zugriff des technischen Personals.',
              belege: ['lz-bsm05'],
            },
            {
              fundstelle: 'Richtlinie Nr. 5, Ziffer 4.5',
              geltung: 'Einbruchmeldeanlage',
              text: 'Bei Feueralarm gibt die Einbruchmeldeanlage ihre Sperreinrichtungen frei, damit die Türen mechanisch und ohne Code zu öffnen sind. Ihr Alarm wird trotzdem weitergeleitet.',
              belege: ['lz-bsm05'],
            },
          ],
          hinweis: 'In eigenen Worten. Maßgeblich sind die Anschlussbedingungen der Branddirektion mit ihren Anlagen.',
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Für die Hilfsmittel verdeckter Melder lässt die Richtlinie Feuerwehrschließung, eine separate Schließung oder eine eigene Schließgruppe zu. Wählen Sie die Schließgruppe, legen Sie sie im Schließplan so an, dass Ihr technisches Personal sie nicht schließt. Für die Einsatzkräfte bestellen Sie zwei vollständige Schlüsselsätze mit, und eine Tür mit Sperrelement der Einbruchmeldeanlage muss im Brandfall mit dem Schlüssel aus dem Depot aufgehen.',
        },
      ],
    },
    {
      id: 'haustuer-wohnhaus-leipzig',
      titel: 'Abgeschlossene Haustür im Wohnhaus: drei Lösungen der Branddirektion',
      lead: 'Ob die Haustür eines Mehrfamilienhauses abgeschlossen werden darf, ist oft Streitpunkt. Die Branddirektion hat dazu eine eigene Information, Nr. 35.',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Viele Hausordnungen geben dem Einbruchschutz Vorrang. Dann ist der erste Rettungsweg nur mit Schlüssel benutzbar, die Flucht wird erschwert, und Feuerwehr und Rettungsdienst verlieren Zeit an der Tür. Einbrüche geschehen nach der Information vor allem tagsüber, wenn die Bewohner außer Haus sind.',
              belege: ['lz-bsm35'],
            },
          ],
        },
        {
          art: 'tabelle',
          titel: 'Lösungen nach Information Nr. 35',
          spalten: ['Lösung', 'Was sie leistet'],
          zeilen: [
            {
              zellen: ['Panikschloss', 'Die Haustür lässt sich jederzeit von innen öffnen.'],
              belege: ['lz-bsm35'],
            },
            {
              zellen: ['Panikschloss mit Selbstverriegelung', 'Öffnet wie ein Panikschloss und verriegelt sich zusätzlich von selbst.'],
              belege: ['lz-bsm35'],
            },
            {
              zellen: ['Drehknopf als Schlüsselersatz', 'Vor allem, wenn die Tür kein Panikschloss aufnehmen kann.'],
              belege: ['lz-bsm35'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Rat: Ein Knaufzylinder mit Drehknopf innen ist der kleinste der drei Eingriffe, weil nur der Zylinder getauscht wird. Außen kann er auf denselben Schlüssel schließen wie die übrigen Zylinder des Hauses. Klären Sie vorher mit Eigentümer oder Verwaltung, was die Hausordnung zum Abschließen sagt.',
        },
        {
          art: 'verweis',
          href: '/tuer-und-schliesstechnik/panik-und-fluchttuertechnik',
          text: 'Panik- und Fluchttürtechnik',
          erklaerung: 'Die Seite erklärt Panikschlösser. Was sie an Einbau vor Ort beschreibt, gibt es in Leipzig von uns nicht.',
        },
      ],
    },
    {
      id: 'erhaltungsgebiet-leipzig',
      titel: 'Erhaltungsgebiet: Antrag auch für die verfahrensfreie Fassade',
      lead: 'In Gebieten mit städtebaulicher Erhaltungssatzung prüft die Stadt, ob eine Änderung zu den Zielen der Satzung passt. Als Pilot für überarbeitete Satzungen gilt Plagwitz/Lindenau nördlich des Karl-Heine-Kanals.',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Die Satzung für Plagwitz/Lindenau nördlich des Karl-Heine-Kanals beschloss der Stadtrat am 20. September 2023. Rechtskräftig wurde sie mit der Bekanntmachung am 30. September 2023 im Elektronischen Amtsblatt Nr. 18/2023. Rückbau, Änderung, Nutzungsänderung und Errichtung baulicher Anlagen brauchen dort eine Genehmigung.',
              belege: ['lz-erhaltungssatzungen', 'lz-amtsblatt-18-2023'],
            },
            {
              text: 'Braucht ein Vorhaben eine Baugenehmigung, prüft die Stadt die Satzung im Bauantrag mit. Für verfahrensfreie Vorhaben, etwa eine Fassadensanierung, ist ein eigener Antrag nach § 173 Baugesetzbuch beim Amt für Bauordnung und Denkmalpflege zu stellen.',
              belege: ['lz-erhaltungssatzungen', 'lz-bauvorlagen'],
            },
            {
              text: 'Dem formlosen Antrag liegen eine Baubeschreibung mit Material- und Maßangaben und ein höchstens sechs Monate alter Auszug aus der Liegenschaftskarte bei. Dazu kommen ein Lageplan 1:500 und Bauzeichnungen, neue Bauteile rot, abzubrechende gelb, sowie Fotos des Bestands und Referenzbilder. Anzugeben sind auch die Herstellungs- oder Baukosten; juristische Personen legen Handelsregisterauszug und Nachweis der Unterschriftsbefugnis bei.',
              belege: ['lz-bauvorlagen'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Rat: Ob eine neue Haustür mit anderem Aussehen als Änderung der baulichen Anlage gilt, sagt die Satzung nicht ausdrücklich. Fragen Sie das Amt, bevor Sie eine solche Tür bestellen, und legen Sie ein Referenzbild bei, auf dem Form, Farbe und Material zu erkennen sind.',
        },
      ],
    },
    {
      id: 'kulturdenkmal-leipzig',
      titel: 'Kulturdenkmal in Leipzig: Anzeige oder Genehmigung',
      lead: 'Untere Denkmalschutzbehörde ist die Abteilung Denkmalpflege im Amt für Bauordnung und Denkmalpflege. Sie berät Eigentümer, Architekten und Handwerker.',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Für geringfügige Maßnahmen, etwa die Ausbesserung von Bauteilen, genügt eine schriftliche Anzeige. Instandsetzungen, Umgestaltungen und Änderungen des äußeren Erscheinungsbildes brauchen in der Regel eine denkmalschutzrechtliche Genehmigung. Ist das Vorhaben an eine Baugenehmigung gebunden, enthält diese die Zustimmung.',
              belege: ['lz-denkmal-genehmigung'],
            },
            {
              text: 'Anzeige und Antrag gehen schriftlich, formlos oder online über das Serviceportal Amt24. Die Gebühr für eine Genehmigung liegt nach dem Kostenverzeichnis des Landes zwischen 40 und 600 Euro.',
              belege: ['lz-denkmal-genehmigung'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Wer an einem Leipziger Kulturdenkmal Schloss und Beschlag erneuert, zeigt das vorher an oder beantragt die Genehmigung. Welche Form gilt, sagt die Abteilung Denkmalpflege; bestellen Sie den Beschlag erst, wenn ihre Antwort vorliegt.',
        },
      ],
    },
    {
      id: 'bestellung-aus-leipzig',
      titel: 'Ihre Bestellung aus Leipzig',
      lead: 'Zylinder für ein Tandemtor, einen Knaufzylinder oder eine ganze Anlage bestellen Sie im Shop oder per vollständiger Anfrage.',
      teile: [{ art: 'wege' }, { art: 'ablauf' }],
    },
    {
      id: 'versand-leipzig',
      titel: 'Zustellung nach Leipzig und unsere Werkstatt in {werkstatt}',
      teile: [{ art: 'versandarten' }, { art: 'werkstatt' }],
    },
  ],
  belege: [
    {
      id: 'lz-bsm02',
      titel: 'Richtlinie Nr. 2: Schließ- und Schlüsselsysteme mit der „Schließung Leipzig“',
      herausgeber: 'Stadt Leipzig, Branddirektion, Abteilung Vorbeugender Brand- und Gefahrenschutz',
      url: 'https://www.leipzig.de/fileadmin/mediendatenbank/leipzig-de/Stadt/02.3_Dez3_Umwelt_Ordnung_Sport/37_Branddirektion/Download/BSM_02_-_Schliessung_Leipzig__07-2011_.pdf',
      stand: 'Stand 11/2024, gültig ab 01.11.2024',
      abgerufen: '2026-12-12',
      art: 'dokument',
    },
    {
      id: 'lz-bsm05',
      titel: 'Richtlinie Nr. 5: Anschlussbedingungen für die Aufschaltung von Brandmeldeanlagen',
      herausgeber: 'Stadt Leipzig, Branddirektion, Abteilung Vorbeugender Brand- und Gefahrenschutz',
      url: 'https://www.leipzig.de/fileadmin/mediendatenbank/leipzig-de/Stadt/02.3_Dez3_Umwelt_Ordnung_Sport/37_Branddirektion/Download/BSM_05_-_Aufschaltbedingungen_mit_Anlagen.pdf',
      stand: 'Stand 11/2024',
      abgerufen: '2026-12-12',
      art: 'dokument',
    },
    {
      id: 'lz-bsm35',
      titel: 'Information Nr. 35: Verschlossene Hauseingangstüren in Wohnhäusern',
      herausgeber: 'Stadt Leipzig, Branddirektion, Abteilung Vorbeugender Brand- und Gefahrenschutz',
      url: 'https://www.leipzig.de/fileadmin/mediendatenbank/leipzig-de/Stadt/02.3_Dez3_Umwelt_Ordnung_Sport/37_Branddirektion/Download/BSM_35_-_Verschlossene_Hauseingangstueren__11-2011_.pdf',
      stand: 'Stand 11/2011',
      abgerufen: '2026-12-12',
      art: 'dokument',
    },
    {
      id: 'lz-erhaltungssatzungen',
      titel: 'Städtebauliche Erhaltungssatzungen',
      herausgeber: 'Stadt Leipzig',
      url: 'https://www.leipzig.de/bauen-und-wohnen/bauen/staedtebauliche-erhaltungssatzungen',
      abgerufen: '2026-12-12',
      art: 'seite',
    },
    {
      id: 'lz-amtsblatt-18-2023',
      titel: 'Satzung zur Erhaltung der städtebaulichen Eigenart des Gebietes Plagwitz/Lindenau nördlich des Karl-Heine-Kanals, Elektronisches Amtsblatt Nr. 18/2023',
      herausgeber: 'Stadt Leipzig',
      url: 'https://www.leipzig.de/fileadmin/mediendatenbank/leipzig-de/Stadt/01.1_Geschaeftsbereich_OBM/12_Ref_Kommunikation/E-Amtsblatt/2023/18_2023_E-Amtsblatt.pdf',
      stand: 'beschlossen 20.09.2023, bekannt gemacht 30.09.2023',
      abgerufen: '2026-12-12',
      art: 'satzung',
      gebiet: 'Erhaltungsgebiet Plagwitz/Lindenau, Leipzig',
    },
    {
      id: 'lz-bauvorlagen',
      titel: 'Notwendige Unterlagen für die Genehmigung in Gebieten mit einer städtebaulichen Erhaltungssatzung',
      herausgeber: 'Stadt Leipzig, Amt für Bauordnung und Denkmalpflege',
      url: 'https://www.leipzig.de/fileadmin/mediendatenbank/leipzig-de/Stadt/02.6_Dez6_Stadtentwicklung_Bau/63_Amt_fuer_Bauordnung_und_Denkmalpflege/Bauvorlagen/Bauvorlagen_Erhaltungsgebiet.pdf',
      abgerufen: '2026-12-12',
      art: 'dokument',
    },
    {
      id: 'lz-denkmal-genehmigung',
      titel: 'Denkmalschutzrechtliche Genehmigung und Zustimmung',
      herausgeber: 'Stadt Leipzig, Amt für Bauordnung und Denkmalpflege',
      url: 'https://www.leipzig.de/service-portal/dienstleistung/denkmalschutzrechtliche-genehmigung-und-zustimmung-5b8386712fb84',
      abgerufen: '2026-12-12',
      art: 'seite',
    },
  ],
};
