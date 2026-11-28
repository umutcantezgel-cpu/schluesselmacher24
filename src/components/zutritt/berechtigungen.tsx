import { cn } from '@/lib/cn';
import { GlyphHaken } from '@/components/visual/glyphen/haken';

/*
 * Einfaches Berechtigungsschema „Wer darf wohin?“ (Paket B28-OBJEKT-02): Gruppen in den Zeilen, Türen in den
 * Spalten. Ab 768 px als Tabelle, darunter dieselben Angaben als Liste je Gruppe (wie die Entscheidungshilfe auf
 * der Hauptseite). Ein Beispiel zum Verstehen, keine Zusage für ein bestimmtes System.
 */

export interface BerechtigungsGruppe {
  name: string;
  /** Türen aus `tueren`, die diese Gruppe öffnet. */
  tueren: readonly string[];
  /** Kurzer Zusatz, etwa „zeitlich begrenzt, je nach System“. */
  zusatz?: string;
}

export interface BerechtigungsSchema {
  tueren: readonly string[];
  gruppen: readonly BerechtigungsGruppe[];
}

export function BerechtigungsTabelle({
  schema,
  beschriftung,
  className,
}: {
  schema: BerechtigungsSchema;
  /** Beschriftung der Tabelle für Hilfsmittel. */
  beschriftung: string;
  className?: string;
}) {
  const { tueren, gruppen } = schema;
  return (
    <div className={className}>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full border-collapse text-left">
          <caption className="sr-only">{beschriftung}</caption>
          <thead>
            <tr className="border-b border-border-strong">
              <th scope="col" className="py-2.5 pr-4 font-mono text-caption uppercase tracking-label text-foreground-muted">
                Wer
              </th>
              {tueren.map((tuer) => (
                <th key={tuer} scope="col" className="px-2 py-2.5 text-center text-small font-semibold text-foreground">
                  {tuer}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {gruppen.map((gruppe) => (
              <tr key={gruppe.name} className="border-b border-border align-middle">
                <th scope="row" className="py-3 pr-4 text-small font-semibold text-foreground">
                  {gruppe.name}
                  {gruppe.zusatz && <span className="block font-normal text-foreground-muted">{gruppe.zusatz}</span>}
                </th>
                {tueren.map((tuer) => {
                  const darf = gruppe.tueren.includes(tuer);
                  return (
                    <td key={tuer} className={cn('px-2 py-3 text-center', darf ? 'text-primary' : 'text-foreground-muted')}>
                      {darf ? (
                        <>
                          <GlyphHaken size={18} className="mx-auto" />
                          <span className="sr-only">ja</span>
                        </>
                      ) : (
                        <>
                          <span aria-hidden>·</span>
                          <span className="sr-only">nein</span>
                        </>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <dl className="border-t border-border md:hidden">
        {gruppen.map((gruppe) => (
          <div key={gruppe.name} className="border-b border-border py-4">
            <dt className="text-body font-semibold text-foreground">
              {gruppe.name}
              {gruppe.zusatz && <span className="block text-small font-normal text-foreground-muted">{gruppe.zusatz}</span>}
            </dt>
            <dd className="mt-1 text-small text-foreground-muted">{gruppe.tueren.join(', ')}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
