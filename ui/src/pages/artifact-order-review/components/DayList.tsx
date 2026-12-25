import type { DemoArtifact } from '../lib/demoArtifact';
import { DemoArtifacts } from '../lib/demoArtifacts';
import { DemoClock } from '../lib/demoClock';
import { ArtifactItem } from './ArtifactItem';

// Artifacts, the newest first (artifacts), under a heading for each day, which stays at
// the top while its day scrolls by. Each shows its time alone, as the heading has its day.
interface DayListProps {
  artifacts: DemoArtifact[];
}

export function DayList({ artifacts }: DayListProps) {
  return (
    <div className="flex flex-col gap-4">
      {DemoArtifacts.byDay(artifacts).map((day) => (
        <section key={day.heading} className="flex flex-col gap-1">
          <h5 className="sticky top-0 z-10 bg-background px-4 py-1 text-small font-medium text-muted-foreground">{day.heading}</h5>
          <ul className="flex flex-col gap-2 px-4">
            {day.artifacts.map((artifact) => (
              <li key={artifact.id}>
                <ArtifactItem
                  artifact={artifact}
                  time={DemoClock.time(artifact.createdAt)}
                  edited={artifact.editedAt === undefined ? undefined : DemoClock.dayAndTime(artifact.editedAt)}
                />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
