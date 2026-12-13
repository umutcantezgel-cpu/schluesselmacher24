/**
 * Bildfläche eines Tutorial-Schritts. Sie steht unter dem Text des Schritts und nie in einer schmalen
 * Spalte daneben: Die Zeichnungen tragen Schrift, und die muss auf dem Bildschirm bei jeder Fensterbreite
 * mindestens 14 px groß sein (Entscheidung A-068). Die Abnahme von FA-INHALT-01 hat in einer Spalte von
 * 244 px Breite 10,95 px gemessen.
 *
 * Unter 640 px füllt die Fläche die Inhaltsbreite (320 px bei 360 px Fensterbreite) und zeigt die schmale
 * Fassung der Zeichnung; ab 640 px ist sie höchstens `max-w-sm` breit und zeigt die breite Fassung.
 * `schritt-bild.test.tsx` rechnet beide Fälle für jeden Schritt des Startbestands nach.
 */
export const SCHRITT_BILD_BREITE = { telefon: 320, breit: 384 } as const;

/** Ab 640 px bündig unter dem Text des Schritts (Nummer 2rem, Abstand 1rem). */
export const SCHRITT_BILD_EINZUG = 'sm:pl-12';

/** `max-w-sm` sind 24rem, also 384 px. */
export const SCHRITT_BILD_KLASSE = 'sm:max-w-sm';

export const SCHRITT_BILD_SIZES = `(min-width: 640px) ${SCHRITT_BILD_BREITE.breit}px, 100vw`;

/**
 * Zeichnungen zu den Foto-Schritten (Runde 9, A-162): Bis Fotos des Inhabers da sind, zeigt die Stelle eine
 * gezeichnete Vorlage aus dem Bildregister, ohne ein Foto vorzutäuschen (G-45). Die Zuordnung läuft über das
 * Motiv, weil die Schritte im CMS kein Feld für eine Bild-ID haben. Ein Foto an der Stelle geht vor.
 */
export const BEISPIEL_ZEICHNUNG: Readonly<Record<string, string>> = {
  'Beispielfoto: Schlüssel flach von oben, Kopf und Bart vollständig im Bild': 'E01',
  'Beispielfoto: Schlüssel gewendet, Prägung auf der Rückseite lesbar': 'E02',
  'Beispielfoto: Blick von vorne auf die Schlüsselspitze, Profilquerschnitt erkennbar': 'E03',
  'Beispielfoto: Autoschlüssel von vorn, Tastenseite vollständig und scharf': 'E04',
  'Beispielfoto: Autoschlüssel von hinten mit lesbarer Kennzeichnung': 'E05',
  'Beispielfoto: Blick von vorne auf die Spitze, Profil deutlich erkennbar': 'E06',
};

/** Bild-ID der Zeichnung zu einem Motiv oder `undefined`. */
export function beispielZeichnungId(motif: string): string | undefined {
  return Object.hasOwn(BEISPIEL_ZEICHNUNG, motif) ? BEISPIEL_ZEICHNUNG[motif] : undefined;
}
