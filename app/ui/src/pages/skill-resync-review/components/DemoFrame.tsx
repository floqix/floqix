import { useEffect, useState, type KeyboardEvent, type ReactNode } from 'react';
import { IdSource } from '@/lib/idSource';
import type { DemoScenario } from '../lib/demo-scenario/demoScenario';
import { DemoScenarios } from '../lib/demo-scenario/demoScenarios';
import { DemoSync } from '../lib/demo-sync/demoSync';
import { SampleSkills } from '../lib/sample-skills/sampleSkills';
import { ScenarioPicker } from './ScenarioPicker';

// A demo of an option: what to try in it (hint), what it starts from (ScenarioPicker), and the
// Skills page as it sits in the centre panel, 680px tall, which children draws, given the
// simulated syncing. Picking a scenario starts all of it again. What the last resync came to is
// said to screen readers, by a line positioned in here, as it would otherwise make the window scroll.
//
// The page reaches both edges of the option's card, so that a demo has as much of the window's
// width as it can: at 900px it has the 780 that a list and its side panel need side by side. It
// clips what's in it, so each option's panel, page or dialog stays in its own demo, and it's a
// container, for what changes as it narrows. Escape stays in it too, or it would close the side
// panels of the other demos, which listen for it anywhere while they cover their list.
//
// Where it's under those 780, the side panel covers the list, as it does in the app in a narrow
// window, so for an option with a side panel (sidePanel) the hint says so, and how to see both.
interface DemoFrameProps {
  hint: string;
  sidePanel?: boolean;
  children: (sync: DemoSync) => ReactNode;
}

export function DemoFrame({ hint, sidePanel = false, children }: DemoFrameProps) {
  const ids = IdSource.useIdSource();
  const [run, setRun] = useState(() => ({ id: 0, scenario: DemoScenarios.FIRST, sync: new DemoSync(DemoScenarios.FIRST) }));
  const { sync } = run;
  DemoSync.useChanges(sync);

  useEffect(() => () => sync.stop(), [sync]);

  function handlePick(scenario: DemoScenario) {
    setRun({ id: ids.newId(), scenario, sync: new DemoSync(scenario) });
  }

  function handleEdit() {
    sync.edit(SampleSkills.FIRST);
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape') event.stopPropagation();
  }

  return (
    <div className="@container relative flex flex-col gap-3">
      <p className="text-small-relaxed text-pretty text-muted-foreground">
        {hint}
        {sidePanel && <span className="@min-[740px]:hidden"> There's no room here for the list and the side panel, so the panel covers the list, as in a narrow window. Widen the window, or open this page in the browser, to see both.</span>}
      </p>
      <ScenarioPicker picked={run.scenario} busy={sync.busy()} onPick={handlePick} onEdit={handleEdit} />
      <div key={run.id} data-demo onKeyDown={handleKeyDown} className="@container relative -mx-5 h-[680px] overflow-hidden border-y border-border bg-background">
        {children(sync)}
      </div>
      <p role="status" className="sr-only">
        {sync.announcement()}
      </p>
    </div>
  );
}
