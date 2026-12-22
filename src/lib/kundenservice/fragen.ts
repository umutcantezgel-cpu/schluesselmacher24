import { aufzaehlung } from '@/lib/codelinie-texte';
import { erreichbarkeit, erreichbarkeitSatz } from '@/lib/erreichbarkeit';
import { formatCents } from '@/lib/format';
import { NACHWEIS_ZITATE, ersatzKlassen } from '@/lib/kundenservice/nachweise';
import { eingebauteAgb, eingebauterWiderruf } from '@/lib/kundenservice/rechtsauszug';
import { kundenservicePfad } from '@/lib/kundenservice/seiten';
import { WIDERRUF_ERKLAEREN_HREF } from '@/lib/navigation';
import { kontakt, standort } from '@/lib/rechtliches/firma';
import { ZAHLUNG_OHNE_ONLINE } from '@/lib/rechtliches/zahlarten';
import type { Settings } from '@/lib/types';
import { ABHOLUNG, versandpartnerSatz } from '@/lib/versand/versandpartner';

/*
 * Häufige Fragen im Kundenservice (M1-T02). Jede Antwort steht schon an anderer Stelle der Seite: in den AGB,
 * der Widerrufsbelehrung, auf „Zahlung und Versand“, in den Nachweiskästen der Wege oder im Ratgeber. Beträge,
 * Fristen und Versandarten kommen aus den Einstellungen. Antworten, die auf dem eingebauten Rechtstext beruhen,
 * entfallen, sobald der Inhaber im Backend eine eigene Fassung hinterlegt; dann gilt nur noch der Verweis.
 * Ausgabe als sichtbarer Text ohne FAQ-Markup (R8).
 */

export interface KundenFrage {
  id: string;
  frage: string;
  antwort: string[];
  mehr?: { href: string; label: string };
}

export interface FragenGruppe {
  id: string;
  titel: string;
  fragen: KundenFrage[];
}

export type FragenEinstellungen = Pick<Settings, 'company' | 'shipping' | 'booking' | 'legalTexts' | 'reachability'>;

export interface FragenOptionen {
  /** Anzeigetexte der Online-Zahlarten; `null` ohne Online-Zahlung. */
  zahlarten: string[] | null;
}

function kosten(cents: number): string {
  return cents === 0 ? 'kostenfrei' : formatCents(cents);
}

function abholOrt(settings: FragenEinstellungen): string {
  const werkstatt = standort(settings.company);
  return werkstatt
    ? `in unserer Werkstatt ab: ${werkstatt.street}, ${werkstatt.postalCode} ${werkstatt.city}`
    : 'an unserem Geschäftssitz ab';
}

