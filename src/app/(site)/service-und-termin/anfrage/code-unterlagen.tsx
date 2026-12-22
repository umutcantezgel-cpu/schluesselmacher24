'use client';

import type { ImageSlot } from '@/lib/types';
import type { KartenAntwort } from '@/lib/wege/nachweis';
import { SchluesselFotoFelder, type SchluesselFotos, type SchluesselSteckplatz } from '@/components/autoschluessel/schluessel-fotos';
import { BildMachenHinweis } from '@/components/forms/bild-machen-hinweis';
import { KartenNachweis, kartenFrageFeld, type KartenFotos, type KartenSeite } from '@/components/forms/karten-nachweis';
import { PhotoUpload, type PickedFile } from '@/components/forms/photo-upload';

const BEISPIEL_SCHLOSS: ImageSlot = {
  motif: 'Beispielfoto: Schloss von vorn mit lesbarem Code',
  ratio: '4/3',
  note: 'Zeichnung zur Orientierung.',
  visual: { generator: 'code-fundstelle', params: { ort: 'zylinderstirn' } },
};

const KARTE_VORSILBE = 'anfrage';
/** Feld der Kartenfrage, für den Fokus bei fehlender Antwort (E-06). */
export const KARTENFRAGE_FELD = kartenFrageFeld(KARTE_VORSILBE);

export interface CodeUnterlagenProps {
  fotos: SchluesselFotos;
  onFoto: (platz: SchluesselSteckplatz, dateien: PickedFile[]) => void;
  /** Freiwillige Aufnahmen vom Schloss oder vom Aufkleber mit dem Code. */
  schloss: PickedFile[];
  onSchloss: (dateien: PickedFile[]) => void;
  antwort: KartenAntwort;
  onAntwort: (antwort: KartenAntwort) => void;
  karte: KartenFotos;
  onKarte: (seite: KartenSeite, dateien: PickedFile[]) => void;
  /** Meldung an der Kartenfrage, wenn die Antwort fehlt. */
  fehler?: string;
}

/**
 * Unterlagen der Code-Anfrage: dieselben Bausteine wie im Bestellformular einer Codelinie. Drei empfohlene
 * Schlüsselfotos in der Foto-Station (REQ-16), ein freiwilliger Platz für das Schloss und die Pflichtfrage nach der
 * Sicherungskarte (E-06), bei „Ja“ mit Vorder- und Rückseite (REQ-18, R13).
 */
export function CodeUnterlagen({ fotos, onFoto, schloss, onSchloss, antwort, onAntwort, karte, onKarte, fehler }: CodeUnterlagenProps) {
  return (
    <>
      <div className="space-y-5">
        <BildMachenHinweis>Haben Sie keinen Schlüssel mehr? Dann genügt der Code.</BildMachenHinweis>
        <SchluesselFotoFelder fotos={fotos} onChange={onFoto} pflicht={false} art="zylinder" idVorsilbe="anfrage-foto" />
      </div>

      <PhotoUpload
        category="schluesselfoto"
        steckplatz="sonstiges"
        kamera="ruhig"
        id="anfrage-schloss"
        label="Foto vom Schloss oder vom Aufkleber mit dem Code (freiwillig)"
        description="Zeigen Sie die Stelle, an der der Code steht. Er muss lesbar sein."
        example={BEISPIEL_SCHLOSS}
        beispielHinweis={BEISPIEL_SCHLOSS.note}
        files={schloss}
        onChange={onSchloss}
        multiple
        maxFiles={3}
      />

      <KartenNachweis
        idVorsilbe={KARTE_VORSILBE}
        bereichId="anfrage-nachweis"
        verlangt={false}
        antwort={antwort}
        onAntwort={onAntwort}
        fotos={karte}
        onFotos={onKarte}
        fehler={fehler}
      />
    </>
  );
}
