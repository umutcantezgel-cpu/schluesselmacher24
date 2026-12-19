import Link from 'next/link';
import type { ReactNode } from 'react';

import { Bildrahmen } from '@/components/ui/bildrahmen';
import { fotoDerStelle } from '@/components/ui/bildstelle';
import { ImagePlaceholder } from '@/components/ui/image-placeholder';
import { GlyphPfeilRechts } from '@/components/visual/glyphen/pfeil-rechts';
import type { ImageSlot, Tutorial } from '@/lib/types';
import { belegteSchritte } from '@/lib/tutorials/tutorials';
import { visualFuerMotiv } from '@/lib/visual/motiv';

import { SCHRITT_BILD_EINZUG, SCHRITT_BILD_KLASSE, SCHRITT_BILD_SIZES, beispielZeichnungId } from './schritt-bild';
import { VideoHinweis } from './video-hinweis';

/** Generatoren, deren Zeichnung selbst das Motiv ist: Schließplan und Messhilfe Maß A/B. */
const FUNKTIONSZEICHNUNGEN = new Set(['schliessplan', 'zylinder-mass']);

/**
 * Schemata und Messhilfen bleiben Funktionszeichnungen (A-092-41; Dokument 09, Abschnitt 3.14: „Zeichnungen im
 * Tutorial (Maß A/B, Schemata) bleiben, wo der Text sie erklärt“). Die Stelle mit Zeichnung, sonst `null`: Dann
 * zeigt der Bildrahmen das Foto, die Zeichnung aus dem Bildregister oder den ruhigen Platzhalter (Fotos sind Sache
 * des Inhabers, G-45).
 */
export function funktionszeichnung(slot: ImageSlot): ImageSlot | null {
  if (slot.bild?.url) return null;
  const visual = slot.visual ?? visualFuerMotiv(slot.motif);
  return visual && FUNKTIONSZEICHNUNGEN.has(visual.generator) ? { ...slot, visual } : null;
}

export interface TutorialInhaltProps {
  tutorial: Tutorial;
  /** Ratgeber, der das Thema vollständig erklärt (nur, wenn es ihn öffentlich gibt). */
  ratgeber?: { href: string; label: string } | null;
  /** Adresse des PDFs zum Ausdrucken (M6); ohne Angabe kein Kasten. */
  pdf?: string;
  /** Einbettung der Videos freigeschaltet (Schalter `SM24_VIDEOS`, auf dem Server gelesen; FA-INHALT-01B). */
  videosFrei?: boolean;
  /** Abbildung nach den Schritten, etwa das Motivbild der Seite (A-186); kein Schrittbild. */
  nachSchritten?: ReactNode;
}

/**
 * Inhalt einer Tutorial-Seite (FA-INHALT-01): oben das Video, falls hinterlegt (ohne Freigabe nur der ruhige
 * Hinweis ohne Adresse, mit Freigabe die Einbettung, die erst nach dem Klick lädt), darunter die nummerierten Schritte mit Bildern. Die Seite ist auch ohne Video
 * vollständig. Weiter führen der Ratgeber, falls er das Thema ausführlich trägt, und die gepflegten Links.
 */
