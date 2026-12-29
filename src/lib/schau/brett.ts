import { luftzug, pendle, stoss, type Pendel } from './pendel';

/**
 * Motor hinter `BrettSchwung` (B-48): hängt alles mit `data-pendel` an seinen Haken und meldet zurück, wie man es wieder
 * still hängt. Eigenes Modul, damit der Code erst lädt, wenn das Brett in die Nähe kommt (A-201).
 */
export function haengeAuf(flaeche: HTMLElement): () => void {
  const dinge = [...flaeche.querySelectorAll<HTMLElement>('[data-pendel]')];
  const pendel: Pendel[] = dinge.map(() => ({ winkel: 0, tempo: 0 }));
  let bild = 0;
  let zuletzt = 0;
  const laufe = (jetzt: number) => {
    const dt = Math.min(0.032, zuletzt ? (jetzt - zuletzt) / 1000 : 0.016);
    zuletzt = jetzt;
    let weiter = false;
    pendel.forEach((p, i) => {
      if (pendle(p, dt)) weiter = true;
      dinge[i].style.transform = p.winkel ? `rotate(${p.winkel.toFixed(2)}deg)` : '';
    });
    bild = weiter ? requestAnimationFrame(laufe) : 0;
    if (!weiter) zuletzt = 0;
  };
  const wecke = () => {
    bild ||= requestAnimationFrame(laufe);
  };

  const anschwingen = () => {
    const { left, width } = flaeche.getBoundingClientRect();
    pendel.forEach((p, i) => {
      const r = dinge[i].getBoundingClientRect();
      luftzug(p, ((r.left + r.width / 2 - left) / width) * 2 - 1, i % 2 === 0);
    });
    wecke();
  };

  let letzterZeiger: { x: number; zeit: number } | null = null;
  const zeigt = (e: PointerEvent) => {
    const vorher = letzterZeiger;
    letzterZeiger = { x: e.clientX, zeit: e.timeStamp };
    const ziel = (e.target as Element).closest<HTMLElement>('[data-haengt]');
    if (!vorher || !ziel || e.timeStamp <= vorher.zeit) return;
    const i = dinge.findIndex((d) => ziel.contains(d));
    if (i < 0) return;
    stoss(pendel[i], (e.clientX - vorher.x) / (e.timeStamp - vorher.zeit) / 4);
    wecke();
  };
  let hoehe = window.scrollY;
  const blaettert = () => {
    const weg = window.scrollY - hoehe;
    hoehe = window.scrollY;
    if (Math.abs(weg) < 2) return;
    pendel.forEach((p, i) => stoss(p, (weg / 90) * (i % 2 ? 1 : -1) * 0.5));
    wecke();
  };
  // Nur solange das Brett im Bild ist; sonst hängt alles still und kostet beim Blättern nichts (A-200).
  let begruesst = false;
  const sicht = new IntersectionObserver(
    ([e]) => {
      window.removeEventListener('scroll', blaettert);
      if (e.isIntersecting) {
        hoehe = window.scrollY;
        window.addEventListener('scroll', blaettert, { passive: true });
        if (!begruesst && e.intersectionRatio >= 0.4) {
          begruesst = true;
          anschwingen();
        }
        return;
      }
      cancelAnimationFrame(bild);
      bild = zuletzt = 0;
      pendel.forEach((p, i) => {
        p.winkel = p.tempo = 0;
        dinge[i].style.transform = '';
      });
    },
    { threshold: [0, 0.4] },
  );
  sicht.observe(flaeche);
  const fokus = (e: FocusEvent) => {
    const ziel = (e.target as Element).closest<HTMLElement>('[data-haengt]');
    const i = dinge.findIndex((d) => ziel?.contains(d));
    if (i < 0 || !(e.target as Element).matches(':focus-visible')) return;
    stoss(pendel[i], 0.7);
    wecke();
  };
  flaeche.addEventListener('pointermove', zeigt);
  flaeche.addEventListener('focusin', fokus);
  return () => {
    cancelAnimationFrame(bild);
    sicht.disconnect();
    flaeche.removeEventListener('pointermove', zeigt);
    flaeche.removeEventListener('focusin', fokus);
    window.removeEventListener('scroll', blaettert);
    dinge.forEach((d) => (d.style.transform = ''));
  };
}
