import type { CarKeyService, KeyKind } from '@/lib/types';

/* ==========================================================================
   Leistungen im Autoschlüssel-Assistenten (FA-05-07, FA-05-09, REQ-04, REQ-05)
   Leistungsseiten führen mit `?leistung=<Kennung>` in den Assistenten, etwa
   „Ersatzschlüssel bei Verlust“. Ohne Browser-Logik, damit sich die Regeln einzeln
   testen lassen. Die Vorwahl ist nur ein Wunsch: Der Kunde sieht sie im Schritt
   „Leistung“ markiert. Leistung und Pflichtunterlagen prüft der Server.
   ========================================================================== */

/**
 * Leistungen, die der Assistent nicht anbietet (REQ-04): Hier geht es um einen neuen Schlüssel. Gehäuse und
 * Fahrzeugöffnung haben eigene Seiten; ein alter Link mit ihrer Kennung zeigt den Weg dorthin. Datensätze, Preise
 * und Seiten bleiben unverändert.
 */
const ANDERE_WEGE: Readonly<Record<string, { titel: string; text: string; href: string; label: string }>> = {
  'gehaeuse-reparatur': {
    titel: 'Gehäuse, Tasten und Batterie haben eine eigene Seite',
    text: 'Hier fragen Sie einen neuen Schlüssel an. Ist nur das Gehäuse, eine Taste oder die Batterie defekt, sind Sie dort richtig.',
    href: '/autoschluessel/gehaeuse',
    label: 'Zu Gehäuse, Tasten und Batterie',
  },
  fahrzeugoeffnung: {
    titel: 'Die Fahrzeugöffnung hat eine eigene Seite',
    text: 'Hier fragen Sie einen neuen Schlüssel an. Sind Sie ausgesperrt, sehen Sie dort, wie Sie uns erreichen und was Sie bereithalten.',
    href: '/autoschluessel/fahrzeugoeffnung',
    label: 'Zur Fahrzeugöffnung',
  },
};

export type AndererWeg = (typeof ANDERE_WEGE)[string];

/** Hinweis für einen Link mit einer Leistung, die der Assistent nicht anbietet; sonst `null`. */
export function andererWeg(wert: string): AndererWeg | null {
  const kennung = wert.trim();
  return Object.hasOwn(ANDERE_WEGE, kennung) ? ANDERE_WEGE[kennung] : null;
}

/** Kennung der Leistung aus der Adresse, nur wenn der Assistent sie als aktive gepflegte Leistung anbietet; sonst leer. */
export function leistungAusAdresse(wert: string, services: readonly CarKeyService[]): string {
  const kennung = wert.trim();
  if (!kennung || andererWeg(kennung)) return '';
  return services.some((s) => s.active && s.id === kennung) ? kennung : '';
}

const ZWEITSCHLUESSEL = 'zweitschluessel';

/**
 * Der Zweitschlüssel ist im Assistenten ein Komplettpaket (REQ-05, Vorgabe des Inhabers): Fräsen und Programmieren
 * gehören dazu und stehen nicht als Zusatz daneben.
 */
export const KOMPLETTPAKET_TEXT =
  'Komplettpaket: Wir fertigen den Schlüssel, fräsen ihn und programmieren ihn für Ihr Fahrzeug, soweit Ihre '
  + 'Schlüsselart das braucht. Sie müssen nichts dazuwählen.';

/** Programmieren neben dem Komplettpaket: nur für einen Schlüssel, den der Kunde schon hat. */
const PROGRAMMIERUNG_TEXT =
  'Nur wenn Sie den Schlüssel schon haben: Wir lernen ihn an Ihrem Fahrzeug an. Beim Zweitschlüssel ist das enthalten.';

/** Beschreibung einer Leistung im Schritt „Leistung“; ohne Komplettpaket daneben die aus den Daten. */
export function leistungText(service: CarKeyService, auswahl: readonly CarKeyService[]): string {
  if (service.id === ZWEITSCHLUESSEL) return KOMPLETTPAKET_TEXT;
  const mitPaket = auswahl.some((s) => s.id === ZWEITSCHLUESSEL);
  return service.id === 'programmierung' && mitPaket ? PROGRAMMIERUNG_TEXT : service.description;
}

/** Passt die Leistung für sich zu Schlüsselart und Zahl der funktionierenden Schlüssel? */
function leistungPasst(service: CarKeyService, keyKind: KeyKind | '', workingKeys: number | null): boolean {
  if (!keyKind || !service.active || !service.keyKinds.includes(keyKind) || andererWeg(service.id)) return false;
  // Ein Zweitschlüssel braucht einen funktionierenden Schlüssel als Vorlage (E4-PROBENUTZER-01).
  if (service.id === ZWEITSCHLUESSEL) return workingKeys !== 0;
  // „Ersatz bei Verlust“ gilt laut Daten nur, wenn alle Schlüssel verloren oder beschädigt sind (REQ-05).
  if (service.id === 'ersatz-bei-verlust') return !workingKeys;
  return true;
}

/**
 * Auswahl im Schritt „Leistung“ (REQ-05):
 * - kein funktionierender Schlüssel: Ersatz bei Verlust und die Einzelleistungen wie bisher;
 * - genau einer: nur das Komplettpaket Zweitschlüssel;
 * - zwei und mehr: das Komplettpaket, dazu das Programmieren eines vorhandenen Schlüssels. Das Fräsen steckt im Paket.
 */
export function leistungenFuer(services: readonly CarKeyService[], keyKind: KeyKind | '', workingKeys: number | null): CarKeyService[] {
  const passend = services.filter((s) => leistungPasst(s, keyKind, workingKeys));
  const paket = passend.find((s) => s.id === ZWEITSCHLUESSEL);
  if (!paket || workingKeys === null) return passend;
  return workingKeys === 1 ? [paket] : passend.filter((s) => s.id !== 'bart-fraesen');
}

/**
 * Leistung nach der Wahl von Schlüsselart oder Schlüsselzahl: die gewünschte, wenn sie dazu passt; bleibt nur eine
 * übrig, diese (ein Klick weniger, REQ-05); sonst keine, der Kunde wählt im Schritt „Leistung“ selbst.
 */
export function vorgewaehlteLeistung(
  wunsch: string,
  services: readonly CarKeyService[],
  keyKind: KeyKind | '',
  workingKeys: number | null,
): string {
  const auswahl = leistungenFuer(services, keyKind, workingKeys);
  if (auswahl.some((s) => s.id === wunsch)) return wunsch;
  return auswahl.length === 1 ? auswahl[0].id : '';
}
