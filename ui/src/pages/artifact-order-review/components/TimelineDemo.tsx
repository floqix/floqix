import { GitCommit, GitPullRequest, Layout } from '@mynaui/icons-react';
import { ArrivalGlow } from '@/components/common/ArrivalGlow';
import { DemoArtifacts } from '../lib/demoArtifacts';
import { DemoClock } from '../lib/demoClock';
import { DemoPanel } from './DemoPanel';

const ICONS = { preview: Layout, pull_request: GitPullRequest, commit: GitCommit };

// Option C: a compact timeline, the newest first, under a heading for each day. Every
// artifact is a row of the same height, with its kind's icon on a line that joins the day.
export function TimelineDemo() {
  const demo = DemoArtifacts.useDemoArtifacts();

  return (
    <DemoPanel demo={demo}>
      <div className="flex flex-col gap-4">
        {DemoArtifacts.byDay(demo.newestFirst).map((day) => (
          <section key={day.heading} className="flex flex-col gap-1 px-4">
            <h5 className="text-small font-medium text-muted-foreground">{day.heading}</h5>
            <ul className="flex flex-col">
              {day.artifacts.map((artifact, index) => {
                const Icon = ICONS[artifact.kind];
                const last = index === day.artifacts.length - 1;
                return (
                  <li key={artifact.id} className="relative flex h-12 gap-3 rounded-lg">
                    {artifact.arrived ? <ArrivalGlow /> : null}
                    <div className="flex w-6 shrink-0 flex-col items-center">
                      <span className="flex size-6 shrink-0 items-center justify-center rounded-full border border-border bg-card">
                        <Icon size={13} aria-hidden="true" className="text-muted-foreground" />
                      </span>
                      {last ? null : <span className="w-px flex-1 bg-timeline-line" />}
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col pt-0.5">
                      <p className="truncate text-control text-foreground">{artifact.title}</p>
                      <p className="truncate text-caption text-muted-foreground tabular-nums">
                        {artifact.detail}
                        {artifact.editedAt === undefined ? '' : ` · Edited ${DemoClock.dayAndTime(artifact.editedAt)}`}
                      </p>
                    </div>
                    <span className="shrink-0 pt-1 text-caption text-muted-foreground tabular-nums">{DemoClock.time(artifact.createdAt)}</span>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </DemoPanel>
  );
}
