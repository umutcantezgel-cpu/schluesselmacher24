'use client';

import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useRef, type PointerEvent } from 'react';

import { useBewegung } from '@/components/visual/motion/use-bewegung';
import { cn } from '@/lib/cn';
import { whatsappLink } from '@/lib/whatsapp';
import { imRahmen, ruht, schritt, wurfTempo, type Koerper, type Probe, type Rahmen } from '@/lib/wurf';

/*
 * Kennung B-68 (Register K-007): der Wurf. WhatsApp-Knopf (A-166, übernommen aus der Schlüssel Schmiede, dort M-25): schwebend rechts unten, am Telefon über
 * der Aktionsleiste. Antippen öffnet WhatsApp mit einem Vorschlag passend zur Seite (lib/whatsapp.ts). Ziehen und
 * Loslassen wirft ihn: Er prallt an den Wänden ab (kurz gestaucht, am Telefon mit kurzem Vibrieren), rollt, fällt auf
 * den Boden und rastet wieder ein. Physik in lib/wurf.ts (mit Tests); je Bild nur transform, kein Rendern.
 * Tastatur: normaler Link. Ruhig (System oder Schalter): kein Ziehen, fester Platz. Kein Zählwerk, kein Dauerpuls,
 * keine Messung von Klicks.
 */

type Modus = 'ruht' | 'bereit' | 'gezogen' | 'fliegt' | 'rastet';

/** Ab dieser Bewegung ist es ein Ziehen statt eines Antippens (px); der Finger zittert stärker als die Maus. */
const ZIEH_SCHWELLE = { maus: 6, finger: 12 };
/** Aufprall, ab dem der Knopf sichtbar staucht und das Telefon kurz vibriert (px/s). */
const SPUERBAR = 380;
/** Einrasten: 280 bis 880 ms, länger bei weiterem Weg. */
const EINRASTEN_KURZ = 280;
const EINRASTEN_LANG = 880;

