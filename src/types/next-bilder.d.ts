/**
 * Typen für statische Bildimporte (`import bild from './x.webp'`, etwa in
 * `src/bilder/register.ts`). Lokal liefert sie `next-env.d.ts`; die Datei ist
 * aber nicht eingecheckt (.gitignore) und fehlt in der CI vor `next build`.
 */
/// <reference types="next/image-types/global" />