export function TutorialInhalt({ tutorial, ratgeber, pdf, videosFrei = false, nachSchritten }: TutorialInhaltProps) {
  const schritte = belegteSchritte(tutorial);
  const weiter = tutorial.seo.internalLinks.filter(
    (link, index, alle) => link.label.trim() && link.href !== ratgeber?.href && alle.findIndex((l) => l.href === link.href) === index,
  );

  return (
    <div className="shell grid gap-10 py-10 md:py-14 lg:grid-cols-12 lg:gap-gutter">
      <div className="min-w-0 lg:col-span-8">
        <VideoHinweis video={tutorial.video} freigegeben={videosFrei} titel={tutorial.title} className="mb-10" />

        {schritte.length > 0 && (
          <section aria-labelledby="schritte-titel">
            <h2 id="schritte-titel" className="text-title font-bold text-foreground">
              Schritt für Schritt
            </h2>
            <ol className="mt-4 border-t border-border">
              {schritte.map((schritt, index) => (
                <li key={`${index}-${schritt.heading}`} className="grid gap-5 border-b border-border py-7">
                  <div className="min-w-0">
                    <h3 className="text-title-sm font-semibold text-foreground [overflow-wrap:anywhere]">
                      <span className="sr-only">Schritt {index + 1}: </span>
                      {schritt.heading}
                    </h3>
                    <p className="mt-2 max-w-measure text-body text-foreground-muted">{schritt.text}</p>
                  </div>
                  {/* Das Bild steht unter dem Text und nie in einer schmalen Spalte: Nur so bleibt die Schrift
                      der Zeichnungen bei jeder Fensterbreite mindestens 14 px groß (`schritt-bild.ts`). */}
                  {schritt.image && (
                    <div className={SCHRITT_BILD_EINZUG}>
                      <div className={`w-full ${SCHRITT_BILD_KLASSE}`}>
                        <SchrittBild slot={schritt.image} />
                      </div>
                    </div>
                  )}
                </li>
              ))}
            </ol>
          </section>
        )}
        {nachSchritten}
      </div>

      {(ratgeber || pdf || weiter.length > 0) && (
        <aside className="lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
          <div className="space-y-8">
            {pdf && (
              <div className="rounded-karte border border-border bg-surface p-5 sm:p-6">
                <p className="text-caption font-semibold text-foreground-muted">Zum Ausdrucken</p>
                <p className="mt-2 text-small leading-relaxed text-foreground-muted">
                  Alle Schritte auf A4, mit einer Spalte zum Abhaken.
                </p>
                <a
                  href={pdf}
                  className="group mt-2 flex min-h-touch items-center justify-between gap-3 text-small font-semibold text-accent"
                >
                  <span>Anleitung als PDF</span>
                  <GlyphPfeilRechts
                    size={16}
                    className="shrink-0 transition-transform duration-quick ease-standard zeiger:group-hover:translate-x-1"
                  />
                </a>
              </div>
            )}
            {ratgeber && (
              <div className="rounded-karte bg-surface-muted p-5 sm:p-6">
                <p className="text-caption font-semibold text-foreground-muted">Ausführlich im Ratgeber</p>
                <Link
                  href={ratgeber.href}
                  className="group mt-3 flex min-h-touch items-center justify-between gap-3 text-small font-semibold text-accent"
                >
                  <span className="[overflow-wrap:anywhere]">{ratgeber.label}</span>
                  <GlyphPfeilRechts
                    size={16}
                    className="shrink-0 transition-transform duration-quick ease-standard zeiger:group-hover:translate-x-1"
                  />
                </Link>
              </div>
            )}
            {weiter.length > 0 && (
              <nav aria-labelledby="tutorial-weiter">
                <p id="tutorial-weiter" className="text-caption font-semibold text-foreground-muted">
                  Weiter
                </p>
                <ul className="mt-3 border-t border-border">
                  {weiter.map((link) => (
                    <li key={link.href} className="border-b border-border">
                      <Link
                        href={link.href}
                        className="group flex min-h-touch items-center justify-between gap-3 py-3 text-small font-semibold text-foreground transition-colors duration-quick hover:text-accent"
                      >
                        <span className="[overflow-wrap:anywhere]">{link.label}</span>
                        <GlyphPfeilRechts
                          size={16}
                          className="shrink-0 text-foreground-muted transition duration-quick ease-standard zeiger:group-hover:translate-x-1 group-hover:text-accent"
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            )}
          </div>
        </aside>
      )}
    </div>
  );
}

/**
 * Bild eines Schritts: Funktionszeichnung, wo das Motiv eine ist; sonst Foto, Zeichnung aus dem Bildregister
 * (`beispielZeichnungId`) oder ruhiger Platzhalter.
 */
function SchrittBild({ slot }: { slot: ImageSlot }) {
  const zeichnung = funktionszeichnung(slot);
  if (zeichnung) return <ImagePlaceholder slot={zeichnung} sizes={SCHRITT_BILD_SIZES} />;
  return (
    <Bildrahmen
      foto={fotoDerStelle(slot)}
      bildId={beispielZeichnungId(slot.motif)}
      ratio={slot.ratio}
      sizes={SCHRITT_BILD_SIZES}
    />
  );
}
