/*
 * Hub Wolfsburg (Welle 13 des Auftrags „Lokal“). Jede Aussage ist an der genannten Quelle nachgelesen (Abruf
 * 13.12.2026); Rechercheprotokoll in _werkstatt/lokal/protokolle/recherche-wolfsburg.md. `{werkstatt}` setzt die
 * Seite aus den Einstellungen ein. Die Kennung der Feuerwehrzylinder ist nach R12 weggelassen.
 *
 * Gliederung für Wolfsburg: Die Hinweise der Berufsfeuerwehr trennen ein überwachtes Depot mit Generalschlüssel von
 * einem unüberwachten nur für die äußere Umschließung. Danach folgen die Zylinder für Bedienfeld und Anzeigetableau
 * mit der Freigabe, dann die beiden Erhaltungssatzungen, die seit Januar 2026 Türen und Tore in Fallersleben und
 * Detmerode betreffen, und der Antrag dafür. Kein Bestandsabschnitt: Die städtische Wohnungsgesellschaft nennt
 * Zahlen nur bis 2021, und eine Folge für die Schließtechnik ließe sich daraus nicht belegen.
 */

import type { StadtHub } from '../typen';

const AMTSBLATT = 'https://www.wolfsburg.de/-/media/wolfsburg/statistik_daten_fakten/amtsblatt/2026/amtsblatt_04_2026.pdf';

