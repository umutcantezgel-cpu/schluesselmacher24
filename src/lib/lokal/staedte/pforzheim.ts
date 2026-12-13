/*
 * Hub Pforzheim (Welle 12 des Auftrags „Lokal“). Jede Aussage ist an der genannten Quelle nachgelesen (Abruf
 * 13.12.2026); Rechercheprotokoll in _werkstatt/lokal/protokolle/recherche-pforzheim.md. `{werkstatt}` setzt die
 * Seite aus den Einstellungen ein.
 *
 * Gliederung für Pforzheim: Stadt und Enzkreis geben die Anschlussbedingungen gemeinsam heraus und verteilen die
 * Pflichten am Depot auf Betreiber, Brandschutzdienststelle und Errichter. Die Seite beginnt deshalb mit der Frage,
 * wer was stellt. Es folgen die Vorgaben für Transponder, Karten und Batterien im Depot als Tabelle, dann die
 * Wartbergsiedlung mit ihrer Satzung zu Haustür und Zaun samt Denkmalschutz und die Innenstadtsatzung als
 * Gegenstück. Am Ende die Jahresreihe der Wohnungswechsel bei der Stadtbau. Das Merkblatt nennt ein Unternehmen für
 * die Feuerwehrschließung; der Name bleibt weg.
 */

import type { StadtHub } from '../typen';

