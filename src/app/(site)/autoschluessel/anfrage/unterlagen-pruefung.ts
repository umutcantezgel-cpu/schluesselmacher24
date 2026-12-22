import { KEY_PHOTO_SLOTS } from '@/components/autoschluessel/optionen';
import type { SchluesselSteckplatz } from '@/components/autoschluessel/schluessel-fotos';
import { hatNutzbareDatei, uploadGescheitert, type DateiStand } from '@/components/forms/upload-stand';

import type { SchrittFehler } from './schritt-fehler';

/* ==========================================================================
   Prüfung der Unterlagen-Schritte im Autoschlüssel-Assistenten
   Ohne Browser-Logik, damit sich die Regeln einzeln testen lassen. Der Server
   prüft dieselbe Regel noch einmal (src/lib/server/unterlagen-pflicht.ts).
   ========================================================================== */

export type UploadSlotId = 'vorderseite' | 'rueckseite' | 'bart' | 'detail' | 'fahrzeugschein';
export type UnterlagenSchritt = 'schluesselfotos' | 'fahrzeugschein';

/** Ausgewählte Dateien je Upload-Feld. Ein gescheiterter Upload zählt nicht (upload-stand.ts, FA-QA-01-UPLOAD). */
export type DateienJeFeld = Record<UploadSlotId, readonly DateiStand[]>;

/** Upload-Feld im Assistenten je Steckplatz der gemeinsamen Foto-Station (`SchluesselFotoFelder`). */
export const FELD_JE_PLATZ = {
  'schluessel-vorderseite': 'vorderseite',
  'schluessel-rueckseite': 'rueckseite',
  'schluessel-spitze': 'bart',
} as const satisfies Record<SchluesselSteckplatz, UploadSlotId>;

/** Vorsilbe der Feldkennungen in der Foto-Station; der Fokus nach „Weiter“ findet das Feld darüber. */
export const FOTO_VORSILBE = 'foto';

/** Der feste Satz des Inhabers zum Nachreichen (REQ-08, R13): Die Anfrage geht ohne Nachweis, die Fertigung nie. */
export const OHNE_NACHWEIS_KEIN_SCHLUESSEL = 'Ohne Fahrzeugschein und Berechtigungsnachweis fertigen wir keinen Schlüssel.';

/** Weg zum Nachreichen (E-07): Die Bestätigungsmail trägt den persönlichen Link zur Vorgangsseite, dort lädt der Kunde hoch. */
export const NACHREICHEN_WEG =
  'Sie laden die Zulassungsbescheinigung über Ihren persönlichen Link hoch. Er steht in der E-Mail, die Sie nach dem Absenden bekommen.';

export interface UnterlagenAngaben {
  workingKeys: number | null;
  keinSchluesselMehr: boolean;
  entitlementConfirmed: boolean;
  /** Ausdrücklich gewählt: „Ich reiche die Zulassungsbescheinigung nach“. */
  unterlagenNachreichen?: boolean;
}

/**
 * Die Schlüsselfotos sind nur freiwillig, wenn der Totalverlust ausdrücklich bestätigt ist (FA-KERN-02,
 * A-048): keine funktionierenden Schlüssel und „Ich habe keinen Schlüssel mehr“. Ein noch vorhandener,
 * defekter Schlüssel zählt als vorhanden und wird fotografiert.
 */
export function schluesselfotosFreiwillig(workingKeys: number | null, keinSchluesselMehr: boolean): boolean {
  return workingKeys === 0 && keinSchluesselMehr;
}

/** Reicht der Kunde die Zulassungsbescheinigung nach? Nur, solange keine nutzbare Datei da ist. */
export function reichtNach(angaben: Pick<UnterlagenAngaben, 'unterlagenNachreichen'>, dateien: DateienJeFeld): boolean {
  return angaben.unterlagenNachreichen === true && !hatNutzbareDatei(dateien.fahrzeugschein);
}

/**
 * Was in einem der beiden Unterlagen-Schritte fehlt. Schlüsselfotos: alle Pflichtaufnahmen aus
 * `KEY_PHOTO_SLOTS`, außer bei bestätigtem Totalverlust. Der Fahrzeugschein ist Pflicht, außer der Kunde reicht
 * ihn ausdrücklich nach; die Bestätigung der Berechtigung bleibt immer Pflicht.
 */
export function unterlagenFehler(schritt: UnterlagenSchritt, angaben: UnterlagenAngaben, dateien: DateienJeFeld): SchrittFehler[] {
  if (schritt === 'fahrzeugschein') {
    return [
      ...(hatNutzbareDatei(dateien.fahrzeugschein) || angaben.unterlagenNachreichen
        ? []
        : [
            {
              feld: 'fahrzeugschein',
              name: 'Zulassungsbescheinigung',
              text: 'Bitte laden Sie die Zulassungsbescheinigung hoch oder wählen Sie, dass Sie sie nachreichen.',
            },
          ]),
      ...(angaben.entitlementConfirmed
        ? []
        : [{ feld: 'berechtigung', name: 'Bestätigung der Berechtigung', text: 'Bitte bestätigen Sie, dass Sie berechtigt sind.' }]),
    ];
  }
  if (schluesselfotosFreiwillig(angaben.workingKeys, angaben.keinSchluesselMehr)) return [];
  return KEY_PHOTO_SLOTS.filter((slot) => slot.required && !hatNutzbareDatei(dateien[slot.id])).map((slot) => ({
    feld: `${FOTO_VORSILBE}-${slot.steckplatz}`,
    name: slot.kurz,
    text: `Es fehlt noch ein Foto: ${slot.kurz}.`,
  }));
}

/** Ob einer der beiden Unterlagen-Schritte erfüllt ist: dieselbe Regel wie `unterlagenFehler`. */
export function unterlagenSchrittErfuellt(schritt: UnterlagenSchritt, angaben: UnterlagenAngaben, dateien: DateienJeFeld): boolean {
  return unterlagenFehler(schritt, angaben, dateien).length === 0;
}

/** Satz für die Leiste: welche Aufnahmen noch fehlen. An der Foto-Station steht die Meldung je Platz. */
export function fehlendeFotosSatz(fehler: readonly SchrittFehler[], workingKeys: number | null): string {
  if (fehler.length === 0) return '';
  const fehlt = `Es fehlen noch Fotos: ${fehler.map((f) => f.name).join(', ')}.`;
  return workingKeys === 0 ? `${fehlt} Oder bestätigen Sie, dass Sie keinen Schlüssel mehr haben.` : fehlt;
}

/**
 * Fehlt im Schritt eine Pflichtdatei nur, weil ihr Upload gescheitert ist? Dann nennt der Hinweis am
 * gesperrten Schritt den Grund (FA-QA-01-UPLOAD).
 */
export function unterlagenUploadGescheitert(
  schritt: UnterlagenSchritt,
  angaben: Pick<UnterlagenAngaben, 'workingKeys' | 'keinSchluesselMehr'>,
  dateien: DateienJeFeld,
): boolean {
  if (schritt === 'fahrzeugschein') return uploadGescheitert(dateien.fahrzeugschein);
  if (schluesselfotosFreiwillig(angaben.workingKeys, angaben.keinSchluesselMehr)) return false;
  return uploadGescheitert(...KEY_PHOTO_SLOTS.filter((slot) => slot.required).map((slot) => dateien[slot.id]));
}
