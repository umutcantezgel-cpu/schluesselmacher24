/**
 * Film aus Einzelbildern, der an der Hand hängt statt an der Uhr: am Blättern oder an einem Regler (A-197). Seit A-200
 * nur noch der Ersatz für Browser, die Filme nicht im eigenen Rechenfaden dekodieren (`spule.ts`).
 * Zuerst laden wenige Bilder quer durch den ganzen Film, dann die Lücken; er ist sofort bis zum Ende benutzbar und
 * wird mit der Zeit feiner. Heruntergeladen bleibt alles liegen, entpackt sind nur die Bilder rund um die Stelle, an
 * der man gerade ist. Ein fehlendes Bild hält den Film nicht auf: Dann steht dort das Nachbarbild.
 */
const STUFEN = [16, 8, 4, 2, 1] as const;

/** Wie grob die Stufe ist, in der Bild `i` drankommt. Das letzte Bild gehört zur ersten Stufe. */
const stufe = (i: number, anzahl: number) => (i === anzahl - 1 ? 0 : STUFEN.findIndex((s) => i % s === 0));

/** Nächstes zu ladendes Bild: an der Hand zuerst, sonst die gröbste Stufe. `-1`, wenn alles da oder unterwegs ist. */
export function alsNaechstes(anzahl: number, hand: number, hat: (i: number) => boolean): number {
  let wahl = -1;
  let wert = Infinity;
  for (let i = 0; i < anzahl; i++) {
    if (hat(i)) continue;
    const weit = Math.abs(i - hand);
    const w = weit < 2 ? weit : (1 + stufe(i, anzahl)) * anzahl + weit;
    if (w < wert) [wahl, wert] = [i, w];
  }
  return wahl;
}

/** Das nächstgelegene Bild, das schon da ist, sonst `-1`. */
export function naechstes(anzahl: number, i: number, hat: (i: number) => boolean): number {
  for (let d = 0; d < anzahl; d++) {
    if (i - d >= 0 && hat(i - d)) return i - d;
    if (i + d < anzahl && hat(i + d)) return i + d;
  }
  return -1;
}

export interface Film {
  /** Stelle im Film: 0 am Anfang, 1 am Ende. */
  zeige(wo: number): void;
  ende(): void;
}

export interface FilmWunsch {
  anzahl: number;
  hole(i: number): Promise<Blob>;
  /** Freigestellte Bilder: ganz ins Feld einpassen und vor jedem Bild leeren; sonst füllt das Bild das Feld. */
  frei?: boolean;
  /** So viele Bilder laden zugleich; mehr verstopft die Leitung für alles andere. */
  zugleich?: number;
  /** So viele Bilder links und rechts der Hand bleiben entpackt. */
  umkreis?: number;
  /** Dem Finger weich nachlaufen; sonst gilt jede Stelle sofort. */
  weich?: boolean;
  /** Beim ersten gemalten Bild: Das Standbild darunter darf gehen. */
  aufErstesBild?(): void;
}

/** Höchste Dichte der Leinwand: schärfer sieht man es nicht, kostet aber Speicher. */
const DICHTE = 1.5;

export function film(leinwand: HTMLCanvasElement, { anzahl, hole, frei = false, zugleich = 4, umkreis = 7, weich = false, aufErstesBild }: FilmWunsch): Film | null {
  const stift = leinwand.getContext('2d', { alpha: frei });
  if (!stift || typeof createImageBitmap !== 'function') return null;
  const pakete = new Map<number, Blob>();
  const offen = new Map<number, ImageBitmap>();
  const unterwegs = new Set<number>();
  const entpackt = new Set<number>();
  const kaputt = new Set<number>();
  let hand = 0;
  let soll = 0;
  let ist = 0;
  let gemalt = -1;
  let bild = 0;
  let laufen = 0;
  let nah = false;
  let vorbei = false;
  let erstes = true;

  const wecke = () => {
    bild ||= requestAnimationFrame(male);
  };

  const lade = () => {
    while (nah && !vorbei && laufen < zugleich) {
      const i = alsNaechstes(anzahl, hand, (k) => pakete.has(k) || unterwegs.has(k) || kaputt.has(k));
      if (i < 0) return;
      unterwegs.add(i);
      laufen++;
      hole(i)
        .then((b) => {
          pakete.set(i, b);
          wecke();
        })
        .catch(() => kaputt.add(i))
        .finally(() => {
          unterwegs.delete(i);
          laufen--;
          lade();
        });
    }
  };

  const entpacke = (i: number) => {
    const paket = pakete.get(i);
    if (!paket || offen.has(i) || entpackt.has(i)) return;
    entpackt.add(i);
    createImageBitmap(paket)
      .then((b) => {
        if (vorbei || !nah || Math.abs(i - hand) > umkreis * 2) return b.close();
        offen.set(i, b);
        wecke();
      })
      .catch(() => {
        pakete.delete(i);
        kaputt.add(i);
      })
      .finally(() => entpackt.delete(i));
  };

  const gibZurueck = (weiterAls: number) => {
    for (const [i, b] of offen) {
      if (Math.abs(i - hand) <= weiterAls || i === gemalt) continue;
      b.close();
      offen.delete(i);
    }
  };

  function male() {
    bild = 0;
    if (vorbei || !nah) return;
    ist = weich && Math.abs(soll - ist) > 0.0015 ? ist + (soll - ist) * 0.22 : soll;
    hand = Math.round(ist * (anzahl - 1));
    if (ist !== soll) wecke();
    entpacke(naechstes(anzahl, hand, (i) => pakete.has(i)));
    for (let d = 1; d <= umkreis; d++) for (const i of [hand + d, hand - d]) if (pakete.has(i)) entpacke(i);
    const i = naechstes(anzahl, hand, (k) => offen.has(k));
    if (i < 0 || i === gemalt) return;
    const b = offen.get(i)!;
    const { width: w, height: h } = leinwand;
    const mal = (frei ? Math.min : Math.max)(w / b.width, h / b.height);
    if (frei) stift!.clearRect(0, 0, w, h);
    stift!.drawImage(b, (w - b.width * mal) / 2, (h - b.height * mal) / 2, b.width * mal, b.height * mal);
    gemalt = i;
    if (erstes) {
      erstes = false;
      aufErstesBild?.();
    }
    gibZurueck(umkreis * 2);
  }

  const mass = new ResizeObserver(() => {
    const dichte = Math.min(window.devicePixelRatio || 1, DICHTE);
    leinwand.width = Math.round(leinwand.offsetWidth * dichte);
    leinwand.height = Math.round(leinwand.offsetHeight * dichte);
    gemalt = -1;
    wecke();
  });
  mass.observe(leinwand);

  // Laden erst eine Bildschirmhöhe vorher; weit weg geht alles Entpackte zurück.
  const sicht = new IntersectionObserver(
    (eintraege) => {
      nah = eintraege.some((e) => e.isIntersecting);
      if (!nah) return gibZurueck(-1);
      lade();
      wecke();
    },
    { rootMargin: '100% 0px' },
  );
  sicht.observe(leinwand);

  return {
    zeige(wo) {
      soll = Math.min(1, Math.max(0, wo));
      wecke();
    },
    ende() {
      vorbei = true;
      cancelAnimationFrame(bild);
      mass.disconnect();
      sicht.disconnect();
      for (const b of offen.values()) b.close();
      offen.clear();
      pakete.clear();
    },
  };
}
