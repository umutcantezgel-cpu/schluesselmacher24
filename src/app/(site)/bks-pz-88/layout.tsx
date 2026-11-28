import type { ReactNode } from 'react';

import { AreaScope } from '@/components/visual/area-scope';

/** Akzentfarbe wie bei den gleichschließenden Zylindern, für die Übersicht und beide Bestellwege. */
export default function BksPz88Layout({ children }: { children: ReactNode }) {
  return <AreaScope area="gleichschliessende-zylinder">{children}</AreaScope>;
}
