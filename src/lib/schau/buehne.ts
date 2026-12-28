import { film } from './film';
import { bildAdresse, FOLGEN, SCHAU_QUER, type Folge, type FolgenName, type SchauFormat } from './folgen';
import { spule, spuleMoeglich, type Hand } from './spule';

export interface BuehnenWunsch {
  folge: FolgenName;
  /** Der Hand weich nachlaufen; sonst gilt jede Stelle sofort. */
  weich: boolean;
  wo: number;
  /** Klassen der Leinwand; sie beginnt unsichtbar, weil eine deckende Leinwand bis zum ersten Bild schwarz ist. */
  klassen: string;
  /** Steht ein Bild auf der Leinwand (sonst zeigt die Seite das Standbild)? */
  aufLauf(laeuft: boolean): void;
}

/**
 * Setzt den Film einer Folge in sein Feld (A-200): aus dem eigenen Rechenfaden, sonst aus Einzelbildern, und beim Drehen
 * des Geräts im anderen Ausschnitt. Jeder Lauf bekommt seine eigene Leinwand: Einmal an den Rechenfaden gegeben, kommt
 * sie nicht zurück.
 */
export function setzeFilm(feld: HTMLElement, { folge, weich, wo, klassen, aufLauf }: BuehnenWunsch): Hand {
  const angaben: Folge = FOLGEN[folge];
  const { frei = false } = angaben;
  const breit = window.matchMedia(SCHAU_QUER);
  let leinwand: HTMLCanvasElement;
  let spieler: Hand | null = null;
  let stelle = wo;

  const halt = () => {
    spieler?.ende();
    spieler = null;
    leinwand?.remove();
    aufLauf(false);
  };
  const starte = (einzelbilder: boolean) => {
    halt();
    const format: SchauFormat = breit.matches || !angaben.hoch ? 'quer' : 'hoch';
    const neu = document.createElement('canvas');
    neu.className = `${klassen} opacity-0`;
    feld.append(neu);
    leinwand = neu;
    const aufErstesBild = () => {
      neu.classList.remove('opacity-0');
      aufLauf(true);
    };
    spieler =
      !einzelbilder && spuleMoeglich(folge, format)
        ? spule(neu, { folge, format, frei, weich, wo: stelle, aufErstesBild, aufAus: () => starte(true) })
        : film(neu, {
            anzahl: (angaben[format] ?? angaben.quer)[0],
            frei,
            weich,
            hole: (i) =>
              fetch(bildAdresse(folge, format, i)).then((r) => {
                if (!r.ok) throw new Error(String(r.status));
                return r.blob();
              }),
            aufErstesBild,
          });
    spieler?.zeige(stelle);
  };
  const neuesFormat = () => starte(false);
  starte(false);
  breit.addEventListener('change', neuesFormat);
  return {
    zeige(neu) {
      stelle = neu;
      spieler?.zeige(neu);
    },
    ende() {
      breit.removeEventListener('change', neuesFormat);
      halt();
    },
  };
}
