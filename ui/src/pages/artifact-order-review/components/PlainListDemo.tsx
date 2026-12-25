import { DemoArtifacts } from '../lib/demoArtifacts';
import { DemoClock } from '../lib/demoClock';
import { ArtifactItem } from './ArtifactItem';
import { DemoPanel } from './DemoPanel';

// Option A: one list, the newest first, each artifact with its day and time.
export function PlainListDemo() {
  const demo = DemoArtifacts.useDemoArtifacts();

  return (
    <DemoPanel demo={demo}>
      <ul className="flex flex-col gap-2 px-4">
        {demo.newestFirst.map((artifact) => (
          <li key={artifact.id}>
            <ArtifactItem
              artifact={artifact}
              time={DemoClock.dayAndTime(artifact.createdAt)}
              edited={artifact.editedAt === undefined ? undefined : DemoClock.dayAndTime(artifact.editedAt)}
            />
          </li>
        ))}
      </ul>
    </DemoPanel>
  );
}
