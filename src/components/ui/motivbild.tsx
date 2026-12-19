import Image from 'next/image';

import { motiveDerSeite, motivZuAnker, type MotivEintrag } from '@/bilder/motive';
import { JsonLd } from '@/components/seo/json-ld';
import { motivSchema } from '@/lib/seo/motiv-schema';
import { cn } from '@/lib/cn';

/*
 * Motivbild (A-186): ein mit KI erstelltes Symbolbild im Text einer Seite, immer mit Unterschrift und der Zeile
 * „Symbolbild“ (R7), dazu sein ImageObject direkt daneben (R8: Strukturdaten nur für Sichtbares). Nur auf dem Server
 * verwenden: Die Motivliste bleibt wie das Bildregister aus dem Browser-Bündel (A-160).
 *
 * `breit`: in der Lesespalte, höchstens 32 rem, damit ein Symbolbild den Text begleitet und nicht den Bildschirm
 * füllt. `seitlich`: schmal neben einem Eintrag (Lexikon, Normen); am Telefon unter dem Text, höchstens 20 rem breit. `kachel`: eine Zelle der Motivreihe (drei oder vier nebeneinander).
 */

type Groesse = 'breit' | 'seitlich' | 'kachel';

const SIZES: Record<Groesse, string> = {
  breit: '(min-width: 640px) 512px, calc(100vw - 2rem)',
  seitlich: '(min-width: 768px) 224px, (min-width: 360px) 320px, calc(100vw - 2rem)',
  kachel: '(min-width: 1280px) 392px, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, calc(100vw - 2rem)',
};

const BREITE: Record<Groesse, string> = {
  breit: 'max-w-lg',
  seitlich: 'max-w-xs md:max-w-none',
  kachel: 'min-w-0',
};

export function Motivbild({ motiv, groesse = 'breit', className }: { motiv: MotivEintrag; groesse?: Groesse; className?: string }) {
  const unschaerfe = typeof motiv.datei === 'object' && Boolean(motiv.datei.blurDataURL);
  return (
    <figure className={cn(BREITE[groesse], className)} data-motiv={motiv.id}>
      <Image
        src={motiv.datei}
        alt={motiv.alt}
        sizes={SIZES[groesse]}
        placeholder={unschaerfe ? 'blur' : 'empty'}
        className="h-auto w-full rounded-bild bg-surface-muted"
      />
      <figcaption className="mt-2 text-caption text-foreground-muted">
        {motiv.unterschrift.replace(/\.$/, '')}
        {/* geschütztes Leerzeichen statt nowrap: „· Symbolbild“ bricht nie auseinander (A-068: kein nowrap im Text) */}
        {' ·\u00a0Symbolbild'}
      </figcaption>
      <JsonLd data={motivSchema(motiv)} />
    </figure>
  );
}

/** Das `index`-te Motiv im Text einer Seite oder nichts. */
export function SeitenMotiv({ seite, index = 0, className }: { seite: string; index?: number; className?: string }) {
  const motiv = motiveDerSeite(seite)[index];
  return motiv ? <Motivbild motiv={motiv} className={className} /> : null;
}

/** Das Motiv eines Eintrags (Lexikonbegriff, Norm, Schließsystem, Baustein) oder nichts. */
export function EintragsMotiv({ seite, anker, groesse = 'seitlich', className }: { seite: string; anker: string; groesse?: Groesse; className?: string }) {
  const motiv = motivZuAnker(seite, anker);
  return motiv ? <Motivbild motiv={motiv} groesse={groesse} className={className} /> : null;
}

/** Die Motive mehrerer Einträge als Reihe, etwa der Schließsysteme; fehlende Motive rücken zusammen. */
export function MotivReihe({ seite, anker, className }: { seite: string; anker: readonly string[]; className?: string }) {
  const motive = anker.flatMap((eintrag) => motivZuAnker(seite, eintrag) ?? []);
  if (motive.length === 0) return null;
  return (
    <div className={cn('grid gap-x-6 gap-y-8 sm:grid-cols-2', motive.length >= 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3', className)}>
      {motive.map((motiv) => (
        <Motivbild key={motiv.id} motiv={motiv} groesse="kachel" />
      ))}
    </div>
  );
}
