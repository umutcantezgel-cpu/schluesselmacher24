'use client';

import Image from 'next/image';
import { useState } from 'react';

import { FORMULARBILDER } from '@/bilder/formularbilder';
import leereKarte from '@/bilder/illustrationen/sm24-de05-schluessel-nach-code.webp';
import type { ImageSlot, MediaImage, UploadRef } from '@/lib/types';
import type { KartenAntwort } from '@/lib/wege/nachweis';
import { FeldFehler } from '@/components/forms/feld-fehler';
import { OptionCard } from '@/components/forms/option-card';
import { PhotoUpload, alsUpload, type PickedFile } from '@/components/forms/photo-upload';
import { hatNutzbareDatei } from '@/components/forms/upload-stand';

/* ==========================================================================
   Sicherungskarte im Weg „Schlüssel nach Code“, bei der Bestellung und in der Code-Anfrage (REQ-18, R13)
   - Linien, die eine Karte verlangen: beide Seiten sind Pflicht, der Server prüft sie noch einmal
     (kartenseitenPruefen in lib/server/unterlagen-pflicht.ts).
   - Alle anderen Linien und die Code-Anfrage: Frage nach der Karte. Die Antwort ist Pflicht (E-06); nur bei „Ja“
     folgen dieselben zwei Plätze. Fehlt sie, steht die Meldung an der Frage (`fehler`) und `feldFokussieren`
     setzt den Fokus auf die erste Antwort.
   ========================================================================== */

export type KartenSeite = 'vorderseite' | 'rueckseite';
export type KartenFotos = Record<KartenSeite, PickedFile[]>;

export const LEERE_KARTENFOTOS: KartenFotos = { vorderseite: [], rueckseite: [] };

/** Kennung der Frage: Sprungziel der Kaufleiste und Ziel von `feldFokussieren`, wenn die Antwort fehlt. */
export function kartenFrageFeld(idVorsilbe: string): string {
  return `${idVorsilbe}-kartenfrage`;
}

/** Was eine Sicherungskarte ist, im Wortlaut des Lexikons (Eintrag „sicherungskarte“, geprüft im Test). */
export const KARTE_ERKLAERUNG =
  'Die Sicherungskarte gehört zu Schließanlagen und zu Zylindern mit geschütztem Profil. Auf ihr steht die Nummer, '
  + 'nach der Nachschlüssel gefertigt werden. Sie ist zugleich der Nachweis, dass Sie Nachschlüssel bestellen dürfen.';

/** Wie eine Sicherungskarte aussieht: M08 aus dem Medien-Paket (REQ-64), bis zur Lieferung DE-05 aus dem Register. */
const KARTENBILD: MediaImage = FORMULARBILDER.M08 ?? {
  url: leereKarte.src,
  alt: 'Leere Sicherungskarte neben einem Hausschlüssel und dem passenden Profilzylinder',
};

const ANTWORTEN: ReadonlyArray<{ wert: Exclude<KartenAntwort, ''>; titel: string; satz?: string }> = [
  {
    wert: 'ja',
    titel: 'Ja',
    satz: 'Etwa bei einer gesicherten Einzelschließung oder Sperrschließung. Sie laden dann beide Seiten der Karte hoch.',
  },
  { wert: 'nein', titel: 'Nein' },
  { wert: 'unklar', titel: 'Weiß ich nicht', satz: 'Wir prüfen das vor der Fertigung.' },
];

export const BEISPIEL_KARTE_VORDERSEITE: ImageSlot = {
  motif: 'Beispielfoto: Sicherungskarte von vorn, ganze Karte im Bild, Kartennummer lesbar',
  ratio: '3/2',
  note: 'Die ganze Karte, scharf und ohne Spiegelung.',
};

// Ohne Zeichnung: Wie die Rückseite aussieht, ist nicht belegt; dort steht nur, was zu sehen sein muss (R4).
const BEISPIEL_RUECKSEITE: ImageSlot = {
  motif: 'Beispielfoto: Rückseite, ganze Karte im Bild, alle Angaben lesbar',
  ratio: '3/2',
  note: 'Die ganze Karte, scharf und ohne Spiegelung.',
};

/** Was an der Karte noch fehlt, als Satz für den gesperrten Knopf; ohne Lücke `undefined`. */
export function fehlendeKartenseiten(fotos: KartenFotos): string | undefined {
  const vorn = hatNutzbareDatei(fotos.vorderseite);
  const hinten = hatNutzbareDatei(fotos.rueckseite);
  if (vorn && hinten) return undefined;
  const seite = vorn ? 'die Rückseite' : hinten ? 'die Vorderseite' : 'Vorder- und Rückseite';
  return `Bitte fügen Sie noch ${seite} Ihrer Sicherungskarte hinzu.`;
}

/** Beide Kartenseiten als Verweise einer Warenkorbposition, in der Reihenfolge der Plätze. */
export function kartenAlsUploads(fotos: KartenFotos): UploadRef[] {
  const uploadedAt = new Date().toISOString();
  return [...fotos.vorderseite, ...fotos.rueckseite].map((datei) => ({
    id: datei.id,
    ...alsUpload(datei, 'sicherungskarte', 'sicherungskarte'),
    uploadedAt,
  }));
}

export interface KartenNachweisProps {
  /** Vorsilbe der Feldkennungen. */
  idVorsilbe: string;
  /** Die Linie verlangt die Karte; dann entfällt die Frage. */
  verlangt: boolean;
  /** Gepflegter Hinweis der Linie zum Pflichtfoto. */
  hinweis?: string;
  antwort: KartenAntwort;
  onAntwort: (antwort: KartenAntwort) => void;
  fotos: KartenFotos;
  onFotos: (seite: KartenSeite, dateien: PickedFile[]) => void;
  /** Kennung des Nachweisbereichs; Sprung- und Fokusziel der Kaufleiste (A-110). */
  bereichId: string;
  /** Meldung an der Frage, wenn die Antwort beim Absenden fehlt (E-06). */
  fehler?: string;
}

