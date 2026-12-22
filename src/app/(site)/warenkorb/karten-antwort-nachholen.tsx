'use client';

import { useState } from 'react';

import { feldFokussieren } from '@/components/forms/feld-fehler';
import {
  KartenNachweis,
  LEERE_KARTENFOTOS,
  fehlendeKartenseiten,
  kartenAlsUploads,
  kartenFrageFeld,
  type KartenFotos,
} from '@/components/forms/karten-nachweis';
import { uploadErgebnisVon, uploadsAbwarten } from '@/components/forms/photo-upload';
import { aktuelleFelder, mitUploadHinweis, uploadGescheitert } from '@/components/forms/upload-stand';
import { Button } from '@/components/ui/button';
import { useCartStore } from '@/lib/store/cart';
import { KARTENANTWORT_FEHLT, type KartenAntwort } from '@/lib/wege/nachweis';

/** Feldkennung der Frage an einer Position; der Hinweis über der Liste führt dorthin. */
export const korbKartenFrage = (uid: string) => kartenFrageFeld(`korb-${uid}`);

/**
 * Offene Frage nach der Sicherungskarte direkt an der Codeposition (E-06): Körbe aus der Zeit vor der Pflichtfrage
 * bleiben lesbar und fragen hier nach, statt den Schlüssel neu anlegen zu lassen. Dieselbe Frage und dieselben zwei
 * Kartenseiten wie im Bestellformular; der Server prüft beides noch einmal.
 */
export function KartenAntwortNachholen({ uid, bezeichnung }: { uid: string; bezeichnung: string }) {
  const setKartenAntwort = useCartStore((state) => state.setKartenAntwort);
  const [antwort, setAntwort] = useState<KartenAntwort>('');
  const [karte, setKarte] = useState<KartenFotos>(LEERE_KARTENFOTOS);
  const [geprueft, setGeprueft] = useState(false);

  const vorsilbe = `korb-${uid}`;
  const bereichId = `${vorsilbe}-nachweis`;
  const seitenFehlen = antwort === 'ja' ? fehlendeKartenseiten(karte) : undefined;

  async function uebernehmen() {
    setGeprueft(true);
    if (antwort === '') return feldFokussieren(kartenFrageFeld(vorsilbe));
    if (seitenFehlen) return document.getElementById(bereichId)?.focus();
    // Laufende Uploads abschließen; scheitert einer, bleibt die Frage offen und nennt die fehlende Seite.
    await uploadsAbwarten();
    const karteJetzt = aktuelleFelder(karte, uploadErgebnisVon);
    if (antwort === 'ja' && fehlendeKartenseiten(karteJetzt)) return;
    setKartenAntwort(uid, antwort, antwort === 'ja' ? kartenAlsUploads(karteJetzt) : []);
    // Die Frage verschwindet; der Fokus geht auf den Namen der Position, die jetzt die Antwort zeigt.
    document.getElementById(uid)?.querySelector<HTMLElement>('h3')?.focus();
  }

  return (
    <div className="mt-6 rounded-karte bg-surface-muted p-5 sm:p-6">
      <KartenNachweis
        idVorsilbe={vorsilbe}
        bereichId={bereichId}
        verlangt={false}
        antwort={antwort}
        onAntwort={setAntwort}
        fotos={karte}
        onFotos={(seite, dateien) => setKarte((alt) => ({ ...alt, [seite]: dateien }))}
        fehler={geprueft && antwort === '' ? KARTENANTWORT_FEHLT : undefined}
      />
      {geprueft && seitenFehlen && (
        <p role="alert" className="mt-4 text-small font-semibold text-danger">
          {mitUploadHinweis(seitenFehlen, uploadGescheitert(karte.vorderseite, karte.rueckseite))}
        </p>
      )}
      <Button type="button" className="mt-5" onClick={() => void uebernehmen()} aria-label={`Antwort übernehmen: ${bezeichnung}`}>
        Antwort übernehmen
      </Button>
    </div>
  );
}