export function kundenserviceFragen(settings: FragenEinstellungen, { zahlarten }: FragenOptionen): FragenGruppe[] {
  const agb = eingebauteAgb(settings);
  const widerruf = eingebauterWiderruf(settings);
  const { booking, shipping } = settings;
  const abholung = shipping.find((option) => option.id === ABHOLUNG);
  const mitLieferzeit = shipping.filter((option) => option.deliveryTime?.trim());
  const online = zahlarten && zahlarten.length > 0 ? zahlarten : null;
  const { email } = kontakt(settings.company);
  const versandpartner = versandpartnerSatz(shipping);

  const gruppen: FragenGruppe[] = [
    {
      id: 'bestellung',
      titel: 'Bestellung und Anfrage',
      fragen: [
        ...(agb
          ? [
              {
                id: 'shop-bestellen',
                frage: 'Wie bestelle ich im Shop?',
                antwort: [
                  'Sie legen die Artikel in den Warenkorb, wählen eine Versandart und geben in der Kasse Ihre Daten ein. '
                    + 'Vor dem Absenden sehen Sie alle Angaben in einer Übersicht und können Eingabefehler dort und im '
                    + 'Warenkorb jederzeit berichtigen. Mit dem Klick auf „Zahlungspflichtig bestellen“ bestellen Sie verbindlich.',
                ],
                mehr: { href: kundenservicePfad('bestellung-und-lieferung'), label: 'Bestellung und Lieferung' },
              },
              {
                id: 'vertrag',
                frage: 'Wann ist meine Bestellung angenommen?',
                antwort: [
                  'Den Eingang Ihrer Bestellung bestätigen wir unverzüglich per E-Mail. Diese Eingangsbestätigung ist noch keine '
                    + 'Annahme. Der Vertrag kommt zustande, wenn wir Ihre Bestellung mit einer Auftragsbestätigung per E-Mail '
                    + 'annehmen oder die Ware versenden oder zur Abholung bereitstellen.',
                ],
                mehr: { href: '/rechtliches/agb#vertragsschluss-shop', label: 'AGB, § 3' },
              },
              {
                id: 'anfrage-verbindlich',
                frage: 'Ist meine Anfrage schon ein Auftrag?',
                antwort: [
                  'Nein. Anfragen über unsere Formulare und Konfiguratoren sind unverbindlich, etwa zu Schlüsseln nach '
                    + 'Vorlage, Schließanlagen, elektronischen Zutrittslösungen und Sicherheitstechnik. Wir prüfen Ihre Anfrage '
                    + 'und schicken Ihnen ein Angebot in Textform. Ein Vertrag entsteht erst, wenn Sie dieses Angebot annehmen.',
                ],
                mehr: { href: kundenservicePfad('formulare-und-anfragen'), label: 'Formulare und Anfragewege' },
              },
            ]
          : []),
        {
          id: 'autoschluessel-anfrage',
          frage: 'Kostet die Anfrage für einen Autoschlüssel etwas?',
          antwort: [
            'Nein. Sie senden uns die Anfrage kostenlos und unverbindlich, ohne Termin und ohne Zahlung. Wir prüfen Ihre '
              + 'Angaben und Unterlagen und nennen Ihnen danach per E-Mail den verbindlichen Preis mit einem persönlichen '
              + 'Link zur Terminbuchung.',
          ],
          mehr: { href: '/autoschluessel', label: 'Autoschlüssel' },
        },
      ],
    },
    {
      id: 'lieferung',
      titel: 'Versand und Abholung',
      fragen: [
        ...(agb
          ? [
              {
                id: 'liefergebiet',
                frage: 'Wohin liefern Sie?',
                antwort: ['Wir liefern ausschließlich an Lieferanschriften in Deutschland.'],
                mehr: { href: '/rechtliches/versand-und-zahlung', label: 'Zahlung und Versand' },
              },
            ]
          : []),
        {
          id: 'versandarten',
          frage: 'Welche Versandarten gibt es, und was kosten sie?',
          antwort: [
            `${aufzaehlung(shipping.map((option) => `${option.label} (${kosten(option.priceCents)})`))}. `
              + 'Welche Versandart zur Verfügung steht, hängt von den bestellten Artikeln ab; Sie wählen sie im Warenkorb.'
              + (versandpartner ? ` ${versandpartner}` : ''),
          ],
          mehr: { href: '/rechtliches/versand-und-zahlung', label: 'Zahlung und Versand' },
        },
        ...(abholung && agb
          ? [
              {
                id: 'abholung',
                frage: 'Kann ich meine Bestellung abholen?',
                antwort: [
                  `Ja, mit der Versandart „${abholung.label}“. Sie holen die Ware nach unserer Benachrichtigung ${abholOrt(settings)}.`,
                ],
                mehr: { href: kundenservicePfad('bestellung-und-lieferung'), label: 'Bestellung und Lieferung' },
              },
            ]
          : []),
        ...(agb
          ? [
              {
                id: 'lieferzeit',
                frage: 'Wie lange dauert die Lieferung?',
                antwort: [
                  mitLieferzeit.length > 0
                    ? `Es gelten diese Lieferzeiten: ${aufzaehlung(mitLieferzeit.map((option) => `${option.label} ${option.deliveryTime!.trim()}`))}.`
                    : 'Ist bei einem Artikel eine Lieferzeit angegeben, gilt diese.',
                  'Eine angegebene Lieferzeit beginnt mit dem Vertragsschluss, bei Zahlung online mit dem Eingang der Zahlung.',
                ],
                mehr: { href: '/rechtliches/agb#lieferung', label: 'AGB, § 9' },
              },
            ]
          : []),
      ],
    },
    {
      id: 'zahlung',
      titel: 'Zahlung und Preise',
      fragen: [
        {
          id: 'zahlarten',
          frage: 'Wie kann ich bezahlen?',
          antwort: online
            ? [
                `Online über den Zahlungsdienstleister Stripe. Nach dem Absenden werden Sie auf eine Bezahlseite von Stripe `
                  + `weitergeleitet. Zur Verfügung stehen ${aufzaehlung(online)}.`,
              ]
            : [`${ZAHLUNG_OHNE_ONLINE}. Die Zahlungsinformationen erhalten Sie mit unserer Bestätigung.`],
          mehr: { href: kundenservicePfad('zahlung'), label: 'Zahlung und Anzahlung' },
        },
        {
          id: 'endpreise',
          frage: 'Sind die angegebenen Preise Endpreise?',
          antwort: [
            'Ja. Alle Preise sind Endpreise einschließlich der gesetzlichen Umsatzsteuer von derzeit 19 %. Versandkosten '
              + 'kommen hinzu und werden im Warenkorb gesondert ausgewiesen.',
          ],
          mehr: { href: '/rechtliches/versand-und-zahlung', label: 'Zahlung und Versand' },
        },
        {
          id: 'anzahlung',
          frage: 'Warum verlangen Sie bei Terminen für Autoschlüssel eine Anzahlung?',
          antwort: [
            'Für viele Fahrzeuge muss fahrzeugspezifisches Material im Voraus beschafft werden. Die Anzahlung sichert diese '
              + `Beschaffung und den reservierten Termin ab. Sie liegt je nach Fahrzeug und Leistung zwischen ${formatCents(booking.depositMinCents)} `
              + `und ${formatCents(booking.depositMaxCents)} und wird vollständig mit dem Endpreis verrechnet.`,
          ],
          mehr: { href: kundenservicePfad('zahlung'), label: 'Zahlung und Anzahlung' },
        },
        {
          id: 'vorlauf',
          frage: 'Wie früh bekomme ich einen Termin für meinen Autoschlüssel?',
          antwort: [
            `Der früheste Termin liegt in der Regel etwa ${booking.leadTimeDays} Tage in der Zukunft, damit Beschaffung und `
              + 'Vorbereitung sicher abgeschlossen sind.',
          ],
          mehr: { href: '/autoschluessel', label: 'Autoschlüssel' },
        },
      ],
    },
    {
      id: 'nachweis',
      titel: 'Berechtigungsnachweis',
      fragen: [
        {
          id: 'warum-nachweis',
          frage: 'Warum brauchen Sie einen Nachweis von mir?',
          antwort: [
            'Wir fertigen Schlüssel und lernen Fahrzeugschlüssel nur für Berechtigte an. Das soll verhindern, dass Unberechtigte '
              + 'Schlüssel zu fremden Fahrzeugen, Wohnungen oder Schließanlagen bekommen. Das schützt Sie und uns.',
          ],
          mehr: { href: kundenservicePfad('berechtigungsnachweis'), label: 'Berechtigungsnachweis' },
        },
        {
          id: 'nachweis-auto',
          frage: 'Welche Unterlagen brauche ich für einen Autoschlüssel?',
          antwort: [
            'Für die Anfrage laden Sie den Fahrzeugschein (Zulassungsbescheinigung Teil I) hoch. '
              + NACHWEIS_ZITATE.autoschluessel.satz,
          ],
          mehr: { href: kundenservicePfad('berechtigungsnachweis'), label: 'Berechtigungsnachweis' },
        },
        {
          id: 'ohne-fahrzeugschein',
          frage: 'Mein Fahrzeug hat keinen Fahrzeugschein. Was dann?',
          antwort: [
            'Bei manchen Fahrzeugen tritt einer dieser Ersatznachweise an die Stelle des Fahrzeugscheins:',
            ...ersatzKlassen().map(
              (klasse) =>
                `${klasse.bezeichnung}: ${oderReihe(klasse.nachweise.map((nachweis) => nachweis.titel))}`
                + (klasse.wahl ? ' (wenn Sie den Weg mit Versicherungskennzeichen wählen)' : '')
                + (klasse.typenschild ? ', dazu ein Foto des Typenschilds oder die Fahrzeug-Identifizierungsnummer.' : '.'),
            ),
            ...(ersatzKlassen().some((klasse) => klasse.typenschild)
              ? ['Hat Ihr Fahrzeug kein Typenschild, sagen Sie es uns in der Anfrage.']
              : []),
          ],
          mehr: { href: kundenservicePfad('berechtigungsnachweis'), label: 'Berechtigungsnachweis' },
        },
        {
          id: 'sicherungskarte',
          frage: 'Was ist eine Sicherungskarte?',
          antwort: [
            'Die Karte gehört zu Schließanlagen und Zylindern mit geschütztem Profil. Auf ihr oder im Schließplan steht die '
              + 'Nummer, nach der wir Nachschlüssel fertigen, und sie ist zugleich Ihr Nachweis, dass Sie Nachschlüssel '
              + 'bestellen dürfen. Ohne die Karte oder einen gleichwertigen Nachweis fertigen wir solche Schlüssel nicht. Bewahren '
              + 'Sie die Karte getrennt von den Schlüsseln auf.',
          ],
          mehr: { href: '/ratgeber/schluesselcode-finden', label: 'Schlüsselcode finden' },
        },
      ],
    },
    {
      id: 'code',
      titel: 'Schlüssel nach Code',
      fragen: [
        {
          id: 'code-finden',
          frage: 'Wo finde ich den Schlüsselcode?',
          antwort: [
            'Viele Schlüssel tragen den Code auf dem Kopf oder am Schaft. Bei Möbel-, Spind- und Briefkastenschlössern steht er '
              + 'häufig auf der Vorderseite des Schlosses oder rund um das Schlüsselloch. Bei Schließanlagen und geschützten '
              + 'Systemen steht die Nummer auf der Sicherungskarte oder im Schließplan.',
          ],
          mehr: { href: '/ratgeber/schluesselcode-finden', label: 'Schlüsselcode finden' },
        },
        {
          id: 'kein-code',
          frage: 'Ich finde keinen Code. Was nun?',
          antwort: [
            'Dann nutzen Sie Schlüssel nach Vorlage. Sie schicken uns drei Fotos, und wir prüfen, ob eine Anfertigung möglich ist.',
          ],
          mehr: { href: '/schluessel-nach-vorlage', label: 'Schlüssel nach Vorlage' },
        },
        ...(agb
          ? [
              {
                id: 'code-falsch',
                frage: 'Was passiert, wenn ich einen falschen Code angebe?',
                antwort: [
                  'Wir fertigen Schlüssel nach Code eigens nach Ihren Angaben. Bitte prüfen Sie Code, Maße und Auswahl deshalb vor '
                    + 'dem Absenden. Ein Schlüssel, der Ihren Angaben entspricht, ist nicht deshalb mangelhaft, weil die Angaben '
                    + 'unzutreffend waren.',
                ],
                mehr: { href: '/rechtliches/agb#anfertigung', label: 'AGB, § 10' },
              },
            ]
          : []),
      ],
    },
    {
      id: 'widerruf',
      titel: 'Widerruf und Reklamation',
      fragen: [
        ...(widerruf && agb
          ? [
              {
                id: 'widerrufsrecht',
                frage: 'Kann ich meine Bestellung widerrufen?',
                antwort: [
                  'Verbraucherinnen und Verbrauchern steht ein gesetzliches Widerrufsrecht von vierzehn Tagen zu. Bei Käufen im '
                    + 'Shop beginnt die Frist, wenn Sie die Ware in Besitz genommen haben, bei Dienstleistungen wie Terminen für '
                    + 'Autoschlüssel mit dem Vertragsschluss. Für Waren, die wir nach Ihren Angaben anfertigen, '
                    + 'etwa Schlüssel nach Code oder gleichschließende Zylinder mit einer eigens für Sie erzeugten Schließung, besteht kein '
                    + 'Widerrufsrecht.',
                ],
                mehr: { href: kundenservicePfad('widerruf-und-ruecksendung'), label: 'Widerruf und Rücksendung' },
              },
            ]
          : []),
        {
          id: 'widerruf-online',
          frage: 'Kann ich online widerrufen?',
          antwort: [
            'Ja. Über die Schaltfläche „Vertrag widerrufen“ auf der Seite „Widerruf und Rückgabe“ kommen Sie zum Formular für '
              + 'den Widerruf online. '
              // Post und E-Mail stehen als Wortlaut nur in der eingebauten Belehrung; E-Mail nur, wenn hinterlegt.
              + (widerruf
                ? `Sie können den Widerruf auch per Post${email ? ' oder E-Mail' : ''} erklären.`
                : 'Wie Sie sonst widerrufen, steht in der Widerrufsbelehrung.'),
          ],
          mehr: { href: WIDERRUF_ERKLAEREN_HREF, label: 'Vertrag online widerrufen' },
        },
        ...(agb && widerruf ? [mangelFrage] : []),
      ],
    },
    {
      id: 'kontakt',
      titel: 'Auftragsstand und Kontakt',
      fragen: [
        {
          id: 'auftragsstand',
          frage: 'Wo sehe ich, wie weit mein Auftrag ist?',
          antwort: [
            'Auf der Seite „Stand Ihres Auftrags“. Geben Sie Ihre Vorgangsnummer und Ihre E-Mail-Adresse ein. Dann sehen Sie, wie '
              + 'weit Ihr Auftrag oder Ihre Anfrage ist.',
          ],
          mehr: { href: '/service-und-termin/terminstatus', label: 'Stand Ihres Auftrags' },
        },
        {
          id: 'erreichbarkeit',
          frage: 'Wann erreiche ich Sie?',
          antwort: [erreichbarkeitSatz(erreichbarkeit(settings))],
          mehr: { href: '/service-und-termin/kontakt', label: 'Kontakt' },
        },
      ],
    },
  ];

  return gruppen.filter((gruppe) => gruppe.fragen.length > 0);
}

const mangelFrage: KundenFrage = {
  id: 'mangel',
  frage: 'Was mache ich, wenn etwas nicht stimmt oder beschädigt ankommt?',
  antwort: [
    'Bei Mängeln gelten die gesetzlichen Rechte. Melden Sie sich bitte mit Ihrer Vorgangsnummer; wir besprechen dann das '
      + 'weitere Vorgehen mit Ihnen. Offensichtliche Transportschäden melden Sie bitte möglichst sofort dem Zusteller und '
      + 'uns. Ihre gesetzlichen Rechte hängen davon nicht ab.',
  ],
  mehr: { href: kundenservicePfad('reklamation-und-maengel'), label: 'Reklamation und Mängel' },
};

/** „a“, „a oder b“, „a, b oder c“: Der Kunde wählt einen der Nachweise. */
function oderReihe(werte: readonly string[]): string {
  if (werte.length <= 1) return werte[0] ?? '';
  return `${werte.slice(0, -1).join(', ')} oder ${werte[werte.length - 1]}`;
}

/** Alle Fragen ohne Gruppen, etwa für die Übersicht. */
export function alleFragen(gruppen: readonly FragenGruppe[]): KundenFrage[] {
  return gruppen.flatMap((gruppe) => gruppe.fragen);
}