/** Erklärung mit Bild daneben; am Telefon steht das Bild klein darunter. */
function KarteErklaert({ hinweis }: { hinweis?: string }) {
  return (
    <div className="mt-1 flex flex-col gap-3 sm:flex-row sm:items-start sm:gap-5">
      <div className="min-w-0 flex-1 space-y-2 text-small leading-relaxed text-foreground-muted">
        <p>{KARTE_ERKLAERUNG}</p>
        {hinweis && <p>{hinweis}</p>}
      </div>
      <figure className="w-36 shrink-0">
        <div className="relative aspect-4/3 overflow-hidden rounded-bild border border-border bg-surface">
          <Image src={KARTENBILD.url} alt={KARTENBILD.alt} fill sizes="144px" className="object-contain" />
        </div>
        <figcaption className="mt-1 text-caption text-foreground-muted">Symbolbild</figcaption>
      </figure>
    </div>
  );
}

export function KartenNachweis({
  idVorsilbe,
  verlangt,
  hinweis,
  antwort,
  onAntwort,
  fotos,
  onFotos,
  bereichId,
  fehler,
}: KartenNachweisProps) {
  // Der Fehler erscheint erst an einem Platz, der schon eine Datei hatte, nicht am noch leeren zweiten.
  const [beruehrt, setBeruehrt] = useState<readonly KartenSeite[]>([]);
  const titelId = `${bereichId}-titel`;
  const frageFeld = kartenFrageFeld(idVorsilbe);
  const fehlerId = `${frageFeld}-fehler`;

  const feld = (seite: KartenSeite) => ({
    category: 'sicherungskarte' as const,
    steckplatz: 'sicherungskarte' as const,
    kamera: 'ruhig' as const,
    id: `${idVorsilbe}-karte-${seite}`,
    required: true,
    files: fotos[seite],
    onChange: (dateien: PickedFile[]) => {
      setBeruehrt((alt) => (alt.includes(seite) ? alt : [...alt, seite]));
      onFotos(seite, dateien);
    },
    error:
      beruehrt.includes(seite) && !hatNutzbareDatei(fotos[seite])
        ? `Die ${seite === 'vorderseite' ? 'Vorderseite' : 'Rückseite'} der Sicherungskarte fehlt. Die Karte zeigt, dass Sie diesen Schlüssel bestellen dürfen.`
        : undefined,
  });

  return (
    <div className="flex flex-col gap-4">
      {!verlangt && (
        <fieldset
          role="radiogroup"
          aria-required="true"
          aria-invalid={fehler ? true : undefined}
          aria-describedby={fehler ? fehlerId : undefined}
          id={frageFeld}
          data-feld={frageFeld}
          tabIndex={-1}
          className="scroll-mt-28 focus:outline-hidden"
        >
          <legend className="text-small font-semibold text-foreground">
            Gehört zu Ihrem Schlüssel eine Sicherungskarte?
            <span className="ml-1 text-danger" aria-hidden>
              *
            </span>
            <span className="sr-only"> (Pflichtangabe)</span>
          </legend>
          <KarteErklaert />
          <div className="mt-3 flex flex-col gap-2">
            {ANTWORTEN.map(({ wert, titel, satz }) => (
              <OptionCard
                key={wert}
                name={`${idVorsilbe}-karte`}
                value={wert}
                checked={antwort === wert}
                onSelect={() => onAntwort(wert)}
                title={titel}
                description={satz}
              />
            ))}
          </div>
          {fehler && (
            <div id={fehlerId} className="mt-2">
              <FeldFehler text={fehler} />
            </div>
          )}
        </fieldset>
      )}

      {/* Dauerhafter Bereich, damit die neue Pflicht nach „Ja“ angesagt wird. */}
      <p className="sr-only" aria-live="polite">
        {!verlangt && antwort === 'ja' ? 'Bitte laden Sie jetzt Vorder- und Rückseite der Sicherungskarte hoch.' : ''}
      </p>

      {(verlangt || antwort === 'ja') && (
        <section
          id={bereichId}
          tabIndex={-1}
          aria-labelledby={titelId}
          className="scroll-mt-28 rounded-karte bg-info-soft p-4 focus:outline-hidden sm:p-5"
        >
          <h3 id={titelId} className="text-small font-semibold text-foreground">
            Berechtigungsnachweis
          </h3>
          <p className="mt-2 text-body font-semibold text-foreground">Sicherungskarte (Vorder- und Rückseite)</p>
          {verlangt && (
            <KarteErklaert hinweis={hinweis} />
          )}
          <ol className="mt-4 flex flex-col gap-6">
            <li>
              <PhotoUpload
                {...feld('vorderseite')}
                schritt={1}
                label="Vorderseite der Karte"
                description="Die ganze Karte von vorn. Die Nummer muss lesbar sein."
                example={BEISPIEL_KARTE_VORDERSEITE}
                beispielHinweis="Zeichnung zur Orientierung."
              />
            </li>
            <li>
              <PhotoUpload
                {...feld('rueckseite')}
                schritt={2}
                label="Rückseite der Karte"
                description="Die Karte wenden und die ganze Rückseite aufnehmen."
                example={BEISPIEL_RUECKSEITE}
              />
            </li>
          </ol>
        </section>
      )}
    </div>
  );
}
