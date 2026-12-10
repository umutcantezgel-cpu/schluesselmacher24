import { modellDateien } from './modelle';

/* ==========================================================================
   Berater (A-125): Prüfung der geladenen Modelldateien im Browser.

   WebLLM legt Gewichte, Konfiguration und Programmbibliothek in der Cache Storage ab („webllm/model“,
   „webllm/config“, „webllm/wasm“). Nach dem Laden und bevor das Modell antwortet, wird jede Datei dieses
   Modells gegen `modell-lock.json` geprüft: Größe und sha256. Eine abweichende oder unbekannte Datei wird
   gelöscht und das Modell verweigert. Geprüfte Dateien merkt sich der Browser mit Adresse und Größe, damit
   spätere Starts nur die Größe vergleichen. Nichts davon verlässt das Gerät.
   ========================================================================== */

export const WEBLLM_CACHES = ['webllm/model', 'webllm/config', 'webllm/wasm'] as const;
const MERKER = 'sm24-berater-geprueft';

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

export interface MerkSpeicher {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export async function sha256Hex(daten: ArrayBuffer): Promise<string> {
  const hash = await crypto.subtle.digest('SHA-256', daten);
  return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, '0')).join('');
}

function gemerkt(speicher: MerkSpeicher | undefined): Record<string, number> {
  try {
    const roh = speicher?.getItem(MERKER);
    const wert = roh ? (JSON.parse(roh) as unknown) : {};
    return wert && typeof wert === 'object' ? (wert as Record<string, number>) : {};
  } catch {
    return {};
  }
}

/**
 * Prüft alle Dateien eines Modells in der Cache Storage. Wirft `IntegritaetsFehler`, wenn eine Datei fehlt
 * im Lock, abweicht oder eine erwartete Datei fehlt; abweichende Dateien werden vorher gelöscht.
 */
export async function modellPruefen(
  modellId: string,
  optionen: {
    caches?: CacheSpeicher;
    merker?: MerkSpeicher;
    fortschritt?: (fertig: number, gesamt: number) => void;
    hash?: (daten: ArrayBuffer) => Promise<string>;
  } = {},
): Promise<void> {
  const caches = optionen.caches ?? (globalThis.caches as unknown as CacheSpeicher);
  const hash = optionen.hash ?? sha256Hex;
  const erwartet = new Map(modellDateien(modellId).map((d) => [d.url, d]));
  const geprueft = gemerkt(optionen.merker);
  const basis = `https://huggingface.co/mlc-ai/${modellId}/`;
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
    if (geprueft[url] !== soll.size) {
      if ((await hash(daten)) !== soll.sha256) {
        await cache.delete(url);
        throw new IntegritaetsFehler('Prüfsumme der Modelldatei stimmt nicht', url);
      }
      geprueft[url] = soll.size;
    }
    gefunden.add(url);
    fertig += 1;
    optionen.fortschritt?.(fertig, offen.length);
  }
  // Gewichte müssen vollständig da sein; Konfiguration und Tokenizer legt WebLLM teils nicht im Cache ab.
  for (const url of erwartet.keys()) {
    if (url.includes('params_shard_') && !gefunden.has(url)) throw new IntegritaetsFehler('Modelldatei fehlt', url);
  }
  try {
    optionen.merker?.setItem(MERKER, JSON.stringify(geprueft));
  } catch {
    // Ohne Merker wird beim nächsten Start erneut gerechnet; die Prüfung selbst ist bestanden.
  }
}

/** Vergisst die geprüften Dateien (nach „Modell vom Gerät löschen“). */
export function pruefungVergessen(merker?: MerkSpeicher): void {
  try {
    merker?.removeItem(MERKER);
  } catch {
    // nichts zu tun
  }
}
