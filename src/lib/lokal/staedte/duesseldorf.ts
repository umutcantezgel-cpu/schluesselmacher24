/*
 * Hub Düsseldorf (Welle 1 des Auftrags „Lokal“). Jede Aussage ist an der genannten Quelle nachgelesen (Abruf 12.12.2026);
 * Rechercheprotokoll in _werkstatt/lokal/protokolle/recherche-duesseldorf.md. `{werkstatt}` setzt die Seite aus den
 * Einstellungen ein.
 *
 * Gliederung für Düsseldorf: Die Anschlussbedingungen der Feuerwehr Düsseldorf (Februar 2026) sind die genaueste
 * öffentliche Vorgabe zur Schließanlage, die wir für eine Großstadt gefunden haben. Deshalb steht das Schlüsseldepot
 * vorn, als Tabelle, danach die Regeln für elektronische Schließanlagen, dann Hotels und Veranstaltungen, die
 * Denkmalbehörde, zuletzt Bestellung und Lieferung. Keine Umlandtabelle.
 */

import type { StadtHub } from '../typen';

export const DUESSELDORF: StadtHub = {
  slug: 'duesseldorf',
  gemeindeschluessel: '05111000',
  stand: '2026-12-12',
  titel: 'Schließanlagen für Düsseldorf: was die Feuerwehr im Depot verlangt',
  kurzantwort:
    'Wer in Düsseldorf eine Brandmeldeanlage an die Feuerwehr anschließt, braucht eine Generalschließanlage und hinterlegt mindestens vier gleichschließende Generalschlüssel mit Halbzylindern im Feuerwehr-Schlüsseldepot. Eine solche Schließanlage planen wir mit Ihnen und liefern sie aus unserer Werkstatt in {werkstatt} per Versand nach Düsseldorf.',
  informationsgewinn: [
    'Die Vorgaben der Düsseldorfer Anschlussbedingungen (Version 1.4, Februar 2026) zum Schlüsseldepot als Tabelle mit Seitenangabe: Depottyp, Zahl der Generalschlüssel, Schlüssellänge, Freischaltelement, Inbetriebnahme.',
    'Die Düsseldorfer Regeln für elektronische und gemischte Schließanlagen im Depot: Hilfszylinder, Schlüsselplomben, Batterietausch der Transponder, kein PIN und keine Codekarte.',
    'Welche Depottypen die Stadt zulässt und dass Schlüsselrohre nicht mehr verbaut werden dürfen.',
    'Belegte Zahlen zu Hotels und Betten aus der amtlichen Beherbergungsstatistik und die Regeln der Feuerwehr für Veranstaltungen in Gebäuden, mit ihrer Folge für Türen und Schlüssel.',
  ],
  kopfzeichnung: null,
  umland: {
    radiusKm: 25,
    mindestEinwohner: 50_000,
  },
  abschnitte: [
    {
      id: 'schluesseldepot',
      titel: 'Was die Feuerwehr Düsseldorf im Schlüsseldepot verlangt',
      lead: 'Grundlage sind die Anschlussbedingungen für Brandmeldeanlagen der Feuerwehr Düsseldorf, Version 1.4 vom Februar 2026. Sie gelten für Anlagen, die an die Übertragungsanlage der Feuerwehr Düsseldorf angeschlossen werden sollen oder schon angeschlossen sind.',
      teile: [
        {
          art: 'tabelle',
          titel: 'Vorgaben zum Feuerwehr-Schlüsseldepot',
          spalten: ['Bauteil', 'Vorgabe in Düsseldorf'],
          zeilen: [
            {
              zellen: ['Depot', 'Bei jeder aufgeschalteten Brandmeldeanlage ein überwachtes Feuerwehr-Schlüsseldepot Typ A (FSD 3) mit VdS-Umstellschloss, aus V2A-Stahl, mit elektrischer Heizung von etwa 5 Watt (Seite 26).'],
              belege: ['dus-tab'],
            },
            {
              zellen: ['Zugelassene Typen', 'Verbaut werden können in Düsseldorf Typ A (FSD 3) und Typ B (FSD). Mit aufgeschalteter Brandmeldeanlage verlangen die Anschlussbedingungen Typ A. Typ C, die sogenannten Schlüsselrohre, darf nicht mehr verbaut werden.'],
              belege: ['dus-brandmeldetechnik', 'dus-tab'],
            },
            {
              zellen: ['Generalschlüssel', 'Mindestens vier gleichschließende Generalschlüssel einer Schließanlage mit den zugehörigen Halbzylindern. Die genaue Zahl wird vor der Bestellung mit dem Sachgebiet 37/52 abgestimmt (Seite 26).'],
              belege: ['dus-tab'],
            },
            {
              zellen: ['Trägerschlüssel', 'Sind die mitgelieferten Trägerschlüssel nicht gleichschließend, werden sie fortlaufend nummeriert, am Schlüssel und an der Objektschlüsselüberwachung (Seite 26).'],
              belege: ['dus-tab'],
            },
            {
              zellen: ['Schlüssellänge', 'Die Länge der Generalschlüssel samt Kopf muss zum Depot passen, sonst lässt es sich nach dem Einbau des Umstellschlosses nicht mehr schließen (Seite 27).'],
              belege: ['dus-tab'],
            },
            {
              zellen: ['Freischaltelement', 'Beim FSD 3 zusätzlich ein zugelassenes Freischaltelement (Abloy), in 1,80 m Höhe mit 20 cm Spielraum, bei Gefahr von Vandalismus in etwa 3,00 m Höhe, als eigene Meldergruppe (Seite 27).'],
              belege: ['dus-tab'],
            },
            {
              zellen: ['Inbetriebnahme', 'Bei der Aufschaltabnahme der Brandmeldeanlage, nach Abschluss einer privatrechtlichen Vereinbarung, die der Feuerwehr unterschrieben im Original vorliegen muss (Seite 27).'],
              belege: ['dus-tab'],
            },
            {
              zellen: ['Schlüssel des Depots', 'Den Schlüssel für das Depot hat nur die Feuerwehr. Objektschlüssel im Depot werden nur in Abstimmung mit ihr getauscht.'],
              belege: ['dus-brandmeldetechnik'],
            },
            {
              zellen: ['Bedienfeld und Anzeigetableau', 'Beide erhalten eine Schließung der Feuerwehr Düsseldorf nach Anhang G. Laufkarten und Feuerwehrpläne liegen am Anlaufpunkt der Feuerwehr in einem verschlossenen Behältnis.'],
              belege: ['dus-tab'],
            },
          ],
          fussnote: 'Seitenzahlen nach den Anschlussbedingungen, Version 1.4. Die Anhänge, etwa die Vereinbarung zum Depot und das Merkblatt zur Feuerwehrschließung, sind in der veröffentlichten Fassung nur als Titel aufgeführt.',
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Für den Schließplan heißt das: Die Generalschlüssel für das Depot gehören von Anfang an in die Planung, mindestens vier, alle gleichschließend, jeder mit Halbzylinder. Klären Sie die Zahl mit der Feuerwehr, bevor Sie bestellen, und geben Sie uns die Länge an, die der Hersteller des Depots zulässt.',
        },
        {
          art: 'zustaendigkeiten',
          titel: 'Wer bei der Feuerwehr Düsseldorf wofür zuständig ist',
          eintraege: [
            {
              thema: 'Brandmeldeanlagen und Schlüsseldepots',
              stelle: 'Sachgebiet 37/52, Brandverhütungsschauen',
              hinweis: 'Stimmt die Zahl der Generalschlüssel ab und braucht die Vereinbarung zum Depot vor der Inbetriebnahme.',
              belege: ['dus-tab'],
            },
            {
              thema: 'Feuerwehrschließung an Zugängen',
              stelle: 'Sachgebiet Einsatzplanung',
              hinweis: 'Für Feuerwehrzugänge kann ein Zylinder der Feuerwehrschließung (FBF-Schließung) verwendet werden. Andere Lösungen, etwa ein Doppelzylinder mit dieser Schließung, stimmen Sie dort ab.',
              belege: ['dus-brandmeldetechnik'],
            },
            {
              thema: 'Feuerwehrpläne und Laufkarten',
              stelle: 'Sachgebiet 37/53, Feuerwehrpläne, Störfallbetriebe und Bevölkerungsschutz',
              hinweis: 'Ansprechstelle für Feuerwehrpläne und Laufkarten, die später im verschlossenen Behältnis am Anlaufpunkt liegen.',
              belege: ['dus-tab'],
            },
          ],
        },
      ],
    },
    {
      id: 'elektronische-anlagen',
      titel: 'Elektronische und gemischte Schließanlagen in Düsseldorf',
      lead: 'Elektronische Zylinder sind in Düsseldorf neben dem Feuerwehr-Depot möglich, aber an Bedingungen geknüpft.',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Ein Gebäude mit angeschlossener Brandmeldeanlage braucht eine Generalschließanlage, damit die Einsatzkräfte zügig eingreifen können. Die Feuerwehr bevorzugt eine mechanische Anlage.',
              belege: ['dus-tab'],
            },
            {
              text: 'Ist die Anlage rein elektronisch, ohne mechanische Zylinder im Gebäude, bekommt das Depot mindestens vier Hilfszylinder. Die elektronischen Schlüssel werden mit einer VdS-Schlüsselplombe an den Schlüsseln dieser Hilfszylinder befestigt.',
              belege: ['dus-tab'],
            },
            {
              text: 'Bei einer mechanischen Anlage mit elektronischen Teilen werden die Transponder mit VdS-Schlüsselplomben an den mechanischen Schlüsseln befestigt.',
              belege: ['dus-tab'],
            },
            {
              text: 'Schließsysteme mit Transpondern sind frühzeitig und im Detail mit dem Sachgebiet 37/52 abzustimmen (Seite 28).',
              belege: ['dus-tab'],
            },
            {
              text: 'Transponder mit Batterie werden spätestens alle zwei Jahre getauscht, auch wenn der Hersteller eine längere Laufzeit angibt, und sind in Schutzart IP 66 auszuführen. Schließsysteme mit PIN- oder Codeeingabe und Codekarten sind nicht zulässig.',
              belege: ['dus-tab'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Wer in Düsseldorf auf elektronische Zylinder umstellt, plant das Depot mit. Ein Zugang nur per Code scheidet für die Feuerwehr aus, und der Batterietausch der Feuerwehr-Transponder gehört in den Wartungsplan.',
        },
        {
          art: 'verweis',
          href: '/elektronische-zutrittsloesungen',
          text: 'Elektronische Zutrittslösungen',
          erklaerung: 'Was wir an elektronischen Zylindern und Transpondern anbieten. Montage und Termine vor Ort, die die Seite beschreibt, bieten wir in Düsseldorf nicht an.',
        },
      ],
    },
    {
      id: 'hotels-veranstaltungen',
      titel: 'Hotels und Veranstaltungen in Gebäuden',
      lead: 'Die Zahlen stammen aus der amtlichen Beherbergungsstatistik für Dezember 2025, die Regeln aus einem Merkblatt der Feuerwehr Düsseldorf.',
      teile: [
        {
          art: 'zahlen',
          hinweis: 'Wir nennen Einrichtungen und Zahlen nur, um den Bestand der Stadt einzuordnen. Über unsere Kunden sagt dieser Abschnitt nichts.',
          eintraege: [
            {
              art: 'hotels',
              zahl: '26.395',
              einheit: 'Betten in 83 Hotels',
              text: 'So viele Betten hatten die 83 Düsseldorfer Hotels im Dezember 2025. Gezählt werden Betriebe ab 10 Betten.',
              belege: ['dus-beherbergung'],
              folge: 'Ist das Haus an die Feuerwehr aufgeschaltet und schließen die Gästezimmer elektronisch, Technik- und Personalräume aber mechanisch, ist das nach den Düsseldorfer Regeln eine gemischte Anlage. Die Transponder für die Feuerwehr hängen dann plombiert an den mechanischen Generalschlüsseln im Depot.',
            },
            {
              art: 'beherbergung',
              zahl: '37.942',
              einheit: 'Betten in 227 Betrieben',
              text: 'Alle Beherbergungsbetriebe ab 10 Betten zusammen, also auch Hotels garnis, Pensionen und Ferienwohnungen, im Dezember 2025. Unter den 227 Betrieben zählt die Statistik drei Campingplätze ohne Betten mit.',
              belege: ['dus-beherbergung'],
              folge: 'Auch kleinere Häuser brauchen für Personal, Lager und Technik Schlüssel, die nicht jeder Gast nachmachen lassen kann. Bei Zylindern mit Sicherungskarte fertigen wir Nachschlüssel nur gegen Vorlage der Karte.',
            },
          ],
        },
        {
          art: 'zwischentitel',
          text: 'Veranstaltungen in Räumen, die keine Versammlungsstätte sind',
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Für eine Veranstaltung in einem Gebäude, das nicht als Versammlungsstätte genehmigt ist, kann nach dem Merkblatt der Feuerwehr ein Antrag auf vorübergehende Nutzungsänderung beim Bauaufsichtsamt nötig sein.',
              belege: ['dus-veranstaltungen'],
            },
            {
              text: 'Das Merkblatt verlangt, dass Einbauten die Flucht- und Rettungswege weder versperren noch schmaler machen, und dass die Wege sichtbar gekennzeichnet sind.',
              belege: ['dus-veranstaltungen'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Wird eine Halle oder ein Lager für einen Abend zum Saal, zählen die Türen im Rettungsweg. Wer sonst abschließt, klärt vorher, welche Türen während der Veranstaltung offen bleiben und wer den Schlüssel dazu trägt.',
        },
      ],
    },
    {
      id: 'wohnen-und-denkmal',
      titel: 'Baudenkmäler in Düsseldorf: wer die Erlaubnis gibt',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Die Stadt nennt mehr als 1500 denkmalgeschützte Objekte. Jede bauliche oder gestalterische Änderung an ihnen, als Beispiel nennt sie den Austausch der Fenster, braucht die Erlaubnis der Unteren Denkmalbehörde.',
              belege: ['dus-denkmal'],
            },
            {
              text: 'Das Denkmalschutzgesetz macht die Gemeinde zur Unteren Denkmalbehörde, die über die Erlaubnis entscheidet. Gehört ein Denkmal dem Land, dem Bund, einer Landeshochschule, einem Universitätsklinikum oder einem Studierendenwerk, oder nutzen sie es, entscheidet die zuständige Bezirksregierung.',
              belege: ['nrw-dschg'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Fragen Sie bei der zuständigen Denkmalbehörde nach, bevor Sie an einem Baudenkmal ein Schloss, einen Beschlag oder einen Zylinder tauschen lassen. Schicken Sie ein Foto der Tür und eine Liste der Teile mit, die sich ändern sollen. Bestellen Sie erst, wenn die Antwort vorliegt.',
        },
      ],
    },
    {
      id: 'bestellen',
      titel: 'Bestellen aus Düsseldorf',
      lead: 'Für Düsseldorf bestellen Sie im Shop oder schicken eine vollständige Anfrage. Wer Schlüssel bestellt, legt den Nachweis bei, den der jeweilige Weg nennt.',
      teile: [{ art: 'wege' }],
    },
    {
      id: 'lieferung',
      titel: 'Lieferung nach Düsseldorf und unsere Werkstatt',
      teile: [{ art: 'versandarten' }, { art: 'werkstatt' }],
    },
  ],
  belege: [
    {
      id: 'dus-tab',
      titel: 'Anschlussbedingungen für Brandmeldeanlagen Feuerwehr Düsseldorf',
      herausgeber: 'Landeshauptstadt Düsseldorf, Feuerwehr und Rettungsdienst, Abteilung 37/5 Prävention',
      url: 'https://www.duesseldorf.de/fileadmin/Amt37/feuerwehr/Dateien/37-5_Praevention/20260218_Anschlussbedingungen_fuer_Brandmeldeanlagen_Feuerwehr_Duesseldorf_Ver_1_4.pdf',
      stand: 'Version 1.4, Februar 2026',
      abgerufen: '2026-12-12',
      art: 'dokument',
    },
    {
      id: 'dus-brandmeldetechnik',
      titel: 'Brandmeldetechnik',
      herausgeber: 'Landeshauptstadt Düsseldorf, Feuerwehr, Abteilung Prävention',
      url: 'https://www.duesseldorf.de/feuerwehr/abteilungen/praevention/brandmeldetechnik',
      abgerufen: '2026-12-12',
      art: 'seite',
    },
    {
      id: 'dus-veranstaltungen',
      titel: 'Merkblatt der Feuerwehr Düsseldorf: Grundsätzliche Anforderungen von Feuerwehr und Rettungsdienst für Veranstaltungen innerhalb von Gebäuden',
      herausgeber: 'Landeshauptstadt Düsseldorf, Feuerwehr, Rettungsdienst und Bevölkerungsschutz',
      url: 'https://www.duesseldorf.de/fileadmin/Amt37/feuerwehr/Dateien/37-4_Einsatz/2026/251126_Merkblatt_der_Feuerwehr_Duesseldorf_Veranstaltungen_in_Gebaeuden.pdf',
      stand: 'Stand November 2025',
      abgerufen: '2026-12-12',
      art: 'dokument',
    },
    {
      id: 'dus-beherbergung',
      titel: 'Beherbergungen in Düsseldorf, Dezember 2025: Auslastung nach Betriebsarten',
      herausgeber: 'IT.NRW, Informationssystem Tourismus, veröffentlicht von Düsseldorf Tourismus',
      url: 'https://visitduesseldorf.de/_Resources/Persistent/ff2bbde4893756b69a8f73e744560038b7953e30/12_2025_Beherbergungsstatistik.pdf',
      stand: 'Dezember 2025',
      abgerufen: '2026-12-12',
      art: 'statistik',
    },
    {
      id: 'dus-denkmal',
      titel: 'Denkmalschutz (Baulexikon A bis Z)',
      herausgeber: 'Landeshauptstadt Düsseldorf, Bauaufsichtsamt',
      url: 'https://www.duesseldorf.de/bauaufsichtsamt/baulexikon-a-z/denkmalschutz',
      abgerufen: '2026-12-12',
      art: 'seite',
    },
    {
      id: 'nrw-dschg',
      titel: 'Nordrhein-westfälisches Denkmalschutzgesetz (Denkmalschutzgesetz, DSchG NRW) vom 13. April 2022',
      herausgeber: 'Land Nordrhein-Westfalen, recht.nrw.de',
      url: 'https://recht.nrw.de/lrgv/gesetz/01092026-denkmalschutzgesetz-dschg-nrw',
      stand: 'Fassung gültig ab 01.09.2026',
      abgerufen: '2026-12-12',
      art: 'gesetz',
      gebiet: 'Nordrhein-Westfalen',
    },
  ],
};
