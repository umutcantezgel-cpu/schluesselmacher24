/* ==========================================================================
   Artikel mit eigener Produktseite (A-124). Klein und ohne Daten, weil `artikelPfad` auch im Browser läuft.
   ========================================================================== */

/**
 * Slug → Pfad. Die allgemeine Artikelseite leitet dorthin um, Listen, Warenkorb und Strukturdaten verweisen
 * direkt darauf; so hat jedes Produkt genau eine Adresse.
 */
export const EIGENE_ARTIKELSEITEN: Readonly<Record<string, string>> = Object.freeze({
  'bks-pz88-profilzylinder': '/bks-pz-88',
});

/** Kennung des BKS-PZ88-Festartikels (Produktseite /bks-pz-88, Shopvorgabe vom 10.12.2026). */
export const BKS_PZ88_ARTIKEL_ID = 'bks-pz88-profilzylinder';