export const WOLFSBURG: StadtHub = {
  slug: 'wolfsburg',
  gemeindeschluessel: '03103000',
  stand: '2026-12-13',
  titel: 'Generalschlüssel nur im überwachten Depot, historische Türen in Fallersleben: Schließtechnik für Wolfsburg',
  kurzantwort:
    'In Wolfsburg gehört ein Generalschlüssel nur ins überwachte Feuerwehr-Schlüsseldepot vom Typ 3, ins unüberwachte vom Typ 1 allein Schlüssel für Tore und Türen der Außengrenze. Die Halbzylinder fürs Depot gehören zu Ihrer eigenen Schließanlage und entstehen in {werkstatt}, Nachschlüssel dazu gegen Vorlage der Sicherungskarte, mit der sich der Eigentümer ausweist.',
  informationsgewinn: [
    'Dass Wolfsburg zwei Depots unterscheidet: Typ 3 mit Generalschlüssel und Typ 1 ohne Überwachung nur für Tore und Türen der Außengrenze.',
    'Dass jede hinterlegte Schließung einen eigenen Halbzylinder der Gebäudeschließanlage bekommt und ungenutzte Werkszylinder leer sein müssen.',
    'Dass Bedienfeld und Anzeigetableau denselben Zylinder der Feuerwehr bekommen und die Lieferfirma erst nach schriftlicher Freigabe liefert.',
    'Wo das Freischaltelement sitzt, wie lange die Blitzleuchte über dem Depot leuchtet und wer das Gebäude nach dem Einsatz übernimmt.',
    'Was die geänderte Satzung für Fallersleben und die neue für Detmerode seit Januar 2026 zu Haustüren, Toren und Garagentoren sagen.',
    'Was der Antrag auf erhaltungsrechtliche Genehmigung verlangt und wann die Arbeit beginnen darf.',
  ],
  kopfzeichnung: null,
  umland: { radiusKm: 30, mindestEinwohner: 50_000 },
  abschnitte: [
    {
      id: 'depot-wolfsburg',
      titel: 'Typ 3 mit Generalschlüssel, Typ 1 nur für die Außengrenze: zwei Depots nach den Wolfsburger Hinweisen',
      lead: 'Das Feuerwehr-Schlüsseldepot ist ein Tresor neben dem Feuerwehrzugang. Aus ihm nimmt die Feuerwehr bei Alarm den Schlüssel, damit sie gewaltlos in alle überwachten Räume kommt.',
      teile: [
        {
          art: 'regeln',
          regeln: [
            {
              fundstelle: 'Ziffer 2.10 der Wolfsburger Hinweise',
              geltung: 'Depot vom Typ 3',
              text: 'Verlangt wird ein anerkanntes Depot vom Typ 3, in dem ein Generalschlüssel bereitliegt. Ein Generalschlüssel schließt alle Türen der Anlage, für die er gemacht ist.',
              belege: ['wob-bma'],
            },
            {
              fundstelle: 'Ziffer 2.10',
              geltung: 'Depot vom Typ 1',
              text: 'Ein Depot vom Typ 1 ist nicht überwacht. Generalschlüssel sind darin unzulässig, erlaubt sind nur Schlüssel der Perimeterschließung, also für Tore und Türen der äußeren Umschließung.',
              belege: ['wob-bma'],
            },
            {
              fundstelle: 'Ziffer 2.10',
              geltung: 'Halbzylinder im Depot',
              text: 'Jede hinterlegte Schließung bekommt im Depot einen eigenen Profilhalbzylinder aus der Gebäudeschließanlage. Ein solcher Halbzylinder hat nur auf einer Seite einen Schlüsselkanal.',
              belege: ['wob-bma'],
            },
            {
              fundstelle: 'Ziffer 2.10',
              geltung: 'Werkszylinder',
              text: 'Steckt im Depot ab Werk ein Halbzylinder, der nicht genutzt wird, müssen dessen Schlüssel heraus.',
              belege: ['wob-bma'],
            },
            {
              fundstelle: 'Ziffer 2.10',
              geltung: 'Ort',
              text: 'Das Depot sitzt in der Regel neben dem Feuerwehrzugang an der Stelle, an der die Fahrzeuge halten. Darunter dürfen keine Gitterroste, Keller- oder Lichtschächte liegen.',
              belege: ['wob-bma'],
            },
            {
              fundstelle: 'Ziffer 2.5',
              geltung: 'Bei Revision',
              text: 'Schaltet die Feuerwehr am Bedienfeld alle Brandfallsteuerungen für eine Revision ab, muss sich das Depot weiterhin öffnen lassen.',
              belege: ['wob-bma'],
            },
            {
              fundstelle: 'Ziffer 3.6',
              geltung: 'Sabotagealarm',
              text: 'Den Sabotagealarm des Depots darf die Anlage nicht an die Leitstelle Wolfsburg und Helmstedt weitergeben.',
              belege: ['wob-bma'],
            },
          ],
          hinweis: 'Zusammengefasst aus den Hinweisen der Stadt Wolfsburg für Brandmeldeanlagen, Fassung 07/2014. Maßgeblich ist der Text der Berufsfeuerwehr.',
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Damit die Feuerwehr das Depot öffnen kann, ohne dass die Zentrale Alarm gibt, gehört grundsätzlich ein Freischaltelement dazu. Dieser Schalter sitzt in 2,40 m Höhe, hängt an einer eigenen Meldergruppe und bleibt stets frei zugänglich.',
              belege: ['wob-bma'],
            },
            {
              text: 'Sind nur Teile eines Gebäudes überwacht, also bei den Kategorien II und III, ist das Freischaltelement zwingend.',
              belege: ['wob-bma'],
            },
            {
              text: 'Über dem Depot hängt eine gut sichtbare Blitzleuchte in Bernstein, ausgeführt als Stroboskop. Sie zeigt den Alarm an, führt die Einsatzkräfte zum Depot und blinkt, bis es wieder geschlossen ist.',
              belege: ['wob-bma'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Planen Sie die Anlage so, dass ein einziger Generalschlüssel alle überwachten Räume öffnet. Tore an der Grundstücksgrenze bekommen eigene Schlüssel, denn nur solche dürfen in ein unüberwachtes Depot.',
        },
      ],
    },
    {
      id: 'bedienfeld-wolfsburg',
      titel: 'Ein Zylinder für Bedienfeld und Anzeigetableau, bestellt erst mit Freigabe der Berufsfeuerwehr',
      lead: 'Am Feuerwehrbedienfeld schaltet die Feuerwehr die Brandmeldeanlage, das Anzeigetableau zeigt ihr den ausgelösten Melder. In Wolfsburg schließen beide nur mit dem Zylindertyp, den die Feuerwehr Wolfsburg verwendet.',
      teile: [
        {
          art: 'schritte',
          titel: 'Von der ersten Besprechung bis zur Anschaltung',
          schritte: [
            {
              titel: 'Besprechung mit dem Vorbeugenden Brandschutz',
              text: 'In der Planung führen Sie ausnahmslos eine Besprechung mit der Abteilung Vorbeugender Brandschutz und halten sie im Protokoll fest. Dort klären Sie auch die Freigabe der Zylinder.',
              belege: ['wob-bma'],
            },
            {
              titel: 'Freigabe beantragen',
              text: 'Die Freigabe beantragen Sie formlos und mit der vollständigen Postanschrift des Objekts. Bestellen lassen sich die Zylinder bei der Lieferfirma nur mit der schriftlichen Freigabe der Berufsfeuerwehr.',
              belege: ['wob-bma'],
            },
            {
              titel: 'Zylinder stellen',
              text: 'Bedienfeld und Anzeigetableau bekommen identische Zylinder. Laut Hinweisen stellt sie der Bauherr, und zwar mit dem Antrag.',
              belege: ['wob-bma'],
            },
            {
              titel: 'Anschaltung',
              text: 'Am Tag der Anschaltung legen Sie der Feuerwehr unter anderem das Betriebsbuch, einen Kasten für die Feuerwehr-Laufkarten und den Wartungsvertrag vor. Die Laufkarten führen die Einsatzkräfte Blatt für Blatt zum ausgelösten Melder.',
              belege: ['wob-bma'],
            },
          ],
        },
        {
          art: 'zahlen',
          hinweis: 'Zahlen aus den Ziffern 4.2 und 6.1 der Wolfsburger Hinweise und aus den Hinweisen für Feuerwehrpläne.',
          eintraege: [
            {
              art: 'personen',
              zahl: '2',
              einheit: 'Personen mindestens, die nach einem Alarm kommen und das Gebäude übernehmen',
              text: 'Ihre Rufnummern und Adressen legen Sie bei der Anschaltung vor. Diese Personen bekommen die Anlage übergeben, wenn die Feuerwehr abrückt.',
              belege: ['wob-bma'],
            },
            {
              art: 'plaene',
              zahl: '2',
              einheit: 'Jahre, nach denen die Feuerwehrpläne unaufgefordert aktualisiert werden',
              text: 'Zur Anschaltung müssen sie vorliegen. Sie kennzeichnen nach den Wolfsburger Vorgaben auch Türen, die sich nur von einer Seite öffnen lassen.',
              belege: ['wob-bma', 'wob-plaene'],
            },
          ],
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Für Melder in Zwischendecken klärt die Planung, ob eine Leiter für die Feuerwehr bereitsteht und gegen unbefugte Benutzung gesichert wird. Hebewerkzeuge für Bodenplatten über Meldern im Doppelboden liegen gesichert an der Zentrale.',
              belege: ['wob-bma'],
            },
            {
              text: 'Beschäftigten der Berufsfeuerwehr ist der Zutritt zur Brandmelderzentrale jederzeit zu gewähren, damit sie die Anlage prüfen können. Auf Verlangen weisen sie sich aus.',
              belege: ['wob-bma'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Rat: Bringen Sie die Freigabe für Bedienfeld und Anzeigetableau schon in die erste Besprechung mit der Feuerwehr ein. Die Halbzylinder Ihrer Gebäudeschließanlage fürs Depot fertigen wir passend zum Generalschlüssel.',
        },
      ],
    },
    {
      id: 'erhaltung-wolfsburg',
      titel: 'Fallersleben und Detmerode: was zwei Erhaltungssatzungen von 2026 für Türen und Tore verlangen',
      lead: 'Eine Erhaltungssatzung schützt das Ortsbild eines Viertels. Die geänderte Satzung für die Altstadt Fallersleben und die neue für Detmerode hat die Stadt im Amtsblatt vom 30. Januar 2026 bekannt gemacht.',
      teile: [
        {
          art: 'tabelle',
          titel: 'Türen, Tore und Garagen in beiden Satzungsgebieten',
          spalten: ['Thema', 'Altstadt Fallersleben', 'Detmerode'],
          zeilen: [
            {
              zellen: ['Reparatur und Instandsetzung', 'ohne Genehmigung', 'ohne Genehmigung'],
              belege: ['wob-fallersleben', 'wob-detmerode'],
            },
            {
              zellen: [
                'Türen zur Straße',
                'in historisch verbürgter Gestaltung zu bewahren, bauzeitliche Türen sind zu erhalten',
                'Türformate der Straßenseite gelten als prägendes Merkmal',
              ],
              belege: ['wob-fallersleben', 'wob-detmerode'],
            },
            {
              zellen: [
                'Material',
                'Holz ist für die Altersklassen 1 bis 5 bestandsgerecht',
                'energetische Erneuerung von Türen ohne Genehmigung, solange Material und Gestaltung bleiben',
              ],
              belege: ['wob-fallersleben', 'wob-detmerode'],
            },
            {
              zellen: [
                'Tore',
                'Charakter und Maßstab der Toröffnungen bleiben erhalten',
                'Tore der Garagenhöfe behalten ihre Farbe, elektrische Tore sind möglich',
              ],
              belege: ['wob-fallersleben', 'wob-detmerode'],
            },
            {
              zellen: ['Bauen ohne Genehmigung', 'Geldbuße bis 30.000 Euro', 'Geldbuße bis 30.000 Euro'],
              belege: ['wob-fallersleben', 'wob-detmerode'],
            },
          ],
          fussnote: 'Die Altersklassen ordnen die Häuser von Fallersleben nach ihrer Bauzeit, Klasse 1 umfasst Bauten vor 1835.',
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Die Pflicht zur Genehmigung reicht in beiden Gebieten weiter als die Bauordnung: Sie erfasst auch Vorhaben, für die Niedersachsen keine Baugenehmigung verlangt. Zuständig ist die Stadt Wolfsburg.',
              belege: ['wob-fallersleben', 'wob-detmerode'],
            },
            {
              text: 'Eine vorgezogene Genehmigung bestimmter Vorhaben ist laut Begründung für Detmerode unzulässig. Jedes Vorhaben wird einzeln und nach den örtlichen Gegebenheiten geprüft.',
              belege: ['wob-detmerode'],
            },
            {
              text: 'Für Baudenkmale gilt das Denkmalschutzgesetz neben der Satzung. Jede Änderung an Substanz oder Erscheinungsbild eines Denkmals genehmigt vorher die untere Denkmalschutzbehörde, auch im Inneren und auch ohne Baugenehmigung.',
              belege: ['wob-fallersleben', 'wob-denkmal'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Soll eine alte Haustür in Fallersleben ein neues Schloss bekommen, fragen Sie die Stadt, bevor sich Beschlag oder Ansicht ändern. Bei einem Denkmal klären Sie schon den Zylindertausch vorab mit der Denkmalschutzbehörde.',
        },
      ],
    },
    {
      id: 'antrag-wolfsburg',
      titel: 'Erhaltungsrechtliche Genehmigung in Wolfsburg: Fotos zum Antrag, Arbeitsbeginn erst nach dem Bescheid',
      lead: 'Für Vorhaben in den Satzungsgebieten hat der Geschäftsbereich Stadtplanung und Bauberatung einen Vordruck. Beratung zur geplanten Maßnahme bietet die Stadt kostenfrei an.',
      teile: [
        {
          art: 'schritte',
          titel: 'Vom Vordruck bis zum Arbeitsbeginn',
          schritte: [
            {
              titel: 'Angaben zu Eigentum und Maßnahme',
              text: 'Der Vordruck fragt, ob Sie Alleineigentümer sind und ob die übrigen Eigentümer zugestimmt haben. Dazu beschreiben Sie jede geplante Maßnahme und nennen eine fachliche Betreuung, etwa einen Handwerksbetrieb.',
              belege: ['wob-antrag'],
            },
            {
              titel: 'Unterlagen',
              text: 'Fotos des heutigen Zustands sind in jedem Fall nötig. Je nach Vorhaben kommen Skizzen, Lageplan, bemaßte Zeichnungen und Details bis zum Maßstab 1:1 hinzu.',
              belege: ['wob-antrag'],
            },
            {
              titel: 'Bescheid abwarten',
              text: 'Die Arbeiten starten laut Vordruck erst nach Erteilung der erhaltungsrechtlichen Genehmigung. Den geplanten Beginn teilen Sie der Stadt spätestens zwei Wochen vorher per Mail mit.',
              belege: ['wob-antrag'],
            },
          ],
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Den Antrag auf denkmalrechtliche Genehmigung stellen Sie schriftlich und reichen die Unterlagen zweifach ein. Beratung und Genehmigung sind gebührenfrei, die Stadt empfiehlt die Abstimmung vor dem Antrag.',
              belege: ['wob-denkmal'],
            },
            {
              text: 'Mit ihrer Zuschussaktion fördert die Stadt Arbeiten an Denkmalen und an Gebäuden in den geschützten Ortskernen von Fallersleben und Vorsfelde. Gefördert wird nur, was vorher mit der Denkmalbehörde oder der Stadtbildpflege abgestimmt ist und erhaltenswerte Substanz betrifft.',
              belege: ['wob-denkmal'],
            },
            {
              text: 'Im Förderjahr 2026 standen dafür insgesamt 50.000 Euro bereit, Unterlagen waren bis zum 30. September einzureichen. Als Beispiel nennt die Stadt die Aufarbeitung historischer Fenster.',
              belege: ['wob-denkmal'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Lassen Sie eine historische Tür instand setzen, stimmen Sie das vorher mit der Stadt ab. Ohne diese Abstimmung kommt eine Förderung nicht in Betracht.',
        },
      ],
    },
    {
      id: 'auftrag-wolfsburg',
      titel: 'Generalschlüssel und Depot-Halbzylinder für Wolfsburg bestellen',
      lead: 'Bestellen Sie Nachschlüssel oder Zylinder für eine bestehende Anlage, legen Sie uns deren Sicherungskarte vor. Mit dieser Karte weist sich der Eigentümer als bestellberechtigt aus.',
      teile: [{ art: 'wege' }, { art: 'ablauf' }],
    },
    {
      id: 'versand-wolfsburg',
      titel: 'Paket nach Wolfsburg: Halbzylinder und Generalschlüssel aus unserer Werkstatt',
      teile: [{ art: 'versandarten' }, { art: 'werkstatt' }],
    },
  ],
  belege: [
    {
      id: 'wob-bma',
      titel: 'Hinweise für die Neueinrichtung oder Erweiterung bestehender Brandmeldeanlagen in der Stadt Wolfsburg',
      herausgeber: 'Stadt Wolfsburg, Geschäftsbereich Brand- und Katastrophenschutz',
      url: 'https://www.wolfsburg.de/-/media/wolfsburg/statistik_daten_fakten/37_feuerwehr/brandmeldeanlagen_einrichtung_feuerwehr_20150506.pdf',
      stand: 'Fassung 07/2014',
      abgerufen: '2026-12-13',
      art: 'richtlinie',
      gebiet: 'Stadt Wolfsburg',
    },
    {
      id: 'wob-plaene',
      titel: 'Hinweise für die Erstellung von Feuerwehrplänen nach DIN 14095 in der Stadt Wolfsburg',
      herausgeber: 'Stadt Wolfsburg, Geschäftsbereich Brand- und Katastrophenschutz',
      url: 'https://www.wolfsburg.de/-/media/wolfsburg/statistik_daten_fakten/37_feuerwehr/feuerwehrplne_erstellung_feuerwehr_20150506.pdf',
      stand: 'Fassung 01/2015',
      abgerufen: '2026-12-13',
      art: 'richtlinie',
      gebiet: 'Stadt Wolfsburg',
    },
    {
      id: 'wob-fallersleben',
      titel: '1. Änderung der Erhaltungssatzung der Stadt Wolfsburg für die Altstadt des Stadtteiles Fallersleben, mit Begründung und prägenden Gestaltmerkmalen',
      herausgeber: 'Stadt Wolfsburg',
      url: AMTSBLATT,
      stand: 'Ratsbeschluss 10.12.2025, Amtsblatt Nr. 04 vom 30.01.2026, S. 107 bis 127',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'Altstadt Fallersleben',
    },
    {
      id: 'wob-detmerode',
      titel: 'Erhaltungssatzung der Stadt Wolfsburg für den Stadtteil Detmerode, mit Begründung und prägenden Gestaltmerkmalen',
      herausgeber: 'Stadt Wolfsburg',
      url: AMTSBLATT,
      stand: 'Ratsbeschluss 01.10.2025, Amtsblatt Nr. 04 vom 30.01.2026, S. 84 bis 106',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'Stadtteil Detmerode',
    },
    {
      id: 'wob-antrag',
      titel: 'Erhaltungsrechtliche Genehmigung, Beantragung nach § 173 BauGB (Vordruck)',
      herausgeber: 'Stadt Wolfsburg, Geschäftsbereich Stadtplanung und Bauberatung',
      url: 'https://www.wolfsburg.de/-/media/wolfsburg/statistik_daten_fakten/gb06_stadtplanung/erhaltungssatzungen/antrag_erhaltungsrechtliche_genehmigung.pdf',
      abgerufen: '2026-12-13',
      art: 'dokument',
      gebiet: 'Stadt Wolfsburg',
    },
    {
      id: 'wob-denkmal',
      titel: 'Denkmalschutz',
      herausgeber: 'Stadt Wolfsburg',
      url: 'https://www.wolfsburg.de/bauenwohnen/denkmalschutz',
      abgerufen: '2026-12-13',
      art: 'seite',
      gebiet: 'Stadt Wolfsburg',
    },
  ],
};
