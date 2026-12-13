import { Berater } from '@/components/berater/berater';
import { getSettings } from '@/lib/data';
import { defaults } from '@/lib/data/defaults';
import { erreichbarkeit } from '@/lib/erreichbarkeit';

/*
 * KI-Berater in der Seitenleiste (A-166): derselbe Berater wie auf /ki-berater, eingebettet in jede Seite. Hier gilt
 * die Sicherheitsrichtlinie des Beraters (next.config.ts: WebAssembly und Modell-Download erst nach Einwilligung);
 * die einbettende Seite behält ihre strenge. Erklärung und Datenschutzangaben stehen wie dort im KI-Feld.
 */
export default async function BeraterFensterPage() {
  const settings = await getSettings().catch(() => defaults.settings());
  const angabe = erreichbarkeit(settings);
  return (
    <main className="p-4">
      <Berater eingebettet wortlaut={[angabe.kernaussage, ...angabe.zeilen]} />
    </main>
  );
}
