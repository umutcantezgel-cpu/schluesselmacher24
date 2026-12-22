'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import type { Pz88Bestellung } from '@/lib/bks-pz88/typen';
import type { SystemBestellung } from '@/lib/zylindersystem/typen';
import type { CartItem, CylinderOrderDraft, ProductClass, UploadRef } from '@/lib/types';

import { korbUmstellen } from './korb-umstellung';

type CodePosition = Extract<CartItem, { kind: 'code-schluessel' }>;

interface CartState {
  items: CartItem[];
  shippingOptionId?: string;
  addCodeKey: (input: {
    codeLineId: string;
    code: string;
    qty: number;
    unitPriceCents: number;
    photoRefs?: UploadRef[];
    /** Antwort zur Sicherungskarte (REQ-18). */
    sicherungskarte?: CodePosition['sicherungskarte'];
  }) => void;
  /** Antwort zur Sicherungskarte an einer liegenden Position nachtragen, bei „ja“ mit beiden Kartenseiten (E-06). */
  setKartenAntwort: (uid: string, antwort: NonNullable<CodePosition['sicherungskarte']>, kartenfotos: UploadRef[]) => void;
  addCylinderOrder: (draft: CylinderOrderDraft, unitPriceCents: number, note?: string) => void;
  /** BKS PZ 88: Einzel- oder Gleichschließung als eine Position (Paket B28-PZ88-01, REQ-22). */
  addPz88: (bestellung: Pz88Bestellung, unitPriceCents: number) => void;
  /** ABUS Magtec.1500: Einzel- oder Sperrschließung als eine Position (Paket B28-MAGTEC-01, REQ-22). */
  addMagtec: (bestellung: SystemBestellung, unitPriceCents: number) => void;
  addStandard: (input: {
    productId: string;
    /** Gewählte Variante (B28-SHOP-01), nur bei Artikeln mit Varianten. */
    variantId?: string;
    label: string;
    shippingClass: ProductClass;
    qty: number;
    unitPriceCents: number;
    /** Zusatzschlüssel je Stück (A-129); jede Anzahl ist eine eigene Position. */
    zusatzschluessel?: number;
    /** Produktfoto nur zur Anzeige in Schublade und Warenkorb (A-110); geht nicht in die Bestellung. */
    bildUrl?: string;
  }) => void;
  updateQty: (uid: string, qty: number, unitPriceCents?: number) => void;
  remove: (uid: string) => void;
  setShipping: (id: string) => void;
  clear: () => void;
  count: () => number;
}

/**
 * Verweise einer Codeposition nach erneutem Hinzufügen: Ein neues Foto ersetzt das alte an seinem Steckplatz (ohne
 * Steckplatz das alte derselben Art). Sonst gingen nachgereichte Fotos verloren, obwohl das Formular „Im Warenkorb“ meldet.
 */
function fotosUebernehmen(alt: UploadRef[], neu: UploadRef[]): UploadRef[] {
  const ersetzt = (a: UploadRef) => neu.some((n) => (a.steckplatz ? n.steckplatz === a.steckplatz : n.category === a.category));
  return [...alt.filter((a) => !ersetzt(a)), ...neu];
}

let counter = 0;
function nextUid(prefix: string): string {
  counter += 1;
  return `${prefix}-${counter}-${Math.round(performance.now())}`;
}

