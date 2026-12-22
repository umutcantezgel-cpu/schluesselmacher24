import type { ImageSlot } from '@/lib/types';

import { KEY_PHOTO_SLOTS, type PhotoSlotDef } from './optionen';

/* ==========================================================================
   Fotoplätze für Schlüssel ohne Fahrzeug (REQ-16): Haustür, Briefkasten, Spind, Vorhangschloss
   Dieselben drei Ansichten und Steckplätze wie beim Fahrzeugschlüssel, aber mit der Zeichnung eines einfachen
   Schlüssels und ohne Tasten, Klappmechanik und Notschlüssel.
   ========================================================================== */

type Ansicht = Extract<PhotoSlotDef['id'], 'vorderseite' | 'rueckseite' | 'bart'>;

const HINWEIS = 'Zeichnung zur Orientierung.';

const BEISPIEL_VORN: ImageSlot = {
  motif: 'Beispielfoto: Schlüssel flach von oben, Kopf und Bart vollständig im Bild',
  ratio: '4/3',
  note: HINWEIS,
  visual: { generator: 'schluessel', params: { typ: 'zylinder' } },
};

const BEISPIEL_HINTEN: ImageSlot = {
  motif: 'Beispielfoto: gewendeter Schlüssel, Beschriftung der Rückseite lesbar',
  ratio: '4/3',
  note: HINWEIS,
  // Dieselbe Zeichnung wie beim Schlüssel nach Vorlage: Der gewendete Schlüssel zeigt andere Einschnitte.
  visual: { generator: 'schluessel', params: { typ: 'zylinder', code: 'rueckseite' } },
};

const ABWEICHUNG: Record<Ansicht, Partial<PhotoSlotDef>> = {
  vorderseite: {
    description: 'Legen Sie den Schlüssel flach hin und fotografieren Sie ihn ganz von oben.',
    example: BEISPIEL_VORN,
  },
  rueckseite: {
    description: 'Drehen Sie den Schlüssel um und fotografieren Sie auch diese Seite. Steht dort eine Nummer, muss sie lesbar sein.',
    example: BEISPIEL_HINTEN,
  },
  // Das Beispiel bleibt: Die Spitze von vorn sieht bei jedem Schlüssel gleich aus.
  bart: {
    description: 'Halten Sie den Schlüssel so, dass die Spitze zur Kamera zeigt. Das Profil muss erkennbar sein.',
  },
};

/** Die drei Ansichten der Foto-Station für einen einfachen Schlüssel. */
export const ZYLINDER_PHOTO_SLOTS: PhotoSlotDef[] = KEY_PHOTO_SLOTS.filter((slot) => slot.required).map((slot) => ({
  ...slot,
  ...ABWEICHUNG[slot.id as Ansicht],
}));
