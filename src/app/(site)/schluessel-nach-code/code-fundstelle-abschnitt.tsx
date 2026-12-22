import { BRIEFKASTEN_FUNDSTELLE } from '@/lib/codelinie-texte';
import { FUNDSTELLE_ALLGEMEIN } from '@/lib/codelinie-weg';
import { Section, SectionHeading } from '@/components/layout/section';
import { BriefkastenHinweis } from '@/components/recht/briefkasten-hinweis';
import { CodeFundstelleInteraktiv, type Fundort } from '@/components/visual/interaktiv/code-fundstelle-interaktiv';

/** Je Zeichnung ein Satz aus dem Ratgeber „schluesselcode-finden“ (content/guides.json). */
const FUNDORTE: Record<Fundort, string> = {
  schluesselkopf: 'Viele Schlüssel tragen den Code auf dem Kopf oder am Schaft.',
  sicherungskarte: 'Bei Schließanlagen und geschützten Systemen steht die Nummer auf der Sicherungskarte.',
  zylinderstirn: 'Bei Spind- und Briefkastenschlössern steht der Code häufig auf der Vorderseite des Schlosses oder rund um das Schlüsselloch.',
};

/**
 * „Wo steht der Code?“ auf der Übersicht (REQ-20): Zeichnung mit markierter Fundstelle, daneben der Satz zu
 * Briefkästen und der Haftungshinweis dazu (REQ-21). Ein Foto mit markierter Stelle ersetzt die Zeichnung später.
 */
export function CodeFundstelleAbschnitt({ tone }: { tone?: 'default' | 'muted' }) {
  return (
    <Section id="fundstelle" tone={tone} tight labelledBy="fundstelle-titel">
      <SectionHeading id="fundstelle-titel" title="Wo steht der Code?" lead={FUNDSTELLE_ALLGEMEIN} />
      <div className="mt-8 grid gap-8 lg:grid-cols-2 lg:items-start lg:gap-gutter">
        <CodeFundstelleInteraktiv texte={FUNDORTE} className="min-w-0" />
        <div className="min-w-0 max-w-measure space-y-4">
          <p className="text-body font-semibold text-foreground">{BRIEFKASTEN_FUNDSTELLE}</p>
          <BriefkastenHinweis id="briefkasten-hinweis" />
        </div>
      </div>
    </Section>
  );
}
