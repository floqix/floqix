import type { ReactNode } from 'react';
import type { Condition } from '../lib/demoHealth';
import type { DemoHostRun } from '../lib/demoHostRun';
import { DemoHosts } from '../lib/demoHosts';
import { ConditionChips } from './ConditionChips';

// What a demo is drawn in: a frame that stands for the app's centre panel (children), 640px
// tall, over it what to try (hint), and under it, what's wrong on build-box (run,
// ConditionChips) and what a button would have done outside a review (note). A screen reader
// hears how build-box is each time that changes.
interface DemoFrameProps {
  hint: string;
  run: DemoHostRun;
  note: string;
  onPick: (condition: Condition) => void;
  children: ReactNode;
}

export function DemoFrame({ hint, run, note, onPick, children }: DemoFrameProps) {
  const troubled = run.hosts().find((host) => host.key === DemoHosts.TROUBLED);
  const health = troubled && run.healthOf(troubled);

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <p className="text-small text-muted-foreground">{hint}</p>
      <div className="relative h-[640px] overflow-hidden rounded-lg border border-border bg-background">{children}</div>
      <ConditionChips name={DemoHosts.TROUBLED} condition={run.condition()} onPick={onPick} />
      <p aria-live="polite" className="min-h-4 text-small text-muted-foreground">
        {note}
      </p>
      <p role="status" className="sr-only">
        {health && [`${DemoHosts.TROUBLED} is ${health.status()}`, ...health.failed().map((check) => check.problem)].join('. ')}
      </p>
    </div>
  );
}
