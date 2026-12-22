'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useSyncExternalStore } from 'react';

import { GlyphKreuz } from '@/components/visual/glyphen/kreuz';
import { GlyphNachricht } from '@/components/visual/glyphen/nachricht';
import { fragtVorVerlassen } from '@/components/visual/motion/uebergang-blende';
import { cn } from '@/lib/cn';
import { BERATER_FENSTER, navigationsZiel, useBeraterSchublade, willSchliessen } from '@/lib/store/berater';

/*
 * KI-Berater als Seitenleiste (A-166): Der Knopf rechts unten öffnet ihn auf jeder Seite. Am Telefon und Tablet
 * fährt er als Schublade von rechts herein (modal: Schleier, Fokusfalle, Seite steht still). Ab 1024 px steht er als
 * Fenster rechts unten neben der Seite, die bedienbar bleibt; Links aus dem Berater öffnen die Seite dahinter.
 *
 * Der Berater selbst läuft in einem eingebetteten Fenster gleicher Herkunft (/berater-fenster). Nur dort gelten
 * WebAssembly und der Modell-Download (next.config.ts); jede andere Seite behält ihre strenge Richtlinie. Das Fenster
 * entsteht erst beim ersten Öffnen und bleibt danach stehen: Das Gespräch übersteht Schließen und Seitenwechsel.
 */

const ANGEDOCKT_AB = '(min-width: 1024px)';
const abonnieren = (melden: () => void) => {
  const liste = window.matchMedia(ANGEDOCKT_AB);
  liste.addEventListener('change', melden);
  return () => liste.removeEventListener('change', melden);
};
const angedocktJetzt = () => window.matchMedia(ANGEDOCKT_AB).matches;
const angedocktServer = () => false;

