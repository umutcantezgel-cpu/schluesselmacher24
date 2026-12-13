/*
 * Hub Oberhausen (Welle 8 des Auftrags „Lokal“). Jede Aussage ist an der genannten Quelle nachgelesen (Abruf 13.12.2026);
 * Rechercheprotokoll in _werkstatt/lokal/protokolle/recherche-oberhausen.md. `{werkstatt}` setzt die Seite aus den
 * Einstellungen ein.
 *
 * Gliederung für Oberhausen: Die Feuerwehr nimmt Generalhauptschlüssel nicht an und verlangt zwei Objektschlüssel im
 * Depot. Das steht vorn. Danach die Stellen, an denen sie ihren eigenen Halbzylinder setzt, dann der Weg zur Anschaltung
 * mit Vereinbarung, Unterlagen und Prüfungen, dann Sabotage, Ausfall und Kosten. Es folgt die neue Erhaltungssatzung für
 * die Siedlung Dunkelschlag und zuletzt der Wohnungsbestand nach einer einzigen Quelle (NRW.BANK). Schranken und Poller
 * regeln die Oberhausener Vorgaben nicht, deshalb fehlen sie. Das Landesrecht ist für Oberhausen nicht im Wortlaut
 * gelesen und fehlt ebenfalls. Keine Umlandzeichnung.
 */

import type { StadtHub } from '../typen';

