import type { AblaufWerte } from '@/components/rubrik/rubrik-ablauf';
import { formatCents } from '@/lib/format';
import type { ProductClass, Settings, ShippingOption } from '@/lib/types';

/*
 * Gemeinsame Helfer der Kundenservice-Seiten: Platzhalter der Rubrik-Abläufe und die Versandklassen in Worten.
 */

/** Werte für `{anzahlung}` und `{vorlauf}` in den Rubrik-Abläufen, wie auf den Leistungsseiten. */
export function ablaufWerte(settings: Pick<Settings, 'booking'>): AblaufWerte {
  return { anzahlung: formatCents(settings.booking.depositCents), vorlauf: `${settings.booking.leadTimeDays} Tage` };
}

/** Versandklassen in Worten (Versandklasse der Artikel, siehe `availableShipping`). */
export const VERSANDKLASSE_TEXT: Readonly<Record<ProductClass, string>> = {
  'code-schluessel': 'Schlüssel nach Code',
  zylinder: 'Zylinder und Schließungen',
  zubehoer: 'Zubehör und weitere Artikel aus dem Shop',
};

/** Für welche Artikel eine Versandart taugt, als Satzteil. */
export function versandklassenText(option: Pick<ShippingOption, 'productClasses'>): string {
  const teile = option.productClasses.map((klasse) => VERSANDKLASSE_TEXT[klasse]);
  if (teile.length <= 1) return teile[0] ?? '';
  return `${teile.slice(0, -1).join(', ')} sowie ${teile[teile.length - 1]}`;
}
