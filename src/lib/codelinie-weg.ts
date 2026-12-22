import type { CodeLine, ImageSlot } from '@/lib/types';
import { codelinienKennung, verfuegbarkeitVon } from '@/lib/codelinie';
import { codelinienTexte, gruppeLieferbar, type CodelinienKontext } from '@/lib/codelinie-texte';

/*
 * Weg zum Schlüssel auf der Herstellerseite (M3-T04): wo der Code steht, welcher Nachweis gilt und welches Bild
 * die Fundstelle zeigt. Alles kommt aus den Linien und dem Ratgeber; nichts wird ergänzt (R4).
 */

/** Höchstens so viele Sätze zur Fundstelle; mehr wiederholen sich bei einem Hersteller meist. */
const FUNDSTELLEN_HOECHSTENS = 3;

/** Satz der Rubrikdaten, wenn weder Ratgeber noch Linie die Fundstelle nennen. */
export const FUNDSTELLE_ALLGEMEIN = 'Die Nummer steht auf dem Schlüssel oder am Schloss.';

/** Sätze zur Fundstelle aus Ratgeber und gepflegten Hinweisen der Linien, ohne Dopplung. */
export function codeFundstellen(lines: CodeLine[], kontext: CodelinienKontext): string[] {
  const saetze = lines.flatMap((line) => {
    const texte = codelinienTexte(line, kontext);
    return [texte.fundstelle, texte.codeHinweis];
  });
  const eindeutig = [...new Set(saetze.filter((satz): satz is string => Boolean(satz)))];
  return eindeutig.length ? eindeutig.slice(0, FUNDSTELLEN_HOECHSTENS) : [FUNDSTELLE_ALLGEMEIN];
}

/** Erstes gepflegtes Bild der Fundstelle unter den Linien. */
export function fundstellenBild(lines: CodeLine[]): ImageSlot | undefined {
  return lines.find((line) => line.codeLocationImage.bild?.url)?.codeLocationImage;
}

/**
 * Berechtigungsnachweis (R13) im Wortlaut der Bestell- und Anfragewege: beide Seiten der Sicherungskarte bei den
 * Linien, die sie verlangen (REQ-18); ohne Direktkauf die Bestätigung in der Anfrage.
 */
export function nachweisSaetze(lines: CodeLine[]): string[] {
  if (!gruppeLieferbar(lines)) {
    return [
      'In Ihrer Anfrage bestätigen Sie, dass Sie den Schlüssel nachmachen lassen dürfen.',
      'So schützen wir Ihr Schloss vor Unbefugten.',
    ];
  }
  const pflicht = lines
    .filter((line) => verfuegbarkeitVon(line) === 'lieferbar' && line.photoUpload === 'pflicht')
    .map((line) => codelinienKennung(line));
  const saetze = ['Wir fertigen nur nach dem Code, den Sie bei der Bestellung angeben.'];
  if (pflicht.length) {
    saetze.push(
      `Für ${pflicht.length === 1 ? pflicht[0] : `${pflicht.slice(0, -1).join(', ')} und ${pflicht.at(-1)}`} brauchen wir die Sicherungskarte von vorn und von hinten.`,
      'Die Karte zeigt, dass Sie diesen Schlüssel bestellen dürfen.',
    );
  } else {
    saetze.push('Bei geschütztem Profil laden Sie die Sicherungskarte von vorn und von hinten hoch. Sie zeigt, dass Sie den Schlüssel nachmachen lassen dürfen.');
  }
  return saetze;
}
