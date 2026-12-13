/*
 * Hub Recklinghausen (Welle 14 des Auftrags „Lokal“). Jede Aussage ist an der genannten Quelle nachgelesen (Abruf
 * 13.12.2026); Rechercheprotokoll in _werkstatt/lokal/protokolle/recherche-recklinghausen.md. `{werkstatt}` setzt die
 * Seite aus den Einstellungen ein. Die Fachfirma und der Hersteller des Umstellschlosses sind nach R12 weggelassen.
 *
 * Gliederung für Recklinghausen: Die städtischen Anschlussbedingungen von Juli 2026 regeln zuerst, was im Depot
 * liegt: mindestens zwei gleiche, plombierte Schlüsselsätze. Danach die einheitliche Feuerwehrschließung mit
 * Freigabe und Eigentum der Feuerwehr, dann die Depot-Vereinbarung mit ihren Pflichten bei geänderter Schließanlage,
 * Abnahmetermin und Entgelte, zuletzt die Gestaltungssatzungen der Zechensiedlungen mit Regeln zu Haustür und
 * Einfriedung. Kein Bestandsabschnitt: Für die städtische Wohnungsgesellschaft fand die Recherche keine Zahlen mit
 * Stichtag.
 */

import type { StadtHub } from '../typen';

const BSO = 'https://bso.gkd-re.de/bsointer320/redirect?mandant=320&netz=4&typ=2&id=';

