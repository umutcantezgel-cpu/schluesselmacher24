/**
 * Film des Schlüsselschranks (A-198): gerechnet mit `_werkstatt/film/szenen3d/eingang.py`, verpackt mit
 * `packen_eingang.py`. Bis A-202 lief er beim Einstieg auf die Startseite, seit A-203 nur auf Knopfdruck. Der Spieler
 * (`public/schau/eingang-1/film.js`) läuft im eigenen Rechenfaden; die Leinwand liegt über der Seite, bis die Türen im
 * Film aufgehen. Der Ordner trägt seine Fassung: Die Dateien liegen dauerhaft im Zwischenspeicher (next.config.ts),
 * ein neuer Film braucht also einen neuen Ordner.
 */

/** Querformat ab diesem Seitenverhältnis, sonst Hochformat. */
export const FILM_QUER = '(min-aspect-ratio: 4/5)';

/** So lange darf der Film laden; danach meldet der Spieler „aus“. */
export const FILM_FRIST_MS = 15_000;

const ABBRUCH = ['pointerdown', 'keydown', 'wheel', 'touchstart'] as const;

export type SchrankStand = 'laeuft' | 'ende' | 'aus';

/**
 * Lädt den Film und spielt ihn einmal über der Seite. `melde` bekommt „laeuft“ mit dem ersten Bild, dann genau einmal
 * „ende“ (zu Ende gespielt oder mit einer Berührung beendet) oder „aus“ (Gerät kann es nicht, Laden gescheitert). Gibt
 * eine Funktion zurück, die alles sofort abräumt.
 */
export function spieleSchrank(melde: (stand: SchrankStand) => void): () => void {
  const leinwand = document.createElement('canvas');
  if (!('VideoDecoder' in window) || !('Worker' in window) || !leinwand.transferControlToOffscreen) {
    melde('aus');
    return () => undefined;
  }
  const spieler = new Worker('/schau/eingang-1/film.js');
  let vorbei = false;
  const raeumeAuf = () => {
    vorbei = true;
    clearTimeout(frist);
    spieler.terminate();
    leinwand.remove();
    for (const art of ABBRUCH) window.removeEventListener(art, beruehrt, true);
  };
  const schluss = (stand: SchrankStand) => {
    if (vorbei) return;
    raeumeAuf();
    melde(stand);
  };
  const beruehrt = () => schluss('ende');
  // Bleibt der Spieler stumm, endet das Warten trotzdem.
  const frist = window.setTimeout(() => schluss('aus'), FILM_FRIST_MS + 1000);

  spieler.onerror = () => schluss('aus');
  spieler.onmessage = ({ data }: MessageEvent<'bereit' | 'ende' | 'aus'>) => {
    if (vorbei) return;
    if (data !== 'bereit') return schluss(data);
    clearTimeout(frist);
    document.body.append(leinwand);
    for (const art of ABBRUCH) window.addEventListener(art, beruehrt, { capture: true, passive: true });
    spieler.postMessage('los');
    melde('laeuft');
  };

  leinwand.className = 'sm24-film-leinwand';
  leinwand.setAttribute('aria-hidden', 'true');
  const flaeche = leinwand.transferControlToOffscreen();
  spieler.postMessage({ leinwand: flaeche, format: window.matchMedia(FILM_QUER).matches ? 'quer' : 'hoch', frist: FILM_FRIST_MS }, [flaeche]);
  return () => {
    if (!vorbei) raeumeAuf();
  };
}
