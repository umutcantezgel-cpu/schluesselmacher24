import lock from './modell-lock.json';

/* ==========================================================================
   Berater (A-125, A-167): Modelle für WebGPU (WebLLM 0.2.86) und ihre Prüfsummen.

   Zwei Größen aus Qwen 3.5 (A-167): „Standard“ (2 Mrd. Parameter, etwa 1,1 GB) antwortet freier und auf Deutsch
   besser, „Leicht“ (0,8 Mrd., etwa 440 MB) passt auf schwächere Geräte. Jede Größe gibt es mit 16-Bit-Gewichten
   (braucht die WebGPU-Fähigkeit „shader-f16“) und mit 32-Bit als Rückfall. Alle Dateien sind in
   `modell-lock.json` mit sha256 und Größe festgeschrieben: Konfiguration, Tokenizer und Programmbibliothek
   prüft WebLLM selbst (SRI), die Gewichte prüft `integritaet.ts` nach dem Laden, bevor das Modell antwortet.
   ========================================================================== */

export type ModellGroesse = 'standard' | 'leicht';

export interface ModellEintrag {
  groesse: ModellGroesse;
  bezeichnung: string;
  /** Modellkennungen von WebLLM je Genauigkeit. */
  f16: string;
  f32: string;
  /** Größe des Downloads in MB (aus den Prüfsummen gerechnet) und Grafikspeicher laut WebLLM. */
  downloadMB: number;
  grafikspeicherMB: number;
}

const HF = 'https://huggingface.co/mlc-ai/';
const LIB = 'https://raw.githubusercontent.com/mlc-ai/binary-mlc-llm-libs/main/web-llm-models/v0_2_86/base/';

type LockDatei = { sha256: string; size: number };
const DATEIEN = lock.files as Record<string, LockDatei>;

/** Basisadresse der Modelldateien, wie WebLLM sie lädt. */
export function modellBasis(modellId: string): string {
  return `${HF}${modellId}/resolve/main/`;
}

/** Programmbibliothek (WebAssembly) eines Modells, wie WebLLM 0.2.86 sie für Qwen 3.5 nennt. */
export function modellBibliothek(modellId: string): string {
  const m = /^(Qwen3\.5-(?:0\.8|2)B-q4f(?:16|32)_1)-MLC$/.exec(modellId);
  if (!m) throw new Error(`Unbekanntes Modell ${modellId}`);
  return `${LIB}${m[1]}_cs1k-webgpu.wasm`;
}

/** Alle festgeschriebenen Dateien eines Modells (Gewichte, Konfiguration, Tokenizer, Bibliothek). */
export function modellDateien(modellId: string): Array<{ url: string } & LockDatei> {
  const basis = modellBasis(modellId);
  const bibliothek = modellBibliothek(modellId);
  return Object.entries(DATEIEN)
    .filter(([url]) => url.startsWith(basis) || url === bibliothek)
    .map(([url, d]) => ({ url, ...d }));
}

function mb(modellId: string): number {
  return Math.round(modellDateien(modellId).reduce((n, d) => n + d.size, 0) / 1_000_000);
}

export const MODELLE: Readonly<Record<ModellGroesse, ModellEintrag>> = Object.freeze({
  standard: {
    groesse: 'standard',
    bezeichnung: 'Qwen 3.5 (2 Mrd. Parameter)',
    f16: 'Qwen3.5-2B-q4f16_1-MLC',
    f32: 'Qwen3.5-2B-q4f32_1-MLC',
    downloadMB: mb('Qwen3.5-2B-q4f16_1-MLC'),
    grafikspeicherMB: 2250,
  },
  leicht: {
    groesse: 'leicht',
    bezeichnung: 'Qwen 3.5 (0,8 Mrd. Parameter)',
    f16: 'Qwen3.5-0.8B-q4f16_1-MLC',
    f32: 'Qwen3.5-0.8B-q4f32_1-MLC',
    downloadMB: mb('Qwen3.5-0.8B-q4f16_1-MLC'),
    grafikspeicherMB: 1630,
  },
});

/** Modellkennung für ein Gerät: 16 Bit, wenn der Grafikadapter „shader-f16“ kann, sonst 32 Bit. */
export function modellFuerGeraet(groesse: ModellGroesse, kannF16: boolean): string {
  return kannF16 ? MODELLE[groesse].f16 : MODELLE[groesse].f32;
}

/** sha256 in Hex → Subresource-Integrity-Wert „sha256-…“ (Base64), wie WebLLM ihn prüft. */
export function sri(hex: string): string {
  if (!/^[0-9a-f]{64}$/i.test(hex)) throw new Error('sha256 erwartet');
  const bytes = new Uint8Array(32);
  for (let i = 0; i < 32; i += 1) bytes[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return `sha256-${btoa(bin)}`;
}

export interface WebLlmModellEintrag {
  model: string;
  model_id: string;
  model_lib: string;
  /** `max_history_size` 1 wie in WebLLMs eigener Liste: Qwen 3.5 hat einen rekurrenten Zustand (A-167). */
  overrides: { context_window_size: number; max_history_size: number };
  integrity: { config: string; model_lib: string; tokenizer: Record<string, string>; onFailure: 'error' };
}

/**
 * Eintrag für WebLLMs `appConfig.model_list`: nur dieses eine Modell, mit festen Adressen und Prüfsummen.
 * So lädt der Berater nie ein anderes Modell als das geprüfte.
 */
export function webLlmEintrag(modellId: string): WebLlmModellEintrag {
  const basis = modellBasis(modellId);
  const bibliothek = modellBibliothek(modellId);
  const pflicht = (url: string) => {
    const d = DATEIEN[url];
    if (!d) throw new Error(`Keine Prüfsumme für ${url}`);
    return sri(d.sha256);
  };
  return {
    model: `${HF}${modellId}`,
    model_id: modellId,
    model_lib: bibliothek,
    overrides: { context_window_size: 4096, max_history_size: 1 },
    integrity: {
      config: pflicht(`${basis}mlc-chat-config.json`),
      model_lib: pflicht(bibliothek),
      tokenizer: { 'tokenizer.json': pflicht(`${basis}tokenizer.json`) },
      onFailure: 'error',
    },
  };
}
