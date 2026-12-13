/*
 * Hub Leverkusen (Welle 10 des Auftrags „Lokal“). Jede Aussage ist an der genannten Quelle nachgelesen (Abruf
 * 13.12.2026); Rechercheprotokoll in _werkstatt/lokal/protokolle/recherche-leverkusen.md. `{werkstatt}` setzt die
 * Seite aus den Einstellungen ein.
 *
 * Gliederung für Leverkusen: Satzungen zu Haustüren oder Toren hat die Stadt nicht, dafür veröffentlicht die
 * Feuerwehr Anschlussbedingungen, ein Infoblatt zu ihren Schließungen und eine Entgeltordnung. Das trägt die Seite:
 * zuerst die beiden Depottypen als Vergleichstabelle, dann die Regeln zu Generalschlüsseln und elektronischen
 * Schlüsseln, danach als Zuständigkeiten, wer welchen Zylinder schließt, und zuletzt die Entgelte und
 * Fehlalarmpauschalen als Zahlenblock. Keine Umlandzeichnung.
 */

import type { StadtHub } from '../typen';

export const LEVERKUSEN: StadtHub = {
  slug: 'leverkusen',
  gemeindeschluessel: '05316000',
  stand: '2026-12-13',
  titel: 'Generalschließanlage für Leverkusen: zwei Depottypen, Schließung „Leverkusen“ und Entgelte der Feuerwehr',
  kurzantwort:
    'Ins Leverkusener Feuerwehrschlüsseldepot vom Typ 3 kommen mindestens zwei Generalschlüssel, jeder mit eigenem Halbzylinder, ins Depot vom Typ 1 nur Schlüssel für Hoftor, Zauntür oder Schranke. Die passende Generalschließanlage entsteht in {werkstatt}, weitere Schlüssel für eine bestehende Leverkusener Anlage schicken wir nur gegen ihre Sicherungskarte, den Berechtigungsnachweis.',
  informationsgewinn: [
    'Was in Leverkusen in ein Depot vom Typ 1 darf und was nur ins Depot vom Typ 3, nebeneinander gestellt mit Schloss, Überwachung und Gehäuse.',
    'Wie viele Generalschlüssel und Halbzylinder die Feuerwehr verlangt, wie die Bunde gekennzeichnet werden und wann ein Wechsel der Schließanlage beantragt werden muss.',
    'Dass elektronische Schlüssel nur nach Absprache mit der Feuerwehr gehen und elektrische Schiebetüren einen eigenen Schlüsselschalter brauchen.',
    'Welche Zylinder nur die Feuerwehr schließt, welche Betreiber und Feuerwehr gemeinsam öffnen und wo eine Doppelschließung zulässig ist.',
    'Was die Feuerwehr für Termine am Depot und für Fehlalarme einer Brandmeldeanlage berechnet.',
  ],
  kopfzeichnung: null,
  umland: { radiusKm: 25, mindestEinwohner: 50_000 },
  abschnitte: [
    {
      id: 'depottypen-leverkusen',
      titel: 'Typ 1 für Hoftor und Schranke, Typ 3 für das Gebäude: die beiden Depots in Leverkusen',
      lead: 'Die Feuerwehr Leverkusen unterscheidet zwei Feuerwehrschlüsseldepots. Welcher Schlüssel in welches gehört, regeln ihre Anschlussbedingungen für Brandmeldeanlagen vom Januar 2023 und ein Infoblatt vom Dezember 2022.',
      teile: [
        {
          art: 'tabelle',
          titel: 'Depot Typ 1 und Typ 3 im Vergleich',
          spalten: ['Merkmal', 'Typ 1', 'Typ 3'],
          zeilen: [
            {
              zellen: [
                'Was hinein darf',
                'Nur ein untergeordneter Objektschlüssel für Freiflächen, etwa für Hoftor, Zauntür oder Schranke. Gebäude- und Generalschlüssel sind verboten.',
                'Schlüssel für das Innere des Gebäudes bis in sicherheitsrelevante Bereiche, also die Generalschließung.',
              ],
              belege: ['lev-tab', 'lev-schliessungen'],
            },
            {
              zellen: [
                'Überwachung',
                'Keine. Das Depot ist an keine Meldeanlage angeschlossen.',
                'Ja. Ob die Generalschlüssel noch im Depot liegen, wird elektrisch überwacht.',
              ],
              belege: ['lev-schliessungen'],
            },
            {
              zellen: [
                'Schloss',
                'Ein vom VdS geprüftes Doppelbart-Umstellschloss, ein Schloss mit Bartschlüssel, dessen Schließung nur die Feuerwehr hat.',
                'Ebenso ein vom VdS geprüftes Doppelbart-Umstellschloss allein der Feuerwehr.',
              ],
              belege: ['lev-schliessungen'],
            },
            {
              zellen: [
                'Gehäuse und Einbau',
                'Quader aus V2A-Edelstahl mit mindestens 3 mm Wand, außen neben Zugang oder Zufahrt.',
                'Etwa fest in einer massiven Außenwand oder als Säule vor dem Eingang, eingebaut nur von zertifizierten Errichtern.',
              ],
              belege: ['lev-schliessungen'],
            },
          ],
          fussnote:
            'Zusammengefasst aus Anschlussbedingungen und Infoblatt der Feuerwehr Leverkusen. Den Einbauort stimmen Sie in beiden Fällen vorher mit der Brandschutzdienststelle ab.',
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Liegen Schlüssel in einem Depot, ist das für den Versicherungsort eine Gefahrerhöhung. Die Anschlussbedingungen verlangen, sie dem Einbruchdiebstahlversicherer anzuzeigen.',
              belege: ['lev-tab'],
            },
            {
              text: 'Bekommt das Depot eine Objektnummer, gehört sie möglichst auf das Depot selbst und nicht an die Hauswand, etwa um Auflagen des Denkmalschutzes einzuhalten.',
              belege: ['lev-tab'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Hat Ihr Grundstück ein Hoftor, planen Sie dafür einen eigenen Zylinder, der nur dieses Tor schließt. Sein Schlüssel darf ins Depot vom Typ 1, ein Schlüssel mit Zugang zum Haus nicht.',
        },
      ],
    },
    {
      id: 'generalschluessel-leverkusen',
      titel: 'Was die Feuerwehr Leverkusen von Generalschlüsseln und elektronischen Schlüsseln verlangt',
      teile: [
        {
          art: 'regeln',
          regeln: [
            {
              fundstelle: 'Nr. 2.2.8',
              geltung: 'Schließsystem des Objekts',
              text: 'Das Gebäude braucht ein Generalschließsystem. Mit den Schlüsseln aus dem Depot müssen sich alle Innen- und Außentüren der überwachten Bereiche schließen lassen.',
              belege: ['lev-tab'],
            },
            {
              fundstelle: 'Nr. 2.2.8',
              geltung: 'Zahl der Schlüssel',
              text: 'Mindestens zwei Generalschlüssel, die alle Türen der Anlage schließen, liegen im Depot, jeder in einem eigenen Halbzylinder mit nur einer Schlüsselseite. An jedem hängen höchstens zwei weitere Schlüssel fest, also drei je Bund. Besondere Objekte können mehr Generalschlüssel brauchen.',
              belege: ['lev-tab'],
            },
            {
              fundstelle: 'Nr. 2.2.8',
              geltung: 'Kennzeichnung',
              text: 'Jeder Schlüssel trägt eine eindeutige Beschriftung, etwa einen Anhänger mit seinem Wirkbereich. Der Schlüssel der Objektschlüsselüberwachung wird rot markiert.',
              belege: ['lev-tab'],
            },
            {
              fundstelle: 'Nr. 2.2.8',
              geltung: 'Halbzylinder im Depot',
              text: 'Die Halbzylinder müssen die Schlüssel in Querstellung festhalten. Wechselt das Schließsystem, beantragen Sie das mindestens zwei Wochen vorher.',
              belege: ['lev-tab'],
            },
            {
              fundstelle: 'Nr. 2.2.9',
              geltung: 'Elektronische Schlüssel',
              text: 'Mechanische Zylinder haben an den Zugangstüren Vorrang. Transponder und Kartensysteme gehen nur nach Absprache mit der Abteilung Einsatzplanung, und für ihre Störungen haftet die Stadt nicht.',
              belege: ['lev-tab'],
            },
            {
              fundstelle: 'Nr. 2.2.9',
              geltung: 'Elektrische Schiebetür',
              text: 'Ist sie der Zugang der Feuerwehr, bekommt sie einen eigenen Schlüsselschalter. Einmal betätigt, bleibt die Tür offen, auch wenn der Schlüssel abgezogen ist.',
              belege: ['lev-tab'],
            },
          ],
          hinweis: 'Gekürzt aus den Anschlussbedingungen, Stand 2. Januar 2023. Es gilt ihr Wortlaut.',
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Rat: Legen Sie den Schließplan der Brandschutzdienststelle vor, bevor wir die Anlage fertigen. Klären Sie dabei auch, wie viele Generalschlüssel Ihr Objekt braucht, denn nachbestellte Halbzylinder müssen in dieselbe Anlage passen.',
        },
      ],
    },
    {
      id: 'schliessung-leverkusen',
      titel: 'Wer welchen Zylinder schließt: Schließung „Leverkusen“, CL1 und Objektschließung',
      teile: [
        {
          art: 'zustaendigkeiten',
          titel: 'Schließungen an Brandmeldeanlage, Depot und Zufahrt',
          eintraege: [
            {
              thema: 'Bedienfeld und Anzeigetableau der Feuerwehr',
              stelle: 'Nur die Feuerwehr',
              hinweis: 'Profilhalbzylinder der Schließung „Leverkusen“. Er wird an die Feuerwehr geliefert und nur in ihrem Beisein eingebaut, der Besteller erhält keinen Schlüssel.',
              belege: ['lev-schliessungen'],
            },
            {
              thema: 'Freischaltelement am Depot vom Typ 3',
              stelle: 'Nur die Feuerwehr',
              hinweis: 'Mit ihm löst die Feuerwehr von außen den Alarm aus und schaltet so das Depot frei. Es hat ebenfalls einen Profilhalbzylinder dieser Schließung, eingesetzt bei der Abnahme der Brandmeldeanlage.',
              belege: ['lev-schliessungen'],
            },
            {
              thema: 'Schrank mit Laufkarten und Feuerwehrplan',
              stelle: 'Linke Tür Feuerwehr, rechte Tür Betreiber und Feuerwehr',
              hinweis: 'Rechts sitzt ein Halbzylinder der Schließung CL1, einer eigenen Schließung für diese Kästen. Für ihn erhält der Besteller einen Schlüssel.',
              belege: ['lev-schliessungen'],
            },
            {
              thema: 'Hubpoller, Schranke, Tor',
              stelle: 'Feuerwehr, am Tor auch das Objekt',
              hinweis: 'Die Feuerwehrschließung ist hier nur in besonderen Fällen zulässig, vor allem auf öffentlichen Flächen. Am Tor ist eine Doppelschließung möglich. Nach dem Abziehen des Feuerwehrschlüssels muss die Objektschließung ohne Zurücksetzen weiter funktionieren.',
              belege: ['lev-schliessungen'],
            },
          ],
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Die Beschaffung der Feuerwehrzylinder zahlt der Betreiber, sie bleiben aber Eigentum der Feuerwehr. Wird die Brandmeldeanlage stillgelegt, gehen auch die Schlösser von Depot und Laufkartenschrank unentgeltlich an sie über.',
              belege: ['lev-tab'],
            },
            {
              text: 'Ein elektrisches Tor, ein Sperrpfosten oder eine Schranke darf nach dem Öffnen nicht von selbst wieder schließen, erst ein eigener Schaltvorgang schließt sie. Auch ein Vorhängeschloss darf die Feuerwehrschließung tragen, wenn es deutlich gekennzeichnet ist.',
              belege: ['lev-schliessungen'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Rat: Für eine Doppelschließung am Tor bestellen Sie den Feuerwehrteil so, wie das Infoblatt es beschreibt. Den Halbzylinder für Ihre eigene Objektschließung am selben Tor fertigen wir passend zu Ihrer Anlage.',
        },
      ],
    },
    {
      id: 'entgelte-leverkusen',
      titel: 'Was ein Depottermin und ein Fehlalarm in Leverkusen kosten',
      teile: [
        {
          art: 'zahlen',
          hinweis: 'Beträge nach Entgeltordnung und Gebührensatzung der Feuerwehr, beide vom 14. November 2022.',
          eintraege: [
            {
              art: 'depottermin',
              zahl: '19,00',
              einheit: 'Euro je angefangene Viertelstunde für Inbetriebnahme oder Überprüfung des Depots und die Schlüsseleinlage',
              text: 'Der Satz gilt je eingesetzter Kraft, die Dauer zählt mit An- und Abfahrt. Hinzu kommt ein Betrag aus dem Gebührentarif, auch Öffnen des Depots und Einsetzen der Feuerwehrzylinder kosten etwas.',
              belege: ['lev-entgelte', 'lev-tab'],
              folge:
                'Liegen beim Termin alle Generalschlüssel beschriftet bereit, ist die Einlage schnell protokolliert, und jede angefangene Viertelstunde weniger zählt.',
            },
            {
              art: 'fehlalarm',
              zahl: '1.119,00',
              einheit: 'Euro Einsatzpauschale für die Einsatzstufe B 2 BMA nach einer nicht bestimmungsgemäßen oder missbräuchlichen Auslösung',
              text: 'Für die Stufen B 3 und B 4 nennt die Gebührensatzung 1.479 und 2.178 Euro. Zahlen muss der Eigentümer, Besitzer oder Nutzungsberechtigte der Anlage, hat ein Sicherheitsdienst ungeprüft weitergeleitet, dieser.',
              belege: ['lev-gebuehren'],
            },
          ],
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Die Schlüssel legen Feuerwehr und Betreiber gemeinsam ein. Über Zahl und Zweck entsteht eine Niederschrift, die beide gegenzeichnen, und dasselbe gilt bei jedem späteren Tausch.',
              belege: ['lev-tab'],
            },
          ],
        },
      ],
    },
    {
      id: 'auftrag-leverkusen',
      titel: 'Generalschließanlage und Zylinder für Leverkusen anfragen',
      lead: 'Haben Sie schon eine Anlage, belegt deren Sicherungskarte Ihre Berechtigung für weitere Schlüssel und Zylinder.',
      teile: [{ art: 'ablauf' }, { art: 'wege' }],
    },
    {
      id: 'versand-leverkusen',
      titel: 'So liefern wir nach Leverkusen',
      teile: [{ art: 'versandarten' }, { art: 'werkstatt' }],
    },
  ],
  belege: [
    {
      id: 'lev-tab',
      titel: 'Anschlussbedingungen Brandmeldeanlagen',
      herausgeber: 'Stadt Leverkusen, Fachbereich Feuerwehr, Vorbeugender Brandschutz',
      url: 'https://www.leverkusen.de/themen/feuerwehr/service-und-informationen/downloads/downloads-vb/Anschlussbedingungen_Brandmeldeanlagen.pdf',
      stand: '2.1.2023',
      abgerufen: '2026-12-13',
      art: 'richtlinie',
      gebiet: 'Stadt Leverkusen',
    },
    {
      id: 'lev-schliessungen',
      titel: 'Feuerwehrschließungen, Infoblatt für Betreiber, Eigentümer und Errichter',
      herausgeber: 'Stadt Leverkusen, Fachbereich Feuerwehr, Vorbeugender Brandschutz',
      url: 'https://www.leverkusen.de/themen/feuerwehr/service-und-informationen/downloads/downloads-vb/Schliessungen_der_Feuerwehr.pdf',
      stand: '5.12.2022',
      abgerufen: '2026-12-13',
      art: 'dokument',
    },
    {
      id: 'lev-entgelte',
      titel: 'Entgeltordnung für sonstige Leistungen der Feuerwehr',
      herausgeber: 'Stadt Leverkusen',
      url: 'https://www.leverkusen.de/service/veroeffentlichungen/satzungen-verordnungen/dez-3/5374-Entgeltordnung-sonstige-Leistungen-Feuerwehr.pdf',
      stand: 'vom 14.11.2022, Amtsblatt Nr. 47 vom 17.11.2022',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'Stadt Leverkusen',
    },
    {
      id: 'lev-gebuehren',
      titel: 'Satzung über die Erhebung von Kostenersatz und Gebühren der Feuerwehr',
      herausgeber: 'Stadt Leverkusen',
      url: 'https://www.leverkusen.de/service/veroeffentlichungen/satzungen-verordnungen/dez-3/5371-Feuerwehrsatzung.pdf',
      stand: 'vom 14.11.2022',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'Stadt Leverkusen',
    },
  ],
};
