import type { ReactNode } from 'react';

import { AreaScope } from '@/components/visual/area-scope';

/** Akzentfarbe wie bei den gleichschließenden Zylindern, für die Übersicht und beide Wege (B28-MAGTEC-01). */
export default function AbusMagtecLayout({ children }: { children: ReactNode }) {
  return <AreaScope area="gleichschliessende-zylinder">{children}</AreaScope>;
}