export const RECKLINGHAUSEN: StadtHub = {
  slug: 'recklinghausen',
  gemeindeschluessel: '05562032',
  stand: '2026-12-13',
  titel: 'Zwei plombierte Schlüsselsätze im Depot, Blendrahmentür in der Zechensiedlung: was Recklinghausen vorschreibt',
  kurzantwort:
    'Ins Recklinghauser Feuerwehr-Schlüsseldepot gehören mindestens zwei gleiche Sätze Ihrer Objektschlüssel, jeder plombiert und mit höchstens drei Schlüsseln oder Transpondern. Diese Sätze aus Ihrer Gebäudeschließanlage fertigen wir in {werkstatt}, Nachschlüssel nur gegen die Sicherungskarte; Zylinder der Feuerwehrschließung liefern wir nicht.',
  informationsgewinn: [
    'Dass Recklinghausen seit Juli 2026 mindestens zwei identische Schlüsselsätze im Depot verlangt, jeden mit Plombe, auch wenn er nur aus einem Generalschlüssel besteht.',
    'Wie die einheitliche Feuerwehrschließung beschafft, freigegeben und am Abnahmetag mitgebracht wird und dass die Schlösser danach der Feuerwehr gehören.',
    'Welche Hilfsmittel für verdeckte Melder einen Zylinder der Feuerwehrschließung bekommen.',
    'Was die Depot-Vereinbarung bei geänderter Schließanlage, verlorenem Depotschlüssel der Feuerwehr und Sabotagealarm verlangt.',
    'Wie früh der Abnahmetermin abzustimmen ist und welche Leistungen rund ums Depot die Entgeltordnung von 2026 berechnet.',
    'Welche Haustüren und Einfriedungen die Satzungen für drei Zechensiedlungen und Speckhorn/West zulassen und was im Stadtkern und in Suderwich gilt.',
  ],
  kopfzeichnung: null,
  umland: { radiusKm: 30, mindestEinwohner: 50_000 },
  abschnitte: [
    {
      id: 'schluesselsaetze-recklinghausen',
      titel: 'Mindestens zwei gleiche Sätze, jeder mit Plombe: was Recklinghausen im Depot der Klasse 3 verlangt',
      lead: 'Das Feuerwehr-Schlüsseldepot ist ein Tresor am Gebäude, aus dem die Feuerwehr bei Alarm die Objektschlüssel nimmt. Recklinghausen verlangt die Klasse 3 mit Zertifikat der VdS, einer Prüfstelle der Versicherungswirtschaft.',
      teile: [
        {
          art: 'regeln',
          hinweis: 'Ziffer 15 der Anschlussbedingungen für Brandmeldeanlagen im Stadtgebiet Recklinghausen, Stand 01.07.2026.',
          regeln: [
            {
              fundstelle: 'Ziffer 15',
              geltung: 'Zahl der Sätze',
              text: 'Wie viele Schlüsselsätze ins Depot kommen, stimmen Sie mit der Feuerwehr ab. Mindestens zwei identische Sätze Objektschlüssel sind bereitzustellen.',
              belege: ['re-bma'],
            },
            {
              fundstelle: 'Ziffer 15',
              geltung: 'Schlüssel je Satz',
              text: 'Ein Satz umfasst nach DIN 14675 höchstens drei Schlüssel oder Transponder. Reicht das ausnahmsweise nicht, sind technische Alternativen nur nach Abstimmung mit der Feuerwehr möglich.',
              belege: ['re-bma'],
            },
            {
              fundstelle: 'Ziffern 14 und 15',
              geltung: 'Halbzylinder',
              text: 'Je Hauptschlüssel sichert ein Halbzylinder der Objektschließung den Schlüssel im Depot. Ziffer 14 zählt ihn zu den Teilen, die über die Fachfirma laufen, und nennt vorzugsweise Profilhalbzylinder der Gebäudeschließung.',
              belege: ['re-bma'],
            },
            {
              fundstelle: 'Ziffer 15',
              geltung: 'Plomben',
              text: 'Jeder Satz bekommt eine Schlüsselplombe, auch wenn er nur aus einem Generalschlüssel besteht. Plomben und alles weitere Material beschafft der Betreiber, die Feuerwehr stellt nichts bereit.',
              belege: ['re-bma'],
            },
            {
              fundstelle: 'Ziffer 15',
              geltung: 'Aktualisierung',
              text: 'Objektschlüssel, Transponder und Zutrittskarten im Depot hält der Betreiber aktuell, auch die Batterien der Transponder. Die Feuerwehr darf die hinterlegten Schlüssel jederzeit kontrollieren.',
              belege: ['re-bma'],
            },
          ],
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Die innere Tresortür des Depots verschließt ein VdS-Umstellschloss, dessen Codierung mit dem Doppelbartschlüssel der Feuerwehr erfolgt. Die Anschlussbedingungen schreiben dafür das Umstellschloss eines bestimmten Herstellers vor.',
              belege: ['re-bma'],
            },
            {
              text: 'Fehlt es in einem bestehenden Depot, kann laut Hinweis eine sicherheitstechnische Schwachstelle entstehen, die unter Umständen den Versicherungsschutz berührt. Die Stadt empfiehlt, das im Zweifel mit dem Sachversicherer zu klären.',
              belege: ['re-bma'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Rat: Planen Sie den zweiten Schlüsselsatz gleich mit, wenn Sie Generalschlüssel für Ihre Anlage bestellen. Ob der Halbzylinder im Depot aus Ihrer Anlage kommen darf, klären Sie vorher mit dem Vorbeugenden Brandschutz. Umstellschloss und Feuerwehrzylinder bestellen Sie bei der Fachfirma der Feuerwehr, beides liefern wir nicht.',
        },
      ],
    },
    {
      id: 'feuerwehrschliessung-recklinghausen',
      titel: 'Einheitliche Feuerwehrschließung: bestellt über die Fachfirma, freigegeben von der Feuerwehr, danach ihr Eigentum',
      lead: 'Für Einrichtungen, die nur die Feuerwehr öffnen soll, gilt im ganzen Stadtgebiet eine einheitliche Schließung. Ziffer 14 regelt, wie die Teile dafür beschafft werden.',
      teile: [
        {
          art: 'schritte',
          titel: 'Vom Auftrag bis zum Abnahmetag',
          schritte: [
            {
              titel: 'Stückzahl',
              text: 'Wie viele Zylinder und Schlösser nötig sind, legt die Feuerwehr Recklinghausen fest.',
              belege: ['re-bma'],
            },
            {
              titel: 'Bestellung',
              text: 'Bestellt wird bei der in Ziffer 14 genannten Fachfirma. So soll laut Stadt sichergestellt sein, dass alles zur vorhandenen Schließanlage der Feuerwehr passt.',
              belege: ['re-bma'],
            },
            {
              titel: 'Freigabe',
              text: 'Die Auftragsbestätigung der Fachfirma schicken Sie per E-Mail an den Vorbeugenden Brandschutz. Die Feuerwehr prüft die Teile und gibt sie schriftlich frei.',
              belege: ['re-bma'],
            },
            {
              titel: 'Abnahmetag',
              text: 'Die Schlösser bringt die Feuerwehr am Tag der Abnahme mit.',
              belege: ['re-bma'],
            },
          ],
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Zur Feuerwehrschließung gehören Profilhalbzylinder für die Feuerwehr-Informations-Zentrale und alle Einrichtungen nur für die Feuerwehr, ein VdS-Umstellschloss und ein Spezialzylinder fürs Freischaltelement. Die Informations-Zentrale ist der Platz, an dem die Einsatzkräfte Anzeige, Bedienfeld und Laufkarten zusammen vorfinden.',
              belege: ['re-bma'],
            },
            {
              text: 'Die Schlösser gehen in das Eigentum der Feuerwehr über, Betreiber und Dritte dürfen sie nicht nutzen. Werden sie nicht mehr gebraucht, etwa nach Rückbau, bekommt sie die Feuerwehr ohne Erstattung.',
              belege: ['re-bma'],
            },
            {
              text: 'Einen Profilhalbzylinder der Feuerwehrschließung bekommen auch die Leiter für Melder in Zwischendecken und der Behälter mit Saug- oder Krallenhebern, mit denen sich Bodenplatten anheben lassen. Beide tragen das Schild „Nur für Feuerwehr“.',
              belege: ['re-bma'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Planen Sie in Ihrem Schließplan keine eigenen Schlüssel für Türen und Behälter mit Feuerwehrschließung ein. Diese Einrichtungen öffnet nur die Feuerwehr.',
        },
      ],
    },
    {
      id: 'vereinbarung-recklinghausen',
      titel: 'Neue Schließanlage, verlorener Depotschlüssel der Feuerwehr: was die Recklinghauser Depot-Vereinbarung dem Betreiber auferlegt',
      lead: 'Für jedes Depot der Klasse 3 unterschreiben Betreiber und Feuerwehr eine Vereinbarung. Ihren Wortlaut enthält Anlage 2 der Anschlussbedingungen.',
      teile: [
        {
          art: 'regeln',
          hinweis: 'Vereinbarung über den Einbau eines Feuerwehrschlüsseldepots, Anlage 2 der Anschlussbedingungen, Stand 01.07.2026.',
          regeln: [
            {
              fundstelle: 'Nr. 2 der Vereinbarung',
              geltung: 'Sabotagealarm',
              text: 'Eingebaut wird das Depot nur mit Alarmsicherung gegen Sabotage. Sie ist an eine Einbruchmeldeanlage der Polizei, ein ständig besetztes Bewachungsunternehmen oder eine abgestimmte Alarmierung angeschlossen.',
              belege: ['re-bma'],
            },
            {
              fundstelle: 'Nr. 5',
              geltung: 'Schlüssel zum Depot',
              text: 'Der Betreiber sichert zu, keinen Schlüssel zum Schloss des Depots zu besitzen und sich oder Dritten keinen zu verschaffen.',
              belege: ['re-bma'],
            },
            {
              fundstelle: 'Nr. 6',
              geltung: 'Schlüsselprotokoll',
              text: 'Eine beauftragte Person des Betreibers legt die Objektschlüssel im Beisein der Feuerwehr ins Depot. Zahl, Art, Verwendung und die Nummer der Plombe hält das Schlüsselprotokoll fest, das beide unterschreiben.',
              belege: ['re-bma'],
            },
            {
              fundstelle: 'Nr. 7',
              geltung: 'Kosten',
              text: 'Einrichtung, Unterhalt und Änderung zahlt der Betreiber, auch wenn die Feuerwehr die Änderung veranlasst. Das gilt laut Vereinbarung auch, wenn die einheitlichen Depotschlösser nach Verlust eines Originalschlüssels der Feuerwehr zum Depotschloss oder bei Verdacht auf Missbrauch geändert werden.',
              belege: ['re-bma'],
            },
            {
              fundstelle: 'Nr. 8',
              geltung: 'Änderung der Schließanlage',
              text: 'Ob die hinterlegten Objektschlüssel wirklich schließen, verantwortet der Betreiber allein. Ändert er Schließanlage oder Schließsysteme, verständigt er unverzüglich die Feuerwehr, und der Tausch läuft wie die erste Hinterlegung.',
              belege: ['re-bma'],
            },
            {
              fundstelle: 'Nr. 1 und 9',
              geltung: 'Einsatz und Versicherung',
              text: 'Ein Depot schließt nicht aus, dass die Feuerwehr im Einsatz Einfriedungen und Gebäude mit Gewalt öffnet, das behält sie sich ausdrücklich vor. Seine Sachversicherer unterrichtet der Betreiber über den Einbau.',
              belege: ['re-bma'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Tauschen Sie Zylinder Ihrer Anlage, melden Sie das vorher der Feuerwehr an. Planen Sie den Einbau so, dass die neuen Schlüssel am selben Tag unter ihrer Aufsicht ins Depot kommen.',
        },
      ],
    },
    {
      id: 'abnahme-recklinghausen',
      titel: 'Termin schriftlich bestätigt, Rechnung nach Viertelstunden: Abnahme und Entgelte der Recklinghauser Feuerwehr',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Den Termin für die Abnahme vor Inbetriebnahme stimmen Sie mindestens sechs Wochen vorher mit der Feuerwehr ab. Etwa zwei Wochen vor dem Termin empfiehlt sie eine eigene Besprechung, damit keine Wiederholungsabnahme nötig wird.',
              belege: ['re-bma'],
            },
            {
              text: 'Als vereinbart gilt der Termin erst, wenn beide Seiten ihn schriftlich bestätigt haben. Die Unterlagen gehen vorher vollständig per E-Mail an die Feuerwehr.',
              belege: ['re-bma'],
            },
            {
              text: 'Kosten für Einrichtung, Betrieb, Unterhalt und Rückbau der Anlage samt Schließeinrichtungen übernimmt die Feuerwehr nicht. Die Aufschaltabnahme und jede Wiederholungsabnahme wegen Mängeln stellt sie dem Betreiber in Rechnung.',
              belege: ['re-bma'],
            },
            {
              text: 'Nach der Entgeltordnung von Dezember 2025 kosten unter anderem Inbetriebnahme und jährliche Prüfung des Depots oder Schlüsselrohrs sowie die Prüfung von Objektschlüsseln. Berechnet werden Dauer samt Anfahrt und Zahl der Kräfte, in Schritten von einer Viertelstunde.',
              belege: ['re-entgelt'],
            },
            {
              text: 'Die Beträge stehen im Entgelttarif, der Anlage 1 der Entgeltordnung. Das veröffentlichte Dokument enthält diesen Tarif nicht.',
              belege: ['re-entgelt'],
            },
          ],
        },
      ],
    },
    {
      id: 'siedlungen-recklinghausen',
      titel: 'Blendrahmentür statt Ganzglas, Hecke statt Mauer: Haustüren und Einfriedungen in Recklinghauser Siedlungen',
      lead: 'Für drei frühere Zechensiedlungen und das Gebiet Speckhorn/West regeln Gestaltungssatzungen Haustür oder Einfriedung im Wortlaut.',
      teile: [
        {
          art: 'tabelle',
          titel: 'Haustür und Einfriedung zur Straße nach Siedlung',
          spalten: ['Siedlung und Satzung', 'Haustür', 'Einfriedung zur Straße'],
          zeilen: [
            {
              zellen: [
                'Dreiecksiedlung Hochlarmark, 1982, geändert 1989',
                'vorhandene Türform aufnehmen, Blendrahmentür, Lichtöffnung in der oberen Hälfte zulässig; unzulässig sind Metalltüren ohne Lichtöffnung und vor- oder aufgesetzte Metallornamente',
                'Mauern bis 50 cm, Draht- und Holzzäune bis 1 m, Hecken',
              ],
              belege: ['re-dreieck'],
            },
            {
              zellen: [
                'Alte Kolonie Hochlarmark, 1997',
                'Blendrahmentür mit Füllung; Ganzglastüren und ornamentierte Metalltüren unzulässig',
                'nur Hecken, auch entlang der Zufahrten',
              ],
              belege: ['re-kolonie'],
            },
            {
              zellen: [
                'Hiberniastraße und Dortmunder Straße, 2007',
                'Blendrahmentür mit Füllung aus Holz, gestrichen in Braun, Grauschwarz oder Weiß nach festgelegten RAL-Tönen, auch Kunststoff oder eloxiertes Aluminium; keine Ganzglastür; Nachbartüren gleich',
                'Vorgärten bis 1 m, grüner Stahlmattenzaun oder Hecke',
              ],
              belege: ['re-hibernia'],
            },
            {
              zellen: [
                'Speckhorn/West, 1989',
                'bei genehmigungsbedürftigen Bauten: Tür- und Fensteröffnungen senkrecht gegliedert, höher als breit',
                'nur Hecken und Lattenzäune mit senkrechten Latten',
              ],
              belege: ['re-speckhorn'],
            },
          ],
          fussnote:
            'Eine Blendrahmentür sitzt mit einem festen Rahmen in der Maueröffnung. „Mit Füllung“ heißt, dass im Türblatt Felder eingesetzt sind.',
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'In der Dreiecksiedlung sind Doppelgaragen vorne durch einen Mauerpfeiler zu teilen, ein durchgehendes Tor über zwei Garagen ist unzulässig. In der Alten Kolonie Hochlarmark führen Zufahrten zu Garagen und Stellplätzen nur über die vorhandenen gemeinsamen Wege.',
              belege: ['re-dreieck', 're-kolonie'],
            },
            {
              text: 'Für die Siedlung an der Hiberniastraße droht die Satzung bei Verstößen eine Geldbuße von bis zu 50.000 Euro an.',
              belege: ['re-hibernia'],
            },
            {
              text: 'Für den historischen Stadtkern innerhalb des Walls enthält die Gestaltungssatzung von 2001 keine eigene Regel zu Haustüren. Dort dürfen bauliche Anlagen dem Ortsbild in Form, Farbe und Material nicht abträglich sein.',
              belege: ['re-altstadt'],
            },
            {
              text: 'Im Denkmalbereich Alte Kolonie Suderwich braucht jede Veränderung baulicher Anlagen die Erlaubnis der Unteren Denkmalbehörde, auch an Häusern, die selbst keine Denkmäler sind.',
              belege: ['re-suderwich'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'In der Dreiecksiedlung behält jede Garage ihr eigenes Tor. Hat es einen Profilzylinder, kann dieser zu Ihrer Hausschließung gehören, dann schließt ein Schlüssel Haustür und Garage.',
        },
      ],
    },
    {
      id: 'auftrag-recklinghausen',
      titel: 'Bestellung für Recklinghausen: zwei Schlüsselsätze aus Ihrer Gebäudeschließung und Zylinder Ihrer Anlage',
      lead: 'Für Nachbestellungen zu einer vorhandenen Anlage zeigen Sie uns zuerst die Sicherungskarte. Erst dann fertigen wir Schlüssel oder Zylinder, und die Bestellung bleibt beim Eigentümer.',
      teile: [{ art: 'wege' }, { art: 'ablauf' }],
    },
    {
      id: 'versand-recklinghausen',
      titel: 'Versand nach Recklinghausen: Schlüsselsätze und Zylinder als Paket aus unserer Werkstatt',
      teile: [{ art: 'versandarten' }, { art: 'werkstatt' }],
    },
  ],
  belege: [
    {
      id: 're-bma',
      titel: 'Anschlussbedingungen für Brandmeldeanlagen im Stadtgebiet Recklinghausen, mit Anlage 2 Vereinbarung über den Einbau eines Feuerwehrschlüsseldepots',
      herausgeber: 'Stadt Recklinghausen, Fachbereich 37 Feuerwehr, Vorbeugender Brandschutz',
      url: `${BSO}11405`,
      stand: 'Stand 01.07.2026',
      abgerufen: '2026-12-13',
      art: 'richtlinie',
      gebiet: 'Stadt Recklinghausen',
    },
    {
      id: 're-entgelt',
      titel: 'Entgeltordnung für sonstige Leistungen des Vorbeugenden Brandschutzes der Feuerwehr in der Stadt Recklinghausen',
      herausgeber: 'Stadt Recklinghausen',
      url: `${BSO}10681`,
      stand: 'vom 16.12.2025, in Kraft seit 01.01.2026',
      abgerufen: '2026-12-13',
      art: 'dokument',
      gebiet: 'Stadt Recklinghausen',
    },
    {
      id: 're-dreieck',
      titel: 'Satzung über die äußere Gestaltung baulicher Anlagen der historischen Zechensiedlung Recklinghausen-Hochlarmark (Gestaltungssatzung Dreiecksiedlung)',
      herausgeber: 'Stadt Recklinghausen',
      url: `${BSO}5974`,
      stand: 'vom 06.07.1982, geändert durch Satzung vom 15.12.1989',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'Dreiecksiedlung Hochlarmark',
    },
    {
      id: 're-kolonie',
      titel: 'Satzung über die äußere Gestaltung baulicher Anlagen im Bereich der Zechensiedlung „Alte Kolonie“ in Recklinghausen-Hochlarmark',
      herausgeber: 'Stadt Recklinghausen',
      url: `${BSO}1961`,
      stand: 'vom 12.02.1997',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'Alte Kolonie Hochlarmark',
    },
    {
      id: 're-hibernia',
      titel: 'Gestaltungssatzung im Bereich der Zechensiedlung Hiberniastraße / Dortmunder Straße',
      herausgeber: 'Stadt Recklinghausen',
      url: `${BSO}3699`,
      stand: 'vom 30.11.2007',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'Zechensiedlung Hiberniastraße und Dortmunder Straße',
    },
    {
      id: 're-speckhorn',
      titel: 'Satzung über die äußere Gestaltung baulicher Anlagen für den Bereich Speckhorn / West in Recklinghausen',
      herausgeber: 'Stadt Recklinghausen',
      url: `${BSO}3698`,
      stand: 'vom 26.04.1989',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'Speckhorn/West',
    },
    {
      id: 're-altstadt',
      titel: 'Satzung über die äußere Gestaltung baulicher Anlagen im Bereich des historischen Stadtkerns der Stadt Recklinghausen',
      herausgeber: 'Stadt Recklinghausen',
      url: `${BSO}1962`,
      stand: 'vom 02.03.2001',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'historischer Stadtkern Recklinghausen',
    },
    {
      id: 're-suderwich',
      titel: 'Satzung für den Denkmalbereich „Alte Kolonie Suderwich“ in Recklinghausen-Suderwich',
      herausgeber: 'Stadt Recklinghausen',
      url: `${BSO}1953`,
      stand: 'vom 13.04.1999',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'Alte Kolonie Suderwich',
    },
  ],
};
