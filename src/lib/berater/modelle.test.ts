import { describe, expect, it } from 'vitest';

import lock from './modell-lock.json';
import { MODELL, modellBasis, modellBibliothek, modellDateien, modellFuerGeraet, sri, webLlmEintrag } from './modelle';

const IDS = [MODELL.f16, MODELL.f32];

describe('Modelle und Prüfsummen (A-125)', () => {
  it('rechnet sha256 in einen SRI-Wert um', () => {
    // sha256 der leeren Eingabe
    expect(sri('e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855')).toBe('sha256-47DEQpj8HBSa+/TImW+5JCeuQeRkm5NMpJWZG3hSuFU=');
    expect(() => sri('abc')).toThrow();
  });

  it('wählt 16 Bit nur mit shader-f16', () => {
    expect(modellFuerGeraet(true)).toBe('LFM2.5-1.2B-Instruct-q4f16_1-MLC');
    expect(modellFuerGeraet(false)).toBe('LFM2.5-1.2B-Instruct-q4f32_1-MLC');
  });

  it('hat für jedes Modell Gewichte, Manifest, Konfiguration, Tokenizer und Bibliothek im Lock', () => {
    for (const id of IDS) {
      const urls = modellDateien(id).map((d) => d.url);
      const basis = modellBasis(id);
      for (const datei of ['tensor-cache.json', 'mlc-chat-config.json', 'tokenizer.json', 'params_shard_0.bin']) expect(urls).toContain(`${basis}${datei}`);
      expect(urls).toContain(modellBibliothek(id));
      for (const d of modellDateien(id)) {
        expect(d.sha256).toMatch(/^[0-9a-f]{64}$/);
        expect(d.size).toBeGreaterThan(0);
      }
    }
    // Klein genug für den ersten Besuch (A-179): unter 800 MB Download.
    expect(MODELL.downloadMB).toBeGreaterThan(500);
    expect(MODELL.downloadMB).toBeLessThan(800);
  });

  it('enthält nur das Modell des Beraters und keine Dateien früherer Modelle (A-167, A-179)', () => {
    const erlaubt = IDS.flatMap((id) => modellDateien(id).map((d) => d.url));
    expect(Object.keys(lock.files).sort()).toEqual([...new Set(erlaubt)].sort());
    expect(Object.keys(lock.files).some((url) => url.includes('Qwen'))).toBe(false);
  });

  it('stimmt mit WebLLMs eigener Modellliste überein (Bibliothek und Grafikspeicher)', async () => {
    const { prebuiltAppConfig } = await import('@mlc-ai/web-llm');
    for (const id of IDS) {
      const eintrag = prebuiltAppConfig.model_list.find((m) => m.model_id === id);
      expect(eintrag?.model_lib).toBe(modellBibliothek(id));
      expect(eintrag?.overrides).toMatchObject(webLlmEintrag(id).overrides);
    }
    const vram = (id: string) => prebuiltAppConfig.model_list.find((m) => m.model_id === id)?.vram_required_MB ?? 0;
    expect(Math.abs(MODELL.grafikspeicherMB - vram(MODELL.f16))).toBeLessThan(20);
    expect(prebuiltAppConfig.model_list.find((m) => m.model_id === MODELL.f16)?.required_features).toContain('shader-f16');
  });

  it('lädt nur von Hugging Face und raw.githubusercontent.com über HTTPS', () => {
    for (const url of Object.keys(lock.files)) expect(url).toMatch(/^https:\/\/(huggingface\.co\/mlc-ai\/|raw\.githubusercontent\.com\/mlc-ai\/binary-mlc-llm-libs\/)/);
  });

  it('beschreibt das Modell für WebLLM mit festen Prüfsummen und Abbruch bei Abweichung', () => {
    const e = webLlmEintrag(MODELL.f16);
    expect(e.model).toBe('https://huggingface.co/mlc-ai/LFM2.5-1.2B-Instruct-q4f16_1-MLC');
    expect(e.model_lib).toMatch(/\/v0_2_87\/base\/LFM2\.5-1\.2B-Instruct-q4f16_1_cs1k-webgpu\.wasm$/);
    expect(e.integrity.onFailure).toBe('error');
    for (const wert of [e.integrity.config, e.integrity.model_lib, e.integrity.tokenizer['tokenizer.json']]) expect(wert).toMatch(/^sha256-[A-Za-z0-9+/]{43}=$/);
    expect(e.overrides).toEqual({ context_window_size: 4096, max_history_size: 1 });
    expect(() => webLlmEintrag('Llama-3-8B-Instruct-q4f16_1-MLC')).toThrow();
    expect(() => webLlmEintrag('Qwen3.5-2B-q4f16_1-MLC')).toThrow();
  });
});