/** WhatsApp-Zeichen (Fremdmarke, unverändert), dekorativ. */
export function WhatsAppZeichen({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

/** `verborgen`: tritt zurück, solange der Berater offen ist (nicht sichtbar, nicht in der Tab-Folge). */
export function WhatsAppKnopf({ nummer, verborgen = false }: { nummer: string; verborgen?: boolean }) {
  const pfad = usePathname();
  const ruhig = useBewegung() === 'ruhig';
  const knopf = useRef<HTMLAnchorElement>(null);
  const zustand = useRef({
    modus: 'ruht' as Modus,
    anker: { x: 0, y: 0 },
    griff: { x: 0, y: 0 },
    start: { x: 0, y: 0 },
    lage: { dx: 0, dy: 0, winkel: 0, quetsch: 0, achse: 'x' as 'x' | 'y' },
    koerper: { x: 0, y: 0, vx: 0, vy: 0 } as Koerper,
    rahmen: { links: 0, oben: 0, rechts: 0, unten: 0 } as Rahmen,
    proben: [] as Probe[],
    takt: 0,
    zuletzt: 0,
    vibriert: 0,
    schwelle: ZIEH_SCHWELLE.maus,
    klickSperre: false,
  });

  const zeichnen = useCallback(() => {
    const el = knopf.current;
    if (!el) return;
    const { dx, dy, winkel, quetsch, achse } = zustand.current.lage;
    const sx = achse === 'x' ? 1 - quetsch : 1 + quetsch;
    const sy = achse === 'x' ? 1 + quetsch : 1 - quetsch;
    el.style.transform = `translate3d(${dx}px, ${dy}px, 0) rotate(${winkel}deg) scale(${sx}, ${sy})`;
  }, []);

  const setzeModus = useCallback((modus: Modus) => {
    zustand.current.modus = modus;
    if (knopf.current) knopf.current.dataset.wurf = modus;
  }, []);

  /** Sofort an den Ankerplatz (Seitenwechsel, verborgenes Fenster, ruhig, Abbruch). */
  const zurueck = useCallback(() => {
    const z = zustand.current;
    cancelAnimationFrame(z.takt);
    z.takt = 0;
    z.lage = { dx: 0, dy: 0, winkel: 0, quetsch: 0, achse: 'x' };
    const el = knopf.current;
    if (!el) return setzeModus('ruht');
    // Springen statt Gleiten: Im Ruhezustand hätte transform sonst seinen Übergang.
    el.style.transition = 'none';
    el.style.transform = '';
    setzeModus('ruht');
    void el.offsetWidth;
    el.style.transition = '';
  }, [setzeModus]);

  /** Rahmen und Ankerplatz messen: Wände am Fensterrand, oben unter dem Kopf, Boden auf Höhe des Ankers. */
  const vermessen = useCallback(() => {
    const el = knopf.current;
    if (!el) return;
    const z = zustand.current;
    const platz = el.getBoundingClientRect();
    // Ohne den laufenden Versatz: der Ankerplatz ist die Ruhelage.
    z.anker = { x: platz.left - z.lage.dx, y: platz.top - z.lage.dy };
    const kopf = document.querySelector('header')?.getBoundingClientRect().bottom ?? 0;
    const rand = 8;
    z.rahmen = {
      links: rand,
      oben: Math.max(rand, kopf + rand),
      rechts: Math.max(rand, window.innerWidth - el.offsetWidth - rand),
      unten: z.anker.y,
    };
  }, []);

  /** Einrasten vom Ruhepunkt am Boden an den Ankerplatz, Drehung zurück auf 0. */
  const einrasten = useCallback(() => {
    const z = zustand.current;
    setzeModus('rastet');
    const von = { ...z.lage };
    const dauer = Math.min(EINRASTEN_LANG, EINRASTEN_KURZ + Math.hypot(von.dx, von.dy) * 0.4);
    const beginn = performance.now();
    const bild = (jetzt: number) => {
      const p = Math.min(1, (jetzt - beginn) / dauer);
      const e = 1 - Math.pow(1 - p, 4);
      z.lage = { dx: von.dx * (1 - e), dy: von.dy * (1 - e), winkel: von.winkel * (1 - e), quetsch: von.quetsch * (1 - e), achse: von.achse };
      zeichnen();
      if (p < 1) z.takt = requestAnimationFrame(bild);
      else zurueck();
    };
    z.takt = requestAnimationFrame(bild);
  }, [setzeModus, zeichnen, zurueck]);

  /** Flug: Physik je Bild, Stauchen und Vibrieren bei spürbarem Aufprall, Rollen nach der Geschwindigkeit. */
  const fliegen = useCallback(() => {
    const z = zustand.current;
    setzeModus('fliegt');
    z.zuletzt = performance.now();
    const radius = (knopf.current?.offsetWidth ?? 52) / 2;
    const bild = (jetzt: number) => {
      const dt = (jetzt - z.zuletzt) / 1000;
      z.zuletzt = jetzt;
      const { k, aufprall } = schritt(z.koerper, dt, z.rahmen);
      z.koerper = k;
      z.lage.dx = k.x - z.anker.x;
      z.lage.dy = k.y - z.anker.y;
      z.lage.winkel = (z.lage.winkel + ((k.vx * dt) / radius) * (180 / Math.PI)) % 360;
      z.lage.quetsch *= Math.exp(-18 * dt);
      if (aufprall && aufprall.tempo > SPUERBAR) {
        z.lage.quetsch = Math.min(0.22, aufprall.tempo / 5000);
        z.lage.achse = aufprall.wand === 'links' || aufprall.wand === 'rechts' ? 'x' : 'y';
        if (jetzt - z.vibriert > 120) {
          z.vibriert = jetzt;
          navigator.vibrate?.(Math.min(18, Math.round(aufprall.tempo / 200)));
        }
      }
      zeichnen();
      if (ruht(k, z.rahmen)) einrasten();
      else z.takt = requestAnimationFrame(bild);
    };
    z.takt = requestAnimationFrame(bild);
  }, [einrasten, setzeModus, zeichnen]);

  useEffect(() => {
    if (ruhig) zurueck();
  }, [ruhig, zurueck]);

  useEffect(() => {
    zurueck();
  }, [pfad, verborgen, zurueck]);

  useEffect(() => {
    const z0 = zustand.current;
    const verborgen = () => {
      if (document.hidden) zurueck();
    };
    window.addEventListener('resize', zurueck);
    document.addEventListener('visibilitychange', verborgen);
    return () => {
      document.removeEventListener('visibilitychange', verborgen);
      window.removeEventListener('resize', zurueck);
      cancelAnimationFrame(z0.takt);
    };
  }, [zurueck]);

  const href = whatsappLink(nummer, pfad);
  if (!href) return null;

  const zeigerUnten = (e: PointerEvent<HTMLAnchorElement>) => {
    if (ruhig || e.button !== 0) return;
    const z = zustand.current;
    cancelAnimationFrame(z.takt);
    z.takt = 0;
    vermessen();
    // Aus dem Flug oder beim Einrasten gefangen: dort weiterziehen, wo er gerade ist.
    z.koerper = { x: z.anker.x + z.lage.dx, y: z.anker.y + z.lage.dy, vx: 0, vy: 0 };
    z.griff = { x: e.clientX - z.koerper.x, y: e.clientY - z.koerper.y };
    z.start = { x: e.clientX, y: e.clientY };
    z.proben = [{ x: e.clientX, y: e.clientY, t: e.timeStamp }];
    z.schwelle = e.pointerType === 'mouse' ? ZIEH_SCHWELLE.maus : ZIEH_SCHWELLE.finger;
    z.klickSperre = z.modus !== 'ruht';
    setzeModus('bereit');
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ältere Browser ohne Zeigerfang: Das Ziehen endet am Knopfrand.
    }
  };

  const zeigerBewegt = (e: PointerEvent<HTMLAnchorElement>) => {
    const z = zustand.current;
    if (z.modus !== 'bereit' && z.modus !== 'gezogen') return;
    if (z.modus === 'bereit') {
      if (Math.hypot(e.clientX - z.start.x, e.clientY - z.start.y) < z.schwelle) return;
      setzeModus('gezogen');
      z.lage.quetsch = 0;
    }
    const lage = imRahmen(e.clientX - z.griff.x, e.clientY - z.griff.y, z.rahmen);
    z.koerper = { x: lage.x, y: lage.y, vx: 0, vy: 0 };
    z.lage.dx = lage.x - z.anker.x;
    z.lage.dy = lage.y - z.anker.y;
    z.proben.push({ x: e.clientX, y: e.clientY, t: e.timeStamp });
    if (z.proben.length > 8) z.proben.shift();
    zeichnen();
  };

  const zeigerOben = (e: PointerEvent<HTMLAnchorElement>) => {
    const z = zustand.current;
    if (z.modus === 'bereit') {
      // Antippen: Der Klick öffnet WhatsApp (außer er hat den Knopf im Flug gefangen).
      if (z.lage.dx || z.lage.dy) einrasten();
      else setzeModus('ruht');
      return;
    }
    if (z.modus !== 'gezogen') return;
    z.klickSperre = true;
    z.proben.push({ x: e.clientX, y: e.clientY, t: e.timeStamp });
    const v = wurfTempo(z.proben);
    z.koerper = { ...z.koerper, vx: v.vx, vy: v.vy };
    fliegen();
  };

  const zeigerAbbruch = () => {
    const z = zustand.current;
    if (z.modus === 'gezogen') {
      z.klickSperre = true;
      fliegen();
    } else if (z.modus === 'bereit') {
      setzeModus('ruht');
    }
  };

  return (
    <a
      ref={knopf}
      href={href}
      target="_blank"
      rel="noopener noreferrer nofollow"
      aria-label="Nachricht per WhatsApp senden (öffnet WhatsApp)"
      draggable={false}
      data-schwebend="whatsapp"
      data-wurf="ruht"
      data-nicht-drucken
      onDragStart={(e) => e.preventDefault()}
      onPointerDown={zeigerUnten}
      onPointerMove={zeigerBewegt}
      onPointerUp={zeigerOben}
      onPointerCancel={zeigerAbbruch}
      onClick={(e) => {
        // Nach einem Wurf schluckt die Sperre den Klick des Zeigers, nie den der Tastatur (detail 0).
        if (zustand.current.klickSperre && e.detail !== 0) e.preventDefault();
        zustand.current.klickSperre = false;
      }}
      className={cn(
        'sm24-schwebend sm24-whatsapp inline-flex h-[3.25rem] w-[3.25rem] items-center justify-center rounded-full bg-whatsapp text-white shadow-overlay',
        verborgen && 'invisible opacity-0',
      )}
    >
      {/* WhatsApp-Grün (Fremdmarke) als Fläche, Zeichen weiß: auf jedem Grund erkennbar. */}
      <WhatsAppZeichen className="pointer-events-none h-7 w-7" />
    </a>
  );
}
