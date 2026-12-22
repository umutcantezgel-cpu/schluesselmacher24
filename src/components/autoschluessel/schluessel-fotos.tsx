'use client';

import { useRef } from 'react';

import { PhotoUpload, alsUpload, type PhotoUploadZugriff, type PickedFile } from '@/components/forms/photo-upload';
import { hatNutzbareDatei } from '@/components/forms/upload-stand';
import { Alert } from '@/components/ui/alert';
import type { UploadRef } from '@/lib/types';
import { SCHLUESSEL_STECKPLAETZE } from '@/lib/wege/nachweis';

import { ZYLINDER_PHOTO_SLOTS } from './foto-plaetze-zylinder';
import { KEY_PHOTO_SLOTS, type PhotoSlotDef } from './optionen';
import { SchluesselFotoAuswahl } from './schluessel-fotos-auswahl';

/* ==========================================================================
   Die drei Schlüsselfotos in einer Station (REQ-06, REQ-07; Steckplätze FA-KERN-02, A-048)
   Drei nummerierte Schritte: Seite 1, Schlüssel wenden für Seite 2, Spitze von vorn. Jede Datei geht mit
   ihrem Steckplatz an den Server, der die drei Aufnahmen beim Absenden prüft. Anleitung, Beispiel und
   Fototipps stehen nur hier, in KEY_PHOTO_SLOTS und für Schlüssel ohne Fahrzeug in ZYLINDER_PHOTO_SLOTS (R1).
   ========================================================================== */

export type SchluesselSteckplatz = (typeof SCHLUESSEL_STECKPLAETZE)[number];

/** Ausgewählte Dateien je Steckplatz; Fotos liegen nie im Browserspeicher. */
export type SchluesselFotos = Record<SchluesselSteckplatz, PickedFile[]>;

export const LEERE_SCHLUESSELFOTOS: SchluesselFotos = {
  'schluessel-vorderseite': [],
  'schluessel-rueckseite': [],
  'schluessel-spitze': [],
};

/** Fototipps für alle drei Aufnahmen, gleich in jedem Weg. */
export const FOTO_TIPPS = [
  'Heller, einfarbiger Untergrund, ohne Blitz und ohne Schatten.',
  'Der Schlüssel füllt das Bild möglichst aus und ist scharf.',
  'Beschriftungen und Prägungen müssen lesbar sein.',
] as const;

/** Womit die Station erklärt und zeichnet: Fahrzeugschlüssel oder einfacher Schlüssel ohne Tasten (REQ-16). */
export type Schluesselart = 'fahrzeug' | 'zylinder';

const plaetzeAus = (slots: readonly PhotoSlotDef[]) =>
  SCHLUESSEL_STECKPLAETZE.map((platz) => {
    const slot = slots.find((eintrag) => eintrag.steckplatz === platz)!;
    return { platz, name: slot.kurz, slot };
  });

const PLAETZE_JE_ART: Record<Schluesselart, ReturnType<typeof plaetzeAus>> = {
  fahrzeug: plaetzeAus(KEY_PHOTO_SLOTS),
  zylinder: plaetzeAus(ZYLINDER_PHOTO_SLOTS),
};

/** Sind alle drei Steckplätze belegt? Ein gescheiterter Upload zählt nicht (FA-QA-01-UPLOAD). */
export function schluesselfotosVollstaendig(fotos: SchluesselFotos): boolean {
  return SCHLUESSEL_STECKPLAETZE.every((platz) => hatNutzbareDatei(fotos[platz]));
}

/** Die drei Fotos für das Absenden, je mit ihrem Steckplatz. */
export function schluesselfotosAlsUploads(fotos: SchluesselFotos): Array<Omit<UploadRef, 'id' | 'uploadedAt'>> {
  return SCHLUESSEL_STECKPLAETZE.flatMap((platz) => fotos[platz].map((datei) => alsUpload(datei, 'schluesselfoto', platz)));
}

/** Stand der Station in einem Satz: wie viele Fotos da sind und welche Ansicht noch fehlt. */
export function fotoStand(fotos: SchluesselFotos, pflicht: boolean): string {
  // Die Ansichten heißen für jede Schlüsselart gleich.
  const plaetze = PLAETZE_JE_ART.fahrzeug;
  const offen = plaetze.filter(({ platz }) => !hatNutzbareDatei(fotos[platz])).map(({ name }) => name);
  if (offen.length === 0) return 'Alle drei Fotos sind ausgewählt.';
  const zahl = `${plaetze.length - offen.length} von ${plaetze.length} Fotos ausgewählt.`;
  if (!pflicht || offen.length === plaetze.length) return zahl;
  return `${zahl} Es ${offen.length === 1 ? 'fehlt' : 'fehlen'} noch: ${offen.join(' und ')}.`;
}

