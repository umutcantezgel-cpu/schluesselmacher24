/*
 * Welche gewählten Dateien als vorhanden zählen (FA-QA-01-UPLOAD): eine Regel für jede Pflichtprüfung an
 * Upload-Feldern. Ohne React und ohne „use client“ (A-071): Kern-Dateien, reine Prüfungen und Tests laden
 * sie, ohne das Upload-Feld mitzubündeln.
 *
 * - Gescheiterter Upload (`status: 'fehler'`, etwa Ratenbegrenzung, Netzfehler, abgelehnte Datei): zählt
 *   nicht. Der Server nähme die Datei beim Absenden nicht an; „Weiter“ bleibt gesperrt, bis sie erneut
 *   hochgeladen oder ersetzt ist.
 * - Ausnahme: Der Server nimmt gerade gar keine Dateien an (Antwort 503, `ohneAblage`), etwa in der
 *   Entwicklung ohne Datenbank oder im Notbetrieb ohne Dateiablage. Dann genügt ihm beim Absenden die
 *   Auswahl (src/lib/server/unterlagen-pflicht.ts), und das Upload-Feld sagt, dass das Formular trotzdem
 *   abgesendet werden kann.
 * - Upload läuft noch (`'laedt'`) oder Feld ohne Upload (kein Stand): zählt wie bisher. Beim Absenden
 *   warten die Formulare auf laufende Uploads (`uploadsAbwarten`), und der Server prüft noch einmal.
 */

/** Was die Regel von einer gewählten Datei liest (`PickedFile` in photo-upload.tsx). */
export interface DateiStand {
  status?: 'laedt' | 'fertig' | 'fehler';
  /**
   * Der Server nimmt gerade keine Dateien an (Antwort 503, `uploadOhneAblage` in photo-upload.tsx); die
   * Auswahl genügt ihm beim Absenden.
   */
  ohneAblage?: boolean;
}

/** Hinweis am gesperrten Schritt, wenn eine Pflichtdatei wegen eines gescheiterten Uploads fehlt. */
export const HINWEIS_UPLOAD_GESCHEITERT =
  'Eine Datei konnte nicht hochgeladen werden. Bitte versuchen Sie es erneut oder entfernen Sie die Datei und laden Sie sie noch einmal hoch.';

/** Zählt die Datei als vorhanden? Alles außer einem gescheiterten Upload (Ausnahme: Server ohne Ablage). */
export function dateiZaehlt(datei: DateiStand): boolean {
  return datei.status !== 'fehler' || datei.ohneAblage === true;
}

/** Die Dateien eines Feldes, die als vorhanden zählen. */
export function nutzbareDateien<D extends DateiStand>(liste: readonly D[]): D[] {
  return liste.filter(dateiZaehlt);
}

/** Ist das Feld belegt? Ersetzt `liste.length > 0` in jeder Pflichtprüfung. */
export function hatNutzbareDatei(liste: readonly DateiStand[]): boolean {
  return liste.some(dateiZaehlt);
}

/**
 * Fehlt in einem der Felder die Datei nur, weil ihr Upload gescheitert ist? Wahr, wenn ein Feld Dateien hat,
 * aber keine davon zählt. Dann nennt der Hinweis am gesperrten Schritt den Grund.
 */
export function uploadGescheitert(...felder: ReadonlyArray<readonly DateiStand[]>): boolean {
  return felder.some((liste) => liste.length > 0 && !hatNutzbareDatei(liste));
}

/** Ergebnis eines Uploads, wie es das Upload-Feld festhält (`uploadErgebnisVon` in photo-upload.tsx). */
export type UploadErgebnis =
  | { ok: true; storageKey: string; uploadToken: string }
  | { ok: false; fehler: string; ohneAblage?: true };

/**
 * Stand der Dateien nach `uploadsAbwarten()`: Der Zustand, mit dem ein Formular absendet, stammt aus dem
 * Klick und kennt Uploads nicht, die während des Wartens fertig wurden oder scheiterten. `ergebnisVon` ist
 * `uploadErgebnisVon` aus photo-upload.tsx. Dateien ohne festgehaltenes Ergebnis bleiben, wie sie sind;
 * die Pflichtprüfung danach mit `hatNutzbareDatei`.
 */
export function aktuellerStand<D extends DateiStand & { id: string }>(
  liste: readonly D[],
  ergebnisVon: (id: string) => UploadErgebnis | undefined,
): D[] {
  return liste.map((datei) => {
    const ergebnis = ergebnisVon(datei.id);
    if (!ergebnis) return datei;
    return ergebnis.ok
      ? { ...datei, status: 'fertig' as const, storageKey: ergebnis.storageKey, uploadToken: ergebnis.uploadToken, fehler: undefined, ohneAblage: undefined }
      : { ...datei, status: 'fehler' as const, fehler: ergebnis.fehler, ohneAblage: ergebnis.ohneAblage };
  });
}

/** `aktuellerStand` für mehrere Felder auf einmal, etwa die drei Schlüsselfotos. */
export function aktuelleFelder<K extends string, D extends DateiStand & { id: string }>(
  felder: Readonly<Record<K, readonly D[]>>,
  ergebnisVon: (id: string) => UploadErgebnis | undefined,
): Record<K, D[]> {
  return Object.fromEntries(
    Object.entries<readonly D[]>(felder).map(([feld, liste]) => [feld, aktuellerStand(liste, ergebnisVon)]),
  ) as Record<K, D[]>;
}

/** Hinweis am gesperrten Schritt; liegt es an einem gescheiterten Upload, folgt der Satz dazu. */
export function mitUploadHinweis(hinweis: string, gescheitert: boolean): string {
  if (!gescheitert) return hinweis;
  return hinweis ? `${hinweis} ${HINWEIS_UPLOAD_GESCHEITERT}` : HINWEIS_UPLOAD_GESCHEITERT;
}
