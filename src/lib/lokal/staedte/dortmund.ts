/*
 * Hub Dortmund (Welle 2 des Auftrags „Lokal“). Jede Aussage ist an der genannten Quelle nachgelesen (Abruf 12.12.2026);
 * Rechercheprotokoll in _werkstatt/lokal/protokolle/recherche-dortmund.md. `{werkstatt}` setzt die Seite aus den
 * Einstellungen ein.
 *
 * Gliederung für Dortmund: Die Seite beginnt mit einer Tabelle, welche Schließung an welchem Bauteil der
 * Brandmeldeanlage sitzt und wer sie stellt (TAB AÜA 2025). Danach die Meldepflicht, wenn sich die Schließanlage
 * ändert, dann die Tore zum Innenbereich von Sportstadien nach § 27 SBauVO NRW und zuletzt DOGEWO21 und TU Dortmund.
 * Das allgemeine NRW-Recht zu Türen in Rettungswegen steht schon auf anderen Seiten und wird hier nicht wiederholt.
 * Keine Umlandzeichnung.
 */

import type { StadtHub } from '../typen';

export const DORTMUND: StadtHub = {
  slug: 'dortmund',
  gemeindeschluessel: '05913000',
  stand: '2026-12-12',
  titel: 'Schließanlagen für Dortmund: Depot, Generalschließung und Meldepflicht',
  kurzantwort:
    'In Dortmund gibt die Feuerwehr die Schließung von Feuerwehrschlüsseldepot und Freischaltelement vor, und wer die Schließanlage eines aufgeschalteten Objekts ändert, muss das der Feuerwehr melden. Schließanlagen, Zylinder und Schlüssel für Dortmund liefern wir aus unserer Werkstatt in {werkstatt}.',
  informationsgewinn: [
    'Welche Schließung nach den TAB AÜA der Feuerwehr Dortmund an Depot, Freischaltelement, Bedienfeld und Anzeigetableau sitzt und wer sie stellt.',
    'Warum die Halbzylinder im Dortmunder Depot gleichschließend mit der Generalschließung sein müssen und was das für den Schließplan heißt.',
    'Dass eine Änderung der Schließanlage der Feuerwehr Dortmund zu melden ist und was sonst mit der Aufschaltung geschehen kann.',
    'Wie die Tore zwischen Besucherplätzen und Innenbereich großer Sportstadien nach § 27 SBauVO NRW zu öffnen sein müssen, mit der Folge für ihre Schließung.',
  ],
  kopfzeichnung: null,
  umland: {
    radiusKm: 30,
    mindestEinwohner: 50_000,
  },
  abschnitte: [
    {
      id: 'schliessungen-bma-dortmund',
      titel: 'Welche Schließung an der Dortmunder Brandmeldeanlage sitzt',
      lead: 'Die Technischen Anschlussbedingungen der Feuerwehr Dortmund legen für jedes Bauteil fest, welche Schließung es bekommt und wer sie liefert.',
      teile: [
        {
          art: 'tabelle',
          titel: 'Schließungen nach den TAB AÜA der Feuerwehr Dortmund',
          spalten: ['Bauteil', 'Schließung', 'Wer sie stellt oder festlegt'],
          zeilen: [
            {
              zellen: ['Feuerwehrschlüsseldepot (FSD)', 'Doppelbart-Umstellschloss', 'Vorgabe der Feuerwehr (Seite 9)'],
              belege: ['do-tab-aua'],
            },
            {
              zellen: ['Freischaltelement (FSE)', 'Abloy', 'Vorgabe der Feuerwehr (Seite 9)'],
              belege: ['do-tab-aua'],
            },
            {
              zellen: ['Feuerwehrbedienfeld und Feuerwehr-Anzeigetableau', 'Halbzylinder „Schließung Feuerwehr Dortmund“', 'Betreiber der Brandmeldeanlage (Seite 8)'],
              belege: ['do-tab-aua'],
            },
            {
              zellen: ['Halbzylinder im FSD-Typ 3', 'gleichschließend mit der Generalschließung', 'Abstimmung mit der Feuerwehr (Seite 10)'],
              belege: ['do-tab-aua'],
            },
            {
              zellen: ['FSD-Typ 3', 'mindestens drei Aufnahmen für Objektschlüssel', 'Seite 10'],
              belege: ['do-tab-aua'],
            },
            {
              zellen: ['Laufkartenbehältnis', 'abschließbar, für Laufkarten in DIN A3', 'Teil des Feuerwehrinformationszentrums (Seite 8)'],
              belege: ['do-tab-aua'],
            },
          ],
          fussnote: 'In eigenen Worten. Einzelheiten zu Schlüsseln und elektronischen Schließsystemen stimmt der Betreiber mit der Feuerwehr ab (Seite 10).',
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Ein Depot ist Pflicht, wenn kein ständig anwesender Pförtner- oder Wachdienst den schnellen und gewaltfreien Zugang sichert. Zu einem FSD-Typ 3 gehört zusätzlich ein Freischaltelement, Bestandsanlagen ohne Freischaltelement sind nachzurüsten. Einbau, Beschaffung und Standort stimmt der Betreiber vorher mit der Feuerwehr ab.',
              belege: ['do-tab-aua'],
            },
            {
              text: 'Bei einer Sabotagemeldung darf das Depot weder die Außentür freigeben noch Feueralarm auslösen. Der Alarm geht an eine ständig besetzte Stelle, etwa einen Wachdienst.',
              belege: ['do-tab-aua'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Die Halbzylinder im Depot gehören damit zur Generalschließung des Hauses und nicht zur Schließung der Feuerwehr. Wer die Schließanlage plant, sieht für das Depot mindestens drei passende Halbzylinder vor und klärt vorher mit der Feuerwehr, wie viele Objektschlüssel dort liegen.',
        },
      ],
    },
    {
      id: 'schliessanlage-melden-dortmund',
      titel: 'Neue Schließanlage im Dortmunder Objekt: der Feuerwehr melden',
      lead: 'Wer ein aufgeschaltetes Objekt umschließt, ändert, wie die Feuerwehr hineinkommt. Die TAB verlangen dafür eine Meldung.',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Die TAB zählen Veränderungen der Objektzugänglichkeit, ausdrücklich der Schließanlage, zu den Änderungen, die der Feuerwehr mitzuteilen sind (Seite 17). Dazu gehören auch ein Wechsel der Besitzverhältnisse und bauliche Änderungen, die die Laufwege berühren.',
              belege: ['do-tab-aua'],
            },
            {
              text: 'Werden erkennbare Veränderungen nicht mitgeteilt und auf Verlangen nicht geändert, darf die Feuerwehr die Übertragungseinrichtung vorübergehend bis dauerhaft abschalten und die Aufschaltung außerordentlich kündigen.',
              belege: ['do-tab-aua'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Rat: Wer in einem Dortmunder Objekt mit Brandmeldeanlage Zylinder tauscht oder eine neue Anlage einbauen lässt, plant den Wechsel der Schlüssel im Depot mit ein. Die Änderung melden Sie der Feuerwehr. Bestellen Sie die Halbzylinder für das Depot im selben Auftrag wie die neue Generalschließung, damit sie sicher gleichschließend sind.',
        },
        {
          art: 'verweis',
          href: '/tuer-und-schliesstechnik/profilzylinder-und-spezialzylinder',
          text: 'Profil- und Spezialzylinder',
          erklaerung: 'Bauformen von Voll- und Halbzylindern für Haus und Depot. Den Einbau vor Ort, den die Seite beschreibt, bieten wir in Dortmund nicht an.',
        },
      ],
    },
    {
      id: 'dogewo21-und-tu-dortmund',
      titel: 'DOGEWO21 und TU Dortmund: Bestände in Zahlen',
      teile: [
        {
          art: 'zahlen',
          hinweis: 'Wir nennen Einrichtungen und Zahlen nur, um den Bestand der Stadt einzuordnen. Über unsere Kunden sagt dieser Abschnitt nichts.',
          eintraege: [
            {
              art: 'dogewo21-wohnungen',
              zahl: '16.367',
              einheit: 'Wohnungen der DOGEWO21 am 31.12.2021',
              text: 'Rund 20 Prozent davon, 3.254 Wohnungen, waren nach dem Geschäftsbericht 2021 öffentlich gefördert oder preisgebunden. Eine neuere Zahl haben wir nicht gefunden.',
              belege: ['dogewo21-gb-2021'],
              folge: 'Bei einem Bestand dieser Größe lohnt es, Nachbestellungen bei der Verwaltung zu bündeln. Zylinder mit Sicherungskarte sorgen dafür, dass nur sie Schlüssel nachbestellen kann.',
            },
            {
              art: 'tu-studierende',
              zahl: '29.502',
              einheit: 'Studierende der TU Dortmund am 1. Dezember 2025',
              text: 'Im Wintersemester 2025/26 schrieben sich nach Angabe der Universität 4.921 Studierende neu ein.',
              belege: ['tu-dortmund-zahlen'],
            },
          ],
        },
      ],
    },
    {
      id: 'stadiontore-dortmund',
      titel: 'Tore zum Innenbereich: Sportstadien nach der Sonderbauverordnung',
      lead: 'Für Sportstadien mit mehr als 10.000 Besucherplätzen regelt die Sonderbauverordnung des Landes, wie die Tore zum Innenbereich zu öffnen sind.',
      teile: [
        {
          art: 'regeln',
          regeln: [
            {
              fundstelle: '§ 27 Abs. 1 Satz 1 und 2 SBauVO NRW',
              geltung: 'Abschrankung zum Innenbereich',
              text: 'Die Besucherplätze sind vom Innenbereich durch mindestens 2,20 m hohe Abschrankungen getrennt. Darin liegen den Stufengängen zugeordnete Tore von mindestens 1,80 m Breite, die sich im Gefahrenfall leicht zum Innenbereich hin öffnen lassen.',
              belege: ['nrw-sbauvo'],
            },
            {
              fundstelle: '§ 27 Abs. 1 Satz 3 SBauVO NRW',
              geltung: 'Bedienung der Tore',
              text: 'Die Tore dürfen nur vom Innenbereich oder von zentralen Stellen aus zu öffnen sein. Geöffnet sind sie mit selbsteinrastenden Feststellern zu sichern.',
              belege: ['nrw-sbauvo'],
            },
            {
              fundstelle: '§ 27 Abs. 3 SBauVO NRW',
              geltung: 'Ausnahme',
              text: 'Die Anforderungen gelten nicht, soweit das mit Polizei, Brandschutzdienststelle und Rettungsdienst abgestimmte Sicherheitskonzept nachweist, dass abweichende Abschrankungen oder Blockbildungen unbedenklich sind.',
              belege: ['nrw-sbauvo'],
            },
          ],
          hinweis: 'In eigenen Worten nach der Fassung auf recht.nrw.de. Maßgeblich ist der Wortlaut der Verordnung.',
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Ein Schloss an einem solchen Tor darf sich deshalb nur vom Innenbereich oder von einer zentralen Stelle aus öffnen lassen, nicht vom Block aus. Anderes gilt nur, wenn das abgestimmte Sicherheitskonzept es zulässt. Wer solche Tore elektrisch verriegelt, legt die zentrale Freigabe fest, bevor er Zylinder und Schließung bestimmt.',
        },
      ],
    },
    {
      id: 'auftrag-aus-dortmund',
      titel: 'Ihr Auftrag aus Dortmund',
      lead: 'Sie bestellen im Shop oder senden eine vollständige Anfrage. Wo es um Schlüssel geht, steht dabei, welchen Nachweis der Berechtigung wir brauchen.',
      teile: [{ art: 'wege' }, { art: 'ablauf' }],
    },
    {
      id: 'versand-dortmund',
      titel: 'So kommt die Lieferung aus {werkstatt} nach Dortmund',
      teile: [{ art: 'versandarten' }, { art: 'werkstatt' }],
    },
  ],
  belege: [
    {
      id: 'do-tab-aua',
      titel: 'Technische Anschlussbedingungen (TAB) für die Aufschaltung und den Betrieb von Brandmeldeanlagen, TAB AÜA',
      herausgeber: 'Stadt Dortmund, Feuerwehr',
      url: 'https://www.dortmund.de/dortmund/projekte/rathaus/verwaltung/feuerwehr-rettungsdienst-und-bevoelkerungsschutz/downloads/technische_anschlussbedingungen_bma_07-2025-stand-2025.pdf',
      stand: 'Stand 01.07.2025',
      abgerufen: '2026-12-12',
      art: 'dokument',
    },
    {
      id: 'nrw-sbauvo',
      titel: 'Verordnung über Bau und Betrieb von Sonderbauten (Sonderbauverordnung, SBauVO)',
      herausgeber: 'Land Nordrhein-Westfalen, recht.nrw.de',
      url: 'https://recht.nrw.de/lrgv/rechtsverordnung/15112019-verordnung-ueber-bau-und-betrieb-von-sonderbauten/',
      stand: 'Fassung gültig ab 15.11.2019',
      abgerufen: '2026-12-12',
      art: 'verordnung',
      gebiet: 'Nordrhein-Westfalen',
    },
    {
      id: 'dogewo21-gb-2021',
      titel: 'DOGEWO21 Geschäftsbericht 2021',
      herausgeber: 'DOGEWO Dortmunder Gesellschaft für Wohnen mbH',
      url: 'https://dogewo21.de/fileadmin/Geschaeftsbericht/Downloadcenter/PDFs/DOGEWO21_GB_2021.pdf',
      stand: 'Stichtag 31.12.2021',
      abgerufen: '2026-12-12',
      art: 'dokument',
    },
    {
      id: 'tu-dortmund-zahlen',
      titel: 'Current Student Numbers: TU Dortmund University’s International Profile is Growing',
      herausgeber: 'TU Dortmund',
      url: 'https://www.tu-dortmund.de/en/newsdetail/current-student-numbers-tu-dortmund-universitys-international-profile-is-growing-58839/',
      stand: 'Stand 1. Dezember 2025',
      abgerufen: '2026-12-12',
      art: 'seite',
    },
  ],
};
