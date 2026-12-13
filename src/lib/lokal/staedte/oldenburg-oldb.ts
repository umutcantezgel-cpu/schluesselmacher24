/*
 * Hub Oldenburg (Oldb) (Welle 9 des Auftrags „Lokal“). Jede Aussage ist an der genannten Quelle nachgelesen (Abruf
 * 13.12.2026); Rechercheprotokoll in _werkstatt/lokal/protokolle/recherche-oldenburg-oldb.md mit Nachrecherche.
 * `{werkstatt}` setzt die Seite aus den Einstellungen ein.
 *
 * Gliederung für Oldenburg: Anschlussbedingungen der Feuerwehr mit Schlüsselregeln gibt es öffentlich nicht. Dafür
 * hat die Stadt drei Siedlungen aus den 1920er Jahren unter Erhaltungssatzung gestellt und für die Innenstadt eine
 * Bauvorschrift, die Häusing und Ladeneingang regelt. Das trägt die ersten beiden Abschnitte: eine Vergleichstabelle
 * der Erhaltungsziele zu Eingang und Garten, dann die Innenstadt mit Häusing-Tor und Eingangsbreite als Regeln.
 * Danach der Antrag bei der Denkmalschutzbehörde als Schrittfolge, der Feuerwehrplan und die Zahlen der städtischen
 * Statistik und des Studierendenwerks. Keine Umlandzeichnung.
 */

import type { StadtHub } from '../typen';

