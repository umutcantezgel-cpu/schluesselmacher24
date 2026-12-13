/*
 * Hub Mannheim (Welle 5 des Auftrags „Lokal“). Jede Aussage ist an der genannten Quelle nachgelesen (Abruf 13.12.2026);
 * Rechercheprotokoll in _werkstatt/lokal/protokolle/recherche-mannheim.md. `{werkstatt}` setzt die Seite aus den
 * Einstellungen ein.
 *
 * Gliederung für Mannheim: Die TAB der Feuerwehr von 2024 ist ungewöhnlich genau bei Schlüsselbunden, Chipkarten und
 * Transpondern. Darum zuerst das Depot, dann die elektronischen Schlüssel, dann der Weg bis zur Aufschaltung mit der
 * Informationszentrale und zuletzt der Wechsel der Schließanlage samt Einbruchmeldeanlage. Zum Denkmal hat die Stadt
 * kein Türmerkblatt veröffentlicht, wohl aber das Merkblatt zur Steuerbescheinigung, das die Abstimmung vor Beginn
 * verlangt. Dazu die Wohnheimzahlen des Studierendenwerks mit dem Wechsel zum Semester. Keine Umlandzeichnung.
 */

import type { StadtHub } from '../typen';

export const MANNHEIM: StadtHub = {
  slug: 'mannheim',
  gemeindeschluessel: '08222000',
  stand: '2026-12-13',
  titel: 'Schließanlagen für Mannheim: Feuerwehrschließung, Transponder und Kulturdenkmal',
  kurzantwort:
    'In Mannheim nimmt das Depot der Feuerwehr als Standard drei gleiche Bunde mit je höchstens drei Schlüsseln auf, Chipkarten sind dort nicht zulässig. Halbzylinder und Bunde aus Ihrer Schließanlage schicken wir gegen Ihre Sicherungskarte aus {werkstatt} nach Mannheim, die Feuerwehrschließung Mannheim nicht.',
  informationsgewinn: [
    'Wie viele Bunde, Schlüssel und Halbzylinder die TAB der Feuerwehr Mannheim von 2024 im Depot verlangt und warum Chipkarten dort nicht zulässig sind.',
    'Welche Bedingungen Transponder im Mannheimer Depot erfüllen müssen: keine Ablaufzeit, Langzeitbatterie, laminierte Anleitung.',
    'Welche Schritte die TAB vor der Aufschaltung nennt, vom Antrag beim Konzessionär zehn Wochen vorher bis zur Funktionsprüfung.',
    'Welche Stellen an der Feuerwehrinformationszentrale eine Schließung des Betreibers brauchen.',
    'Was beim Wechsel der Schließanlage zu melden ist und was mit Sperrelementen der Einbruchmeldeanlage geschieht.',
    'Was die Stadt Mannheim vor Arbeiten an einem Kulturdenkmal verlangt, wenn eine Steuerbescheinigung folgen soll.',
  ],
  kopfzeichnung: null,
  umland: {
    radiusKm: 20,
    mindestEinwohner: 50_000,
  },
  abschnitte: [
    {
      id: 'depot-mannheim',
      titel: 'Depot der Feuerwehr Mannheim: drei Bunde, keine Chipkarten',
      lead: 'Die Technischen Anschlussbedingungen der Feuerwehr Mannheim, Stand 26.02.2024, gelten im ganzen Stadtgebiet für neue Brandmeldeanlagen und für Änderungen an bestehenden.',
      teile: [
        {
          art: 'regeln',
          regeln: [
            {
              fundstelle: 'TAB Ziffer 6.2.1, Seite 16',
              geltung: 'Depot',
              text: 'Eingebaut werden nur Depots mit VdS-Zulassung, die für die Feuerwehrschließung Mannheim geeignet sind. Für die Objektschlüssel kommen mindestens drei Profilhalbzylinder aus Ihrer Schließanlage hinein. Die Unterkante liegt 1,20 bis 1,60 m über der Standfläche.',
              belege: ['ma-tab'],
            },
            {
              fundstelle: 'TAB Ziffer 6.2.2, Seite 16',
              geltung: 'Schlüsselbunde',
              text: 'Standard sind drei gleiche Bunde mit höchstens drei Schließmedien je Bund. Elektronische Schließungen in Form von Chipkarten sind nicht zulässig. Die Schlüssel eines Bundes sollen so verbunden sein, dass sich die Verbindung nicht zerstörungsfrei lösen lässt.',
              belege: ['ma-tab'],
            },
            {
              fundstelle: 'TAB Ziffer 6.2.2, Seite 17',
              geltung: 'Halbzylinder',
              text: 'Die vereinbarte Zahl an Halbzylindern stellt der Betreiber, der Errichter der Brandmeldeanlage baut sie am Tag der Aufschaltung ein. Anhänger ordnen jeden Schlüssel deutlich seinem Schließbereich zu. Fehlt ein Schlüssel oder steht er falsch, lässt sich das Depot nicht verriegeln.',
              belege: ['ma-tab'],
            },
            {
              fundstelle: 'TAB Ziffer 6.2.2, Seiten 16 und 17',
              geltung: 'Sonderobjekte',
              text: 'Bei Sonderobjekten können mehr Bunde nötig sein, ihre Zahl legt der gemeinsame Abstimmungstermin fest. Zusätzliche Bunde können in ein weiteres Depot oder einen Schlüsselmanager kommen.',
              belege: ['ma-tab'],
            },
          ],
          hinweis: 'In eigenen Worten nach der TAB der Feuerwehr Mannheim. Verbindlich ist das Dokument mit seinen Anhängen.',
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Drei gleiche Bunde bedeuten: Jeder Schlüssel für das Depot wird dreimal gebraucht, bei drei Schlüsseln je Bund also neun Stück. Dazu kommen mindestens drei Halbzylinder aus Ihrer Anlage. Bestellen Sie alles mit der Anlage, damit es am Tag der Aufschaltung beim Errichter liegt.',
        },
      ],
    },
    {
      id: 'transponder-mannheim',
      titel: 'Transponder im Depot: ohne Ablaufzeit, mit Anleitung am Schlüssel',
      lead: 'Elektronische Schlüssel lässt die Mannheimer TAB im Depot zu, aber nicht als Chipkarte und nur unter Bedingungen.',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Ob mit oder ohne eigene Batterie: Der elektronische Schlüssel muss die vorgesehenen Türen jederzeit öffnen. Die Schließberechtigung darf nicht zeitlich begrenzt sein, und es sind Langzeitbatterien zu verwenden. Den Tausch vor dem Ende der Batterie veranlasst der Betreiber rechtzeitig mit der Feuerwehr.',
              belege: ['ma-tab'],
            },
            {
              text: 'Am Schlüssel hängt eine laminierte Anleitung von 6 mal 4 cm in mindestens Schriftgröße 10. Sie beschreibt in wenigen Schritten, wie die Tür aufgeht, etwa: Transponder vor den Knauf halten und Knopf drücken, auf das Lichtzeichen warten, Knauf drehen.',
              belege: ['ma-tab'],
            },
            {
              text: 'Anzustreben ist nach der TAB eine Objektschließung mit Generalhauptschlüssel oder mit Transpondern ohne Batterie. Liegen Transponder mit Batterie im Depot, vereinbart der Betreiber ihren Tausch früh mit der Feuerwehr, und der Tausch ist eine kostenpflichtige Leistung.',
              belege: ['ma-tab'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Rat: Planen Sie eine elektronische Anlage für ein aufgeschaltetes Gebäude in Mannheim, fragen Sie nach Transpondern ohne Batterie. Alternativ bekommt die Feuerwehr einen mechanischen Generalhauptschlüssel. Beides erspart den kostenpflichtigen Batterietausch im Depot.',
        },
      ],
    },
    {
      id: 'aufschaltung-mannheim',
      titel: 'Bis zur Aufschaltung: Termin, Vereinbarung, Freigabeantrag',
      lead: 'Bevor eine Brandmeldeanlage in Mannheim aufgeschaltet wird, nennt die TAB unter anderem diese Schritte. Eine feste Reihenfolge zwischen Vereinbarung und Freigabeantrag legt sie nicht fest.',
      teile: [
        {
          art: 'schritte',
          titel: 'Schritte nach der TAB',
          schritte: [
            {
              titel: 'Antrag beim Konzessionär zehn Wochen vorher',
              text: 'Der formlose Antrag, die Alarme der Anlage an die Feuerwehr zu übertragen, geht an den Hauptkonzessionär, den die TAB nennt. Er ist mindestens zehn Wochen vor dem geplanten Aufschalttermin zu stellen.',
              belege: ['ma-tab'],
            },
            {
              titel: 'Feuerwehrperipherie abstimmen',
              text: 'Vor Beginn der Ausführung legt ein Termin mit der Feuerwehr die Standorte von Depot, Freischaltelement, Blitzleuchte, Informationszentrale, Brandmeldezentrale und Hilfsmitteln fest. Ein Protokoll hält das Ergebnis fest.',
              belege: ['ma-tab'],
            },
            {
              titel: 'Vereinbarung über das Depot schließen',
              text: 'Der Betreiber füllt die Vereinbarung zweifach auf Papier aus und schickt sie an die Feuerwehr. Ohne diese Vereinbarung wird die Anlage nicht aufgeschaltet.',
              belege: ['ma-tab'],
            },
            {
              titel: 'Freigabeantrag mindestens vier Wochen vorher',
              text: 'Für die Bestellung von Umstellschloss und Freischaltelement mit der Schließung Mannheim braucht die Feuerwehr den unterschriebenen Freigabeantrag im Original. Die Aufnahme des Freischaltelements bestellt der Betreiber oder sein Errichter beim Schlosslieferanten. Zieht die Feuerwehr dieses Element neben dem Depot, entriegelt das Depot und die Blitzleuchte geht an, ohne akustischen Alarm.',
              belege: ['ma-tab'],
            },
            {
              titel: 'Funktionsprüfung',
              text: 'Den Termin mit allen Beteiligten vereinbart der Betreiber. Erst nach einer mängelfreien Funktionsprüfung durch die Feuerwehr wird die Anlage freigegeben.',
              belege: ['ma-tab'],
            },
          ],
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Bedienfeld, Anzeigetableau, Feuerwehrplan und Laufkarten liegen in einer Feuerwehrinformationszentrale. Sie wird mit einem Halbzylinder der Feuerwehrschließung Mannheim verschlossen, den die Feuerwehr für die Dauer der Aufschaltung kostenfrei überlässt. Der rechte Flügel mit den Laufkarten muss sich zusätzlich mit einer eigenen Schließung des Betreibers öffnen lassen.',
              belege: ['ma-tab'],
            },
            {
              text: 'Leitern, Bodenplattenheber und Werkzeug für Revisionsöffnungen am Anlaufpunkt der Feuerwehr werden mit der Objektschließung gegen unbefugte Entnahme gesichert.',
              belege: ['ma-tab'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'An der Informationszentrale braucht also der rechte Flügel eine eigene Schließung des Betreibers, am einfachsten einen Zylinder Ihrer Anlage. Auch die Sicherungen für Leiter und Bodenplattenheber schließen mit Ihrer Anlage. Nehmen Sie diese Stellen in den Schließplan auf, bevor Sie die Zylinder bestellen.',
        },
      ],
    },
    {
      id: 'wechsel-mannheim',
      titel: 'Neue Schließanlage im aufgeschalteten Gebäude',
      lead: 'Wer in Mannheim die Schließanlage eines aufgeschalteten Gebäudes tauscht, beteiligt die Feuerwehr vorher.',
      teile: [
        {
          art: 'regeln',
          regeln: [
            {
              fundstelle: 'TAB Ziffer 5.5, Seite 14',
              geltung: 'Anzeige',
              text: 'Der Austausch der Objektschließung ist der Feuerwehr unverzüglich anzuzeigen, wie jede andere Änderung an der Brandmeldeanlage.',
              belege: ['ma-tab'],
            },
            {
              fundstelle: 'TAB Ziffer 5.7, Seite 15',
              geltung: 'Schlüsseltausch',
              text: 'Änderungen der Schließanlage stimmt der Betreiber früh mit der Feuerwehr ab und vereinbart einen Termin zum Schlüsseltausch, der kostenpflichtig ist. Schließen die Schlüssel im Depot nicht, haftet die Feuerwehr nicht für Schäden durch gewaltsames Öffnen.',
              belege: ['ma-tab'],
            },
            {
              fundstelle: 'TAB Ziffer 9.2, Seite 26',
              geltung: 'Einbruchmeldeanlage',
              text: 'Sperrelemente einer Einbruchmeldeanlage, die sich mit den Schlüsseln im Depot nicht öffnen lassen, sind bei Auslösung der Brandmeldeanlage automatisch abzuschalten.',
              belege: ['ma-tab'],
            },
            {
              fundstelle: 'TAB Ziffer 9.1, Seite 26',
              geltung: 'Tore und Schranken',
              text: 'Damit die Feuerwehr auf das Gelände kommt, kann eine Ansteuerung von Türen, Toren und Schranken über die Brandfallsteuerung nötig sein.',
              belege: ['ma-tab'],
            },
          ],
          hinweis: 'In eigenen Worten nach den Ziffern 5.5, 5.7, 9.1 und 9.2 der TAB.',
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Prüfen Sie beim Wechsel auch die Sperrelemente der Einbruchmeldeanlage: Was der neue Schlüssel aus dem Depot nicht öffnet, muss bei Brandalarm abschalten. Erst wenn das geklärt ist, steht fest, welche Türen der Schlüssel für die Feuerwehr schließen muss.',
        },
      ],
    },
    {
      id: 'kulturdenkmal-mannheim',
      titel: 'Kulturdenkmal in Mannheim: was vor einer Steuerbescheinigung abzustimmen ist',
      lead: 'Wer für Arbeiten an einem Kulturdenkmal eine Steuerbescheinigung möchte, findet die Bedingungen im Merkblatt der Stadt Mannheim, Stand April 2023.',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Bescheinigt werden nur Arbeiten, die vor Beginn im Einzelnen mit der Unteren Denkmalschutzbehörde abgestimmt und so ausgeführt wurden, samt Genehmigung und Auflagen. Ohne vorherige Abstimmung gibt es keine Bescheinigung. Weicht die Ausführung später ab, ist erneut vorher abzustimmen.',
              belege: ['ma-steuer'],
            },
            {
              text: 'Steht nur ein Teil des Gebäudes unter Schutz, etwa die Fassade, zählen nur Arbeiten, die diesen Teil erhalten. Bei einem Gebäude in einer geschützten Gesamtanlage zählen nur Arbeiten, die das äußere Erscheinungsbild erhalten, Kosten für Maßnahmen im Innern ausdrücklich nicht.',
              belege: ['ma-steuer'],
            },
            {
              text: 'Nach Abschluss verlangt die Behörde alle Schlussrechnungen nach Gewerken und Firmen und bittet um Fotos vom Zustand vor und nach der Ausführung. Abschlagsrechnungen und Kostenvoranschläge ersetzen keine Schlussrechnung, und Kassenzettel müssen Menge, Artikel und Preis ausweisen. Ob die Ausgaben steuerlich abziehbar sind, prüft danach das Finanzamt.',
              belege: ['ma-steuer'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Rat: Soll der Tausch von Schloss oder Zylinder an der Haustür eines Mannheimer Kulturdenkmals in die Steuerbescheinigung, stimmen Sie ihn vor dem Auftrag mit der Unteren Denkmalschutzbehörde ab. Heben Sie Rechnungen auf, die Schloss, Zylinder und Beschlag mit Menge und Preis einzeln nennen.',
        },
      ],
    },
    {
      id: 'wohnheime-mannheim',
      titel: 'Wohnheime in Mannheim: Plätze und Wechsel zum Semester',
      teile: [
        {
          art: 'zahlen',
          hinweis: 'Quelle aller Zahlen ist der Jahresbericht 2023 des Studierendenwerks Mannheim. Mit unseren Aufträgen haben sie nichts zu tun.',
          eintraege: [
            {
              art: 'stw-wohnplaetze',
              zahl: '3.008',
              einheit: 'öffentlich geförderte Wohnplätze des Studierendenwerks, Ende 2023',
              text: 'Sie liegen in 16 Anlagen. Zu Beginn des Wintersemesters 2023/24 bewarben sich 6.618 Studierende auf 1.569 frei gewordene Zimmer. Das waren mehr als im Vorjahr mit 1.051, auch wegen 196 neuer Plätze im Wohnheim B6.',
              belege: ['stw-ma-2023'],
              folge: 'Der größte Wechsel fällt auf den Semesterbeginn im Herbst. Ersatzzylinder für Zimmer, deren Schlüssel nicht zurückkommen, plant ein Wohnheim am besten vorher ein.',
            },
            {
              art: 'uni-studierende',
              zahl: '11.483',
              einheit: 'Studierende der Universität Mannheim im Wintersemester 2023/24',
              text: 'Insgesamt betreute das Studierendenwerk in diesem Semester 23.351 Studierende an fünf Hochschulen.',
              belege: ['stw-ma-2023'],
            },
          ],
        },
      ],
    },
    {
      id: 'auftrag-mannheim',
      titel: 'Halbzylinder, Bunde und Anlage für Mannheim bestellen',
      lead: 'Halbzylinder und gleiche Schlüsselbunde für das Depot oder eine ganze Anlage nach Schließplan bestellen Sie für Mannheim im Shop oder per Anfrage. Bunde für eine bestehende Anlage fertigen wir gegen Ihre Sicherungskarte.',
      teile: [{ art: 'wege' }, { art: 'ablauf' }],
    },
    {
      id: 'versand-mannheim',
      titel: 'In die Quadrate und alle Stadtteile: Versand aus {werkstatt}',
      teile: [{ art: 'versandarten' }, { art: 'werkstatt' }],
    },
  ],
  belege: [
    {
      id: 'ma-tab',
      titel: 'Technische Anschlussbedingungen (TAB) für die Aufschaltung von Brandmeldeanlagen an die Alarmübertragungsanlage der Feuerwehr Mannheim',
      herausgeber: 'Stadt Mannheim, Feuerwehr und Katastrophenschutz',
      url: 'https://www.mannheim.de/sites/default/files/2024-02/TAB%20%C3%9Cberarbeitet%20mit%20Anh%C3%A4ngen_2024_02_26.pdf',
      stand: 'Stand 26.02.2024',
      abgerufen: '2026-12-13',
      art: 'dokument',
    },
    {
      id: 'ma-steuer',
      titel: 'Merkblatt zum Bescheinigungsverfahren für Steuerbescheinigungen nach §§ 7i, 10f und 11b EStG',
      herausgeber: 'Stadt Mannheim',
      url: 'https://www.mannheim.de/sites/default/files/2023-04/Merkblatt%20zum%20Bescheinigungsverfahren%20f%C3%BCr%20Steuerbescheinigungen.pdf',
      stand: 'Stand April 2023',
      abgerufen: '2026-12-13',
      art: 'dokument',
    },
    {
      id: 'stw-ma-2023',
      titel: 'Jahresbericht 2023',
      herausgeber: 'Studierendenwerk Mannheim',
      url: 'https://stw-ma.de/wp-content/uploads/2024/07/Jahresbericht_2023.pdf',
      stand: 'Berichtsjahr 2023',
      abgerufen: '2026-12-13',
      art: 'dokument',
    },
  ],
};
