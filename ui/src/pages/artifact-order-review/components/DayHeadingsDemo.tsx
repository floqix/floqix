import { DemoArtifacts } from '../lib/demoArtifacts';
import { DayList } from './DayList';
import { DemoPanel } from './DemoPanel';

// Option B: the newest first, under a heading for each day.
export function DayHeadingsDemo() {
  const demo = DemoArtifacts.useDemoArtifacts();

  return (
    <DemoPanel demo={demo}>
      <DayList artifacts={demo.newestFirst} />
    </DemoPanel>
  );
}