/** Kurzes Anleitungsvideo als Datei; ohne Angabe erscheint kein Player. */
export interface AnleitungsVideo {
  src: string;
  /** Standbild, bis der Kunde das Video startet. */
  poster: string;
  titel: string;
}

export interface SchluesselFotoFelderProps {
  fotos: SchluesselFotos;
  /**
   * Neue Dateien eines Steckplatzes. Uploads melden sich zeitversetzt; die Eltern setzen deshalb mit
   * einer Funktion auf den vorigen Stand (`setFotos((alt) => ({ ...alt, [platz]: dateien }))`).
   */
  onChange: (platz: SchluesselSteckplatz, dateien: PickedFile[]) => void;
  /** Bei bestätigtem Totalverlust freiwillig, sonst Pflicht. */
  pflicht?: boolean;
  /** Vorsilbe der Feldkennungen, damit sie auf der Seite eindeutig bleiben. */
  idVorsilbe?: string;
  /** `zylinder` für Haustür, Briefkasten oder Spind; ohne Angabe der Fahrzeugschlüssel. */
  art?: Schluesselart;
  /** Meldung am einzelnen Platz, etwa nach „Weiter“ mit einer Lücke (REQ-07). */
  fehler?: Partial<Record<SchluesselSteckplatz, string>>;
  video?: AnleitungsVideo;
}

/** Foto-Station: Fototipps, drei Schritte mit eigener Vorschau und Meldung, auf Wunsch alle Fotos auf einmal. */
export function SchluesselFotoFelder({
  fotos,
  onChange,
  pflicht = true,
  idVorsilbe = 'foto',
  art = 'fahrzeug',
  fehler,
  video,
}: SchluesselFotoFelderProps) {
  const felder = useRef<Partial<Record<SchluesselSteckplatz, PhotoUploadZugriff | null>>>({});
  const plaetze = PLAETZE_JE_ART[art];
  const naechster = plaetze.find(({ platz }) => !hatNutzbareDatei(fotos[platz]))?.platz;

  return (
    <section aria-labelledby={`${idVorsilbe}-station`} className="space-y-6">
      <div>
        <h3 id={`${idVorsilbe}-station`} className="text-title-sm font-semibold text-foreground">
          Drei Fotos von Ihrem Schlüssel{pflicht ? '' : ' (freiwillig)'}
        </h3>
        <p className="mt-1 max-w-measure text-small leading-relaxed text-foreground-muted">
          Nehmen Sie die Fotos nacheinander auf oder wählen Sie alle drei zusammen aus.
        </p>
        <p role="status" className="mt-2 text-small font-semibold tabular-nums text-foreground">
          {fotoStand(fotos, pflicht)}
        </p>
      </div>

      {video && (
        <figure>
          <video controls preload="none" playsInline poster={video.poster} aria-label={video.titel} className="aspect-video w-full rounded-bild bg-surface-muted">
            <source src={video.src} />
          </video>
          <figcaption className="mt-2 text-small text-foreground-muted">{video.titel}</figcaption>
        </figure>
      )}

      <Alert tone="info" title="So werden die Fotos brauchbar">
        <ul className="space-y-1">
          {FOTO_TIPPS.map((tipp) => (
            <li key={tipp}>{tipp}</li>
          ))}
        </ul>
      </Alert>

      <SchluesselFotoAuswahl
        id={`${idVorsilbe}-alle`}
        plaetze={plaetze}
        onUebernehmen={(auswahl) => {
          for (const { platz, datei } of auswahl) felder.current[platz]?.annehmen([datei]);
        }}
      />

      <ol className="space-y-8">
        {plaetze.map(({ platz, slot }, i) => (
          <li key={platz} className="border-t border-border pt-6">
            <PhotoUpload
              ref={(feld) => {
                felder.current[platz] = feld;
              }}
              schritt={i + 1}
              category="schluesselfoto"
              steckplatz={platz}
              id={`${idVorsilbe}-${platz}`}
              label={slot.label}
              description={slot.description}
              example={slot.example}
              beispielHinweis={slot.example.note}
              required={pflicht}
              // Betont ist nur der Knopf des nächsten Fotos; so führt die Farbe durch die drei Schritte.
              kamera={pflicht && platz === naechster ? 'betont' : 'ruhig'}
              error={fehler?.[platz]}
              files={fotos[platz]}
              onChange={(next) => onChange(platz, next)}
            />
          </li>
        ))}
      </ol>
    </section>
  );
}
