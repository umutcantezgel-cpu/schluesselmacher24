import type { Graph, ImageObject } from 'schema-dts';

import type { MotivEintrag } from '@/bilder/motive';
import { KENNUNG } from '@/components/seo/json-ld';
import { getSiteUrl } from '@/lib/site-url';

const siteUrl = getSiteUrl();

/**
 * Absolute Adresse des Masters (A-186). Der Master trägt die IPTC-Kennzeichnung der KI-Herkunft; die von Next
 * verkleinerten Fassungen verlieren ihre Metadaten. Bild-Sitemap und Strukturdaten nennen deshalb den Master.
 */
export function motivAdresse(motiv: Pick<MotivEintrag, 'datei'>): string {
  return bildAdresse(typeof motiv.datei === 'string' ? motiv.datei : motiv.datei.src);
}

/** Absolute Adresse eines Bildes der eigenen Website (statischer Import oder Pfad). */
export function bildAdresse(pfad: string): string {
  return /^https?:\/\//.test(pfad) ? pfad : `${siteUrl}${pfad.startsWith('/') ? '' : '/'}${pfad}`;
}

/** Breite oder Höhe in Pixeln (UN/CEFACT E37). */
const pixel = (wert: number) => ({ '@type': 'QuantitativeValue' as const, value: wert, unitCode: 'E37' });

/** Herkunft eines Bildes: mit KI erzeugt oder aus einem eigenen 3D-Modell gerechnet (ohne trainiertes Modell). */
export type Bildherkunft = 'ki' | '3d-modell';

const HERKUNFT = {
  ki: 'https://schema.org/TrainedAlgorithmicMediaDigitalSource',
  '3d-modell': 'https://schema.org/AlgorithmicMediaDigitalSource',
} as const satisfies Record<Bildherkunft, string>;

/**
 * Ein sichtbares Motivbild als ImageObject (R8: steht nur dort, wo `Motivbild` das Bild mit Unterschrift zeigt).
 * Die Herkunft steht offen als `digitalSourceType` (R7); der Betrieb ist Urheber, keine Lizenzangaben (R10).
 */
export function motivBildObjekt(motiv: MotivEintrag, herkunft: Bildherkunft = 'ki'): ImageObject {
  const adresse = motivAdresse(motiv);
  return {
    '@type': 'ImageObject',
    '@id': `${siteUrl}${motiv.seite}#bild-${motiv.id}`,
    contentUrl: adresse,
    url: adresse,
    caption: motiv.unterschrift,
    description: motiv.alt,
    encodingFormat: 'image/webp',
    width: pixel(motiv.breite),
    height: pixel(motiv.hoehe),
    inLanguage: 'de-DE',
    creator: { '@id': KENNUNG.organisation },
    creditText: 'SCHLÜSSELMACHER24',
    digitalSourceType: HERKUNFT[herkunft],
  };
}

/** Graph mit einem Motivbild, zum Einbetten neben dem sichtbaren Bild. */
export function motivSchema(motiv: MotivEintrag, herkunft?: Bildherkunft): Graph {
  return { '@context': 'https://schema.org', '@graph': [motivBildObjekt(motiv, herkunft)] };
}