export const PFORZHEIM: StadtHub = {
  slug: 'pforzheim',
  gemeindeschluessel: '08231000',
  stand: '2026-12-13',
  titel: 'Drei Generalhauptschlüssel im Depot, Holztür am Wartberg: Schließtechnik für Pforzheim',
  kurzantwort:
    'In Pforzheim kommen mindestens drei Generalhauptschlüssel ins Feuerwehrschlüsseldepot, jeder in einem eigenen überwachten Zylinder, denn außerhalb des Depots nimmt die Feuerwehr keine entgegen. Die Generalhauptschließung samt Depotschlüsseln fertigen wir in {werkstatt}, Schlüssel zu einer vorhandenen Anlage nur gegen Vorlage ihrer Sicherungskarte.',
  informationsgewinn: [
    'Wer am Pforzheimer Depot was stellt: Generalhauptschlüssel und Innentürschloss der Betreiber, die Zylinder der Feuerwehrschließung die Brandschutzdienststelle, den Einbau der Errichter.',
    'Dass die Feuerwehr keine Generalhauptschlüssel entgegennimmt und weitere Depotschlüssel als zwei gleiche verplombte Schlüsselringe verlangt.',
    'Welche Regeln für Transponder im Depot gelten: Klasse A, Schlüsselplombe K1 aus der Hand der Feuerwehr, Batteriewechsel durch den Betreiber, Kartenidentifikation am Steckplatz.',
    'Was die Satzung der Wartbergsiedlung für Haustür und Zaun verlangt und warum dort zusätzlich der Denkmalschutz mitredet.',
    'Wie oft bei der städtischen Stadtbau zwischen 2018 und 2023 Wohnungen den Mieter wechselten.',
  ],
  kopfzeichnung: null,
  umland: { radiusKm: 25, mindestEinwohner: 50_000 },
  abschnitte: [
    {
      id: 'depot-pforzheim',
      titel: 'Drei Generalhauptschlüssel und Zylinder im Eigentum der Feuerwehr: wer am Pforzheimer Depot was stellt',
      lead: 'In Pforzheim gelten für Brandmeldeanlagen die Anschlussbedingungen, die Stadt und Enzkreis gemeinsam herausgeben. Die Ausgabe vom 7. August 2024 gilt seit dem 1. August 2024, die Feuerwehr verlinkt auf ihrer Seite noch die Ausgabe vom 12. April 2024.',
      teile: [
        {
          art: 'zustaendigkeiten',
          titel: 'Wer am Depot was stellt',
          eintraege: [
            {
              thema: 'Generalhauptschlüssel',
              stelle: 'Betreiber des Gebäudes',
              hinweis:
                'Im Stadtgebiet kommen mindestens drei ins Depot, jeder in einem eigenen überwachten Zylinder der Gebäudeschließung. Je nach Art, Nutzung und Größe des Gebäudes können weitere nötig sein.',
              belege: ['pf-tab'],
            },
            {
              thema: 'Weitere Schlüssel im Depot',
              stelle: 'Betreiber des Gebäudes',
              hinweis:
                'Sie werden untrennbar mit einer Schlüsselplombe verbunden, so dass mindestens zwei gleiche Schlüsselringe im Depot hängen.',
              belege: ['pf-vereinbarung'],
            },
            {
              thema: 'Schloss der Innentür',
              stelle: 'Betreiber des Gebäudes',
              hinweis:
                'Verlangt ist ein vom VdS anerkanntes Zuhaltungsschloss, das die Schließung „Feuerwehr“ aufnimmt. Es kann direkt beim Hersteller bezogen werden und wird in „O-Stellung“ geliefert und eingebaut.',
              belege: ['pf-vereinbarung'],
            },
            {
              thema: 'Halbzylinder der Feuerwehrschließung',
              stelle: 'Brandschutzdienststelle',
              hinweis:
                'Sie beschafft die Zylinder für Tresorklappe, Freischaltelement und Informationszentrale auf Kosten des Betreibers. Die Zylinder bleiben ihr Eigentum.',
              belege: ['pf-tab'],
            },
            {
              thema: 'Einbau dieser Zylinder',
              stelle: 'Errichter der Brandmeldeanlage',
              hinweis:
                'Er setzt sie laut Anschlussbedingungen am Tag der Abnahme ein. Das Merkblatt der Feuerwehr von 2020 sieht dafür noch Mitarbeiter der Brandschutzdienststelle vor.',
              belege: ['pf-tab', 'pf-merkblatt'],
            },
            {
              thema: 'Sabotagealarm des Depots',
              stelle: 'Polizei oder vom VdS anerkanntes Wachunternehmen',
              hinweis:
                'Ein Manipulations- oder Diebstahlversuch am Depot darf nicht zur Integrierten Leitstelle Pforzheim-Enzkreis gehen. Die Beauftragung der Überwachung legen Sie zur Inbetriebnahme vor.',
              belege: ['pf-tab', 'pf-vereinbarung'],
            },
          ],
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Generalhauptschlüssel nimmt die Feuerwehr Pforzheim nicht entgegen. Sie liegen nur im Depot, und ihre Hinterlegung wird bei der Aufschaltung der Brandmeldeanlage dokumentiert.',
              belege: ['pf-tab'],
            },
            {
              text: 'Den Antrag auf Inbetriebnahme und spätere Änderungswünsche richten Sie schriftlich und 14 Tage im Voraus an die Brandschutzdienststelle. Jede Hinterlegung und jede Änderung der Depotschlüssel hält ein Schlüsselprotokoll fest.',
              belege: ['pf-vereinbarung'],
            },
            {
              text: 'Fällt die ständige Überwachung des Depots aus, holt die Feuerwehr die Generalhauptschlüssel heraus und gibt sie dem Betreiber zurück. Ihren Zylinder in der Tresorklappe baut sie dann aus.',
              belege: ['pf-tab'],
            },
            {
              text: 'Im Stadtgebiet sichert die Feuerwehrschließung das ganze Informationszentrum samt Laufkarten und Plänen. Sonst gilt sie nur für die linke Seite mit Anzeige und Bedienfeld.',
              belege: ['pf-tab'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Legen Sie die Generalhauptschließung so an, dass drei Schlüssel dauerhaft im Depot bleiben und der Betrieb trotzdem genug eigene behält. Wird die Anlage später geändert, gehören die Depotschlüssel in denselben Auftrag.',
        },
      ],
    },
    {
      id: 'transponder-pforzheim',
      titel: 'Transponder, Karten und Batterien: elektronische Schließung im Pforzheimer Depot',
      lead: 'Die Schließung für die Generalhauptschlüssel im Depot muss die Klasse A nach VdS 2156-1 erfüllen, ausdrücklich auch bei elektronischen Systemen. Was der Hersteller des Depots serienmäßig an Schließung mitliefert, ist nicht zulässig.',
      teile: [
        {
          art: 'tabelle',
          titel: 'Vorgaben für Transponder, Karten und Objektschlüssel im Depot',
          spalten: ['Fall', 'Vorgabe'],
          zeilen: [
            {
              zellen: [
                'Gebäude ganz oder teilweise mit Transpondern',
                'Objektschließung und Transponder verbindet eine Schlüsselplombe K1 oder eine gleichwertige mit aufgedruckter Registriernummer',
              ],
              belege: ['pf-tab'],
            },
            {
              zellen: ['Plombe im Stadtgebiet Pforzheim', 'stellt die Brandschutzdienststelle, die Kosten trägt der Betreiber'],
              belege: ['pf-tab'],
            },
            {
              zellen: ['Plombe im Enzkreis', 'beschafft der Betreiber selbst'],
              belege: ['pf-tab'],
            },
            {
              zellen: [
                'Schließsystem mit eigener Stromversorgung',
                'der Betreiber tauscht die Batterien frühzeitig, damit das System ständig funktioniert',
              ],
              belege: ['pf-tab'],
            },
            {
              zellen: [
                'Depot mit eigenem Steckplatz für Schlüsselkarten',
                'nur mit Überwachungssystem und Kartenidentifikation; Einzelheiten früh mit der Brandschutzdienststelle besprechen',
              ],
              belege: ['pf-tab'],
            },
            {
              zellen: [
                'Objektschlüssel passen nicht ins Depot',
                'nachträglich anpassen ist nicht zulässig; die nötige Tiefe des Depots gehört in die Planung',
              ],
              belege: ['pf-tab'],
            },
          ],
          fussnote: 'Ziffer 6.1 der Anschlussbedingungen in der Ausgabe vom 7. August 2024, Seiten 8 und 9.',
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Rat: Entscheiden Sie vor der Bestellung, ob mechanische Schlüssel oder Transponder ins Depot kommen. Bei Transpondern gehört der Batteriewechsel in den Wartungsplan, damit die Feuerwehr nie vor einer stummen Schließung steht.',
        },
      ],
    },
    {
      id: 'wartberg-pforzheim',
      titel: 'Wartbergsiedlung: Haustür aus Holz, einflügelig, und ein Zaun aus senkrechten Latten',
      lead: 'Für die Wartbergsiedlung gilt die Erhaltungs- und Gestaltungssatzung, die der Gemeinderat am 3. Mai 1994 beschlossen hat. Laut Hinweis in der Satzung steht die Siedlung außerdem nach § 2 DSchG unter Denkmalschutz.',
      teile: [
        {
          art: 'regeln',
          regeln: [
            {
              fundstelle: '§ 3 Abs. 2 Satzung Wartbergsiedlung',
              geltung: 'Genehmigung',
              text: 'Wer Türen, Fenster oder Einfriedigungen ändert, braucht eine Baugenehmigung. Sie entfällt, wenn die Änderung den Gestaltungsanforderungen der Satzung entspricht.',
              belege: ['pf-wartberg'],
            },
            {
              fundstelle: '§ 7 Abs. 1',
              geltung: 'Hauseingangstür',
              text: 'Die Hauseingangstür ist aus Holz herzustellen. Türen aus Metall, Glas oder Kunststoff und Kombinationen daraus sind nicht zulässig.',
              belege: ['pf-wartberg'],
            },
            {
              fundstelle: '§ 7 Abs. 2',
              geltung: 'Form der Tür',
              text: 'Zulässig sind nur einflügelige Türen ohne feststehende Seitenteile.',
              belege: ['pf-wartberg'],
            },
            {
              fundstelle: '§ 8',
              geltung: 'Einfriedigung',
              text: 'Vorhandene Holzlattenzäune und Kalksteinsockel bleiben erhalten. Eine Einfriedigung besteht aus Sockelmauer und senkrechtem Holzlattenzaun.',
              belege: ['pf-wartberg'],
            },
            {
              fundstelle: '§ 6 Abs. 3',
              geltung: 'Läden',
              text: 'Klappläden werden erhalten oder ersetzt. Kommen Rollläden hinzu, dürfen ihre Kästen außen nicht aufgesetzt sichtbar sein.',
              belege: ['pf-wartberg'],
            },
            {
              fundstelle: '§ 9',
              geltung: 'Befreiung',
              text: 'Auf Antrag ist eine Befreiung möglich, wenn das allgemeine Wohl sie erfordert. Ebenso bei einer offenbar nicht beabsichtigten Härte, sofern die Abweichung mit den öffentlichen Belangen vereinbar ist.',
              belege: ['pf-wartberg'],
            },
          ],
          hinweis: 'In eigenen Worten nach der Satzung in ihrer Bekanntmachung von 1995, die die Stadt unter ihren rechtskräftigen Satzungen führt. Welche Häuser dazugehören, zeigt der Lageplan der Satzung.',
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Weil die Siedlung Kulturdenkmal ist, genehmigt zusätzlich die Denkmalschutzbehörde jeden Eingriff in Substanz oder Erscheinungsbild. Das gilt laut Stadt unabhängig davon, ob eine Baugenehmigung nötig ist.',
              belege: ['pf-wartberg', 'pf-verfahren'],
            },
            {
              text: 'Laut Stadt darf die Baumaßnahme erst starten, sobald diese Genehmigung erteilt ist. Der Antragsvordruck der Stadt fragt je Bauteil nach Bestand und Maßnahme, darunter Türen, Tür- und Fenstereinfassungen und Einfriedungen.',
              belege: ['pf-verfahren', 'pf-antrag'],
            },
            {
              text: 'In der Innenstadt gilt dagegen die Gestaltungs- und Werbeanlagensatzung, und zwar nur für Fassaden am öffentlichen Raum. Rahmen und Teilungen von Schaufenstern und Eingangstüren sind dort aus Metall oder Holz.',
              belege: ['pf-innenstadt'],
            },
            {
              text: 'Für die Farbe nennt § 12 neutrale Grautöne, festgelegte RAL-Töne, Schwarz, Weißtöne und Eloxal in Silber, Bronze, Gold oder Aluminium. Holzrahmen dürfen ohne Anstrich bleiben.',
              belege: ['pf-innenstadt'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Ein neuer Zylinder in der vorhandenen Holztür ändert weder Material noch Form. Vor einem Türtausch oder einem auffälligen Beschlag am Wartberg fragen Sie die Denkmalschutzbehörde, bevor Sie bestellen.',
        },
      ],
    },
    {
      id: 'stadtbau-pforzheim',
      titel: 'Stadtbau Pforzheim: wie oft Wohnungen den Mieter wechseln',
      lead: 'Die Stadtbau GmbH gehört der Stadt Pforzheim. Ihr Geschäftsbericht 2023 zeigt, wie viele Wohnungen in sechs Jahren den Mieter gewechselt haben.',
      teile: [
        {
          art: 'tabelle',
          titel: 'Bestand und Wohnungswechsel laut Geschäftsbericht 2023',
          spalten: ['Jahr', 'Wohnungen am 31.12.', 'Wechsel', 'Quote'],
          zeilen: [
            { zellen: ['2018', '2.817', '185', '6,6 %'], belege: ['pf-stadtbau-bericht'] },
            { zellen: ['2019', '2.819', '160', '5,7 %'], belege: ['pf-stadtbau-bericht'] },
            { zellen: ['2020', '2.815', '172', '6,1 %'], belege: ['pf-stadtbau-bericht'] },
            { zellen: ['2021', '2.845', '178', '6,3 %'], belege: ['pf-stadtbau-bericht'] },
            { zellen: ['2022', '2.887', '128', '4,4 %'], belege: ['pf-stadtbau-bericht'] },
            { zellen: ['2023', '2.903', '174', '6,0 %'], belege: ['pf-stadtbau-bericht'] },
          ],
          fussnote: 'Im Lagebericht nennt die Gesellschaft für 2023 eine Quote von 5,9 Prozent, die Tabelle 6,0 Prozent.',
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Für Ende 2024 meldet die Gesellschaft auf ihrer Kennzahlenseite 2.900 Wohnungen und 1.319 Garagen, drei Wohnungen weniger als ein Jahr zuvor.',
              belege: ['pf-stadtbau-zahlen'],
            },
            {
              text: 'Am Hochschulort kommen 669 Wohnheimplätze in vier Häusern hinzu, 471 davon in Trägerschaft des Studierendenwerks, Stichtag 1. Januar 2026.',
              belege: ['pf-dsw'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Wo Jahr für Jahr viele Wohnungen den Mieter wechseln, lohnt eine Anlage, deren Zylinder sich einzeln tauschen lassen. Nachschlüssel für solche Wohnungen fertigen wir nur, wenn der Eigentümer der Anlage ihre Sicherungskarte vorlegt.',
        },
      ],
    },
    {
      id: 'auftrag-pforzheim',
      titel: 'Generalhauptschließung und Depotschlüssel für Pforzheim bestellen',
      lead: 'Gehört der Auftrag zu einer bestehenden Anlage, brauchen wir ihre Sicherungskarte, bevor wir Schlüssel oder Zylinder fertigen.',
      teile: [{ art: 'wege' }, { art: 'ablauf' }],
    },
    {
      id: 'versand-pforzheim',
      titel: 'Vom Werkstatttisch nach Pforzheim: Versand von Zylindern und Schlüsseln',
      teile: [{ art: 'versandarten' }, { art: 'werkstatt' }],
    },
  ],
  belege: [
    {
      id: 'pf-tab',
      titel: 'Anschlussbedingungen für Brandmeldeanlagen im Enzkreis und der Stadt Pforzheim',
      herausgeber: 'Enzkreis und Stadt Pforzheim, Brandschutzdienststellen',
      url: 'https://www.enzkreis.de/media/custom/2032_2037_1.PDF',
      stand: 'Ausgabe 07.08.2024, in Kraft seit 01.08.2024',
      abgerufen: '2026-12-13',
      art: 'richtlinie',
      gebiet: 'Enzkreis und Stadt Pforzheim',
    },
    {
      id: 'pf-vereinbarung',
      titel: 'Anlage 1 der Anschlussbedingungen: Feuerwehrschlüsseldepot Vereinbarung',
      herausgeber: 'Stadt Pforzheim, Feuerwehr',
      url: 'https://cdn.pforzheim-web.de/fileadmin/user_upload/feuerwehr_beruf/Downloaddateien/Anlage_1_Anschlussbedingungen_f%C3%BCr_BMA_im_Enzkreis_und_der_Stadt_Pforzheim_2024.pdf',
      stand: 'Ausgabe 04.06.2025',
      abgerufen: '2026-12-13',
      art: 'dokument',
      gebiet: 'Enzkreis und Stadt Pforzheim',
    },
    {
      id: 'pf-merkblatt',
      titel: 'Merkblatt Feuerwehr-Schließung Pforzheim',
      herausgeber: 'Stadt Pforzheim, Feuerwehr',
      url: 'https://cdn.pforzheim-web.de/fileadmin/user_upload/feuerwehr_beruf/Downloaddateien/Merkblatt_Feuerwehr_Schlie%C3%9Fung_Pforzheim.pdf',
      stand: 'Stand Februar 2020',
      abgerufen: '2026-12-13',
      art: 'richtlinie',
      gebiet: 'Stadt Pforzheim',
    },
    {
      id: 'pf-wartberg',
      titel: 'Erhaltungs- und Gestaltungssatzung Wartbergsiedlung',
      herausgeber: 'Stadt Pforzheim',
      url: 'https://cdn.pforzheim-web.de/fileadmin/user_upload/bauen/bpl/satzung/623/623-erhaltungs-gestaltungssatzung.pdf',
      stand: 'Beschluss 03.05.1994, Bekanntmachung 1995',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'Wartbergsiedlung, Pforzheim',
    },
    {
      id: 'pf-verfahren',
      titel: 'Denkmalschutz: denkmalrechtliche Genehmigung beantragen',
      herausgeber: 'Stadt Pforzheim',
      url: 'https://www.pforzheim.de/buerger/buergerservice/info/service-bw/leistungen/show/1283-denkmalschutz-denkmalrechtliche-genehmigung-beantragen.html',
      abgerufen: '2026-12-13',
      art: 'seite',
      gebiet: 'Stadt Pforzheim',
    },
    {
      id: 'pf-antrag',
      titel: 'Antrag auf denkmalschutzrechtliche Genehmigung',
      herausgeber: 'Stadt Pforzheim, Untere Denkmalschutzbehörde',
      url: 'https://www.pforzheim.de/fileadmin/user_upload/formulare/kult/antrag_denkmalschutzrechtliche_genehmigung_stpf.pdf',
      abgerufen: '2026-12-13',
      art: 'dokument',
      gebiet: 'Stadt Pforzheim',
    },
    {
      id: 'pf-innenstadt',
      titel: 'Gestaltungs- und Werbeanlagensatzung Innenstadt',
      herausgeber: 'Stadt Pforzheim',
      url: 'https://cdn.pforzheim-web.de/fileadmin/user_upload/bauen/bpl/satzung/742/rk_gestaltungs-u_werbeanlagensatzung160125.pdf',
      stand: 'Stand 29.09.2015, rechtskräftig seit 22.12.2015',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'Innenstadt Pforzheim',
    },
    {
      id: 'pf-stadtbau-bericht',
      titel: 'Geschäftsbericht 2023',
      herausgeber: 'Stadtbau GmbH Pforzheim',
      url: 'https://www.stadtbau-pforzheim.de/epaper/geschaeftsbericht-2023/catalogs/Geschftsbericht_2023/pdf/complete.pdf',
      stand: 'Geschäftsjahr 2023',
      abgerufen: '2026-12-13',
      art: 'dokument',
    },
    {
      id: 'pf-stadtbau-zahlen',
      titel: 'Kennzahlen',
      herausgeber: 'Stadtbau GmbH Pforzheim',
      url: 'https://www.stadtbau-pforzheim.de/die-stadtbau/kennzahlen/',
      stand: 'Stand 31.12.2024',
      abgerufen: '2026-12-13',
      art: 'seite',
    },
    {
      id: 'pf-dsw',
      titel: 'Wohnraum für Studierende, Statistische Übersicht 2026',
      herausgeber: 'Deutsches Studierendenwerk',
      url: 'https://www.studierendenwerke.de/fileadmin/user_upload/260916_DSW_Wohnen26_final.pdf',
      stand: 'Stichtag 01.01.2026',
      abgerufen: '2026-12-13',
      art: 'statistik',
    },
  ],
};