export const OBERHAUSEN_NORDRHEIN_WESTFALEN: StadtHub = {
  slug: 'oberhausen-nordrhein-westfalen',
  gemeindeschluessel: '05119000',
  stand: '2026-12-13',
  titel: 'Schließanlagen für Oberhausen: zwei Objektschlüssel, Feuerwehrzylinder und die Siedlung Dunkelschlag',
  kurzantwort:
    'Verlangt die Feuerwehr in Oberhausen ein Feuerwehrschlüsseldepot, also einen Schlüsseltresor außen am Gebäude, liegen darin grundsätzlich zwei Objektschlüssel, die alle Türen Ihrer Anlage öffnen. Diese beiden Schlüssel bauen wir mit Ihrer Anlage in {werkstatt}, einen weiteren Schlüssel zu einer schon bestehenden Anlage nur, wenn Sie die Sicherungskarte vorlegen.',
  informationsgewinn: [
    'Dass die Feuerwehr Oberhausen Generalhauptschlüssel nicht annimmt und grundsätzlich zwei Objektschlüssel im Depot verlangt, mit Abweichung nach Größe des Bauvorhabens.',
    'An welchen Stellen die Feuerwehr ihren eigenen Halbzylinder stellt und behält, vom Bedienfeld bis zum Hebewerkzeug, und wo eine Generalunterschließung möglich ist.',
    'Was vor der Anschaltung vorliegen muss, von der gestempelten Vereinbarung über das Depot bis zur Meldung des Termins 14 Tage vorher.',
    'Dass die Wirk-Prinzip-Prüfung auch Depot und Tür- und Torsteuerungen umfassen kann und der Feuerwehrplan die Depotart zeigt.',
    'Wie Sabotagemeldung, Ausfall und Kosten des Depots in Oberhausen geregelt sind.',
    'Dass in der Siedlung Dunkelschlag seit März 2026 auch Vorhaben ohne Baugenehmigung eine Genehmigung brauchen, mit Straßen, Bußgeldrahmen und dem begonnenen Verfahren für einen Denkmalbereich.',
    'Wie viele Wohnungen Oberhausen hat und wie hoch der Anteil in Mehrfamilienhäusern im Vergleich zum Land ist.',
  ],
  kopfzeichnung: null,
  umland: {
    radiusKm: 30,
    mindestEinwohner: 50_000,
  },
  abschnitte: [
    {
      id: 'depot-oberhausen',
      titel: 'Feuerwehrschlüsseldepot in Oberhausen: zwei Objektschlüssel, keine Abgabe an die Feuerwehr',
      lead: 'Die Feuerwehr Oberhausen regelt den Zugang zu Gebäuden mit Brandmeldeanlage in ihren Anschlussbedingungen. Maßgeblich ist der Stand vom 14.02.2025.',
      teile: [
        {
          art: 'regeln',
          regeln: [
            {
              fundstelle: 'Anschlussbedingungen Ziffer 2 Abs. 1',
              geltung: 'Zugang',
              text: 'Die Einsatzkräfte müssen bei ihrem Eintreffen ohne Gewalt zur Brandmeldeanlage und in alle Bereiche kommen, die sie überwacht. Ob dafür ein Feuerwehrschlüsseldepot nötig ist, stimmen Sie mit dem Vorbeugenden Brandschutz ab.',
              belege: ['ob-tab'],
            },
            {
              fundstelle: 'Anschlussbedingungen Ziffer 2 Abs. 1',
              geltung: 'Generalhauptschlüssel',
              text: 'Objektschlüssel, also Generalhauptschlüssel, die in einer großen Anlage alle Türen öffnen, nimmt die Feuerwehr nicht in eigene Verwahrung. Sie gehören ins Depot am Gebäude.',
              belege: ['ob-tab'],
            },
            {
              fundstelle: 'Anschlussbedingungen Ziffer 2 Abs. 2',
              geltung: 'Anzahl im Depot',
              text: 'Im Depot liegen grundsätzlich zwei Objektschlüssel. Je nach Größe des Bauvorhabens kann die Brandschutzdienststelle mehr verlangen oder einem einzigen Schlüssel zustimmen.',
              belege: ['ob-tab'],
            },
            {
              fundstelle: 'Anschlussbedingungen Ziffer 2 Abs. 2',
              geltung: 'Vereinbarung',
              text: 'Für die Einrichtung eines Depots gelten besondere Vereinbarungen. Sie fordern sie beim Vorbeugenden Brandschutz der Feuerwehr an.',
              belege: ['ob-tab'],
            },
            {
              fundstelle: 'Anschlussbedingungen Ziffer 2 Abs. 3',
              geltung: 'Freischaltelement',
              text: 'Damit die Feuerwehr das Depot öffnen kann, ohne dass die Brandmeldeanlage Alarm auslöst, braucht es ein vom VdS anerkanntes Freischaltelement auf einer eigenen Meldergruppe. Betätigt, löst es nur die Blitzleuchte, die Entriegelung des Depots und die Übertragungseinrichtung aus.',
              belege: ['ob-tab'],
            },
            {
              fundstelle: 'Anschlussbedingungen Ziffer 3 Abs. 1 und 3',
              geltung: 'Feuerwehrraum',
              text: 'Bei einer neuen Brandmeldeanlage oder einer wesentlichen baulichen Änderung gehören Bedienfeld, Anzeigetableau und Laufkarten in einen eigenen Feuerwehrraum mit direktem Zugang von außen. Die Laufkarten zeigen den Weg zum ausgelösten Melder. Diesen Zugang kennzeichnen eine rote Blitzleuchte und ein Hinweisschild. Steht dem etwas entgegen, sprechen Sie rechtzeitig mit dem Vorbeugenden Brandschutz.',
              belege: ['ob-tab'],
            },
          ],
          hinweis: 'Abweichende Regeln im Einzelfall hält sich die Feuerwehr nach Ziffer 12 offen. Fragen Sie vor der Planung nach der Fassung, die für Ihr Gebäude gilt.',
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Einen Generalhauptschlüssel können Sie der Feuerwehr in Oberhausen also nicht in Verwahrung geben. Er gehört in das Depot am Gebäude, und die Depotschlüssel zählen Sie bei der Bestellung Ihrer Anlage gleich mit.',
        },
      ],
    },
    {
      id: 'feuerwehrzylinder-oberhausen',
      titel: 'Wo die Feuerwehr Oberhausen ihren eigenen Halbzylinder setzt',
      lead: 'Einige Schlösser rund um die Brandmeldeanlage bekommen keinen Zylinder aus Ihrer Anlage. Die Feuerwehr stellt dafür eigene Halbzylinder, sie bleiben ihr Eigentum. Für Bedienfeld und Anzeigetableau nennt sie das ausdrücklich kostenfrei.',
      teile: [
        {
          art: 'tabelle',
          titel: 'Feuerwehrschließung und andere Schlüssel nach den Oberhausener Anschlussbedingungen',
          spalten: ['Stelle', 'Schließung', 'Fundstelle'],
          zeilen: [
            {
              zellen: [
                'Feuerwehrbedienfeld, Feuerwehranzeigetableau und andere Feuerwehreinrichtungen',
                'Halbzylinder der Feuerwehrschließung, kostenfrei von der Feuerwehr gestellt und in ihrem Eigentum',
                'Ziffer 2 Abs. 2',
              ],
              belege: ['ob-tab'],
            },
            {
              zellen: [
                'Halterung der Leiter für Melder in Zwischendecken',
                'Feuerwehrschließung mit Halbzylinder der Feuerwehr oder, abgestimmt mit der Brandschutzdienststelle, eine Generalunterschließung, also ein Zylinder, den auch der Objektschlüssel öffnet',
                'Ziffer 7.2.1 Abs. 2',
              ],
              belege: ['ob-tab'],
            },
            {
              zellen: [
                'Halterung des Hebewerkzeugs für Bodenplatten, gut sichtbar in der Brandmeldezentrale',
                'Feuerwehrschließung mit Halbzylinder der Feuerwehr',
                'Ziffer 7.2.2 Abs. 2',
              ],
              belege: ['ob-tab'],
            },
            {
              zellen: [
                'Handfeuermelder nach einer Auslösung',
                'zu öffnen mit einem herkömmlichen Schlüssel für Handfeuermelder, dem Hakenschlüssel',
                'Ziffer 7.1 Abs. 4',
              ],
              belege: ['ob-tab'],
            },
            {
              zellen: [
                'Feuerwehrschlüsseldepot',
                'Objektschlüssel Ihrer eigenen Anlage, grundsätzlich zwei',
                'Ziffer 2 Abs. 2',
              ],
              belege: ['ob-tab'],
            },
          ],
          fussnote: 'Zusammengefasst aus den Anschlussbedingungen der Feuerwehr Oberhausen, Stand 14.02.2025.',
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Im Schließplan lassen Sie deshalb die Stellen frei, an denen der Zylinder der Feuerwehr sitzt. Stimmen Sie an der Leiterhalterung eine Generalunterschließung ab, wird dieser Zylinder Teil Ihrer Anlage. Dann öffnet ihn der Objektschlüssel aus dem Depot.',
        },
        {
          art: 'verweis',
          href: '/tuer-und-schliesstechnik/profilzylinder-und-spezialzylinder',
          text: 'Profil- und Halbzylinder',
          erklaerung: 'Welche Zylinderformen es gibt, vom Halbzylinder bis zum Knaufzylinder. Einen Zylindertausch vor Ort, wie ihn die Seite nennt, leisten wir in Oberhausen nicht.',
        },
      ],
    },
    {
      id: 'anschaltung-oberhausen',
      titel: 'Bevor die Brandmeldeanlage aufgeschaltet wird: Vereinbarung, Unterlagen, Prüfung',
      teile: [
        {
          art: 'schritte',
          titel: 'Vom Depot bis zur Anschaltung in Oberhausen',
          schritte: [
            {
              titel: 'Vereinbarung anfordern',
              text: 'Die besonderen Vereinbarungen für das Depot gibt es beim Vorbeugenden Brandschutz der Feuerwehr. Unterschrieben und gestempelt gehören sie zu den Unterlagen für die Anschaltung.',
              belege: ['ob-tab'],
            },
            {
              titel: 'Termin melden',
              text: 'Den Termin für die Anschaltung teilen Sie der Feuerwehr mindestens 14 Tage vorher mit. Alle anderen Beteiligten an der Abnahme informieren Sie oder Ihr Errichter rechtzeitig selbst.',
              belege: ['ob-tab'],
            },
            {
              titel: 'Unterlagen übergeben',
              text: 'Bis zum Termin müssen der Feuerwehr unter anderem der Prüfbericht eines staatlich anerkannten Prüfsachverständigen und der Nachweis der Sabotageweiterleitung vorliegen. Dazu kommen die Anerkennung der Anschlussbedingungen im Original und Feuerwehrpläne in dreifacher Ausführung samt PDF.',
              belege: ['ob-tab'],
            },
            {
              titel: 'Funktionsprüfung',
              text: 'Vor der Anschaltung prüft die Feuerwehr die Funktion, Betreiber und Errichter der Brandmeldeanlage müssen dabei sein. Diese Prüfung ist keine gutachterliche Abnahme der Anlage.',
              belege: ['ob-tab'],
            },
          ],
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Die Wirk-Prinzip-Prüfung klärt, ob alle mit der Brandmeldeanlage verbundenen Einrichtungen richtig zusammenwirken. Ein staatlich anerkannter Prüfsachverständiger nimmt sie ab, je nach Bau auch für das Depot mit seinen Anlagenteilen und die Tür- und Torsteuerungen. Fällig ist sie vor der Inbetriebnahme des Gebäudes und nach wesentlichen Änderungen an der Brandmeldeanlage.',
              belege: ['ob-tab'],
            },
            {
              text: 'Im Objektplan des Feuerwehrplans stehen Lage und Art des Depots, etwa FSD-1 oder FSD-3 nach der Klasse des Depots, dazu Blitzleuchte und Freischaltelement. In den Geschossplänen steht das Depot mit seiner Art.',
              belege: ['ob-plaene'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Gehören zur Anlage gesteuerte Türen oder Tore, prüft der Sachverständige auch sie. Stimmen Sie Zylinder, Schlösser und Steuerung deshalb vorher mit dem Errichter ab, damit beim Termin alles zusammenpasst.',
        },
      ],
    },
    {
      id: 'betrieb-oberhausen',
      titel: 'Sabotage, Ausfall und Kosten des Depots in Oberhausen',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Wird das Depot sabotiert, muss die Meldung an eine ständig besetzte Stelle gehen, so verlangen es DIN 14675 und VdS 2350. Dafür schließen Sie einen Vertrag mit einer jederzeit besetzten, vom VdS zugelassenen Stelle, etwa einem Wach- und Sicherheitsunternehmen.',
              belege: ['ob-tab'],
            },
            {
              text: 'Die Weiterleitung der Störungen ist zu dokumentieren. Nachweise über die Meldungsweiterleitung legen Sie auf Verlangen vor, auch bei der wiederkehrenden Prüfung oder der Brandverhütungsschau.',
              belege: ['ob-tab'],
            },
            {
              text: 'Fällt ein baurechtlich gefordertes Depot aus, stimmen Sie Ersatzmaßnahmen unverzüglich mit der Brandschutzdienststelle und der Bauordnungsbehörde ab.',
              belege: ['ob-tab'],
            },
            {
              text: 'Einrichtung und Instandhaltung von Depot, Freischaltelement und anderen feuerwehrtechnischen Einrichtungen der Brandmeldeanlage sind nach der Feuerwehrsatzung vom 20.12.2016 und ihrem Kostentarif kostenpflichtig. In begründeten Ausnahmefällen kann auf Antrag auf den Kostenersatz verzichtet werden.',
              belege: ['ob-tab'],
            },
            {
              text: 'Bauliche, betriebliche und Nutzungsänderungen melden Sie der Feuerwehr unverzüglich und bringen die Objektinformationen auf den neuen Stand.',
              belege: ['ob-tab'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Tauschen Sie die Schließanlage, müssen die Objektschlüssel im Depot zur neuen Anlage passen. Sprechen Sie den Wechsel deshalb vorher mit dem Vorbeugenden Brandschutz ab, damit im Depot nie ein Schlüssel der alten Anlage liegt.',
        },
      ],
    },
    {
      id: 'dunkelschlag-oberhausen',
      titel: 'Siedlung Dunkelschlag bei Sterkrade: Genehmigung auch ohne Bauantrag',
      lead: 'Für die ehemalige Arbeitersiedlung Dunkelschlag hat der Rat am 15.12.2025 eine Erhaltungssatzung nach § 172 BauGB beschlossen, mit der die Stadt das Bild des Gebiets bewahren will. Bekannt gemacht wurde sie im Amtsblatt vom 02.03.2026, sie gilt seit dem Tag danach.',
      teile: [
        {
          art: 'regeln',
          regeln: [
            {
              fundstelle: '§ 1 Erhaltungssatzung Dunkelschlag',
              geltung: 'Gebiet',
              text: 'Die Satzung gilt an Dammstraße, Erzstraße und Zechenstraße, in Teilen auch an Grubenstraße, Schachtstraße, Weierstraße und Weseler Straße. Die Flurstücke zählt sie einzeln auf.',
              belege: ['ob-amtsblatt'],
            },
            {
              fundstelle: '§ 3 Abs. 1',
              geltung: 'Genehmigung',
              text: 'Wer im Gebiet eine bauliche Anlage ändert, zurückbaut, anders nutzt oder neu errichtet, braucht dafür eine Genehmigung.',
              belege: ['ob-amtsblatt'],
            },
            {
              fundstelle: '§ 3 Abs. 2',
              geltung: 'Vorhaben ohne Baugenehmigung',
              text: 'Der Vorbehalt gilt auch für Vorhaben, die nach der Bauordnung NRW oder anderen Gesetzen keine Genehmigung brauchen.',
              belege: ['ob-amtsblatt'],
            },
            {
              fundstelle: '§ 3 Abs. 3',
              geltung: 'Versagung',
              text: 'Versagt werden darf die Genehmigung für eine Änderung nur aus einem Grund. Die Anlage prägt allein oder zusammen mit anderen das Ortsbild oder die Stadtgestalt oder hat sonst städtebauliche, vor allem geschichtliche oder künstlerische Bedeutung.',
              belege: ['ob-amtsblatt'],
            },
            {
              fundstelle: '§ 4 und § 5',
              geltung: 'Antrag und Bußgeld',
              text: 'Den Antrag stellen Sie bei der Stadt mit den Bauvorlagen nach § 70 BauO NRW. Wer ohne Genehmigung rückbaut oder ändert, handelt ordnungswidrig, die Geldbuße reicht bis 30.000 Euro.',
              belege: ['ob-amtsblatt'],
            },
          ],
          hinweis: 'Satzungstext nach dem Amtsblatt für die Stadt Oberhausen Nr. 4/2026. Die genaue Grenze zeigt der Lageplan, der zur Satzung gehört.',
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Die Siedlung entstand zwischen 1904 und 1910 im Auftrag der Gutehoffnungshütte für Beschäftigte der nahen Zechen. Jedes Arbeiterwohnhaus war für bis zu sechs Familien gebaut.',
              belege: ['ob-amtsblatt'],
            },
            {
              text: 'Seit 1986 steht die ganze Siedlung unter Denkmalschutz, eine Bürgerinitiative hatte sich dafür eingesetzt. Am selben Tag wie die Erhaltungssatzung hat der Rat beschlossen, für Dunkelschlag eine Denkmalbereichssatzung aufzustellen.',
              belege: ['ob-amtsblatt'],
            },
            {
              text: 'Seit der Bekanntmachung dieses Beschlusses gilt in Dunkelschlag vorläufiger Denkmalschutz. Jede Veränderung an einem Gebäude oder an Teilen davon braucht dann die Erlaubnis der Unteren Denkmalbehörde, ob das Haus selbst Denkmal ist oder nicht.',
              belege: ['ob-amtsblatt'],
            },
            {
              text: 'Auf eine Baugenehmigung kommt es dabei nicht an. Tritt die Denkmalbereichssatzung nicht binnen zwei Jahren in Kraft, entfällt der vorläufige Schutz. Eigene Regeln für Haustür oder Schloss enthält die Erhaltungssatzung für Dunkelschlag nicht.',
              belege: ['ob-amtsblatt'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Bevor Sie in Dunkelschlag eine Haustür, ein Schloss oder einen Beschlag erneuern, fragen Sie bei der Unteren Denkmalbehörde der Stadt nach, welche Erlaubnis Sie brauchen.',
        },
      ],
    },
    {
      id: 'bestand-oberhausen',
      titel: 'Wohnen in Oberhausen: der Bestand nach Haustypen',
      teile: [
        {
          art: 'zahlen',
          hinweis: 'Zahlen aus dem Wohnungsmarktprofil 2025 der NRW.BANK mit Datenstand 2024. Die eigenen Aufträge unseres Betriebs fließen in keine dieser Zahlen ein.',
          eintraege: [
            {
              art: 'wohnungen',
              zahl: '111.958',
              einheit: 'Wohnungen in Oberhausen im Jahr 2024',
              text: 'In drei Jahren wuchs der Bestand um 0,5 Prozent, in zehn Jahren um 2,4 Prozent. Fertiggestellt wurden 2024 genau 200 Wohnungen, Umbauten im Bestand eingerechnet.',
              belege: ['ob-nrwbank'],
              folge: 'Neubau ist in Oberhausen selten, die meisten Türen gehören zu vorhandenen Häusern. Eine ältere Schließanlage erweitern wir nur gegen Sicherungskarte und klären vorher, ob ihr System noch lieferbar ist.',
            },
            {
              art: 'mehrfamilienhaeuser',
              zahl: '71,3 %',
              einheit: 'Anteil der Wohnungen in Mehrfamilienhäusern 2024',
              text: 'Im Land Nordrhein-Westfalen sind es 57,6 Prozent. In Ein- und Zweifamilienhäusern liegen in Oberhausen 26,8 Prozent der Wohnungen, den Rest bilden Wohnheimplätze und Wohnungen in Nichtwohngebäuden.',
              belege: ['ob-nrwbank'],
            },
          ],
        },
      ],
    },
    {
      id: 'auftrag-oberhausen',
      titel: 'Objektschlüssel und Zylinder für Oberhausen anfragen',
      lead: 'Wir fertigen Schließanlagen nach Ihrem Schließplan, auch mit den Objektschlüsseln für das Depot. Eine vorhandene Anlage ergänzen wir um Nachschlüssel oder Ersatzzylinder nur, wenn Sie die Sicherungskarte vorlegen. Die Halbzylinder der Feuerwehrschließung bekommen Sie von der Feuerwehr, nicht von uns.',
      teile: [{ art: 'wege' }, { art: 'ablauf' }],
    },
    {
      id: 'versand-oberhausen',
      titel: 'Ihre Sendung nach Oberhausen',
      teile: [{ art: 'versandarten' }, { art: 'werkstatt' }],
    },
  ],
  belege: [
    {
      id: 'ob-tab',
      titel: 'Anschlussbedingungen für die Anschaltung von Teilnehmern und Objekten an die Alarmübertragungsanlage der Stadt Oberhausen',
      herausgeber: 'Stadt Oberhausen, Feuerwehr',
      url: 'https://www.oberhausen.de/de/index/rathaus/verwaltung/burgerservice-offentliche-ordnung-personal-und-it/feuerwehr/vorbeugende-gefahrenabwehr/vb_material/anschlussbedingungen_bma_20250214.pdf',
      stand: 'Stand 14.02.2025',
      abgerufen: '2026-12-13',
      art: 'dokument',
    },
    {
      id: 'ob-plaene',
      titel: 'Informationsbroschüre zur Erstellung von Feuerwehrplänen nach DIN 14095',
      herausgeber: 'Stadt Oberhausen, Feuerwehr',
      url: 'https://www.oberhausen.de/de/index/rathaus/verwaltung/burgerservice-offentliche-ordnung-personal-und-it/feuerwehr/vorbeugende-gefahrenabwehr/vb_material/informationsbroschuere_zur_feuerwehrplanerstellung_2025.pdf',
      stand: 'Stand April 2025',
      abgerufen: '2026-12-13',
      art: 'dokument',
    },
    {
      id: 'ob-amtsblatt',
      titel: 'Amtsblatt Nr. 4/2026: Erhaltungssatzung und Aufstellungsbeschluss Denkmalbereichssatzung für die ehemalige Arbeitersiedlung Dunkelschlag',
      herausgeber: 'Stadt Oberhausen',
      url: 'https://www.oberhausen.de/de/index/rathaus/verwaltung/verwaltungsfuehrung/pressestelle-virtuelles-rathaus/amtsblatt/archiv-2026/amtsblatt-nr-4-2026.pdf',
      stand: 'Amtsblatt vom 02.03.2026, Satzung vom 23.02.2026',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'Ehemalige Arbeitersiedlung Dunkelschlag, Oberhausen-Sterkrade',
    },
    {
      id: 'ob-nrwbank',
      titel: 'Wohnungsmarktprofil 2025 Oberhausen',
      herausgeber: 'NRW.BANK, Wohnungsmarktbeobachtung',
      url: 'https://www.nrwbank.de/.galleries/downloads/Research/wob/WMP/kreisfreie-staedte/NRW.BANK-Wohnungsmarktprofil-Oberhausen-2025.pdf',
      stand: 'Februar 2026, Daten 2024',
      abgerufen: '2026-12-13',
      art: 'statistik',
    },
  ],
};
