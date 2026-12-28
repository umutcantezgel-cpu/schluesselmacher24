import type { FolgenName, SchauFormat } from './folgen';
import MASSE from './spulen.json';

/**
 * Filme an der Hand aus dem eigenen Rechenfaden (A-200): `public/schau/spule-1/spule.js` lädt, dekodiert und malt, hier
 * gehen nur die Stelle und die Nähe zum Bildschirm hinein. Ein Faden bedient alle Filme der Seite. Fehlt dem Browser
 * etwas dafür oder scheitert der Film, meldet `aufAus` es, und die Einzelbilder (`film.ts`) übernehmen.
 */
const ORDNER = '/schau/spule-1';

/** Laden ab anderthalb Bildschirmhöhen vorher: Der Film steht bereit, bevor die Bühne kommt. */
const VORLAUF = '150% 0px';

export interface Hand {
  /** Stelle im Film: 0 am Anfang, 1 am Ende. */
  zeige(wo: number): void;
  ende(): void;
}

export interface SpulenWunsch {
  folge: FolgenName;
  format: SchauFormat;
  /** Freigestellt: Die Datei trägt unter der Farbe die Deckung. */
  frei: boolean;
  /** Dem Finger weich nachlaufen; sonst gilt jede Stelle sofort. */
  weich: boolean;
  wo: number;
  aufErstesBild(): void;
  aufAus(): void;
}

interface Meldung {
  id: number;
  was: 'bild' | 'aus';
}

let faden: Worker | null = null;
let zaehler = 0;
const hoerer = new Map<number, (was: Meldung['was']) => void>();

/** Kann der Browser Filme im eigenen Rechenfaden dekodieren und dort malen? */
export function spuleMoeglich(folge: FolgenName, format: SchauFormat): boolean {
  return (
    `${folge}-${format}` in MASSE &&
    typeof Worker === 'function' &&
    typeof VideoDecoder === 'function' &&
    typeof OffscreenCanvas === 'function' &&
    'transferControlToOffscreen' in HTMLCanvasElement.prototype
  );
}

function holeFaden(): Worker {
  if (faden) return faden;
  faden = new Worker('/schau/spule-1/spule.js');
  faden.onmessage = ({ data }: MessageEvent<Meldung>) => hoerer.get(data.id)?.(data.was);
  // Lädt der Faden selbst nicht, springen alle Filme auf die Einzelbilder um.
  faden.onerror = () => [...hoerer.values()].forEach((melde) => melde('aus'));
  return faden;
}

export function spule(leinwand: HTMLCanvasElement, { folge, format, frei, weich, wo, aufErstesBild, aufAus }: SpulenWunsch): Hand {
  const id = ++zaehler;
  const name = `${folge}-${format}`;
  const [breite, hoehe] = MASSE[name as keyof typeof MASSE];
  const arbeiter = holeFaden();
  hoerer.set(id, (was) => (was === 'bild' ? aufErstesBild() : aufAus()));
  const flaeche = leinwand.transferControlToOffscreen();
  const arten = [
    { name: 'av1', codec: 'av01.0.12M.08', breite, hoehe },
    { name: 'h264', codec: 'avc1.64002A', breite, hoehe },
  ];
  arbeiter.postMessage({ id, leinwand: flaeche, adresse: `${ORDNER}/${name}`, arten, frei, weich, wo }, [flaeche]);
  const sicht = new IntersectionObserver((e) => arbeiter.postMessage({ id, nah: e.some((x) => x.isIntersecting) }), { rootMargin: VORLAUF });
  sicht.observe(leinwand);
  let zuletzt = wo;
  return {
    zeige(neu) {
      if (neu === zuletzt) return;
      zuletzt = neu;
      arbeiter.postMessage({ id, wo: neu });
    },
    ende() {
      sicht.disconnect();
      hoerer.delete(id);
      arbeiter.postMessage({ id, ende: true });
      if (hoerer.size || faden !== arbeiter) return;
      arbeiter.terminate();
      faden = null;
    },
  };
}
