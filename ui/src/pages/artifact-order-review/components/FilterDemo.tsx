import { useState } from 'react';
import { DemoArtifacts } from '../lib/demoArtifacts';
import { DayList } from './DayList';
import { DemoPanel } from './DemoPanel';
import { KindFilter, type Kind } from './KindFilter';

// Option D: option B's list, with a filter that leaves one kind in it.
export function FilterDemo() {
  const demo = DemoArtifacts.useDemoArtifacts();
  const [chosen, setChosen] = useState<Kind>('all');
  const artifacts = demo.newestFirst.filter(({ kind }) => chosen === 'all' || kind === chosen);

  function choose(kind: Kind) {
    setChosen(kind);
  }

  return (
    <DemoPanel demo={demo} toolbar={<KindFilter artifacts={demo.newestFirst} chosen={chosen} onChoose={choose} />}>
      <DayList artifacts={artifacts} />
    </DemoPanel>
  );
}
