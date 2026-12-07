import { configDefaults, defineConfig } from 'vitest/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import type { Plugin } from 'vite';

const dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Bilder wie bei Next: Ein statischer Import unter `src/bilder` liefert in Tests dieselbe Form wie der
 * Bildlader von Next (`src`, `width`, `height`, also `StaticImageData` wie im Register) statt nur der Adresse.
 * Sonst scheitert `getImageProps` an registrierten Kopfbildern der Themenwelten (A-107). `src` bleibt die
 * Adresse, die Vite bisher lieferte.
 */
function bilderWieNext(): Plugin {
  return {
    name: 'sm24-bilder-wie-next',
    enforce: 'pre',
    async load(id) {
      const datei = id.split('?')[0];
      if (!/\/src\/bilder\/.+\.(webp|png|jpe?g|avif)$/.test(datei)) return null;
      const { width, height } = await sharp(datei).metadata();
      const src = `/${path.relative(dirname, datei).split(path.sep).join('/')}`;
      return `export default ${JSON.stringify({ src, width, height })};`;
    },
  };
}

export default defineConfig({
  plugins: [bilderWieNext()],
  test: {
    environment: 'node',
    globals: true,
    exclude: [...configDefaults.exclude, '.claude/**', '_werkstatt/**', 'src/**/*.db.test.ts'],
    // Keine echten Mails, Zahlungen oder Bucket-Zugriffe aus Tests.
    setupFiles: ['src/test/setup-umgebung.ts'],
    // Musterdaten (Beispiel-Codelinien und -Artikel) sind nur in Tests sichtbar (A-046, src/lib/beispiele.ts).
    env: { SM24_BEISPIELE: '1' },
  },
  resolve: {
    alias: {
      '@payload-config': path.resolve(dirname, './src/payload.config.ts'),
      'server-only': path.resolve(dirname, './src/test/server-only-stub.ts'),
      '@': path.resolve(dirname, './src'),
    },
  },
});
