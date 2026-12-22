/**
 * WhatsApp-Knopf (A-166, übernommen aus der Schlüssel Schmiede, dort M-25): Link auf die Nachrichtenseite von
 * WhatsApp mit einem Vorschlag passend zur Seite. Der Vorschlag nennt nur das Thema, keine Zusage, keinen Preis und
 * keine persönlichen Angaben; der Kunde kann ihn vor dem Senden ändern. Dieselbe Regel gilt für einen eigenen Text,
 * etwa mit Bauform, Maßen und Stückzahl aus einem Konfigurator (`mengenWege`).
 */

const ANREDE = 'Hallo SCHLÜSSELMACHER24, ich habe eine Frage';

/** Erstes passendes Thema gewinnt; ein Pfad passt, wenn er gleich ist oder mit „Pfad/“ beginnt. */
const THEMEN: ReadonlyArray<readonly [readonly string[], string]> = [
  [['/autoschluessel'], 'zu einem Autoschlüssel'],
  [['/schluessel-nach-code'], 'zu einem Schlüssel nach Code'],
  [['/schluessel-nach-vorlage', '/schluessel-einschicken'], 'zu einem Schlüssel nach Vorlage'],
  [['/gleichschliessende-zylinder', '/bks-pz-88', '/abus-magtec'], 'zu Schließzylindern'],
  [['/schliessanlagen'], 'zu einer Schließanlage'],
  [['/elektronische-zutrittsloesungen'], 'zu elektronischen Zutrittslösungen'],
  [['/sicherheitstechnik', '/tuer-und-schliesstechnik'], 'zur Sicherheitstechnik'],
  [['/motorradschluessel', '/fahrradschluessel', '/e-scooter', '/roller-und-kleinstfahrzeuge', '/seniorenmobile'], 'zu einem Fahrzeugschlüssel'],
  [['/shop', '/artikel', '/warenkorb', '/kasse', '/bestellung'], 'zu einer Bestellung im Shop'],
  [['/branchen'], 'zu Schließtechnik für meinen Betrieb'],
];

function passt(pfad: string, praefix: string): boolean {
  return pfad === praefix || pfad.startsWith(`${praefix}/`);
}

/** Vorschlag für die Nachricht zur aktuellen Seite. */
export function whatsappNachricht(pfad: string): string {
  const thema = THEMEN.find(([praefixe]) => praefixe.some((p) => passt(pfad, p)))?.[1];
  return thema ? `${ANREDE} ${thema}.` : `${ANREDE}.`;
}

/** Nur Ziffern (ohne „+“ und Trennzeichen); null, wenn keine plausible internationale Nummer hinterlegt ist. */
export function whatsappNummer(roh: string | null | undefined): string | null {
  const text = roh?.trim();
  if (!text || !/^\+[\d\s/()-]+$/.test(text)) return null;
  const ziffern = text.replace(/\D/g, '');
  return ziffern.length >= 8 && ziffern.length <= 15 && !ziffern.startsWith('0') ? ziffern : null;
}

/** Link auf die Nachrichtenseite von WhatsApp mit dem Vorschlag zur Seite oder eigenem Text; null ohne gültige Nummer. */
export function whatsappLink(roh: string | null | undefined, pfad: string, text = whatsappNachricht(pfad)): string | null {
  const nummer = whatsappNummer(roh);
  if (!nummer) return null;
  return `https://api.whatsapp.com/send?phone=${nummer}&text=${encodeURIComponent(text)}`;
}
