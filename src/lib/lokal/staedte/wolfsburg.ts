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
  titel: 'Zwei Depottypen, Feuerwehrzylinder erst nach Freigabe, historische Türen in Fallersleben: Wolfsburger Regeln',
  kurzantwort:
    'Ein Generalschlüssel, der alle Türen seiner Anlage schließt, gehört in Wolfsburg nur ins überwachte Feuerwehr-Schlüsseldepot vom Typ 3, ins unüberwachte vom Typ 1 nur Schlüssel der Außengrenze. Die Halbzylinder fürs Depot, Zylinder mit nur einer Schlüsselseite aus Ihrer Schließanlage, entstehen in {werkstatt}, Nachschlüssel gegen Vorlage der Sicherungskarte, mit der sich der Eigentümer ausweist.',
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
      titel: 'Überwacht mit Generalschlüssel oder unüberwacht für die Außengrenze: was die Wolfsburger Hinweise ins Depot lassen',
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
              text: 'Werden am Feuerwehrbedienfeld, dem Tastenfeld der Feuerwehr an der Anlage, alle Brandfallsteuerungen für eine Revision abgeschaltet, muss sich das Depot weiterhin öffnen lassen. Brandfallsteuerungen schließen im Alarm etwa Türen oder halten Aufzüge an, die Revision ist die Wartung der Anlage.',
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
              text: 'Damit die Feuerwehr das Depot öffnen kann, ohne dass die Zentrale Alarm gibt, gehört grundsätzlich ein Freischaltelement dazu. Dieser Schalter sitzt in 2,40 m Höhe, bleibt stets frei zugänglich und hat eine eigene Meldergruppe, also einen eigenen Anschluss an der Brandmelderzentrale.',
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
          text: 'Planen Sie für Tore und Türen an der Grundstücksgrenze eigene Schlüssel, die nicht zur Generalschließung gehören. Dann dürfen sie ins unüberwachte Depot vom Typ 1.',
        },
      ],
    },
    {
      id: 'bedienfeld-wolfsburg',
      titel: 'Gleiche Zylinder für Bedienfeld und Anzeigetableau, bestellt erst mit Freigabe der Berufsfeuerwehr',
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
              text: 'Die Freigabe beantragen Sie formlos und mit der vollständigen Postanschrift des Objekts. Bei der Lieferfirma der Feuerwehr lassen sich die Zylinder nur mit der schriftlichen Freigabe der Berufsfeuerwehr bestellen.',
              belege: ['wob-bma'],
            },
            {
              titel: 'Zylinder stellen',
              text: 'Bedienfeld und Anzeigetableau bekommen identische Zylinder. Laut Hinweisen stellt sie der Bauherr, und zwar mit dem Antrag.',
              belege: ['wob-bma'],
            },
            {
              titel: 'Anschaltung',
              text: 'Am Tag der Anschaltung legen Sie der Feuerwehr unter anderem das Betriebsbuch, einen Kasten für die Feuerwehr-Laufkarten und den Wartungsvertrag vor. Auf den Laufkarten finden die Einsatzkräfte den Weg zu jedem ausgelösten Melder.',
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
              einheit: 'Jahre, nach denen die Feuerwehrpläne überprüft und wenn nötig aktualisiert werden',
              text: 'Feuerwehrpläne sind die Übersichtspläne des Gebäudes für den Einsatz. Zur Anschaltung müssen sie vorliegen. Sie kennzeichnen nach den Wolfsburger Vorgaben auch Türen, die sich nur von einer Seite öffnen lassen.',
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
          text: 'Unser Rat: Bringen Sie die Freigabe für Bedienfeld und Anzeigetableau schon in die erste Besprechung mit der Feuerwehr ein. Diese beiden Zylinder liefert nach der Freigabe die Lieferfirma der Feuerwehr, nicht wir. Bei uns bekommen Sie die Halbzylinder Ihrer Gebäudeschließanlage fürs Depot, passend zum Generalschlüssel.',
        },
      ],
    },
    {
      id: 'erhaltung-wolfsburg',
      titel: 'Fallersleben und Detmerode: Türen und Tore nach den Erhaltungssatzungen im Amtsblatt vom Januar 2026',
      lead: 'Eine Erhaltungssatzung schützt das Ortsbild eines Viertels. Die geänderte Satzung für die Altstadt Fallersleben und die neue für Detmerode hat die Stadt im Amtsblatt vom 30. Januar 2026 bekannt gemacht.',
      teile: [
        {
          art: 'tabelle',
          titel: 'Türen, Tore und Garagen in beiden Satzungsgebieten',
          spalten: ['Thema', 'Altstadt Fallersleben', 'Detmerode'],
          zeilen: [
            {
              zellen: ['Reparatur und Instandsetzung, Gestalt unverändert', 'ohne Genehmigung', 'ohne Genehmigung'],
              belege: ['wob-fallersleben', 'wob-detmerode'],
            },
            {
              zellen: [
                'Türen zur Straße',
                'in historisch verbürgter Gestaltung zu bewahren, bauzeitliche, also originale Türen sind zu erhalten',
                'Türformate der Straßenseite gelten als prägendes Merkmal',
              ],
              belege: ['wob-fallersleben', 'wob-detmerode'],
            },
            {
              zellen: [
                'Material',
                'Holz ist für die Altersklassen 1 bis 5 bestandsgerecht',
                'energetische Sanierung von Türen ohne Genehmigung, solange Material und Gestaltung bleiben',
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
              zellen: ['Abbruch oder Änderung ohne Genehmigung', 'Geldbuße bis 30.000 Euro, auch beim Errichten', 'Geldbuße bis 30.000 Euro'],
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
              text: 'Eine vorgezogene Genehmigung bestimmter Vorhaben ist laut den Begründungen beider Satzungen unzulässig. Jedes Vorhaben wird einzeln und nach den örtlichen Gegebenheiten geprüft.',
              belege: ['wob-fallersleben', 'wob-detmerode'],
            },
            {
              text: 'Für Baudenkmale gilt das Denkmalschutzgesetz neben der Satzung. Jede Änderung an Substanz oder Erscheinungsbild eines Denkmals muss die untere Denkmalschutzbehörde vorher genehmigen, auch im Inneren und auch dann, wenn keine Baugenehmigung nötig ist.',
              belege: ['wob-fallersleben', 'wob-denkmal'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Messen Sie bei einer bauzeitlichen Haustür in Fallersleben den Zylinder im vorhandenen Beschlag aus, dann bleibt die Ansicht der Tür unverändert. Soll sich der Beschlag ändern, fragen Sie vorher die Stadt.',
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
              text: 'Der Vordruck fragt, ob Sie Alleineigentümer sind und ob die übrigen Eigentümer zugestimmt haben. Dazu beschreiben Sie jede geplante Maßnahme und geben an, ob jemand sie fachlich betreut, etwa ein Handwerksbetrieb.',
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
              text: 'Die Zuschussaktion der Stadt fördert Arbeiten an Privatgebäuden. Gefördert werden Denkmale, Häuser in den geschützten Ortskernen von Fallersleben und Vorsfelde und Bauten mit der Bescheinigung „Besonders erhaltenswerte Bausubstanz“. Die Arbeiten müssen mit der Unteren Denkmalschutzbehörde oder der Stadtbildpflege abgestimmt sein und erhaltenswerte Substanz betreffen.',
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
          text: 'Steht Ihr Haus unter Denkmalschutz oder in einem der beiden Ortskerne, stimmen Sie die Arbeit an einer historischen Tür vorher mit der Stadt ab.',
        },
      ],
    },
    {
      id: 'auftrag-wolfsburg',
      titel: 'Bestellung für Wolfsburg: Generalschlüssel und Halbzylinder für das Depot vom Typ 3',
      lead: 'Bestellen Sie Nachschlüssel oder Zylinder für eine bestehende Anlage, legen Sie uns deren Sicherungskarte vor. Mit dieser Karte weist sich der Eigentümer als bestellberechtigt aus.',
      teile: [{ art: 'wege' }, { art: 'ablauf' }],
    },
    {
      id: 'versand-wolfsburg',
      titel: 'Paket nach Wolfsburg: Halbzylinder Ihrer Schließanlage und Generalschlüssel aus unserer Werkstatt',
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
