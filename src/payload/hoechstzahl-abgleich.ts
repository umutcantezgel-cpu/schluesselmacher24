import type { Payload } from 'payload';

const context = { disableRevalidate: true };
const SLUG = 'zylinderkatalog';
const VERMERK = 'sm24:seed-einmal:zylinderkatalog.maxZylinder';

/** Startwert bis zum Meeting vom 21.12.2026. */
const FRUEHERER_STARTWERT = 30;

/**
 * Höchstzahl im allgemeinen Konfigurator nach E-02: 20 statt 30 Zylinder, wie bei BKS PZ 88 und ABUS Magtec. Mit
 * Datenbank gilt das Global, nicht die JSON-Datei. Der Wert folgt nur einmal und nur vom früheren Startwert aus
 * (Vermerk): Setzt der Inhaber danach wieder 30, bleibt es dabei; eine andere gepflegte Zahl bleibt unberührt.
 */
export async function hoechstzahlAbgleichen(payload: Payload, startwert: number): Promise<void> {
  if (await payload.kv.has(VERMERK)) return;
  const { maxZylinder } = await payload.findGlobal({ slug: SLUG, depth: 0 });
  if (maxZylinder === FRUEHERER_STARTWERT && startwert !== FRUEHERER_STARTWERT) {
    try {
      await payload.updateGlobal({ slug: SLUG, data: { maxZylinder: startwert }, depth: 0, overrideLock: false, context });
    } catch (fehler) {
      // Kein Vermerk, damit der nächste Lauf es erneut versucht (etwa wenn das Global im Admin geöffnet war).
      console.warn(`  ${SLUG}: Höchstzahl nicht abgeglichen – ${fehler instanceof Error ? fehler.message : String(fehler)}`);
      return;
    }
    console.log(`  ${SLUG}: Höchstzahl abgeglichen (${FRUEHERER_STARTWERT} auf ${startwert})`);
  }
  await payload.kv.set(VERMERK, { abgeglichen: true });
}
