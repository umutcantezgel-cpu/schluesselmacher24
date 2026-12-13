import Link from 'next/link';

import type { CodeLine } from '@/lib/types';
import { codeFundstellen, fundstellenBild, nachweisSaetze } from '@/lib/codelinie-weg';
import type { CodelinienKontext } from '@/lib/codelinie-texte';
import { Section, SectionHeading } from '@/components/layout/section';
import { ImagePlaceholder } from '@/components/ui/image-placeholder';
import { GlyphOrt } from '@/components/visual/glyphen/ort';
import { GlyphSchild } from '@/components/visual/glyphen/schild';
import { RATGEBER_FUNDSTELLE } from './shop-daten';

/*
 * Herstellerseite, Teil „Vor der Bestellung“ (M3-T04): wo der Code steht und welcher Nachweis gilt (R13).
 * Zwei Textspalten mit Glyphe am Kopf, keine Kartenreihe; die Sätze kommen aus Linien und Ratgeber.
 */
export function HerstellerWeg({
  name,
  lines,
  kontext,
}: {
  name: string;
  lines: CodeLine[];
  kontext: CodelinienKontext;
}) {
  const fundstellen = codeFundstellen(lines, kontext);
  const bild = fundstellenBild(lines);
  const nachweis = nachweisSaetze(lines);
  return (
    <Section tone="muted" tight labelledBy="vor-der-bestellung">
      <SectionHeading id="vor-der-bestellung" title={`Vor der Bestellung bei ${name}`} />
      <div className="mt-8 grid gap-10 md:grid-cols-2 md:gap-gutter">
        <div>
          <h3 className="flex items-center gap-2 text-body font-semibold text-foreground">
            <GlyphOrt size={20} className="shrink-0 text-accent" aria-hidden="true" />
            Wo steht der Code?
          </h3>
          <div className="prose-sm24 mt-3">
            {fundstellen.map((satz) => (
              <p key={satz}>{satz}</p>
            ))}
            {kontext.ratgeber && (
              <p>
                <Link href={`/ratgeber/${RATGEBER_FUNDSTELLE}`} prefetch={false}>
                  Der Ratgeber zeigt die üblichen Fundstellen.
                </Link>
              </p>
            )}
          </div>
          {bild && (
            <figure className="m-0 mt-6 sm:max-w-sm">
              <ImagePlaceholder slot={bild} />
            </figure>
          )}
        </div>
        <div>
          <h3 className="flex items-center gap-2 text-body font-semibold text-foreground">
            <GlyphSchild size={20} className="shrink-0 text-accent" aria-hidden="true" />
            Nachweis der Berechtigung
          </h3>
          <div className="prose-sm24 mt-3">
            <p>{nachweis.join(' ')}</p>
            <p>
              Ohne Code ist <Link href="/schluessel-nach-vorlage" prefetch={false}>Schlüssel nach Vorlage</Link> der passende Weg.
            </p>
          </div>
        </div>
      </div>
    </Section>
  );
}