export const OLDENBURG_OLDB: StadtHub = {
  slug: 'oldenburg-oldb',
  gemeindeschluessel: '03403000',
  stand: '2026-12-13',
  titel: 'Schließtechnik für Oldenburg: Siedlungen mit Erhaltungssatzung, Tore zwischen Innenstadthäusern und Eingangsbreite',
  kurzantwort:
    'In drei Oldenburger Siedlungen ist selbst eine verfahrensfreie Änderung am Haus genehmigungspflichtig, in der Innenstadt regelt eine Bauvorschrift Tore zwischen Häusern und die Eingangsbreite. Zylinder und Schließanlagen dafür fertigen wir in {werkstatt}, und wer schon eine Anlage hat, belegt mit ihrer Sicherungskarte die Berechtigung für weitere Schlüssel.',
  informationsgewinn: [
    'Was die drei Oldenburger Erhaltungssatzungen Wardenburgstraße, Rüthningstraße und Friedrich-August-Platz zu Hauseingang, Pfeilern, Hecken und Einfriedungen als Ziel nennen, nebeneinander gestellt.',
    'Dass der Satzungstext selbst Türen nicht regelt und die Stadt eine Erhaltungssatzung ausdrücklich von einer Gestaltungssatzung abgrenzt, die etwa die Farbe von Eingangstüren bestimmen könnte.',
    'Wie hoch und wo ein Tor in der Häusing der Innenstadt stehen darf und warum die Stadt dabei auf Durchlüftung achtet.',
    'Dass ein Eingang ohne Sockel in der Innenstadt höchstens 40 Prozent der Fassadenbreite einnehmen darf, mit Ausnahme bis 80 Prozent, wenn vor allem Gastronomie es wegen geringer Gebäudebreite erfordert.',
    'Welche Unterlagen das Antragsformular der Oldenburger Denkmalschutzbehörde verlangt.',
    'Wie viele Wohnungen und Wohnheimplätze die Stadt zählt, mit Jahr und Stichtag.',
  ],
  kopfzeichnung: null,
  umland: { radiusKm: 25, mindestEinwohner: 50_000 },
  abschnitte: [
    {
      id: 'siedlungen-oldenburg',
      titel: 'Wardenburgstraße, Rüthningstraße, Friedrich-August-Platz: was die Erhaltungssatzungen am Eingang schützen',
      lead: 'Den Kern aller drei Siedlungen hat die Oldenburger Wohnungsbaugesellschaft GSG ab den 1920er Jahren geplant und gebaut. Seit 2021 und 2023 schützt jede eine eigene Erhaltungssatzung der Stadt.',
      teile: [
        {
          art: 'tabelle',
          titel: 'Erhaltungsziele zu Eingang, Zugang und Vorgarten',
          spalten: ['Siedlung', 'Am Hauseingang', 'Vorgarten und Einfriedung'],
          zeilen: [
            {
              zellen: [
                'Wardenburgstraße, Doppelhäuser von 1925/26 und 1929',
                'Die ursprüngliche Lage der Hauseingänge bleibt, teils in Backstein gefasst und mit kleinem Vorsprung darüber.',
                'Keine Einfriedung. Zur Straße grenzt nur das Gefälle den erhöhten Vorgarten ab.',
              ],
              belege: ['ol-wardenburg-begr'],
            },
            {
              zellen: [
                'Wardenburgstraße, Zwei- und Mehrfamilienhäuser von 1935/37',
                'Die Hauseingänge mit Vordach bleiben an ihrer Stelle.',
                'Zwei Backsteinpfeiler markieren den Zugang, eine Hecke fasst den Garten ein.',
              ],
              belege: ['ol-wardenburg-begr'],
            },
            {
              zellen: [
                'Rüthningstraße',
                'Bei den Punkthäusern bleibt die leicht zurückspringende Eingangstür mit kleinen Fenstern zu beiden Seiten.',
                'Vorgärten ohne Einfriedung, vor den Punkthäusern höchstens eine niedrige Hecke.',
              ],
              belege: ['ol-ruethning-begr'],
            },
            {
              zellen: [
                'Friedrich-August-Platz',
                'Westlich und östlich des Platzes bleiben erhöhte, eingerückte Eingänge, je zwei einander zugeordnet und ohne zusätzlichen Wetterschutz. An den Reihenhausstraßen bleiben erhöhte Eingänge ohne Anbau, ein untergeordneter Wetterschutz ist möglich.',
                'Nördlich und südlich grenzen Hecken oder begrünte Zäune die Gärten zum Platz ab. Westlich und östlich und an den Reihenhausstraßen bleiben die Vorgärten ohne Einfriedung.',
              ],
              belege: ['ol-fap-begr'],
            },
          ],
          fussnote:
            'Die Ziele stehen in der Begründung der jeweiligen Satzung und sind hier gekürzt. Welche Grundstücke erfasst sind, zeigt allein der Lageplan.',
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Der Satzungstext ist in allen drei Gebieten gleich gebaut. Ob eine bauliche Anlage abgerissen, zurückgebaut, geändert, anders genutzt oder neu errichtet wird: Die Stadt Oldenburg muss es vorher auf Antrag genehmigen.',
              belege: ['ol-wardenburg-satzung', 'ol-ruethning-satzung', 'ol-fap-satzung'],
            },
            {
              text: 'Laut Begründung gilt das auch für Vorhaben, die nach der Niedersächsischen Bauordnung verfahrensfrei wären. Ein Abriss oder Umbau ohne diese Genehmigung ist eine Ordnungswidrigkeit, für die die Satzung bis zu 30.000 Euro Bußgeld nennt.',
              belege: ['ol-wardenburg-begr', 'ol-wardenburg-satzung'],
            },
            {
              text: 'Was mit gültiger Baugenehmigung gebaut oder schon modernisiert wurde, genießt Bestandsschutz und muss nicht zurückgebaut werden.',
              belege: ['ol-wardenburg-begr'],
            },
            {
              text: 'Die Stadt warnt ausdrücklich davor, die Erhaltungssatzung mit einer Gestaltungssatzung zu verwechseln. Erst eine Gestaltungssatzung könnte etwa die Farbe von Eingangstüren festlegen, die Erhaltungssatzung erfasst nur, was städtebaulich wirkt.',
              belege: ['ol-erhaltung-seite'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Ein neuer Zylinder in der vorhandenen Haustür ändert an Lage und Gestalt des Eingangs nichts. Soll die ganze Tür ersetzt werden, klären Sie vorher mit der Stadt, ob sie das als Änderung genehmigen muss.',
        },
      ],
    },
    {
      id: 'innenstadt-oldenburg',
      titel: 'Innenstadt im Wallring: Tor in der Häusing und Breite des Eingangs',
      lead: 'Für die Altstadt innerhalb des Wallrings und beide Seiten der Heiligengeiststraße gilt eine örtliche Bauvorschrift über Gestaltung und Werbung, bekannt gemacht im August 2016.',
      teile: [
        {
          art: 'regeln',
          regeln: [
            {
              fundstelle: '§ 11 Abs. 2',
              geltung: 'Häusing oder Traufgasse',
              text: 'Die Häusing, den schmalen Gang zwischen zwei Häusern, darf ein Bauteil im Erdgeschoss bis 2,5 m Höhe schließen. Es muss sich in Material und Farbe von der Fassade abheben und mindestens 0,2 m hinter der Bauflucht stehen.',
              belege: ['ol-oebv'],
            },
            {
              fundstelle: '§ 13 Abs. 1',
              geltung: 'Eingang im Erdgeschoss',
              text: 'Eine Öffnung für Eingang oder Zugang ohne Sockel nimmt höchstens 40 Prozent der Fassadenbreite ein. Ausnahmsweise sind bis 80 Prozent möglich, wenn die Nutzung, vor allem Gastronomie, es wegen geringer Gebäudebreite erfordert.',
              belege: ['ol-oebv'],
            },
            {
              fundstelle: '§ 18',
              geltung: 'Abweichung',
              text: 'Auf Antrag kann die Stadt Abweichungen zulassen, wenn das Wohl der Allgemeinheit sie erfordert. Ebenso, wenn sie städtebaulich vertretbar sind und die Regel sonst eine offenbar unbeabsichtigte Härte brächte. Unter Würdigung der Nachbarinteressen muss die Abweichung mit den öffentlichen Belangen vereinbar sein.',
              belege: ['ol-oebv'],
            },
            {
              fundstelle: '§ 19',
              geltung: 'Verstoß',
              text: 'Wer gegen die Gestaltungsregeln baut oder bauen lässt, handelt ordnungswidrig. Die Geldbuße reicht bis 500.000 Euro.',
              belege: ['ol-oebv'],
            },
          ],
          hinweis: 'In eigenen Worten aus der Bauvorschrift von 2016. Es zählt ihr Wortlaut.',
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Die Begründung erklärt, warum. Früher wurden Häusingen oft so zugebaut, dass zwei Häuser optisch verschmolzen. Künftig soll ein Abschluss deshalb nur noch im Erdgeschoss stehen, etwa als Einfriedung des Grundstücks.',
              belege: ['ol-oebv-begr'],
            },
            {
              text: 'Gerade bei engen Abständen soll die Häusing dabei durchlüftet bleiben, damit keine Bauschäden entstehen. Den Denkmalschutz lässt die Bauvorschrift unberührt, er kann weiter gehen.',
              belege: ['ol-oebv-begr', 'ol-oebv'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Für ein Tor in der Häusing passt ein offenes Gitter, das den Gang lüftet, mit Torschloss und Halbzylinder, einem Zylinder mit nur einer Schlüsselseite. Hat der Torzylinder dieselbe Schließung wie die Haustür, genügt Ihnen am Schlüsselbund ein Schlüssel für Tor und Tür.',
        },
      ],
    },
    {
      id: 'denkmalantrag-oldenburg',
      titel: 'Denkmalschutz in Oldenburg: Formular, Anlagen und Gebühr bei Änderungen am Eingang',
      teile: [
        {
          art: 'schritte',
          titel: 'Vom Vorhaben zur Genehmigung',
          schritte: [
            {
              titel: 'Stelle',
              text: 'Den Antrag richten Sie an den Fachdienst Bauordnung und Denkmalschutz der Stadt Oldenburg, Untere Denkmalschutzbehörde. Grundlage ist § 10 des Niedersächsischen Denkmalschutzgesetzes.',
              belege: ['ol-denkmal-antrag', 'nds-dschg'],
            },
            {
              titel: 'Baudenkmal benennen',
              text: 'Das Formular fragt nach Anschrift, Gemarkung, Flur und Flurstück des Denkmals und nach der Maßnahme in eigenen Worten.',
              belege: ['ol-denkmal-antrag'],
            },
            {
              titel: 'Anlagen beifügen',
              text: 'Immer beizulegen ist eine genaue Baubeschreibung. Je nach Vorhaben kommen ein Lageplan im Maßstab 1 : 500 oder eine Liegenschaftskarte 1 : 1 000 hinzu, Planungsunterlagen dann, wenn sich Grundriss oder Ansicht ändern.',
              belege: ['ol-denkmal-antrag'],
            },
            {
              titel: 'Nachforderung abwarten',
              text: 'Weitere Unterlagen behält sich die Stadt vor. Für die Genehmigung selbst fällt nach Landesrecht keine Gebühr an.',
              belege: ['ol-denkmal-antrag', 'nds-dschg'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Rat: Nennen Sie im Antrag ausdrücklich, ob Schloss, Beschlag oder nur der Zylinder neu kommen soll. Dann kann die Behörde gezielt nachfragen, und Sie bestellen erst nach ihrer Antwort.',
        },
      ],
    },
    {
      id: 'feuerwehrplan-oldenburg',
      titel: 'Brandmeldeanlage in Oldenburg: Feuerwehrplan und Zufahrt auf dem Grundstück',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Als Eigentümer eines Gebäudes mit Brandmeldeanlage stellen Sie der Feuerwehr Oldenburg in der Regel einen Feuerwehrplan nach festen Gestaltungsrichtlinien bereit. Anlagen und Pläne verwaltet die Abteilung Vorbeugender Brand- und Gefahrenschutz.',
              belege: ['ol-feuerwehr'],
            },
            {
              text: 'Liegt ein Gebäude abseits der öffentlichen Straße, braucht das Grundstück eigene Flächen und Zufahrten für die Feuerwehr. Diese beurteilt und prüft dieselbe Abteilung.',
              belege: ['ol-feuerwehr'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Rat: Regeln zu Schlüsseldepot, Feuerwehrschließung oder Schranken haben wir auf den Seiten der Stadt nicht gefunden. Fragen Sie diese bei der Abteilung an, bevor Sie Zylinder für Zufahrt oder Depot bestellen.',
        },
      ],
    },
    {
      id: 'bestand-oldenburg',
      titel: 'So viele Wohnungen und Wohnheimplätze zählt Oldenburg',
      teile: [
        {
          art: 'zahlen',
          eintraege: [
            {
              art: 'wohnungen',
              zahl: '96.540',
              einheit: 'Wohnungen in Wohngebäuden im Jahr 2025, ohne Wohnheime',
              text: 'Die Stadtstatistik nennt das einen neuen Höchststand, 699 mehr als ein Jahr zuvor. Von 46.136 Wohngebäuden haben 37.604 eine oder zwei Wohnungen.',
              belege: ['ol-statistik'],
            },
            {
              art: 'wohnheimplaetze',
              zahl: '2.268',
              einheit: 'Plätze in neun Studierendenwohnheimen, Stichtag 1. Januar 2026',
              text: 'Auf Häuser der Studierendenwerke entfallen 1.602 dieser Plätze. Auf 17.218 Studierende kommt damit für gut 13 Prozent ein Wohnheimplatz.',
              belege: ['ol-dsw'],
              folge:
                'Bei vielen Zimmern unter einem Dach passt eine Schließanlage, in der jeder Zimmerschlüssel nur seine Tür und die gemeinsamen Eingänge schließt. Ersatzschlüssel gibt es dann nur gegen die Sicherungskarte.',
            },
          ],
        },
      ],
    },
    {
      id: 'auftrag-oldenburg',
      titel: 'Zylinder und Schließanlage für Oldenburg anfragen',
      lead: 'Für eine bestehende Anlage legen Sie die Sicherungskarte vor, sie belegt Ihre Berechtigung für weitere Schlüssel.',
      teile: [{ art: 'wege' }, { art: 'ablauf' }],
    },
    {
      id: 'versand-oldenburg',
      titel: 'Wie Ihre Bestellung nach Oldenburg kommt',
      teile: [{ art: 'werkstatt' }, { art: 'versandarten' }],
    },
  ],
  belege: [
    {
      id: 'ol-wardenburg-satzung',
      titel: 'Erhaltungssatzung für das Gebiet „Wardenburgstraße“',
      herausgeber: 'Stadt Oldenburg (Oldb)',
      url: 'https://www.oldenburg.de/fileadmin/oldenburg/Benutzer/Dateien/40_Stadtplanungsamt/4000/Erhaltungssatzung_Wardenburgstr_231109_Satzung_b.pdf',
      stand: 'vom 30.10.2023, rechtskräftig seit 18.11.2023',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'Stadt Oldenburg (Oldb)',
    },
    {
      id: 'ol-wardenburg-begr',
      titel: 'Begründung zur Erhaltungssatzung „Wardenburgstraße“',
      herausgeber: 'Stadt Oldenburg (Oldb)',
      url: 'https://www.oldenburg.de/fileadmin/oldenburg/Benutzer/Dateien/40_Stadtplanungsamt/401_Staedtebau_Stadterneuerung/Staedtebau_Stadtgestaltung/Erhaltungssatzung_Wardenburgstr_231109_Begruendung_b.pdf',
      stand: '30.10.2023',
      abgerufen: '2026-12-13',
      art: 'dokument',
    },
    {
      id: 'ol-ruethning-satzung',
      titel: 'Erhaltungssatzung für das Gebiet „Rüthningstraße“',
      herausgeber: 'Stadt Oldenburg (Oldb)',
      url: 'https://www.oldenburg.de/fileadmin/oldenburg/Benutzer/Dateien/40_Stadtplanungsamt/401_Staedtebau_Stadterneuerung/Staedtebau_Stadtgestaltung/Erhaltungssatzung_Ruethningstr_231109_Satzung_b.pdf',
      stand: 'vom 30.10.2023, rechtskräftig seit 18.11.2023',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'Stadt Oldenburg (Oldb)',
    },
    {
      id: 'ol-ruethning-begr',
      titel: 'Begründung zur Erhaltungssatzung „Rüthningstraße“',
      herausgeber: 'Stadt Oldenburg (Oldb)',
      url: 'https://www.oldenburg.de/fileadmin/oldenburg/Benutzer/Dateien/40_Stadtplanungsamt/401_Staedtebau_Stadterneuerung/Staedtebau_Stadtgestaltung/Erhaltungssatzung_Ruethningstr_231109_Begruendung_b.pdf',
      stand: '30.10.2023',
      abgerufen: '2026-12-13',
      art: 'dokument',
    },
    {
      id: 'ol-fap-satzung',
      titel: 'Erhaltungssatzung für das Gebiet „Friedrich-August-Platz“',
      herausgeber: 'Stadt Oldenburg (Oldb)',
      url: 'https://www.oldenburg.de/fileadmin/oldenburg/Benutzer/Dateien/40_Stadtplanungsamt/401_Staedtebau_Stadterneuerung/Staedtebau_Stadtgestaltung/Aktuelle_Projekte/Erhaltungssatzung_Fr.-Aug.-Platz_barrierefrei.pdf',
      stand: 'beschlossen am 19.07.2021, rechtskräftig seit 04.09.2021',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'Stadt Oldenburg (Oldb)',
    },
    {
      id: 'ol-fap-begr',
      titel: 'Begründung zur Erhaltungssatzung „Friedrich-August-Platz“',
      herausgeber: 'Stadt Oldenburg (Oldb)',
      url: 'https://www.oldenburg.de/fileadmin/oldenburg/Benutzer/Dateien/40_Stadtplanungsamt/401_Staedtebau_Stadterneuerung/Staedtebau_Stadtgestaltung/Aktuelle_Projekte/Erhaltungssatzung_Fr.-Aug.-Platz_Begr_barrierefrei.pdf',
      stand: '19.07.2021',
      abgerufen: '2026-12-13',
      art: 'dokument',
    },
    {
      id: 'ol-erhaltung-seite',
      titel: 'Erhaltungssatzungen',
      herausgeber: 'Stadt Oldenburg (Oldb), Stadtplanung',
      url: 'https://www.oldenburg.de/startseite/leben-umwelt/planen-bauen/stadtplanung/staedtebau-und-stadtgestaltung/erhaltungssatzungen.html',
      abgerufen: '2026-12-13',
      art: 'seite',
    },
    {
      id: 'ol-oebv',
      titel: 'Örtliche Bauvorschrift über Gestaltung und Werbung in der Innenstadt Oldenburg (Oldb.)',
      herausgeber: 'Stadt Oldenburg (Oldb)',
      url: 'https://www.oldenburg.de/fileadmin/oldenburg/Benutzer/Dateien/22_Rechtsamt/6.74_OEBV_Satzungstext_2016.pdf',
      stand: 'aktuelle Lesefassung, Amtsblatt 19/2016 vom 12.08.2016, Ortsrecht Nr. 6.74',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'Stadt Oldenburg (Oldb), Innenstadt',
    },
    {
      id: 'ol-oebv-begr',
      titel: 'Begründung zur Örtlichen Bauvorschrift Innenstadt',
      herausgeber: 'Stadt Oldenburg (Oldb)',
      url: 'https://www.oldenburg.de/fileadmin/oldenburg/Benutzer/Dateien/22_Rechtsamt/6.74_OEBV_Begruendung_2016.pdf',
      stand: 'dem Rat am 30.05.2016 vorgelegt',
      abgerufen: '2026-12-13',
      art: 'dokument',
    },
    {
      id: 'ol-denkmal-antrag',
      titel: 'Antrag auf Erteilung einer denkmalrechtlichen Genehmigung',
      herausgeber: 'Stadt Oldenburg (Oldb), Untere Denkmalschutzbehörde',
      url: 'https://serviceportal.oldenburg.de/downloads/datei/TMpOv7dzTh_vbkjuOt4_NnJCVXFMWnVvb1gyQk9nY2d3VjhLRDdkOHVLSlE4OG5FSGhheVVXLzhNM3hqUmZaSnFNcmhSY01LRFVJK3ZCUnNIVU9Edk95RDZPT2ZZQndvaloxTGFlUTZuYi94c3Y5YzNxZVVHYWE5TzYxWGpEcERpZ0I4Umlta0xqS3dJYlQvN1RjeXBVekx6NUgwaE0xa2tLZC91QT09',
      abgerufen: '2026-12-13',
      art: 'dokument',
    },
    {
      id: 'nds-dschg',
      titel: 'Niedersächsisches Denkmalschutzgesetz (NDSchG), Lesefassung',
      herausgeber: 'Niedersächsisches Ministerium für Wissenschaft und Kultur',
      url: 'https://www.mwk.niedersachsen.de/download/187797/Niedersaechsisches_Denkmalschutzgesetz_Stand_September_2022_.pdf',
      stand: 'Stand 09.09.2022, zuletzt geändert durch Gesetz vom 28.06.2022',
      abgerufen: '2026-12-12',
      art: 'gesetz',
      gebiet: 'Niedersachsen',
    },
    {
      id: 'ol-feuerwehr',
      titel: 'Vorbeugender Brand- und Gefahrenschutz',
      herausgeber: 'Stadt Oldenburg (Oldb), Feuerwehr',
      url: 'https://www.oldenburg.de/startseite/rathaus/informiert-bleiben/im-notfall/feuerwehr/vorbeugender-brand-und-gefahrenschutz.html',
      abgerufen: '2026-12-13',
      art: 'seite',
    },
    {
      id: 'ol-statistik',
      titel: '0401 Wohngebäude und Wohnungen in Wohngebäuden 1990 bis 2025',
      herausgeber: 'Stadt Oldenburg (Oldb), Statistik, nach Daten des Landesamts für Statistik Niedersachsen',
      url: 'https://www.oldenburg.de/fileadmin/oldenburg/Benutzer/Dateien/40_Stadtplanungsamt/402_Geo_und_Daten/Statistik/0401-2025.pdf',
      stand: 'Jahreswerte bis 2025',
      abgerufen: '2026-12-13',
      art: 'statistik',
    },
    {
      id: 'ol-dsw',
      titel: 'Wohnraum für Studierende, Statistische Übersicht 2026',
      herausgeber: 'Deutsches Studierendenwerk',
      url: 'https://www.studierendenwerke.de/fileadmin/user_upload/260916_DSW_Wohnen26_final.pdf',
      stand: 'Stichtag 01.01.2026',
      abgerufen: '2026-12-13',
      art: 'statistik',
    },
  ],
};