export function BeraterSchublade({ ueberWhatsApp }: { ueberWhatsApp: boolean }) {
  const { offen, geladen, oeffnen, schliessen } = useBeraterSchublade();
  const angedockt = useSyncExternalStore(abonnieren, angedocktJetzt, angedocktServer);
  const modal = offen && !angedockt;
  const router = useRouter();
  const pfad = usePathname();
  const starter = useRef<HTMLButtonElement>(null);
  const schliessenKnopf = useRef<HTMLButtonElement>(null);
  const rahmen = useRef<HTMLIFrameElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const angedocktRef = useRef(angedockt);

  useEffect(() => {
    angedocktRef.current = angedockt;
  }, [angedockt]);

  const fokusZurueck = useRef(false);

  /** Schließen durch die Person: Fokus zurück zum Knopf, sofern er im Berater lag oder verloren war. */
  function zu() {
    const aktiv = document.activeElement;
    const imBerater = aktiv === rahmen.current || (aktiv instanceof Node && panel.current?.contains(aktiv));
    fokusZurueck.current = Boolean(imBerater || !aktiv || aktiv === document.body);
    schliessen();
  }
  const zuRef = useRef(zu);
  useEffect(() => {
    zuRef.current = zu;
  });

  // Seitenwechsel: Die Schublade (Telefon, Tablet) gibt die neue Seite frei; das Fenster am Desktop bleibt offen.
  useEffect(() => {
    if (!angedocktRef.current) schliessen();
  }, [pfad, schliessen]);

  // Nachrichten des eingebetteten Beraters: nur aus dem eigenen Fenster und von gleicher Herkunft.
  useEffect(() => {
    const empfangen = (ereignis: MessageEvent) => {
      if (ereignis.origin !== window.location.origin || ereignis.source !== rahmen.current?.contentWindow) return;
      const ziel = navigationsZiel(ereignis.data);
      if (ziel) {
        // Mit gewählten Dateien neu laden wie bei jedem Link der Seite: Nur dann fragt der Browser nach.
        if (fragtVorVerlassen()) window.location.assign(ziel);
        else router.push(ziel);
        return;
      }
      if (willSchliessen(ereignis.data)) zuRef.current();
    };
    window.addEventListener('message', empfangen);
    return () => window.removeEventListener('message', empfangen);
  }, [router]);

  // Öffnen: Fokus auf „Schließen“; Escape schließt. Als Schublade steht die Seite dahinter still.
  useEffect(() => {
    if (!offen) return;
    const bild = requestAnimationFrame(() => schliessenKnopf.current?.focus({ preventScroll: true }));
    const taste = (ereignis: KeyboardEvent) => {
      if (ereignis.key === 'Escape') zuRef.current();
    };
    document.addEventListener('keydown', taste);
    return () => {
      cancelAnimationFrame(bild);
      document.removeEventListener('keydown', taste);
    };
  }, [offen]);

  // Der Knopf ist erst nach dem Rendern wieder bedienbar (inert fällt weg), dann nimmt er den Fokus an.
  useEffect(() => {
    if (offen || !fokusZurueck.current) return;
    fokusZurueck.current = false;
    starter.current?.focus({ preventScroll: true });
  }, [offen]);

  useEffect(() => {
    if (!modal) return;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [modal]);

  return (
    <>
      <button
        ref={starter}
        type="button"
        onClick={oeffnen}
        aria-expanded={offen}
        aria-controls="berater-schublade"
        aria-label="KI-Berater öffnen"
        title="KI-Berater"
        // Bei offenem Berater weder sichtbar noch erreichbar: kein unsichtbarer Tab-Halt vor dem Fenster.
        inert={offen}
        data-schwebend="berater"
        data-ueber-whatsapp={ueberWhatsApp ? '' : undefined}
        data-nicht-drucken
        className={cn(
          // Dunkle Fläche statt Handlungsfarbe: Der Hauptknopf der Seite bleibt der auffälligste.
          'sm24-schwebend inline-flex h-[3.25rem] w-[3.25rem] items-center justify-center rounded-knopf bg-surface-ink text-foreground-inverse shadow-overlay hover:bg-surface-ink/90 bewegt:active:scale-[0.97]',
          offen && 'pointer-events-none opacity-0',
        )}
      >
        <GlyphNachricht size={24} aria-hidden="true" />
      </button>

      {modal && <div aria-hidden="true" onClick={zu} className="fixed inset-0 z-overlay animate-schleier-ein bg-surface-ink/70 lg:hidden" />}

      <div
        ref={panel}
        id="berater-schublade"
        role="dialog"
        aria-modal={modal ? 'true' : 'false'}
        aria-labelledby="berater-schublade-titel"
        aria-hidden={offen ? undefined : true}
        inert={!offen}
        tabIndex={-1}
        data-nicht-drucken
        className={cn(
          'fixed inset-y-0 right-0 z-drawer flex w-[min(440px,100vw)] flex-col bg-surface outline-hidden ruhig:transition-none',
          'lg:inset-auto lg:bottom-6 lg:right-6 lg:h-[min(44rem,calc(100dvh-9rem))] lg:w-[26rem] lg:overflow-hidden lg:rounded-karte lg:border lg:border-border',
          // Sichtbar sofort beim Öffnen (sonst nimmt „Schließen“ den Fokus nicht an), unsichtbar erst nach dem Ausfahren.
          offen
            ? 'visible translate-x-0 shadow-overlay transition-transform duration-slow ease-enter lg:translate-y-0 lg:opacity-100 lg:transition-[opacity,transform]'
            : 'invisible translate-x-full transition-[transform,visibility] duration-base ease-standard lg:translate-x-0 lg:translate-y-4 lg:opacity-0 lg:transition-[opacity,transform,visibility]',
        )}
      >
        {/* Fokusfalle der Schublade: Die leeren Wächter am Anfang und Ende lenken Tab sofort zurück in den Berater. */}
        {modal && <span tabIndex={0} onFocus={() => rahmen.current?.focus()} />}
        <div className="pt-safe flex items-start justify-between gap-3 border-b border-border px-4 py-3">
          <div className="min-w-0">
            <h2 id="berater-schublade-titel" className="text-body font-bold text-foreground">
              KI-Berater
            </h2>
            <p className="text-small text-foreground-muted">Antworten aus unseren Seiten. Die KI rechnet nur auf Ihrem Gerät.</p>
          </div>
          <button
            ref={schliessenKnopf}
            type="button"
            onClick={zu}
            aria-label="KI-Berater schließen"
            className="inline-flex min-h-touch min-w-touch shrink-0 items-center justify-center rounded-feld hover:bg-surface-muted"
          >
            <GlyphKreuz size={22} aria-hidden="true" />
          </button>
        </div>
        {geladen && (
          <iframe
            ref={rahmen}
            src={BERATER_FENSTER}
            title="KI-Berater"
            className="min-h-0 w-full flex-1 border-0 bg-surface"
          />
        )}
        {modal && <span tabIndex={0} onFocus={() => schliessenKnopf.current?.focus()} />}
      </div>
    </>
  );
}
