import { modellBasis, modellDateien } from './modelle';

/* ==========================================================================
   Berater (A-125): Prüfung der geladenen Modelldateien im Browser.

   WebLLM legt Gewichte, Konfiguration und Programmbibliothek in der Cache Storage ab („webllm/model“,
   „webllm/config“, „webllm/wasm“). Nach dem Laden und bevor das Modell antwortet, wird jede Datei dieses
   Modells gegen `modell-lock.json` geprüft: Größe und sha256. Eine abweichende oder unbekannte Datei wird
   gelöscht und das Modell verweigert. Die Prüfung läuft bei jedem Start vollständig, damit auch eine später
   im Speicher ausgetauschte Datei gleicher Größe auffällt. Nichts davon verlässt das Gerät.
   ========================================================================== */

export const WEBLLM_CACHES = ['webllm/model', 'webllm/config', 'webllm/wasm'] as const;

export class IntegritaetsFehler extends Error {
  constructor(
    message: string,
    readonly url: string,
  ) {
    super(message);
    this.name = 'IntegritaetsFehler';
  }
}

export interface CacheSpeicher {
  has(name: string): Promise<boolean>;
  open(name: string): Promise<{
    keys(): Promise<ReadonlyArray<{ url: string }>>;
    match(url: string): Promise<{ arrayBuffer(): Promise<ArrayBuffer> } | undefined>;
    delete(url: string): Promise<boolean>;
  }>;
}

export async function sha256Hex(daten: ArrayBuffer): Promise<string> {
  const hash = await crypto.subtle.digest('SHA-256', daten);
  return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Liegen alle Gewichte eines Modells schon auf dem Gerät? Nur dann entfällt der Hinweis vor dem Download;
 * nach einem abgebrochenen Download fehlt mindestens ein Teil, und der Hinweis erscheint wieder.
 */
export async function modellVollstaendig(modellId: string, caches: CacheSpeicher = globalThis.caches as unknown as CacheSpeicher): Promise<boolean> {
  try {
    if (!(await caches.has(WEBLLM_CACHES[0]))) return false;
    const cache = await caches.open(WEBLLM_CACHES[0]);
    const pflicht = modellDateien(modellId).filter((d) => d.url.includes('params_shard_') || d.url.endsWith('tensor-cache.json'));
    for (const { url } of pflicht) if (!(await cache.match(url))) return false;
    return pflicht.length > 0;
  } catch {
    return false;
  }
}

/**
 * Prüft alle Dateien eines Modells in der Cache Storage. Wirft `IntegritaetsFehler`, wenn eine Datei nicht
 * im Lock steht, abweicht oder ein Gewicht fehlt; abweichende Dateien werden vorher gelöscht.
 */
export async function modellPruefen(
  modellId: string,
  optionen: {
    caches?: CacheSpeicher;
    fortschritt?: (fertig: number, gesamt: number) => void;
    hash?: (daten: ArrayBuffer) => Promise<string>;
  } = {},
): Promise<void> {
  const caches = optionen.caches ?? (globalThis.caches as unknown as CacheSpeicher);
  const hash = optionen.hash ?? sha256Hex;
  const erwartet = new Map(modellDateien(modellId).map((d) => [d.url, d]));
  // Alles unter der Adresse dieses Modells, auch unter einem anderen Stand als „resolve/main“.
  const basis = modellBasis(modellId).replace(/resolve\/main\/$/, '');
  const gefunden = new Set<string>();
  const offen: Array<{ cache: string; url: string }> = [];
  for (const name of WEBLLM_CACHES) {
    if (!(await caches.has(name))) continue;
    const cache = await caches.open(name);
    for (const { url } of await cache.keys()) {
      // Nur Dateien dieses Modells; andere Modelle im selben Cache gehen diese Prüfung nichts an.
      if (!url.startsWith(basis) && !erwartet.has(url)) continue;
      offen.push({ cache: name, url });
    }
  }
  let fertig = 0;
  for (const { cache: name, url } of offen) {
    const cache = await caches.open(name);
    const soll = erwartet.get(url);
    if (!soll) {
      await cache.delete(url);
      throw new IntegritaetsFehler('Unbekannte Modelldatei', url);
    }
    const antwort = await cache.match(url);
    if (!antwort) continue;
    const daten = await antwort.arrayBuffer();
    if (daten.byteLength !== soll.size) {
      await cache.delete(url);
      throw new IntegritaetsFehler('Modelldatei hat die falsche Größe', url);
    }
    if ((await hash(daten)) !== soll.sha256) {
      await cache.delete(url);
      throw new IntegritaetsFehler('Prüfsumme der Modelldatei stimmt nicht', url);
    }
    gefunden.add(url);
    fertig += 1;
    optionen.fortschritt?.(fertig, offen.length);
  }
  // Gewichte und ihr Manifest müssen vollständig da sein; Konfiguration und Tokenizer prüft WebLLM per SRI.
  for (const url of erwartet.keys()) {
    if ((url.includes('params_shard_') || url.endsWith('tensor-cache.json')) && !gefunden.has(url)) throw new IntegritaetsFehler('Modelldatei fehlt', url);
  }
}
