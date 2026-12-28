'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useLayoutEffect, useRef } from 'react';

import { BeraterSchublade } from '@/components/berater/berater-schublade';
import { SCHWEBE_GRENZE_PX, schwebeVerdecktKnopf, schwebeWarten } from '@/components/kontakt/schwebe-start';
import { WhatsAppKnopf } from '@/components/kontakt/whatsapp-knopf';
import { useBeraterSchublade } from '@/lib/store/berater';

/** Feste Leisten am unteren Rand: Aktionsleiste (Telefon), Kaufleiste (bis Tablet), Ablaufleiste (Telefon). */
const LEISTEN = '[data-aktionsleiste], .sm24-eigene-leiste, .sm24-ablauf-leiste';

/**
 * Höhe der sichtbaren festen Leiste unten als `--untere-leiste` am Wurzelelement, damit die schwebenden Knöpfe
 * darüber stehen und nie „Weiter“, „In den Warenkorb“ oder „Anrufen“ verdecken. Gemessen wird die Layouthöhe
 * (offsetHeight, ohne Einfahr-Bewegung); neu gemessen bei Seitenwechsel, Größenänderung und Änderungen im Dokument.
 */
function useUntereLeiste(pfad: string) {
  useEffect(() => {
    const html = document.documentElement;
    let bild = 0;
    const beobachter = new ResizeObserver(() => planen());
    // Nur neue Leisten beobachten: observe() meldet sofort einmal, ein Neu-Beobachten je Messung liefe endlos.
    let beobachtet = new Set<HTMLElement>();
    const messen = () => {
      bild = 0;
      const jetzt = new Set(document.querySelectorAll<HTMLElement>(LEISTEN));
      for (const leiste of beobachtet) if (!jetzt.has(leiste)) beobachter.unobserve(leiste);
      for (const leiste of jetzt) if (!beobachtet.has(leiste)) beobachter.observe(leiste);
      beobachtet = jetzt;
      let hoehe = 0;
      for (const leiste of jetzt) {
        const stil = getComputedStyle(leiste);
        if (stil.position !== 'fixed' || stil.display === 'none' || stil.visibility === 'hidden' || stil.bottom !== '0px') continue;
        hoehe = Math.max(hoehe, leiste.offsetHeight);
      }
      html.style.setProperty('--untere-leiste', `${hoehe}px`);
    };
    const planen = () => {
      if (!bild) bild = requestAnimationFrame(messen);
    };
    const aenderungen = new MutationObserver(planen);
    aenderungen.observe(document.body, { childList: true, subtree: true });
    window.addEventListener('resize', planen);
    messen();
    return () => {
      cancelAnimationFrame(bild);
      beobachter.disconnect();
      aenderungen.disconnect();
      window.removeEventListener('resize', planen);
    };
  }, [pfad]);
}

/**
 * Unter 1024 px (Telefon, quer, Tablet) warten die Knöpfe, bis die Seite um einen halben Bildschirm gescrollt ist
 * (`data-schwebe-warten`, globals.css, `schwebeWarten`): Im ersten Bildschirm liegt der Hauptknopf der Seite frei.
 * Kurze Seiten zeigen sie sofort. Beim ersten Laden entscheidet das Startskript vor den Knöpfen, bei Seitenwechseln
 * der Layout-Effekt, beide vor dem ersten Bild (A-177): Die neue Seite gilt dort als oben (Next scrollt erst danach),
 * das nächste Bild prüft mit der echten Lage, etwa nach Zurück.
 * Danach weichen sie jedem Knopf der Seite aus, der unter ihnen liegt (`data-schwebe-weicht`, A-197).
 */
function useErsterBildschirm(pfad: string) {
  const geladen = useRef(false);
  useLayoutEffect(() => {
    const html = document.documentElement;
    let bild = 0;
    let uhr = 0;
    /** Zehnmal je Sekunde genügt; in jedem Bild kostete es beim Blättern spürbar Zeit (A-200). */
    const weiche = () => {
      uhr = 0;
      html.toggleAttribute('data-schwebe-weicht', window.innerWidth < SCHWEBE_GRENZE_PX && schwebeVerdecktKnopf());
    };
    const pruefen = (y: number) => {
      bild = 0;
      html.toggleAttribute(
        'data-schwebe-warten',
        schwebeWarten(window.innerWidth, window.innerHeight, y, html.scrollHeight),
      );
      uhr ||= window.setTimeout(weiche, 100);
    };
    const planen = () => {
      if (!bild) bild = requestAnimationFrame(() => pruefen(window.scrollY));
    };
    pruefen(geladen.current ? 0 : window.scrollY);
    geladen.current = true;
    planen();
    window.addEventListener('scroll', planen, { passive: true });
    window.addEventListener('resize', planen);
    return () => {
      cancelAnimationFrame(bild);
      clearTimeout(uhr);
      window.removeEventListener('scroll', planen);
      window.removeEventListener('resize', planen);
      html.removeAttribute('data-schwebe-warten');
      html.removeAttribute('data-schwebe-weicht');
    };
  }, [pfad]);
}

/**
 * Rechts unten auf jeder Seite (A-166): KI-Berater und, mit hinterlegter Nummer, WhatsApp darunter. Bei offenem
 * Berater tritt WhatsApp zurück: Das Fenster läge darüber, der Knopf bliebe sonst verdeckt in der Tab-Folge.
 */
export function SchwebeKnoepfe({ whatsapp }: { whatsapp?: string }) {
  const pfad = usePathname();
  const beraterOffen = useBeraterSchublade((s) => s.offen);
  useUntereLeiste(pfad);
  useErsterBildschirm(pfad);
  return (
    <>
      <BeraterSchublade ueberWhatsApp={Boolean(whatsapp)} />
      {whatsapp && <WhatsAppKnopf nummer={whatsapp} verborgen={beraterOffen} />}
    </>
  );
}
