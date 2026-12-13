/*
 * Hub Moers (Welle 16 des Auftrags „Lokal“). Jede Aussage ist an der genannten Quelle nachgelesen
 * (Abruf 13.12.2026); Rechercheprotokoll in _werkstatt/lokal/protokolle/recherche-moers.md.
 * `{werkstatt}` setzt die Seite aus den Einstellungen ein.
 *
 * Gliederung für Moers: Die kreisangehörige Stadt hat eigene Anschlussbedingungen (Teil A), die die Bedingungen der
 * Kreisleitstelle Wesel (Teil B) ergänzen. Teil A regelt das Depot so genau wie kaum eine andere Stadt: mindestens
 * zwei Generalschlüssel, jeder mit Plombe und eigenem Halbzylinder. Die Seite beginnt deshalb beim Zusammenspiel der
 * beiden Teile, geht zum Depot, zu Türen und Zutrittskontrolle, zur Schließung der Feuerwehr, zur Pauschale nach
 * Fehlalarm und endet bei den Satzungen für Meerbeck-Hochstraß, die Schmitthenner-Siedlung und die Innenstadt. Eine
 * städtische Wohnungsgesellschaft mit Bestandszahlen ist nicht belegt.
 */

import type { StadtHub } from '../typen';

export const MOERS: StadtHub = {
  slug: 'moers',
  gemeindeschluessel: '05170024',
  stand: '2026-12-13',
  titel: 'Zwei Generalschlüssel mit Plombe im Depot, moosgrüne Haustür in Meerbeck: Schließtechnik für Moers',
  kurzantwort:
    'In Moers verlangt die Feuerwehr mindestens zwei Generalschlüssel im Depot, jeden mit nummerierter Plombe und über einen eigenen Halbzylinder Ihrer Objektschließung überwacht. Generalschlüssel und Halbzylinder stellen wir in {werkstatt} her, sobald Sie uns die Sicherungskarte Ihrer Anlage vorlegen.',
  informationsgewinn: [
    'Dass in Moers Teil A der Stadt und Teil B der Kreisleitstelle Wesel zusammen gelten.',
    'Dass im Moerser Depot mindestens zwei Generalschlüssel liegen, jeder mit Plombe und eigenem Halbzylinder.',
    'Dass Zugangstüren auch mit Zutrittskontrolle von außen mit dem Generalschlüssel zu öffnen sein müssen.',
    'Was die Feuerwehr Moers nach einem Fehlalarm pauschal berechnet.',
    'Welche Haustüren, Garagentore und Einfriedigungen die Satzung für Meerbeck-Hochstraß zulässt.',
    'Was die Innenstadt-Satzung von 2025 und die Satzungen der Schmitthenner-Siedlung für Türen, Tore und Zäune sagen.',
  ],
  kopfzeichnung: null,
  umland: { radiusKm: 30, mindestEinwohner: 50_000 },
  abschnitte: [
    {
      id: 'teile-moers',
      titel: 'Teil A der Stadt, Teil B des Kreises: die Anschlussbedingungen für Brandmeldeanlagen in Moers',
      lead: 'Moers gehört zum Kreis Wesel, dessen Leitstelle Brandmeldeanlagen aufschaltet. Die Feuerwehr Moers ergänzt die Bedingungen des Kreises für ihr Stadtgebiet.',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Teil A der Feuerwehr Moers gilt in der Fassung vom 10.12.2020 und ergänzt Teil B der Kreisleitstelle nur für das Moerser Stadtgebiet. Abweichungen von Teil A sind mit der Abteilung Vorbeugender Brandschutz abzustimmen und von ihr genehmigen zu lassen.',
              belege: ['mo-teil-a'],
            },
            {
              text: 'Teil B des Kreises Wesel trägt den Stand Juli 2018 und gilt seit dem 1. August 2018. Eine jüngere Fassung eines der beiden Teile haben wir nicht gefunden.',
              belege: ['mo-teil-b'],
            },
            {
              text: 'Die Einverständniserklärung in Teil A nennt beim Kreis Wesel außerdem einen Teil C. Diesen Teil haben wir nicht gelesen.',
              belege: ['mo-teil-a'],
            },
            {
              text: 'Nach Teil B muss die Feuerwehr jederzeit schnell und ohne Gewalt ins Gebäude kommen. Das sichert entweder ein zugelassenes Schlüsseldepot oder eine dauernd besetzte Anlaufstelle an der Feuerwehrzufahrt.',
              belege: ['mo-teil-b'],
            },
            {
              text: 'Der Betrieb eines Depots setzt voraus, dass der Betreiber eine privatrechtliche Vereinbarung mit der Stadt anerkennt. Die Objektschlüssel stellt der Betreiber, das Depot selbst trägt das Schließsystem der Feuerwehr.',
              belege: ['mo-teil-b'],
            },
          ],
        },
      ],
    },
    {
      id: 'depot-moers',
      titel: 'Mindestens zwei Generalschlüssel, jeder mit Plombe und eigenem Halbzylinder: das Moerser Depot',
      teile: [
        {
          art: 'regeln',
          hinweis: 'Anschlussbedingungen für Brandmeldeanlagen, Teil A, Ergänzung für das Stadtgebiet Moers, Fassung V3.04 vom 10.12.2020, Abschnitt „Feuerwehrschlüsseldepot (FSD III)“.',
          regeln: [
            {
              fundstelle: 'Seite 4',
              geltung: 'Generalschließung',
              text: 'Ein Objekt bekommt für die Feuerwehr nur eine einzige Generalschließung.',
              belege: ['mo-teil-a'],
            },
            {
              fundstelle: 'Seite 4',
              geltung: 'Zahl',
              text: 'Mindestens zwei Generalschlüssel sind im Depot zu hinterlegen, aus einsatztaktischen Gründen auch mehr.',
              belege: ['mo-teil-a'],
            },
            {
              fundstelle: 'Seite 4',
              geltung: 'Überwachung',
              text: 'Jeder Generalschlüssel wird im Depot über einen Halbzylinder der Objektschließung überwacht. Dafür braucht es ein Feuerwehr-Schlüsseldepot der Bauart FSD III mit Schlüsselüberwachung für jeden einzelnen Schlüssel.',
              belege: ['mo-teil-a'],
            },
            {
              fundstelle: 'Seite 4',
              geltung: 'Plombe',
              text: 'Jeder Generalschlüssel trägt eine nummerierte Schlüsselplombe.',
              belege: ['mo-teil-a'],
            },
            {
              fundstelle: 'Seite 4',
              geltung: 'Passform',
              text: 'Ob die Schlüssel im Tresor des Depots passen, prüft der Betreiber vorab selbst.',
              belege: ['mo-teil-a'],
            },
            {
              fundstelle: 'Seite 4',
              geltung: 'Transponder',
              text: 'Sollen Transponder eingesetzt werden, sind nur passive zulässig. Das ist vorher im Planungsgespräch zu klären.',
              belege: ['mo-teil-a'],
            },
            {
              fundstelle: 'Seite 4',
              geltung: 'Einbau',
              text: 'Der fachgerechte Einbau des Depots nach VdS 2350 ist schriftlich zu bestätigen. Ein Sabotagealarm darf keinen Feueralarm auslösen.',
              belege: ['mo-teil-a'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Rat: Bestellen Sie so viele Halbzylinder fürs Depot, wie Generalschlüssel hineinkommen, also mindestens zwei. Probieren Sie jeden Schlüssel im eingebauten Halbzylinder, bevor Sie den Termin mit der Feuerwehr vereinbaren.',
        },
      ],
    },
    {
      id: 'zugaenge-moers',
      titel: 'Von außen ohne Gewalt zu öffnen, auch mit Zutrittskontrolle: Türen, Garagen und Laufkartenkasten',
      teile: [
        {
          art: 'regeln',
          hinweis: 'Teil A der Feuerwehr Moers, Fassung vom 10.12.2020, Abschnitte „Zugänglichkeiten“, „Feuerwehr-Laufkarten“ und „Aufzüge“.',
          regeln: [
            {
              fundstelle: 'Seite 5',
              geltung: 'Zugangstüren',
              text: 'Alle Zugangstüren müssen sich mit dem hinterlegten Generalschlüssel von außen ohne Gewalt öffnen lassen. Das gilt auch, wenn das Gebäude ein Zutrittskontrollsystem oder eine Einbruchmeldeanlage bekommt.',
              belege: ['mo-teil-a'],
            },
            {
              fundstelle: 'Seite 5',
              geltung: 'Einbruchmeldeanlage',
              text: 'Löst ein Brandalarm aus, muss der akustische Alarm einer Einbruchmeldeanlage abschalten.',
              belege: ['mo-teil-a'],
            },
            {
              fundstelle: 'Seite 5',
              geltung: 'Zufahrten und Garagen',
              text: 'Zugangs- und Zufahrtskontrollen sind gegebenenfalls für den Brandfall anzusteuern. Bei Garagen ist die Zufahrt während eines Brandalarms zu sperren.',
              belege: ['mo-teil-a'],
            },
            {
              fundstelle: 'Seite 6',
              geltung: 'Laufkartenkasten',
              text: 'Wird der Kasten mit den Laufkarten verschlossen, dann mit der Objektschließung. Eine andere Lösung braucht vorher die Abstimmung mit der Feuerwehr.',
              belege: ['mo-teil-a'],
            },
            {
              fundstelle: 'Seite 6',
              geltung: 'Aufzüge',
              text: 'Am Feuerwehrinformationszentrum sind ein passendes Öffnungswerkzeug und der Schlüssel zum Triebwerksraum oder Steuerschrank des Aufzugs vorzuhalten.',
              belege: ['mo-teil-a'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Auch an einer Tür mit elektronischer Zutrittskontrolle muss der hinterlegte Generalschlüssel passen, etwa über einen Zylinder der Generalschließung. Planen Sie ihn bei der Bestellung mit ein, ebenso den Zylinder für den Laufkartenkasten.',
        },
      ],
    },
    {
      id: 'schliessung-moers',
      titel: 'Freigabe nur auf schriftlichen Antrag, kein Schlüssel für den Betreiber: die Schließung der Feuerwehr',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Für jede Schließung der Feuerwehr an Depot, Freischaltelement, Bedienfeld, Anzeigetableau, Informationszentrum und Einsprechstelle beantragt der Betreiber rechtzeitig schriftlich die Freigabe bei der Feuerwehr Moers.',
              belege: ['mo-teil-a'],
            },
            {
              text: 'Das Freischaltelement sitzt unmittelbar neben dem Depot und bekommt einen Profilhalbzylinder mit der Schließung der Feuerwehr Moers. Wird es betätigt, dürfen weder Brandfallsteuerungen noch ein Evakuierungsalarm auslösen.',
              belege: ['mo-teil-a'],
            },
            {
              text: 'Bedienfeld und Anzeigetableau erhalten die Schließung der jeweiligen Feuerwehr. Für diesen Zylinder bekommt der Betreiber keinen Schlüssel.',
              belege: ['mo-teil-b'],
            },
            {
              text: 'Leitern und Bodenheber für Melder in Zwischendecken und Doppelböden sind beim Informationszentrum bereitzuhalten. Ein Schloss mit der Schließung der Feuerwehr sorgt dafür, dass nur sie diese Geräte benutzen kann.',
              belege: ['mo-teil-b'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Was die Schließung der Feuerwehr Moers trägt, also Freischaltelement, Bedienfeld oder das Schloss an der Leiter, bestellen Sie nicht bei uns. Von uns kommen nur Halbzylinder und Schlüssel Ihrer eigenen Objektschließung.',
        },
      ],
    },
    {
      id: 'fehlalarm-moers',
      titel: 'Knapp zwölfhundert Euro Pauschale, der Rettungswagen extra: was ein Fehlalarm in Moers kostet',
      lead: 'Wofür die Feuerwehr Moers Kostenersatz verlangt, regelt eine Satzung vom 14.02.2020. Eine spätere Fassung haben wir nicht gefunden; den aktuellen Stand nennt Ihnen die Stadt.',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Rückt die Feuerwehr aus, weil eine Brandmeldeanlage nicht bestimmungsgemäß oder missbräuchlich ausgelöst hat, zahlen Eigentümer, Besitzer oder sonst Nutzungsberechtigte der Anlage.',
              belege: ['mo-kosten'],
            },
            {
              text: 'Hat ein Sicherheitsdienst die Brandmeldung ohne die für den Einsatz nötige Prüfung weitergegeben, zahlt statt des Betreibers dieser Dienst.',
              belege: ['mo-kosten'],
            },
            {
              text: 'Der Anspruch entsteht mit dem Ende des Einsatzes und wird mit dem Bescheid fällig, sofern dieser keinen späteren Zeitpunkt nennt.',
              belege: ['mo-kosten'],
            },
            {
              text: 'Teil B des Kreises stellt klar, dass es für den Kostenersatz nicht darauf ankommt, ob Dritte den Alarm vorsätzlich oder fahrlässig verursacht haben.',
              belege: ['mo-teil-b'],
            },
          ],
        },
        {
          art: 'zahlen',
          hinweis: 'Anlage 1 zur Satzung vom 14.02.2020, Tarife zu § 2, Amtsblatt der Stadt Moers Nr. 4 vom 27.02.2020.',
          eintraege: [
            {
              art: 'fehlalarm',
              zahl: '1.177,03',
              einheit: 'Euro Einsatzpauschale nach Fehlauslösung einer Brandmeldeanlage, ohne Rettungswagen',
              text: 'Kommt ein Rettungswagen mit, kommt die Gebühr nach der Gebührensatzung für den Rettungsdienst im Kreis Wesel hinzu.',
              belege: ['mo-kosten'],
            },
            {
              art: 'personal',
              zahl: '53,22',
              einheit: 'Euro je Stunde für Personal im Einsatzdienst',
              text: 'Ein Löschfahrzeug kostet nach demselben Tarif 138,89 Euro je Stunde. Abgerechnet wird je angefangene Viertelstunde, dazu kommt eine Gebühr für den Verwaltungsaufwand.',
              belege: ['mo-kosten'],
            },
          ],
        },
      ],
    },
    {
      id: 'meerbeck-moers',
      titel: 'Moosgrüne Haustür in vorgegebener Form, senkrecht gegliedertes Garagentor, Zaun bis sechzig Zentimeter: Meerbeck-Hochstraß',
      lead: 'Für die Zechen- und Arbeitersiedlung Meerbeck-Hochstraß gilt eine Gestaltungssatzung von 1988, zuletzt geändert 2001. Sie soll den Charakter der Siedlung erhalten und lässt Verbesserungen am Wohnwert zu, solange das Erscheinungsbild bleibt.',
      teile: [
        {
          art: 'regeln',
          hinweis: 'Gestaltungssatzung Moers-Meerbeck-Hochstraß vom 26.07.1988 in der Fassung der 1. Änderung vom 05.11.2001, in Kraft seit 01.01.2002.',
          regeln: [
            {
              fundstelle: '§ 5 Abs. 1 und 2, Seite 3',
              geltung: 'Haustüren',
              text: 'Die Haustypen 01 bis 08 erhalten nur Rahmenholztüren nach den Anlagen 3.1 bis 3.4. Für die Typen 10 bis 17 gelten die Formen der Anlage 3.5.',
              belege: ['mo-meerbeck'],
            },
            {
              fundstelle: '§ 5 Abs. 4 und 5, Seite 3',
              geltung: 'Farbe',
              text: 'Haustüren werden deckend moosgrün gestrichen, RAL 6005, aufgesetzte Zierleisten weiß. Vordächer sind unzulässig.',
              belege: ['mo-meerbeck'],
            },
            {
              fundstelle: '§ 4 Abs. 2, Seite 2',
              geltung: 'Öffnungen',
              text: 'Tür- und Fensteröffnungen bleiben in ursprünglicher Form und Größe. Ausnahmen sind möglich, wenn ein neuer Grundriss den Wohnwert verbessert und das Bild der Siedlung nicht stört.',
              belege: ['mo-meerbeck'],
            },
            {
              fundstelle: '§ 8, Seite 4',
              geltung: 'Garagentore',
              text: 'Erlaubt sind nur senkrecht profilierte Stahltore oder senkrecht verbretterte Holztore, in der Farbe der Haustüren.',
              belege: ['mo-meerbeck'],
            },
            {
              fundstelle: '§ 11, Seite 5',
              geltung: 'Einfriedigungen',
              text: 'An öffentlichen Verkehrsflächen sind Mauern, Hecken oder Holzzäune bis 0,60 Meter Höhe zulässig. Auf den seitlichen Grenzen zwischen Straße und hinterer Bauflucht ist keine Einfriedigung erlaubt.',
              belege: ['mo-meerbeck'],
            },
            {
              fundstelle: '§ 13 Abs. 1 und § 14 Abs. 2, Seite 5 und 6',
              geltung: 'Genehmigung',
              text: 'Die Satzung erklärt nach der damaligen Bauordnung Veränderungen der äußeren Gestaltung, die sie regelt, für genehmigungspflichtig. Vorsätzliche Verstöße bedroht sie mit einer Geldbuße bis zu 50.000 Euro.',
              belege: ['mo-meerbeck'],
            },
          ],
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Nach der heutigen Landesbauordnung brauchen neue Fenster und Türen zwar kein Bauverfahren mehr. An Form und Farbe nach der Satzung ändert das nichts.',
              belege: ['nrw-bauo'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Soll in Meerbeck eine neue Haustür oder ein neues Garagentor kommen, klären Sie Form, Farbe und Verfahren vorher mit der Bauaufsicht der Stadt. Den Schließzylinder nennt die Satzung nicht, er richtet sich nach Ihrer Schließanlage.',
        },
      ],
    },
    {
      id: 'satzungen-moers',
      titel: 'Innenstadt seit 2025, Schmitthenner-Siedlung seit 1989: Türen, Tore und Einfriedungen im Vergleich',
      lead: 'Für zwei weitere Gebiete enthalten Satzungen Regeln für Türen, Tore und Einfriedungen. Briefkästen und Klingelanlagen regelt keine der Moerser Satzungen, die wir gelesen haben.',
      teile: [
        {
          art: 'tabelle',
          titel: 'Regeln für Türen, Tore und Einfriedungen in zwei Moerser Gebieten',
          spalten: ['Gebiet und Satzung', 'Haustür und Tor', 'Einfriedung', 'Außerdem'],
          zeilen: [
            {
              zellen: [
                'Innenstadt, Gestaltungssatzung vom 28.03.2025',
                'Türen im Erdgeschoss nur aus Holz, Metall oder Kunststoff, mit höchstens einem Lichtausschnitt bis 35 Prozent des Türblatts; an Schaufenstern sind Glastüren erlaubt. Tore nur aus Holz oder Metall. Farben nach dem Farbtonkonzept (§ 7 Abs. 10 bis 12)',
                'höchstens 80 Zentimeter, keine Teile aus Kunststoff (§ 16 Abs. 1)',
                'Rollläden und Sicherungsgitter nur ohne kleinere Fensteröffnung und ohne außen aufgesetzten Kasten (§ 7 Abs. 9)',
              ],
              belege: ['mo-innenstadt'],
            },
            {
              zellen: [
                'Schmitthenner-Siedlung Hochstraß, Gestaltungssatzung von 1989, Fassung 2001',
                'Öffnungen von Türen und Toren bleiben in Lage und Maß, ausgenommen das Erdgeschoss von Wohn- und Stallgebäuden, die man von der Straße nicht sieht. Material und Gestaltung sollen sich der ursprünglichen Form anpassen (§ 3 Abs. 2)',
                'in ursprünglicher Form und ursprünglichem Material, soweit von der Straße aus sichtbar (§ 3 Abs. 2)',
                'Nach der Erhaltungssatzung brauchen Abbruch und Änderung eine Genehmigung, auch an Einfriedigungen und Freitreppen (§ 4)',
              ],
              belege: ['mo-schmitthenner', 'mo-erhaltung'],
            },
          ],
          fussnote: 'Die Innenstadtsatzung regelt Gebäudeteile, die Straßen und öffentlichen Grünflächen zugewandt sind (§ 2 Abs. 1). Bebauungspläne, das Denkmalschutzgesetz und die Denkmalbereichssatzungen gehen ihr vor (§ 2 Abs. 2).',
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Die Denkmalbereiche Altmarkt in der Moerser Innenstadt und An der Linde im alten Dorfkern von Repelen bestehen seit Februar 1985. Ihre Satzungen verlangen die Erlaubnis nach § 9 des Denkmalschutzgesetzes auch für Bauarbeiten, die nach der damaligen Freistellungsverordnung keine Baugenehmigung brauchten.',
              belege: ['mo-denkmal-2', 'mo-denkmal-3'],
            },
          ],
        },
      ],
    },
    {
      id: 'stellen-moers',
      titel: 'Wer in Moers Schließungen freigibt, Aufschaltungen terminiert und Satzungsgenehmigungen erteilt',
      teile: [
        {
          art: 'zustaendigkeiten',
          titel: 'Stellen für Moers',
          eintraege: [
            {
              thema: 'Freigabe der Schließungen, Abweichungen von Teil A',
              stelle: 'Feuerwehr Moers, Abteilung Vorbeugender Brandschutz',
              hinweis: 'Mit ihr wird auch der Aufschalttermin vereinbart, spätestens vier Wochen im Voraus.',
              belege: ['mo-teil-a'],
            },
            {
              thema: 'Teil B der Anschlussbedingungen',
              stelle: 'Kreis Wesel, Abteilung Brandschutzdienststelle',
              hinweis: 'Gibt Teil B für die Leitstelle des Kreises heraus. Den Antrag auf Aufschaltung richtet der Betreiber spätestens acht Wochen vorher an den Konzessionsträger der Übertragungsanlage.',
              belege: ['mo-teil-b'],
            },
            {
              thema: 'Kostenersatz nach Fehlalarm',
              stelle: 'Stadt Moers',
              hinweis: 'Erlässt den Bescheid nach der Satzung von 2020.',
              belege: ['mo-kosten'],
            },
            {
              thema: 'Genehmigung in der Schmitthenner-Siedlung',
              stelle: 'Baugenehmigungsbehörde im Einvernehmen mit der Stadt',
              hinweis: 'Genehmigt nur, wenn die Ziele der Erhaltungssatzung nicht beeinträchtigt werden.',
              belege: ['mo-erhaltung'],
            },
          ],
        },
      ],
    },
    {
      id: 'auftrag-moers',
      titel: 'Für Moers bestellen: Depot-Halbzylinder in passender Zahl, Generalschlüssel und Zylinder der Objektschließung',
      lead: 'Legen Sie der Bestellung die Sicherungskarte Ihrer Objektschließung bei, sonst fertigen wir weder Depot-Halbzylinder noch Generalschlüssel. Freischaltelement und Bedienfeld schließt allein die Feuerwehr Moers, dafür liefern wir nichts.',
      teile: [{ art: 'wege' }, { art: 'ablauf' }],
    },
    {
      id: 'versand-moers',
      titel: 'An den Niederrhein geliefert: Zylinder, Generalschlüssel und Anlagen per Paket nach Moers',
      teile: [{ art: 'versandarten' }, { art: 'werkstatt' }],
    },
  ],
  belege: [
    {
      id: 'nrw-bauo',
      titel: 'Bauordnung für das Land Nordrhein-Westfalen (Landesbauordnung 2018, BauO NRW 2018), § 60 Abs. 2 und § 62 Abs. 1 Satz 1 Nr. 11 Buchst. c',
      herausgeber: 'Land Nordrhein-Westfalen, recht.nrw.de',
      url: 'https://recht.nrw.de/lrgv/gesetz/01092026-landesbauordnung-2018-bauo-nrw-2018/',
      stand: 'Fassung gültig ab 01.09.2026',
      abgerufen: '2026-12-13',
      art: 'gesetz',
      gebiet: 'Nordrhein-Westfalen',
    },
    {
      id: 'mo-teil-a',
      titel: 'Anschlussbedingungen für Brandmeldeanlagen, Feuerwehrplan, Teil A, Ergänzung für das Stadtgebiet Moers',
      herausgeber: 'Feuerwehr Moers, Abteilung Vorbeugender Brandschutz',
      url: 'https://www.moers.de/system/files?file=2022-12%2FAnschlussbedingungen+Teil+A+Stadt+Moers.pdf',
      stand: 'Fassung V3.04 vom 10.12.2020',
      abgerufen: '2026-12-13',
      art: 'richtlinie',
      gebiet: 'Stadt Moers',
    },
    {
      id: 'mo-teil-b',
      titel: 'Anschlussbedingungen nichtöffentlicher Brandmeldeanlagen an die Übertragungsanlage der Leitstelle des Kreises Wesel, Teil B',
      herausgeber: 'Kreis Wesel',
      url: 'https://www.kreis-wesel.de/system/files/C1257D23004C5410/documents/anschlussbedingungen_bma_kreis_wesel_teil_b.pdf',
      stand: 'Stand Juli 2018, in Kraft seit 01.08.2018',
      abgerufen: '2026-12-13',
      art: 'richtlinie',
      gebiet: 'Kreis Wesel',
    },
    {
      id: 'mo-kosten',
      titel: 'Satzung über die Erhebung von Kostenersatz für Einsätze und über Entgelte für freiwillige Leistungen der Feuerwehr der Stadt Moers',
      herausgeber: 'Stadt Moers',
      url: 'https://www.moers.de/sites/default/files/C125722E0056AF58/official_journal/amtsblatt_nr._04_vom_27.02.2020.pdf',
      stand: 'Satzung vom 14.02.2020, Amtsblatt Nr. 4 vom 27.02.2020, Seiten 43 bis 47',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'Stadt Moers',
    },
    {
      id: 'mo-meerbeck',
      titel: 'Satzung der Stadt Moers über die äußere Gestaltung baulicher Anlagen für den Bereich der Zechen- und Arbeitersiedlung Moers-Meerbeck-Hochstraß',
      herausgeber: 'Stadt Moers',
      url: 'https://www.moers.de/sites/default/files/C1257297004F4E94/local_law/or61-g04-gestaltung-meerbeck.pdf',
      stand: 'Satzung vom 26.07.1988 in der Fassung der 1. Änderung vom 05.11.2001',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'Siedlung Meerbeck-Hochstraß',
    },
    {
      id: 'mo-innenstadt',
      titel: 'Gestaltungssatzung „Innenstadt Moers“',
      herausgeber: 'Stadt Moers',
      url: 'https://www.moers.de/system/files/2025-04/OR61-G03-Gestaltung-Stadtkern%202025.pdf',
      stand: 'Ratsbeschluss 12.02.2025, Satzung vom 28.03.2025, Amtsblatt Nr. 07 vom 03.04.2025',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'Innenstadt Moers',
    },
    {
      id: 'mo-schmitthenner',
      titel: 'Satzung der Stadt Moers über die Gestaltung baulicher Anlagen im Bereich der Schmitthenner-Siedlung in Moers-Hochstraß',
      herausgeber: 'Stadt Moers',
      url: 'https://www.moers.de/sites/default/files/C1257297004F4E94/local_law/or61-g01-gestaltung-schmitthenner-siedlung.pdf',
      stand: 'Satzung vom 20.09.1989 in der Fassung der 2. Änderung vom 05.11.2001',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'Schmitthenner-Siedlung Hochstraß',
    },
    {
      id: 'mo-erhaltung',
      titel: 'Erhaltungssatzung der Stadt Moers für bauliche Anlagen im Bereich der Schmitthenner-Siedlung in Moers-Hochstraß',
      herausgeber: 'Stadt Moers',
      url: 'https://www.moers.de/sites/default/files/C1257297004F4E94/local_law/or61-e01-erhaltung-schmitthenner-siedlung.pdf',
      stand: 'Satzung vom 20.09.1989 in der Fassung der 1. Änderung vom 05.11.2001',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'Schmitthenner-Siedlung Hochstraß',
    },
    {
      id: 'mo-denkmal-2',
      titel: 'Satzung über den Denkmalbereich Nr. 2 „Altmarkt“',
      herausgeber: 'Stadt Moers',
      url: 'https://www.moers.de/sites/default/files/C1257297004F4E94/local_law/or61-d02-denkmalbereich-nr.2.pdf',
      stand: 'in Kraft seit 05.02.1985',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'Denkmalbereich Altmarkt',
    },
    {
      id: 'mo-denkmal-3',
      titel: 'Satzung über den Denkmalbereich Nr. 3 „An der Linde“',
      herausgeber: 'Stadt Moers',
      url: 'https://www.moers.de/sites/default/files/C1257297004F4E94/local_law/or61-d03-denkmalbereich-nr.3.pdf',
      stand: 'in Kraft seit 05.02.1985',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'Denkmalbereich An der Linde, Repelen',
    },
  ],
};
