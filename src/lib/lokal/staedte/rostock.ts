/*
 * Hub Rostock (Welle 8 des Auftrags „Lokal“). Jede Aussage ist an der genannten Quelle nachgelesen (Abruf 13.12.2026);
 * Rechercheprotokoll in _werkstatt/lokal/protokolle/recherche-rostock.md. `{werkstatt}` setzt die Seite aus den
 * Einstellungen ein.
 *
 * Gliederung für Rostock: Die Anschlussbedingungen vom Juli 2026 kennen zwei Rostocker Feuerwehrschließungen und einen
 * festen Bezugsweg über eine Bedarfsbestätigung. Das steht vorn, ohne den genannten Betrieb zu nennen. Danach das FSD 3
 * mit zwei Generalschlüsseln, dann was nach einem Alarm wieder verriegeln muss, von der Einbruchmeldeanlage bis zur
 * Schranke. Es folgen drei kleine Schlüsselstellen, der Termin für Schlüsselwechsel, die Denkmalseite der Stadt mit dem
 * weiten Genehmigungsvorbehalt und zuletzt WIRO und Universität. Das Landesrecht ist nicht im Wortlaut gelesen und
 * fehlt deshalb. Keine Umlandzeichnung.
 */

import type { StadtHub } from '../typen';

export const ROSTOCK: StadtHub = {
  slug: 'rostock',
  gemeindeschluessel: '13003000',
  stand: '2026-12-13',
  titel: 'Schließanlagen für Rostock: mindestens zwei Generalschlüssel, Typ A und B, Verschluss nach dem Alarm',
  kurzantwort:
    'Ist Ihre Brandmeldeanlage in Rostock an die Feuerwehr angeschlossen, gehören in der Regel mindestens zwei Generalschlüssel ins Feuerwehrdepot, also Schlüssel, die alle Türen Ihrer Anlage öffnen. Aus {werkstatt} bekommen Sie Generalschlüsselsätze und Halbzylinder Ihrer Schließanlage für das Depot per Paket, weitere Schlüssel einer vorhandenen Anlage gegen Vorlage der Sicherungskarte.',
  informationsgewinn: [
    'Dass Rostock zwei eigene Feuerwehrschließungen hat, Typ A für Depot und Freischaltelement und Typ B für das Informations- und Bediensystem, und wie man sie über Antrag und Bedarfsbestätigung bekommt.',
    'Was ins Rostocker FSD 3 gehört: mindestens zwei überwachte Generalschlüssel, höchstens drei Schlüssel daran, Chipkarten nur mit Kartenüberwachung und zwei Schlüsselsätze zur Aufschaltung.',
    'Dass ein Verschluss der Einbruchmeldeanlage den Weg der Feuerwehr nicht sperren darf und automatisch geöffnete Türen, Tore und Schranken nach dem Rückstellen von selbst schließen müssen.',
    'Welche drei kleinen Stellen in Rostock einen eigenen Schlüssel brauchen: die Betreiberseite einer Säule, ein besonderer Handfeuermelder und die Leiter für die Zwischendecke.',
    'Dass Schlüsselwechsel im Depot nur über ein Sachgebiet der Feuerwehr laufen und was vor der Aufschaltung fertig sein muss.',
    'Dass die Stadt Rostock den Genehmigungsvorbehalt am Denkmal auf alle Veränderungen erstreckt, auch unsichtbare und geringfügige, mit Unterlagen, Bußgeldrahmen und zwölf Denkmalbereichen.',
    'Wie groß der Bestand der WIRO ist und wie hoch ihre Fluktuation war, dazu die Studierendenzahl der Universität mit Stichtag.',
  ],
  kopfzeichnung: null,
  umland: {
    radiusKm: 30,
    mindestEinwohner: 50_000,
  },
  abschnitte: [
    {
      id: 'schliessung-rostock',
      titel: 'Rostocker Feuerwehrschließung Typ A und Typ B: vom Antrag bis zum Einbau',
      lead: 'Die Hanse- und Universitätsstadt Rostock hat Anschlussbedingungen für Brandmeldeanlagen mit Stand Juli 2026 herausgegeben. Sie unterscheiden zwei Feuerwehrschließungen.',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Typ A ist ein Profilhalbzylinder für das Feuerwehrschlüsseldepot, einen Schlüsseltresor außen am Gebäude, den nur die Feuerwehr öffnet. Typ A sitzt auch im Freischaltelement direkt daneben, über das die Feuerwehr das Depot ohne Feueralarm öffnen kann. Mit Typ B wird das Feuerwehr-Informations- und Bediensystem gesichert, kurz FIBS, und zwar auch jeder einzelne Gehäusekasten wie Bedienfeld, Anzeigetableau oder Einsprechstelle.',
              belege: ['ro-tab'],
            },
          ],
        },
        {
          art: 'schritte',
          titel: 'So kommt die Feuerwehrschließung an Ihr Gebäude',
          schritte: [
            {
              titel: 'Formloser Antrag',
              text: 'Sie beantragen die Schließungen schriftlich beim zuständigen Sachgebiet des Amtes für Brandschutz, mit Eigentümer oder Betreiber, Objektanschrift sowie Anzahl und Typ.',
              belege: ['ro-tab'],
            },
            {
              titel: 'Bedarfsbestätigung',
              text: 'Nach der Freigabe erhalten Sie eine Bedarfsbestätigung. Mit ihr kaufen Sie die Schließungen bei dem Betrieb, den die Anschlussbedingungen dafür nennen.',
              belege: ['ro-tab'],
            },
            {
              titel: 'Bestellung vor dem Termin',
              text: 'Die Bestellung muss erfolgt sein, bevor Sie den Termin zur Aufschaltung vereinbaren. Den Termin fragen Sie mindestens 14 Tage vorher an.',
              belege: ['ro-tab'],
            },
            {
              titel: 'Einbau bei der Aufschaltung',
              text: 'Zum Termin laden Sie den Errichter und den liefernden Betrieb selbst ein. Dort wird die Feuerwehrschließung eingebaut und die Anlage gegen die Anschlussbedingungen geprüft.',
              belege: ['ro-tab'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Typ A und Typ B kommen in Rostock also nur mit Bedarfsbestätigung ins Haus. Bei uns können Sie sie nicht bestellen.',
        },
      ],
    },
    {
      id: 'depot-rostock',
      titel: 'Zwei Generalschlüssel, höchstens drei Zusatzschlüssel, Chipkarte nur überwacht: das Rostocker FSD 3',
      lead: 'Was die Anschlussbedingungen über das Depot und die Schlüssel Ihrer eigenen Anlage darin sagen.',
      teile: [
        {
          art: 'regeln',
          regeln: [
            {
              fundstelle: 'Kap. 2.1',
              geltung: 'Depot',
              text: 'Jede Brandmeldeanlage bekommt ein Feuerwehrschlüsseldepot 3, kurz FSD 3, mit Typ A. Seine Innentür braucht eine Aufnahme für Profilzylinder.',
              belege: ['ro-tab'],
            },
            {
              fundstelle: 'Kap. 2.1',
              geltung: 'Generalschlüssel',
              text: 'Ist im Planungsgespräch nichts anderes vereinbart, sitzen im Depot mindestens zwei Halbzylinder der Objektschließanlage für je einen Generalschlüssel. Das Depot überwacht diese Schlüssel elektronisch.',
              belege: ['ro-tab'],
            },
            {
              fundstelle: 'Kap. 2.1',
              geltung: 'Schlüsselbund',
              text: 'Braucht es mehrere Schlüssel für alle überwachten Räume, dürfen am überwachten Schlüssel höchstens drei weitere hängen, mechanisch gegen Entnahme gesichert. Hängt mehr als ein Schlüssel am Bund, werden die Schlüssel gekennzeichnet.',
              belege: ['ro-tab'],
            },
            {
              fundstelle: 'Kap. 2.1',
              geltung: 'Mehr Schlüssel',
              text: 'Reicht das nicht, kommt ein zusätzliches gesichertes Schlüsselausgabesystem dazu, das auf die Feuerwehr abgestimmt ist.',
              belege: ['ro-tab'],
            },
            {
              fundstelle: 'Kap. 2.1',
              geltung: 'Chipkarten',
              text: 'Chipkarten dürfen nur ins Depot, wenn es eine geeignete Aufnahme und eine elektronische Kartenüberwachung hat.',
              belege: ['ro-tab'],
            },
            {
              fundstelle: 'Kap. 3.1',
              geltung: 'Aufschaltung',
              text: 'Zum Termin der Aufschaltung müssen die Generalschlüssel für das Depot vorliegen, mindestens zwei Schlüsselsätze.',
              belege: ['ro-tab'],
            },
          ],
          hinweis: 'Anschlussbedingungen für Brandmeldeanlagen der Hanse- und Universitätsstadt Rostock, Stand Juli 2026.',
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Planen Sie die Generalschlüssel in Rostock deshalb gleich mit der Schließanlage und nicht erst zum Aufschalttermin. Fehlt der zweite Satz, fehlt eine Voraussetzung für den Termin.',
        },
      ],
    },
    {
      id: 'verschluss-rostock',
      titel: 'Einbruchmeldeanlage, Türantrieb, Schranke: was nach dem Alarm wieder schließen muss',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Ist das Gebäude mit einer Einbruchmeldeanlage gesichert, darf deren zusätzlicher mechanischer Verschluss den gewaltfreien Zugang der Feuerwehr bei einem Brandalarm nicht behindern. Die normale Gebäudeschließung bleibt davon unberührt, die Lösung stimmen Sie mit der Brandschutzdienststelle ab.',
              belege: ['ro-tab'],
            },
            {
              text: 'Fenster, Türen, Tore, Schranken und ähnliche Einrichtungen, die im Brandfall automatisch öffnen, müssen nach dem Rückstellen der Brandmelderzentrale grundsätzlich von selbst wieder schließen. So kann die Feuerwehr das Gebäude wieder vollständig verschließen.',
              belege: ['ro-tab'],
            },
            {
              text: 'Anlagen, die automatisch abgeschaltet wurden und nicht von selbst wieder betriebsbereit werden, setzt die Feuerwehr nicht zurück.',
              belege: ['ro-tab'],
            },
            {
              text: 'Brandfallsteuerungen sind Schaltungen, die im Brandfall etwa Türen, Tore oder Schranken automatisch öffnen. Das Öffnen des Depots zählt nicht dazu. Es muss auch dann funktionieren, wenn am Bedienfeld die Brandfallsteuerungen abgeschaltet sind.',
              belege: ['ro-tab'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Rat: Prüfen Sie bei Türantrieben und elektronischen Zutrittssystemen in Rostock, ob sie nach der Rückstellung von selbst wieder schließen. Sonst bleibt nach einem Einsatz eine Tür offen, denn die Feuerwehr setzt solche Anlagen nicht zurück.',
        },
        {
          art: 'verweis',
          href: '/elektronische-zutrittsloesungen',
          text: 'Elektronische Zutrittslösungen',
          erklaerung: 'Elektronische Schließsysteme aus unserem Sortiment. Die Seite beschreibt auch Einrichtung und Montage vor Ort, das leisten wir in Rostock nicht. Den Anschluss an Türantrieb oder Brandmeldeanlage übernimmt Ihr Errichter.',
        },
      ],
    },
    {
      id: 'kleinteile-rostock',
      titel: 'Säule, Handfeuermelder, Leiter: drei Stellen für einen eigenen Schlüssel',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'An der Erstinformationsstelle findet die Feuerwehr Anzeige, Bedienfeld, Pläne und Laufkarten gebündelt vor. Diese Stelle darf ganz in einer Säule sitzen. Dann ist eine Doppelschließung Pflicht, also ein zweites Schloss neben dem der Feuerwehr, damit der Betreiber jederzeit selbst an die Feuerwehrlaufkarten kommt, die den Laufweg zum Melder zeigen.',
              belege: ['ro-tab'],
            },
            {
              text: 'Für Handfeuermelder hat die Feuerwehr nur einen handelsüblichen Rückstellschlüssel dabei. Braucht ein Melder einen besonderen Schlüssel, liegt er beschriftet an der Erstinformationsstelle, wenn nötig mit Anleitung.',
              belege: ['ro-tab'],
            },
            {
              text: 'Muss für Melder in Zwischendecken eine Leiter bereitstehen, wird sie mit einer Schließung des Gebäudes gegen fremden Zugriff gesichert. Ihr Standort steht im Feuerwehrplan und auf den Laufkarten.',
              belege: ['ro-tab'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Für die Betreiberseite der Säule und für die Leiter eignet sich ein Zylinder aus Ihrer Schließanlage. So kommen keine Einzelschlüssel hinzu.',
        },
      ],
    },
    {
      id: 'termin-rostock',
      titel: 'Schlüsselwechsel im Rostocker Depot: Termin nur beim Sachgebiet',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Für Prüfungen an Depot, Freischaltelement, Bedienfeld und Anzeigetableau und für den Wechsel von Schlüsseln im Depot gibt es Termine nur beim Sachgebiet für anlagentechnischen Brandschutz. Über andere Stellen ist keine Terminvereinbarung zulässig.',
              belege: ['ro-tab'],
            },
            {
              text: 'Bevor Sie den Termin zur Aufschaltung vereinbaren, müssen unter anderem die mängelfreie Abnahme durch einen Sachverständigen und die freigegebenen Laufkarten vorliegen. Den Feuerwehrplan gibt die Feuerwehr mindestens vier Wochen vor dem Termin frei.',
              belege: ['ro-tab'],
            },
            {
              text: 'Hält die Feuerwehr bei der Aufschaltung Mängel fest, sind sie binnen zwei Wochen zu beseitigen und schriftlich nachzuweisen.',
              belege: ['ro-tab'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Rat: Tauschen Sie die Schließanlage eines Rostocker Hauses mit Depot, holen Sie den Termin beim Sachgebiet vor dem Einbau der neuen Zylinder ein. Sonst passen die Generalschlüssel im Depot nicht mehr zu den Türen.',
        },
      ],
    },
    {
      id: 'denkmal-rostock',
      titel: 'Denkmal in Rostock: auch unsichtbare und kleine Änderungen brauchen eine Genehmigung',
      lead: 'Was die untere Denkmalschutzbehörde im Kulturamt der Stadt zum Genehmigungsverfahren schreibt.',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Eine Genehmigung braucht, wer ein Denkmal beseitigen, verändern, versetzen oder anders nutzen will. In der Umgebung eines Denkmals gilt das, wenn Erscheinungsbild oder Substanz erheblich beeinträchtigt werden.',
              belege: ['ro-denkmal'],
            },
            {
              text: 'Den Genehmigungsvorbehalt nach § 7 Abs. 1 a DSchG M-V beschreibt die Stadt als absolutes Veränderungsverbot. Er umfasst alle Veränderungen an einem Denkmal oder an Gebäuden im Denkmalbereich, ob von außen sichtbar oder nicht, ob wesentlich oder geringfügig.',
              belege: ['ro-denkmal'],
            },
            {
              text: 'Wer ohne Genehmigung oder abweichend von ihr handelt, begeht nach der Stadtseite eine Ordnungswidrigkeit, die mit Geldbußen bis 150.000 Euro geahndet werden kann.',
              belege: ['ro-denkmal'],
            },
            {
              text: 'Zum Antrag gehören Lageplan, eine genaue Beschreibung mit Material- und Farbangaben, Bauzeichnungen mindestens im Maßstab 1:100, Bestands- oder historische Pläne und Fotos des heutigen Zustands. Wenn nötig kommen Detailzeichnungen und eine Vollmacht des Eigentümers dazu.',
              belege: ['ro-denkmal'],
            },
            {
              text: 'Ist die denkmalrechtliche Genehmigung Teil einer Baugenehmigung, teilt sie deren Frist. Beginnt der Bau nicht binnen drei Jahren nach Ausstellung der Baugenehmigung, verfällt auch sie.',
              belege: ['ro-denkmal'],
            },
            {
              text: 'Die Stadt listet zwölf Verordnungen über Denkmalbereiche, darunter Innenstadt, Östliche Altstadt, Steintor-Vorstadt, Kosegarten und Warnemünde. Dort ist das äußere Erscheinungsbild geschützt, und Baumaßnahmen stehen unter dem Genehmigungsvorbehalt.',
              belege: ['ro-bereiche'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Rat: Fragen Sie vor dem Tausch von Schlössern, Beschlägen oder Zylindern an einem Rostocker Denkmal bei der unteren Denkmalschutzbehörde nach, auch wenn sich außen nichts ändert.',
        },
      ],
    },
    {
      id: 'bestand-rostock',
      titel: 'Wohnungsbestand der WIRO, Einschreibungen an der Universität Rostock',
      teile: [
        {
          art: 'zahlen',
          hinweis: 'Zahlen aus dem Geschäftsbericht 2024 der WIRO und der Pressemitteilung der Universität zum Semesterbeginn. Eigene Auftragszahlen nennen wir nicht.',
          eintraege: [
            {
              art: 'wohnungen',
              zahl: '35.179',
              einheit: 'WIRO-Wohnungen zur Miete zum Jahresende 2024',
              text: 'Ende 2023 zählte die WIRO 34.819. Leer standen zum Stichtag 0,85 % der vermietbaren Wohnungen, die Fluktuation lag 2024 bei 8,52 %, nach 8,87 % im Vorjahr. Nach unserer Rechnung sind das rund 3.000 Mieterwechsel in einem Jahr.',
              belege: ['ro-wiro'],
                          },
            {
              art: 'studierende',
              zahl: '12.460',
              einheit: 'an der Universität Rostock eingeschrieben, Stand 10.10.2025',
              text: 'Darunter waren 1.301 internationale Studierende. Zum Wintersemester 2025/2026 kamen 2.822 Neuimmatrikulierte hinzu, 43 mehr als im Vorjahr.',
              belege: ['ro-uni'],
            },
          ],
        },
      ],
    },
    {
      id: 'auftrag-rostock',
      titel: 'Generalschlüsselsätze und Depotzylinder für Rostock anfragen',
      lead: 'Für das Depot stellen wir Halbzylinder aus Ihrer Objektschließanlage samt Generalschlüsselsätzen nach Ihrem Schließplan zusammen. Nachschlüssel und weitere Zylinder einer vorhandenen Anlage fertigen wir nur, wenn Sie die Sicherungskarte vorlegen. Die Rostocker Feuerwehrschließung, Typ A wie Typ B, ist nicht Teil unseres Angebots.',
      teile: [{ art: 'wege' }, { art: 'ablauf' }],
    },
    {
      id: 'versand-rostock',
      titel: 'Versandwege nach Rostock',
      teile: [{ art: 'versandarten' }, { art: 'werkstatt' }],
    },
  ],
  belege: [
    {
      id: 'ro-tab',
      titel: 'Anschlussbedingungen für Brandmeldeanlagen, verbleibende standortspezifische Festlegungen gemäß DIN 14675-1 Anhang P',
      herausgeber: 'Hanse- und Universitätsstadt Rostock, Amt für Brandschutz/Rettungsdienst und Katastrophenschutz',
      url: 'https://rathaus.rostock.de/sixcms/media.php/rostock_01.a.4984.de/datei/2026-07-02%20Anschlussbedingungen%20f%C3%BCr%20BMA.pdf',
      stand: 'Stand Juli 2026',
      abgerufen: '2026-12-13',
      art: 'dokument',
    },
    {
      id: 'ro-denkmal',
      titel: 'Genehmigungsverfahren und Antrag bei der unteren Denkmalschutzbehörde',
      herausgeber: 'Hanse- und Universitätsstadt Rostock, Kulturamt',
      url: 'https://rathaus.rostock.de/de/service/aemter/kulturamt/denkmalpflege/genehmigungsverfahren_antrag_denkmalschutz/287968',
      abgerufen: '2026-12-13',
      art: 'seite',
    },
    {
      id: 'ro-bereiche',
      titel: 'Denkmalbereiche und Verordnungen',
      herausgeber: 'Hanse- und Universitätsstadt Rostock, Kulturamt',
      url: 'https://rathaus.rostock.de/de/service/aemter/kulturamt/denkmalpflege/denkmalbereiche_verordnungen/287967',
      abgerufen: '2026-12-13',
      art: 'seite',
    },
    {
      id: 'ro-wiro',
      titel: 'Geschäftsbericht 2024',
      herausgeber: 'WIRO Wohnen in Rostock Wohnungsgesellschaft mbH',
      url: 'https://konzern.wiro.de/fileadmin/Dateien_neu/5_%C3%9Cber_uns/Gesch%C3%A4ftsbericht/2024/WIRO_25_7343_Geschaeftsbericht_2024.pdf',
      stand: 'Angaben zum 31.12.2024',
      abgerufen: '2026-12-13',
      art: 'dokument',
    },
    {
      id: 'ro-uni',
      titel: 'Universität Rostock begrüßt neue Studierende, Zahl der Einschreibungen gestiegen',
      herausgeber: 'Universität Rostock, Presse und Kommunikation',
      url: 'https://www.ief.uni-rostock.de/storages/uni-rostock/Alle_IEF/IEF/Presseinformationen/2025_UNI/2025_10_10_-_PM_UNI_-_Universitaet_Rostock_begruesst_neue_Studierende_-_Zahl_der_Einschreibungen_gestiegen.pdf',
      stand: 'Pressemitteilung vom 10.10.2025',
      abgerufen: '2026-12-13',
      art: 'dokument',
    },
  ],
};
