'use client';

import { KEY_PHOTO_SLOTS } from '@/components/autoschluessel/optionen';
import { SchluesselFotoFelder } from '@/components/autoschluessel/schluessel-fotos';
import { OptionCard } from '@/components/forms/option-card';
import { PhotoUpload, type PickedFile } from '@/components/forms/photo-upload';
import { Alert } from '@/components/ui/alert';
import { SCHLUESSEL_STECKPLAETZE } from '@/lib/wege/nachweis';

import { FELD_JE_PLATZ, FOTO_VORSILBE, type UploadSlotId } from './unterlagen-pruefung';

/** Freiwillige Nahaufnahme von Nummern oder Logos; sie gehört nicht zu den drei Pflichtaufnahmen. */
const NAHAUFNAHME = KEY_PHOTO_SLOTS.filter((slot) => slot.id === 'detail');

export interface SchrittSchluesselfotosProps {
  dateien: Record<UploadSlotId, PickedFile[]>;
  onDateien: (feld: UploadSlotId, dateien: PickedFile[]) => void;
  /** Kein funktionierender Schlüssel: Der Kunde kann bestätigen, dass gar keiner mehr da ist (FA-KERN-02). */
  ohneSchluessel: boolean;
  keinSchluesselMehr: boolean;
  onKeinSchluesselMehr: () => void;
  /** Bei bestätigtem Totalverlust sind die Fotos freiwillig. */
  freiwillig: boolean;
  aufbewahrungTage: number;
  /** Meldung zu einem Feld, sobald „Weiter“ mit Lücken geklickt wurde; sie steht am fehlenden Platz (REQ-07). */
  fehlerZu: (feld: string) => string | undefined;
}

/** Schritt 8 – Schlüsselfotos in der gemeinsamen Foto-Station (REQ-07); Anleitung und Tipps stehen nur dort. */
export function SchrittSchluesselfotos({
  dateien,
  onDateien,
  ohneSchluessel,
  keinSchluesselMehr,
  onKeinSchluesselMehr,
  freiwillig,
  aufbewahrungTage,
  fehlerZu,
}: SchrittSchluesselfotosProps) {
  return (
    <>
      {/* Totalverlust nur ausdrücklich bestätigt (FA-KERN-02): Ein defekter Schlüssel zählt als vorhanden. */}
      {ohneSchluessel && (
        <OptionCard
          name="kein-schluessel"
          value="kein-schluessel"
          multiple
          checked={keinSchluesselMehr}
          onSelect={onKeinSchluesselMehr}
          title="Ich habe keinen Schlüssel mehr"
          description="Auch keinen defekten. Dann entfallen die Schlüsselfotos; den Fahrzeugschein brauchen wir trotzdem."
        />
      )}

      <SchluesselFotoFelder
        fotos={{
          'schluessel-vorderseite': dateien.vorderseite,
          'schluessel-rueckseite': dateien.rueckseite,
          'schluessel-spitze': dateien.bart,
        }}
        onChange={(platz, neu) => onDateien(FELD_JE_PLATZ[platz], neu)}
        pflicht={!freiwillig}
        idVorsilbe={FOTO_VORSILBE}
        fehler={Object.fromEntries(SCHLUESSEL_STECKPLAETZE.map((platz) => [platz, fehlerZu(`${FOTO_VORSILBE}-${platz}`)]))}
      />

      {NAHAUFNAHME.map((slot) => (
        <PhotoUpload
          key={slot.id}
          category="schluesselfoto"
          steckplatz={slot.steckplatz}
          id={`${FOTO_VORSILBE}-${slot.id}`}
          label={slot.label}
          description={slot.description}
          example={slot.example}
          multiple
          maxFiles={3}
          files={dateien.detail}
          onChange={(neu) => onDateien('detail', neu)}
        />
      ))}

      <Alert tone="legal" title="Was mit den Fotos geschieht">
        <p>
          Die Schlüsselfotos verwenden wir ausschließlich, um Bauform, Profil und Elektronik zu
          bestimmen und Ihren Auftrag auszuführen. Wir bewahren sie höchstens {aufbewahrungTage} Tage
          nach dem Hochladen auf und löschen sie anschließend.
        </p>
      </Alert>
    </>
  );
}