/** Warenkorb für „Direkt kaufen“ — Code-Schlüssel, Zylinder-Schließungen (auch BKS PZ 88 und ABUS Magtec) und Standardartikel. */
export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      shippingOptionId: undefined,

      addCodeKey: ({ codeLineId, code, qty, unitPriceCents, photoRefs = [], sicherungskarte }) =>
        set((state) => {
          // Gleiche Codelinie mit gleichem Code wird zusammengefasst.
          const existing = state.items.find(
            (i) => i.kind === 'code-schluessel' && i.codeLineId === codeLineId && i.code === code,
          );
          if (existing && existing.kind === 'code-schluessel') {
            return {
              items: state.items.map((i) =>
                i.uid === existing.uid && i.kind === 'code-schluessel'
                  ? {
                      ...i,
                      qty: i.qty + qty,
                      unitPriceCents,
                      photoRefs: fotosUebernehmen(i.photoRefs, photoRefs),
                      // Eine neue Antwort ersetzt die alte, auch den freien Text früherer Körbe.
                      ...(sicherungskarte ? { sicherungskarte, note: undefined } : {}),
                    }
                  : i,
              ),
            };
          }
          return {
            items: [
              ...state.items,
              {
                kind: 'code-schluessel',
                uid: nextUid('ck'),
                codeLineId,
                code,
                qty,
                unitPriceCents,
                photoRefs,
                ...(sicherungskarte ? { sicherungskarte } : {}),
              },
            ],
          };
        }),

      setKartenAntwort: (uid, antwort, kartenfotos) =>
        set((state) => ({
          items: state.items.map((i) =>
            i.uid === uid && i.kind === 'code-schluessel'
              ? {
                  ...i,
                  sicherungskarte: antwort,
                  // Der freie Text früherer Körbe und alte Kartenfotos gelten nicht mehr.
                  note: undefined,
                  photoRefs: [...i.photoRefs.filter((foto) => foto.category !== 'sicherungskarte'), ...kartenfotos],
                }
              : i,
          ),
        })),

      addCylinderOrder: (draft, unitPriceCents, note) =>
        set((state) => ({
          items: [
            ...state.items,
            { kind: 'zylinder-schliessung', uid: nextUid('zs'), draft, unitPriceCents, qty: 1, note },
          ],
        })),

      addPz88: (bestellung, unitPriceCents) =>
        set((state) => ({
          items: [...state.items, { kind: 'bks-pz88', uid: nextUid('pz'), bestellung, unitPriceCents, qty: 1 }],
        })),

      addMagtec: (bestellung, unitPriceCents) =>
        set((state) => ({
          items: [...state.items, { kind: 'abus-magtec', uid: nextUid('mt'), bestellung, unitPriceCents, qty: 1 }],
        })),

      addStandard: ({ productId, variantId, label, shippingClass, qty, unitPriceCents, zusatzschluessel, bildUrl }) =>
        set((state) => {
          // Gleicher Artikel in gleicher Variante mit gleich vielen Zusatzschlüsseln wird zusammengefasst; jede
          // Variante und jede Zahl der Zusatzschlüssel ist eine eigene Position.
          const zusatz = zusatzschluessel && zusatzschluessel > 0 ? zusatzschluessel : undefined;
          const existing = state.items.find(
            (i) =>
              i.kind === 'standard' &&
              i.productId === productId &&
              i.variantId === variantId &&
              (i.zusatzschluessel || undefined) === zusatz,
          );
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.uid === existing.uid && i.kind === 'standard'
                  ? { ...i, qty: i.qty + qty, unitPriceCents, ...(bildUrl && !i.bildUrl ? { bildUrl } : {}) }
                  : i,
              ),
            };
          }
          return {
            items: [
              ...state.items,
              {
                kind: 'standard',
                uid: nextUid('st'),
                productId,
                ...(variantId ? { variantId } : {}),
                label,
                shippingClass,
                qty,
                unitPriceCents,
                ...(zusatz ? { zusatzschluessel: zusatz } : {}),
                ...(bildUrl ? { bildUrl } : {}),
              },
            ],
          };
        }),

      /**
       * Menge ändern. `unitPriceCents` wird mitgegeben, weil bei Staffelpreisen
       * ein anderer Stückpreis gilt — sonst stünde im Warenkorb ein veralteter
       * Preis. Maßgeblich bleibt in jedem Fall die Berechnung beim Absenden.
       */
      updateQty: (uid, qty, unitPriceCents) =>
        set((state) => ({
          items: state.items.map((i) =>
            i.uid === uid && (i.kind === 'code-schluessel' || i.kind === 'standard')
              ? {
                  ...i,
                  qty: Math.max(1, qty),
                  unitPriceCents: unitPriceCents ?? i.unitPriceCents,
                }
              : i,
          ),
        })),

      remove: (uid) => set((state) => ({ items: state.items.filter((i) => i.uid !== uid) })),

      setShipping: (id) => set({ shippingOptionId: id }),

      clear: () => set({ items: [], shippingOptionId: undefined }),

      count: () => get().items.reduce((sum, i) => sum + i.qty, 0),
    }),
    { name: 'sm24-warenkorb', version: 2, migrate: (stand, fassung) => korbUmstellen(stand, fassung) as CartState },
  ),
);
