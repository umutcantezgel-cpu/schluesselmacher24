/*
 * Hub Dresden (Welle 3 des Auftrags „Lokal“). Jede Aussage ist an der genannten Quelle nachgelesen (Abruf 12.12.2026);
 * Rechercheprotokoll in _werkstatt/lokal/protokolle/recherche-dresden.md. `{werkstatt}` setzt die Seite aus den
 * Einstellungen ein.
 *
 * Gliederung für Dresden: Zuerst die Schließungen, die die Anschlussbedingungen von 2022 im Leitstellenbereich annehmen,
 * dann Schlüsselzahl, Depotklasse und Elektronik im Depot, dann der Ablauf mit Vereinbarung und Niederschrift, wenn sich
 * Schlüssel im Depot ändern. Danach das Denkmalverfahren der Stadt mit Antrag auf Papier und die acht
 * Denkmalschutzgebiete mit eigener Satzung. Kein Zahlenabschnitt (L-031). Keine Umlandzeichnung.
 */

import type { StadtHub } from '../typen';

export const DRESDEN: StadtHub = {
  slug: 'dresden',
  gemeindeschluessel: '14612000',
  stand: '2026-12-12',
  titel: 'Schließanlagen für Dresden: Feuerwehrschließung, Depot und Denkmalschutzgebiet',
  kurzantwort:
    'In Dresden legen die Anschlussbedingungen von 2022 fest, welche Schließungen die Feuerwehr an Depot und Freischaltelement annimmt, und jeder Schlüsseltausch im Depot kommt in eine Niederschrift. Zylinder, Schlüssel und Schließanlagen für Dresden schicken wir per Versand aus unserer Werkstatt in {werkstatt}.',
  informationsgewinn: [
    'Welche Schließungen die Anschlussbedingungen von 2022 für Depot, Freischaltelement, Bedienfeld, Zufahrten, Poller und Schranken vorsehen, mit Freigabe sechs Wochen vor der Aufschaltung und Bestandsschutz für alte Schlösser.',
    'Wie viele Schlüssel ins Dresdner Depot dürfen, warum ein Generalschlüssel nicht in ein FSD 1 gehört, wann Transponder oder Chipkarten zulässig sind und was der Versicherungshinweis der Vereinbarung bedeutet.',
    'Dass ein Tausch der hinterlegten Schlüssel nach der Dresdner Vereinbarung eine neue Niederschrift braucht und wie die Kündigung abläuft.',
    'Dass Dresden Anträge und Anzeigen zum Denkmalschutz nur auf Papier mit Originalunterschrift annimmt und wann eine Anzeige statt eines Antrags genügt.',
    'Die acht Dresdner Denkmalschutzgebiete mit ihren Satzungen und wann dort eine neue Haustür oder ein neuer Beschlag genehmigt werden muss.',
  ],
  kopfzeichnung: null,
  umland: {
    radiusKm: 30,
    mindestEinwohner: 40_000,
  },
  abschnitte: [
    {
      id: 'feuerwehrschliessung-dresden',
      titel: 'Feuerwehrschließung in Dresden: was die TAB von 2022 annimmt',
      lead: 'Seit dem 1. Juli 2022 gelten im Leitstellenbereich Dresden gemeinsame Anschlussbedingungen für Brandmeldeanlagen. Sie ersetzen die Dresdner Fassung von 2013 und legen fest, welche Schließungen die Feuerwehr annimmt.',
      teile: [
        {
          art: 'tabelle',
          titel: 'Schließungen nach den TAB im Leitstellenbereich Dresden',
          spalten: ['Bauteil', 'Schließung', 'Fundstelle'],
          zeilen: [
            {
              zellen: ['Feuerwehrschlüsseldepot FSD 3', 'Kruse-Umstellschloss', 'TAB 4.5, Seite 11'],
              belege: ['dd-tab-2022'],
            },
            {
              zellen: ['Feuerwehr-Anzeigetableau, Feuerwehrbedienfeld, gegebenenfalls Informationssystem, Schränke für Freischaltelement, Pläne oder Laufkarten', 'Profilhalbzylinder', 'TAB 4.5, Seite 11'],
              belege: ['dd-tab-2022'],
            },
            {
              zellen: ['Freischaltelement', 'bei Neuanlage oder Erneuerung Profilhalbzylinder; im Bestand darf die Abloy-Schließung mit Kruse-Rundzylinder bleiben', 'TAB 4.6, Seite 11'],
              belege: ['dd-tab-2022'],
            },
            {
              zellen: ['Feuerwehrzufahrten, Zugänge, Poller, Schranken, gesicherte Hilfsmittel wie Leitern', 'Schließung mit der Brandschutzdienststelle abstimmen', 'TAB 4.5, Seite 11'],
              belege: ['dd-tab-2022'],
            },
          ],
          fussnote: 'In eigenen Worten. Die TAB gelten gemeinsam für die Landeshauptstadt Dresden und die Landkreise Meißen und Sächsische Schweiz-Osterzgebirge.',
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Die Freigabe der Schließungen und des Profilzylinders im Freischaltelement ist mindestens sechs Wochen vor der Aufschaltung bei der Brandschutzdienststelle zu beantragen.',
              belege: ['dd-tab-2022'],
            },
            {
              text: 'Das Freischaltelement sitzt oberhalb des Depots, höchstens 3,0 m über der Verkehrsfläche. Liegt es im öffentlich zugänglichen Handbereich, bekommt es eine Abdeckung gegen Vandalismus, die dauerhaft mit einem „F“ gekennzeichnet ist, geätzt oder gelasert.',
              belege: ['dd-tab-2022'],
            },
            {
              text: 'Schon aufgeschaltete Anlagen sind binnen zwei Jahren an die geltenden Bedingungen anzupassen. Ausgenommen ist die Umrüstung des Depots und der Schließung am Freischaltelement (TAB 7.2, Seite 16).',
              belege: ['dd-tab-2022'],
            },
            {
              text: 'Das Freigabeformular der Stadt mit Stand 08/2013 führt die Profilzylinder für Nebenzugänge, Leiterhalterungen, Poller, Schranken und Absperrungen als Feuerwehrschließung Dresden 2. Die Freigabe kommt nur online per E-Mail, und bearbeitet wird nur ein vollständiger Antrag. Das Formular verweist noch auf die Anschlussbedingungen von 2013, die durch die TAB von 2022 ersetzt sind.',
              belege: ['dd-freigabe-schloesser', 'dd-tab-2022'],
            },
            {
              text: 'Beschaffung und Einbau der Schlösser zahlt der Betreiber. Das Schloss des Depots geht nach der Vereinbarung der Stadt unentgeltlich in das Eigentum der Feuerwehr über.',
              belege: ['dd-fsd-vereinbarung'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Die Zylinder der Feuerwehrschließung kommen nur über die Freigabe des Amts. Wir liefern sie nicht. Bei uns bestellen Sie die Zylinder Ihrer eigenen Schließanlage, auch die Objektschlüssel, die später im Depot liegen.',
        },
      ],
    },
    {
      id: 'depot-und-elektronik-dresden',
      titel: 'Generalschlüssel, Schlüsselzahl und Elektronik im Dresdner Depot',
      lead: 'Welche Schlüssel in welches Depot dürfen und wie viele, regeln die TAB und das Freigabeformular. Für eine Schließanlage entscheidet das, wo ihr Generalschlüssel liegen darf.',
      teile: [
        {
          art: 'regeln',
          regeln: [
            {
              fundstelle: 'TAB 4.4, Seite 10',
              geltung: 'Depot',
              text: 'Ein Depot der Klasse 3 nach DIN 14675 mit mindestens zweifacher Objektschlüsselüberwachung, höchstens drei Schlüssel je Überwachung, mit eingebauter Beleuchtung. Bei Neubau oder Erneuerung ist die spätere Umrüstung vom Umstellschloss auf ein Codeschloss nach VdS 2105 vorzusehen.',
              belege: ['dd-tab-2022'],
            },
            {
              fundstelle: 'Freigabeformular, Seite 2',
              geltung: 'Schlüsselsafe FSD 1',
              text: 'Nur für Einzelschlüssel mit Einzelschließungen. Generalschlüssel sind ausgeschlossen; sie gehören nach dem Formular in ein FSD 3.',
              belege: ['dd-freigabe-schloesser'],
            },
            {
              fundstelle: 'TAB 4.4, Seite 10',
              geltung: 'Einbruchmeldeanlage',
              text: 'Auch durch gesicherte Bereiche muss die Feuerwehr gewaltfrei hineinkommen. Eine Blockschließung kann dafür sorgen, dass die Feuerwehr mit dem Aufschließen der Tür die Einbruchmeldeanlage ausschaltet.',
              belege: ['dd-tab-2022'],
            },
            {
              fundstelle: 'TAB 4.4, Seite 11',
              geltung: 'Elektronische Schließsysteme',
              text: 'Mechanische Systeme sind vorzuziehen. Elektronische Systeme gelten nur netzredundant, Zugang per Code ist unzulässig. Chipkarten, digitale Schlüssel oder Transponder sind rechtzeitig schriftlich mit der Brandschutzdienststelle abzustimmen.',
              belege: ['dd-tab-2022'],
            },
            {
              fundstelle: 'TAB 6, Seite 15',
              geltung: 'Abnahme',
              text: 'Zur Abnahme liegen unter anderem die Feuerwehrschließung für Depot und Freischaltelement, die Profilhalbzylinder für Bedienfeld und Anzeigetableau sowie die Objektschlüssel für das Depot mit eindeutigem Schlüsselanhänger und Schlüsselplombe bereit.',
              belege: ['dd-tab-2022'],
            },
            {
              fundstelle: 'Vereinbarung, Punkt 13',
              geltung: 'Versicherung',
              text: 'Der Einbau eines Schlüsseldepots gilt als Gefahrenerhöhung, die dem Einbruchdiebstahlversicherer anzuzeigen ist. Liegen Schlüssel in einem Depot einer zu niedrigen Klasse, besteht nach dem Hinweis in der Vereinbarung kein Versicherungsschutz für einen Einbruch mit dem entwendeten Schlüssel.',
              belege: ['dd-fsd-vereinbarung'],
            },
          ],
          hinweis: 'In eigenen Worten. Maßgeblich sind die TAB, die Formulare des Amts und die Bedingungen Ihres Versicherers.',
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Ein Schlüssel, der mehrere Türen schließt, etwa ein General- oder Hauptschlüssel, ist kein Einzelschlüssel und gehört in ein FSD 3. Weil dort höchstens drei Schlüssel je Überwachung liegen, legen Sie vor der Bestellung fest, welche Schlüssel der Anlage ins Depot kommen. Wer Transponder oder Chipkarten plant, stimmt das vor der Bestellung schriftlich ab. Die Schlüssel für das Depot beschriften Sie vor der Abnahme so, dass jeder seinem Zweck eindeutig zugeordnet ist.',
        },
      ],
    },
    {
      id: 'niederschrift-schluesseltausch-dresden',
      titel: 'Schlüssel im Depot tauschen: Vereinbarung, Niederschrift, Kündigung',
      lead: 'Wer in einem Dresdner Objekt mit Depot die Schließanlage erneuert, tauscht auch die hinterlegten Schlüssel. Die Vereinbarung mit dem Amt regelt, wie das geht.',
      teile: [
        {
          art: 'schritte',
          titel: 'Ablauf nach der Dresdner Vereinbarung',
          schritte: [
            {
              titel: 'Vereinbarung schließen',
              text: 'Der Betreiber baut das Depot nach DIN 14675 mit den Schlössern der Feuerwehrschließung Dresden auf eigene Kosten ein, an einer Stelle, die er mit dem Amt festlegt.',
              belege: ['dd-fsd-vereinbarung'],
            },
            {
              titel: 'Schlüssel hinterlegen',
              text: 'Die Schlüssel kommen in Gegenwart des Betreibers und eines Vertreters des Amts ins Depot. Über Anzahl und Verwendungszweck entsteht eine Niederschrift, die beide gegenzeichnen. Jeder Schlüssel ist für seinen Zweck gekennzeichnet.',
              belege: ['dd-fsd-vereinbarung'],
            },
            {
              titel: 'Schlüssel ändern',
              text: 'Ändert sich später die Zahl der Schlüssel oder werden sie ausgetauscht, gilt dasselbe Verfahren mit neuer Niederschrift. Die Kosten für Änderungen der Feuerwehrschließung trägt der Betreiber, auch wenn die Feuerwehr sie veranlasst.',
              belege: ['dd-fsd-vereinbarung'],
            },
            {
              titel: 'Unser Rat: Depotschlüssel gleich mitbestellen',
              text: 'Bestellen Sie die Schlüssel für das Depot im selben Auftrag wie die neue Anlage. Den Termin für die Hinterlegung vereinbaren Sie mit dem Amt, bevor die alten Zylinder ausgebaut werden.',
            },
            {
              titel: 'Kündigen',
              text: 'Wer die Feuerwehrschließung außer Betrieb nimmt, kündigt schriftlich mit vier Wochen Vorlauf. Danach gibt das Amt die Schlüssel zurück, und der Betreiber gibt das Schloss des Depots zurück, das der Feuerwehr gehört.',
              belege: ['dd-fsd-vereinbarung'],
            },
          ],
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Nach vorheriger Absprache darf sich der Betreiber in angemessenen Abständen davon überzeugen, dass die Objektschlüssel im Depot liegen. Für die Anwesenheit des Schlüsselträgers der Feuerwehr fällt eine Gebühr an.',
              belege: ['dd-fsd-vereinbarung'],
            },
          ],
        },
      ],
    },
    {
      id: 'denkmal-dresden-papierform',
      titel: 'Kulturdenkmal in Dresden: Antrag auf Papier, Anzeige bei Reparaturen',
      lead: 'Für die Kulturdenkmale der Stadt ist das Amt für Kultur und Denkmalschutz die untere Denkmalschutzbehörde. Es nimmt Anträge und Anzeigen nur auf Papier an.',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Die Stadt nennt über 9000 erfasste Kulturdenkmale und Sachgesamtheiten sowie acht Denkmalschutzgebiete. Zum Stichtag 19. Juni 2015 standen genau 9315 Kulturdenkmale in der Denkmalliste. Ob ein Grundstück ein Kulturdenkmal trägt, zeigt der Themenstadtplan der Stadt.',
              belege: ['dd-denkmalschutz', 'dd-kulturdenkmale'],
            },
            {
              text: 'Anträge und Anzeigen sind im Original handschriftlich unterschrieben und auf Papier einzureichen. Anträge mit eingescannter Unterschrift berücksichtigt die Behörde nicht. Braucht ein Vorhaben keine Baugenehmigung, entscheidet die Denkmalschutzbehörde selbst.',
              belege: ['dd-denkmal-verfahren'],
            },
          ],
        },
        {
          art: 'regeln',
          regeln: [
            {
              fundstelle: '§ 12 Abs. 1 Satz 1 SächsDSchG',
              geltung: 'Genehmigung',
              text: 'Wer ein Kulturdenkmal instand setzt oder sein Erscheinungsbild oder seine Substanz verändert, braucht die Genehmigung der Denkmalschutzbehörde.',
              belege: ['sn-saechsdschg', 'dd-denkmal-verfahren'],
            },
            {
              fundstelle: '§ 12 Abs. 1 Satz 2 und 4 SächsDSchG',
              geltung: 'Anzeige',
              text: 'Geringfügige Vorhaben sind schriftlich anzuzeigen. Geringfügig ist die Beseitigung von Schäden und Mängeln an einzelnen Teilen, insbesondere die Ausbesserung nach Schädigung oder üblicher Abnutzung.',
              belege: ['sn-saechsdschg', 'dd-denkmal-verfahren'],
            },
            {
              fundstelle: '§ 13 Abs. 4 SächsDSchG',
              geltung: 'Frist',
              text: 'Entscheidet die Behörde nicht innerhalb von zwei Monaten nach Eingang des Antrags, gilt die Genehmigung als erteilt, es sei denn, sie setzt die Entscheidung aus. Eine Aussetzung ist höchstens für zwei Jahre möglich.',
              belege: ['sn-saechsdschg'],
            },
          ],
          hinweis: 'In eigenen Worten nach der Fassung auf REVOSax. Maßgeblich ist der Wortlaut des Gesetzes.',
        },
        {
          art: 'zwischentitel',
          text: 'Was dem Antrag beiliegt',
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Pflicht sind eine ausführliche Beschreibung der Maßnahme und aktuelle Fotos des Bauteils und des Gebäudes. Sind Sie nicht selbst Eigentümer, braucht es seine Unterschrift im Formular oder seine Vollmacht. Lageplan, Bauzeichnungen und Angebote der ausführenden Betriebe können Sie beilegen.',
              belege: ['dd-antrag-denkmal'],
            },
            {
              text: 'Die Beschreibung dient nach dem Formular auch als Grundlage für eine spätere Bescheinigung zur steuerlichen Abschreibung. Nicht vorher abgestimmte Maßnahmen haben darauf keinen Anspruch.',
              belege: ['dd-antrag-denkmal'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Rat: Ob der Tausch eines abgenutzten Schlosses an einer Denkmaltür nur anzuzeigen ist oder eine Genehmigung braucht, entscheidet die Behörde. Fragen Sie vorher nach. Fotos und Maße der Tür, die Sie für Antrag oder Anzeige ohnehin brauchen, helfen auch bei der Wahl des passenden Zylinders.',
        },
      ],
    },
    {
      id: 'denkmalschutzgebiete-dresden',
      titel: 'Acht Denkmalschutzgebiete: wann eine neue Haustür genehmigt werden muss',
      lead: 'Neben den einzelnen Kulturdenkmalen schützt Dresden acht Gebiete mit eigener Satzung nach § 21 des Sächsischen Denkmalschutzgesetzes. Dort zählt das äußere Bild der Häuser, auch wenn ein Haus selbst kein Kulturdenkmal ist.',
      teile: [
        {
          art: 'tabelle',
          titel: 'Denkmalschutzgebiete der Landeshauptstadt Dresden',
          spalten: ['Gebiet', 'Satzung vom'],
          zeilen: [
            {
              zellen: ['Blasewitz/Striesen-Nordost', '9. Mai 1996'],
              belege: ['dd-satzung-blasewitz'],
            },
            {
              zellen: ['Siedlung Briesnitz', '18. März 1999'],
              belege: ['dd-satzung-briesnitz'],
            },
            {
              zellen: ['Elbhänge', '10. Mai 1996'],
              belege: ['dd-satzung-elbhaenge'],
            },
            {
              zellen: ['Historischer Dorfkern Laubegast', '18. März 1999'],
              belege: ['dd-satzung-laubegast'],
            },
            {
              zellen: ['Löbtau', '18. März 1999'],
              belege: ['dd-satzung-loebtau'],
            },
            {
              zellen: ['Plauen', '18. März 1999'],
              belege: ['dd-satzung-plauen'],
            },
            {
              zellen: ['Radeberger Vorstadt, Preußisches Viertel', '18. März 1999'],
              belege: ['dd-satzung-preuss-viertel'],
            },
            {
              zellen: ['Weißer Hirsch/Oberloschwitz', '9. Mai 1996'],
              belege: ['dd-satzung-weisser-hirsch'],
            },
          ],
          fussnote: 'Jede Satzung wurde im Dresdner Amtsblatt Nr. 42a/01 vom 18. Oktober 2001 geändert. Die Stadt führt alle acht in ihrer Liste zum Denkmalrecht.',
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'In jeder der acht Satzungen brauchen Instandsetzungen und Modernisierungen eine Genehmigung, wenn sie das äußere Erscheinungsbild eines Gebäudes oder einer Gebäudegruppe verändern, die Farbgebung eingeschlossen.',
              belege: ['dd-denkmalrecht', 'dd-satzung-blasewitz', 'dd-satzung-briesnitz', 'dd-satzung-elbhaenge', 'dd-satzung-laubegast', 'dd-satzung-loebtau', 'dd-satzung-plauen', 'dd-satzung-preuss-viertel', 'dd-satzung-weisser-hirsch'],
            },
            {
              text: 'Braucht das Vorhaben eine Baugenehmigung, erteilt die Bauaufsicht die Genehmigung nach der Satzung mit. Sonst ist sie bei der Unteren Denkmalschutzbehörde der Stadt zu beantragen. Im Preußischen Viertel nennt die Satzung für Gebäude im Eigentum von Bund, Land oder Kommune zusätzlich das damalige Regierungspräsidium Dresden.',
              belege: ['dd-satzung-blasewitz', 'dd-satzung-briesnitz', 'dd-satzung-elbhaenge', 'dd-satzung-laubegast', 'dd-satzung-loebtau', 'dd-satzung-plauen', 'dd-satzung-preuss-viertel', 'dd-satzung-weisser-hirsch'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Ob ein Vorhaben das äußere Bild verändert, entscheidet die Behörde. Eine neue Haustür, ein Beschlag in anderer Farbe oder ein außen sitzendes Lesegerät für Transponder können es verändern. Klären Sie solche Vorhaben vor der Bestellung.',
        },
      ],
    },
    {
      id: 'bestellen-dresden',
      titel: 'Schließanlage für Dresden bestellen oder anfragen',
      lead: 'Zylinder für Haustür und Depot oder eine ganze Anlage für Dresden kaufen Sie im Shop oder fragen sie mit allen Angaben bei uns an.',
      teile: [{ art: 'wege' }, { art: 'ablauf' }],
    },
    {
      id: 'lieferweg-dresden',
      titel: 'Lieferweg von {werkstatt} nach Dresden',
      teile: [{ art: 'versandarten' }, { art: 'werkstatt' }],
    },
  ],
  belege: [
    {
      id: 'dd-tab-2022',
      titel: 'Technische Anschlussbedingungen für die Aufschaltung von Brandmeldeanlagen im Leitstellenbereich der Integrierten Regionalleitstelle Dresden (TAB)',
      herausgeber: 'Landeshauptstadt Dresden, Brand- und Katastrophenschutzamt, mit den Landkreisen Meißen und Sächsische Schweiz-Osterzgebirge',
      url: 'https://www.dresden.de/media/pdf/feuerwehr/brandschutz/220630_TAB_IRLS-Dresden-2022.pdf',
      stand: 'Version 1.0, gültig ab 01.07.2022',
      abgerufen: '2026-12-12',
      art: 'dokument',
    },
    {
      id: 'dd-freigabe-schloesser',
      titel: 'Antrag auf Freigabe von Schlössern der Schließung Dresden (Vdr. 37.013/1)',
      herausgeber: 'Landeshauptstadt Dresden, Brand- und Katastrophenschutzamt',
      url: 'https://www.dresden.de/media/pdf/feuerwehr/brandschutz/formular_freigabe_schloessern.pdf',
      stand: 'Stand 08/2013',
      abgerufen: '2026-12-12',
      art: 'dokument',
    },
    {
      id: 'dd-fsd-vereinbarung',
      titel: 'Vereinbarung über die Nutzung eines Feuerwehr-Schlüsseldepots (Vdr. 37.015/1)',
      herausgeber: 'Landeshauptstadt Dresden, Brand- und Katastrophenschutzamt',
      url: 'https://www.dresden.de/media/pdf/feuerwehr/brandschutz/formular_Feuerwehr-Schluesseldepots.pdf',
      stand: 'Stand 08/2013',
      abgerufen: '2026-12-12',
      art: 'dokument',
    },
    {
      id: 'dd-denkmalschutz',
      titel: 'Denkmalschutz und Denkmalpflege',
      herausgeber: 'Landeshauptstadt Dresden, Amt für Kultur und Denkmalschutz',
      url: 'https://www.dresden.de/de/kultur/denkmalschutz.php',
      stand: 'letzte Änderung 31.07.2025',
      abgerufen: '2026-12-12',
      art: 'seite',
    },
    {
      id: 'dd-kulturdenkmale',
      titel: 'Kulturdenkmale der Stadt Dresden',
      herausgeber: 'Landeshauptstadt Dresden, Amt für Kultur und Denkmalschutz',
      url: 'https://www.dresden.de/de/kultur/denkmalschutz/kulturdenkmale.php',
      stand: 'letzte Änderung 03.01.2024',
      abgerufen: '2026-12-12',
      art: 'seite',
    },
    {
      id: 'dd-denkmal-verfahren',
      titel: 'Denkmalschutzrechtliche Verfahren',
      herausgeber: 'Landeshauptstadt Dresden, Amt für Kultur und Denkmalschutz',
      url: 'https://www.dresden.de/de/kultur/denkmalschutz/denkmalschutzrechtliche-verfahren.php',
      stand: 'letzte Änderung 10.06.2026',
      abgerufen: '2026-12-12',
      art: 'seite',
    },
    {
      id: 'dd-antrag-denkmal',
      titel: 'Antrag auf Erteilung einer denkmalschutzrechtlichen Genehmigung',
      herausgeber: 'Landeshauptstadt Dresden, Amt für Kultur und Denkmalschutz',
      url: 'https://www.dresden.de/media/pdf/kulturamt/Antragsformular_2020.pdf',
      abgerufen: '2026-12-12',
      art: 'dokument',
    },
    {
      id: 'dd-denkmalrecht',
      titel: 'Denkmalrecht',
      herausgeber: 'Landeshauptstadt Dresden, Amt für Kultur und Denkmalschutz',
      url: 'https://www.dresden.de/de/kultur/denkmalschutz/Denkmalrecht.php',
      stand: 'letzte Änderung 03.01.2024',
      abgerufen: '2026-12-12',
      art: 'seite',
    },
    {
      id: 'dd-satzung-blasewitz',
      titel: 'Satzung der Landeshauptstadt Dresden für das Denkmalschutzgebiet Blasewitz/Striesen-Nordost',
      herausgeber: 'Landeshauptstadt Dresden',
      url: 'https://www.dresden.de/media/pdf/denkmal/satzung_denkmalschutzgebiet_blasewitz.pdf',
      stand: 'vom 9. Mai 1996, geändert im Amtsblatt Nr. 42a/01 vom 18.10.2001',
      abgerufen: '2026-12-12',
      art: 'satzung',
      gebiet: 'Denkmalschutzgebiet Blasewitz/Striesen-Nordost, Dresden',
    },
    {
      id: 'dd-satzung-briesnitz',
      titel: 'Satzung der Landeshauptstadt Dresden für das Denkmalschutzgebiet Siedlung Briesnitz',
      herausgeber: 'Landeshauptstadt Dresden',
      url: 'https://www.dresden.de/media/pdf/denkmal/satzung_denkmalschutzgebiet_briesnitz.pdf',
      stand: 'vom 18. März 1999, geändert im Amtsblatt Nr. 42a/01 vom 18.10.2001',
      abgerufen: '2026-12-12',
      art: 'satzung',
      gebiet: 'Denkmalschutzgebiet Siedlung Briesnitz, Dresden',
    },
    {
      id: 'dd-satzung-elbhaenge',
      titel: 'Satzung der Landeshauptstadt Dresden für das Denkmalschutzgebiet Elbhänge',
      herausgeber: 'Landeshauptstadt Dresden',
      url: 'https://www.dresden.de/media/pdf/denkmal/satzung_denkmalschutzgebiet_elbhaenge.pdf',
      stand: 'vom 10. Mai 1996, geändert im Amtsblatt Nr. 42a/01 vom 18.10.2001',
      abgerufen: '2026-12-12',
      art: 'satzung',
      gebiet: 'Denkmalschutzgebiet Elbhänge, Dresden',
    },
    {
      id: 'dd-satzung-laubegast',
      titel: 'Satzung der Landeshauptstadt Dresden für das Denkmalschutzgebiet Historischer Dorfkern Laubegast',
      herausgeber: 'Landeshauptstadt Dresden',
      url: 'https://www.dresden.de/media/pdf/denkmal/satzung_denkmalschutzgebiet_laubegast.pdf',
      stand: 'vom 18. März 1999, geändert im Amtsblatt Nr. 42a/01 vom 18.10.2001',
      abgerufen: '2026-12-12',
      art: 'satzung',
      gebiet: 'Denkmalschutzgebiet Historischer Dorfkern Laubegast, Dresden',
    },
    {
      id: 'dd-satzung-loebtau',
      titel: 'Satzung der Landeshauptstadt Dresden für das Denkmalschutzgebiet Löbtau',
      herausgeber: 'Landeshauptstadt Dresden',
      url: 'https://www.dresden.de/media/pdf/denkmal/satzung_denkmalschutzgebiet_loebtau.pdf',
      stand: 'vom 18. März 1999, geändert im Amtsblatt Nr. 42a/01 vom 18.10.2001',
      abgerufen: '2026-12-12',
      art: 'satzung',
      gebiet: 'Denkmalschutzgebiet Löbtau, Dresden',
    },
    {
      id: 'dd-satzung-plauen',
      titel: 'Satzung der Landeshauptstadt Dresden für das Denkmalschutzgebiet Plauen',
      herausgeber: 'Landeshauptstadt Dresden',
      url: 'https://www.dresden.de/media/pdf/denkmal/satzung_denkmalschutzgebiet_plauen.pdf',
      stand: 'vom 18. März 1999, geändert im Amtsblatt Nr. 42a/01 vom 18.10.2001',
      abgerufen: '2026-12-12',
      art: 'satzung',
      gebiet: 'Denkmalschutzgebiet Plauen, Dresden',
    },
    {
      id: 'dd-satzung-preuss-viertel',
      titel: 'Satzung der Landeshauptstadt Dresden für das Denkmalschutzgebiet Radeberger Vorstadt, Preußisches Viertel',
      herausgeber: 'Landeshauptstadt Dresden',
      url: 'https://www.dresden.de/media/pdf/denkmal/satzung_denkmalschutzgebiet_preuss_viertel.pdf',
      stand: 'vom 18. März 1999, geändert im Amtsblatt Nr. 42a/01 vom 18.10.2001',
      abgerufen: '2026-12-12',
      art: 'satzung',
      gebiet: 'Denkmalschutzgebiet Radeberger Vorstadt, Preußisches Viertel, Dresden',
    },
    {
      id: 'dd-satzung-weisser-hirsch',
      titel: 'Satzung der Landeshauptstadt Dresden für das Denkmalschutzgebiet Weißer Hirsch/Oberloschwitz',
      herausgeber: 'Landeshauptstadt Dresden',
      url: 'https://www.dresden.de/media/pdf/denkmal/satzung_denkmalschutzgebiet_weisser_hirsch.pdf',
      stand: 'vom 9. Mai 1996, geändert im Amtsblatt Nr. 42a/01 vom 18.10.2001',
      abgerufen: '2026-12-12',
      art: 'satzung',
      gebiet: 'Denkmalschutzgebiet Weißer Hirsch/Oberloschwitz, Dresden',
    },
    {
      id: 'sn-saechsdschg',
      titel: 'Sächsisches Denkmalschutzgesetz (SächsDSchG)',
      herausgeber: 'Freistaat Sachsen, REVOSax',
      url: 'https://www.revosax.sachsen.de/vorschrift_gesamt/5198/46795.html',
      stand: 'rechtsbereinigt mit Stand vom 1. Januar 2023',
      abgerufen: '2026-12-12',
      art: 'gesetz',
      gebiet: 'Sachsen',
    },
  ],
};
