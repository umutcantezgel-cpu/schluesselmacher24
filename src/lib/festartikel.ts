import { z } from 'zod';

import roh from '../../content/festartikel.json';
import type { StandardArticle } from './types';
import { MERKMALE_MAX, VARIANTEN_MAX, ZUSATZSCHLUESSEL_GRENZE } from './varianten';

/* ==========================================================================
   Festartikel (A-124): Artikel, die ohne Datenbank gelten.

   Die Produktion läuft ohne Datenbank (Schaufenster, A-087); Standardartikel gibt es dort sonst nicht.
   Festartikel stehen in `content/festartikel.json` und kommen über die Datenschicht zur Sammlung
   „standardArticles“ hinzu. So nutzen Seite, Warenkorb, Kasse und Bestellprüfung denselben Weg wie jeder
   gepflegte Artikel; Preis, Name und Versandklasse prüft der Server beim Absenden aus diesen Daten.
   Legt die Inhaberin später einen Artikel mit derselben Kennung oder demselben Slug im Backend an,
   gilt ihrer (Datenbank vor Datei).

   Artikel „auf Anfrage“ (Herstellerartikel ohne Preis) tragen `availability: 'auf-anfrage'` und den
   Preis 0: Sie sind nicht bestellbar, sondern führen in die Anfrage.
   ========================================================================== */

const cents = z.number().int().nonnegative();

const varianteSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  werte: z.array(z.string().min(1)).min(1).max(MERKMALE_MAX),
  artikelnummer: z.string().min(1).optional(),
  priceCents: cents,
  availability: z.enum(['lieferbar', 'auf-anfrage', 'nicht-lieferbar']).optional(),
});

const artikelSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9-]+$/),
    slug: z.string().regex(/^[a-z0-9-]+$/),
    name: z.string().min(1),
    description: z.string().min(1),
    manufacturer: z.string().min(1),
    manufacturerId: z.string().min(1).optional(),
    scope: z.string(),
    properties: z.array(z.object({ name: z.string().min(1), value: z.string().min(1) })),
    deliveryTime: z.string(),
    priceCents: cents,
    maxQty: z.number().int().positive(),
    shippingClass: z.enum(['code-schluessel', 'zylinder', 'zubehoer']),
    image: z.object({
      motif: z.string().min(1),
      ratio: z.enum(['16/9', '4/3', '1/1', '3/2', '21/9']),
      // Produkt-Symbolbild aus dem Bildregister (Familie K, A-130): erscheint mit der Zeile „Symbolbild“,
      // solange kein echtes Foto da ist, und nie in den Strukturdaten (R7, R8).
      bildId: z
        .string()
        .regex(/^K\d{2}$/)
        .optional(),
    }),
    gallery: z.array(z.object({ url: z.string(), alt: z.string() })),
    tags: z.array(z.string()),
    seo: z.object({
      title: z.string().min(1),
      description: z.string().min(1),
      internalLinks: z.array(z.object({ href: z.string(), label: z.string() })),
      // Allgemeine Artikelarten ohne Hersteller (M5) wiederholen Lexikon und Normen; sie bleiben aus Suchmaschinen (R3).
      noindex: z.boolean().optional(),
    }),
    example: z.literal(false),
    gpsr: z
      .object({
        manufacturerName: z.string().optional(),
        manufacturerAddress: z.string().optional(),
        manufacturerEmail: z.string().optional(),
        manufacturerWebsite: z.string().url().optional(),
        productId: z.string().optional(),
        safetyNotes: z.string().optional(),
      })
      .optional(),
    availability: z.enum(['lieferbar', 'auf-anfrage', 'nicht-lieferbar']).optional(),
    categoryId: z.string().min(1).optional(),
    merkmale: z.array(z.object({ name: z.string().min(1), werte: z.array(z.string().min(1)).min(1) })).max(MERKMALE_MAX).optional(),
    varianten: z.array(varianteSchema).max(VARIANTEN_MAX).optional(),
    zusatzschluessel: z
      .object({
        inklusive: z.number().int().min(0).max(20),
        priceCents: z.number().int().positive(),
        max: z.number().int().min(1).max(ZUSATZSCHLUESSEL_GRENZE),
      })
      .optional(),
  })
  .superRefine((a, ctx) => {
    // Ein Artikel auf Anfrage hat keinen Preis; ein bestellbarer Artikel hat einen.
    if (a.availability === 'auf-anfrage' && a.priceCents !== 0) {
      ctx.addIssue({ code: 'custom', message: `${a.id}: Artikel auf Anfrage ohne Preis anlegen` });
    }
    if (a.availability !== 'auf-anfrage' && !a.varianten?.length && a.priceCents <= 0) {
      ctx.addIssue({ code: 'custom', message: `${a.id}: bestellbarer Artikel ohne Preis` });
    }
    const merkmale = a.merkmale ?? [];
    const ids = new Set<string>();
    const kombis = new Set<string>();
    for (const v of a.varianten ?? []) {
      if (ids.has(v.id)) ctx.addIssue({ code: 'custom', message: `${a.id}: Variante ${v.id} doppelt` });
      ids.add(v.id);
      const kombi = v.werte.join('\u0000');
      if (kombis.has(kombi)) ctx.addIssue({ code: 'custom', message: `${a.id}: Kombination ${v.werte.join(', ')} doppelt` });
      kombis.add(kombi);
      if (v.werte.length !== merkmale.length) {
        ctx.addIssue({ code: 'custom', message: `${a.id}: Variante ${v.id} braucht ${merkmale.length} Werte` });
      }
      v.werte.forEach((wert, i) => {
        if (!merkmale[i]?.werte.includes(wert)) {
          ctx.addIssue({ code: 'custom', message: `${a.id}: Wert „${wert}“ fehlt im Merkmal ${merkmale[i]?.name ?? i}` });
        }
      });
    }
  });

const dateiSchema = z.object({ artikel: z.array(artikelSchema) });

/** Prüft die Datei der Festartikel; wirft mit klarer Meldung, statt mit falschen Daten weiterzurechnen. */
export function ladeFestartikel(daten: unknown): StandardArticle[] {
  const ergebnis = dateiSchema.safeParse(daten);
  if (!ergebnis.success) {
    throw new Error(`content/festartikel.json ist ungültig: ${ergebnis.error.issues.map((i) => i.message).join('; ')}`);
  }
  const artikel = ergebnis.data.artikel as StandardArticle[];
  const slugs = new Set<string>();
  for (const a of artikel) {
    if (slugs.has(a.slug)) throw new Error(`content/festartikel.json: Slug ${a.slug} doppelt`);
    slugs.add(a.slug);
  }
  return artikel;
}

/** Die Festartikel aus `content/festartikel.json`, einmal geprüft. */
export const FESTARTIKEL: readonly StandardArticle[] = Object.freeze(ladeFestartikel(roh));

/**
 * Gepflegte Artikel plus Festartikel. Ein gepflegter Artikel mit derselben Kennung oder demselben Slug
 * hat Vorrang; die Reihenfolge der gepflegten Artikel bleibt.
 */
export function mitFestartikeln<T extends Pick<StandardArticle, 'id' | 'slug'>>(
  gepflegt: readonly T[],
  fest: readonly T[],
): T[] {
  const ids = new Set(gepflegt.map((a) => a.id));
  const slugs = new Set(gepflegt.map((a) => a.slug));
  return [...gepflegt, ...fest.filter((a) => !ids.has(a.id) && !slugs.has(a.slug))];
}

export { BKS_PZ88_ARTIKEL_ID, EIGENE_ARTIKELSEITEN } from './artikel-seiten';
