import { useEffect, useState, type KeyboardEvent, type ReactNode } from 'react';
import { IdSource } from '@/lib/idSource';
import { DemoApp } from '../../lib/demo-app/demoApp';
import type { DemoScenario } from '../../lib/demo-scenario/demoScenario';
import { DemoScenarios } from '../../lib/demo-scenario/demoScenarios';
import { ScenarioPicker } from './components/ScenarioPicker';

// A demo of an option: what to try in it (hint), what it starts from (ScenarioPicker), and the
// centre panel of the app, 680px tall, which children draws, given the app as the demo has it.
// Picking a scenario starts all of it again. newProjectPicks are what a new project starts with, in
// an option where it does. What has just happened is said to screen readers. An option that looks
// another way where the panel is too narrow for two parts of it side by side, under the 780px that
// SidePanelRoom goes by, says so there (whenNarrow), and how to see both.
//
// The panel reaches both edges of the option's card, so that a demo has as much of the window's
// width as it can. It clips what's in it, which nothing can scroll, not even the focus, so each
// option's dialog or side panel stays in its own demo, and it's a container, for what changes as it
// narrows. Escape stays in it too, or it would close the side panels of the other demos, which listen
// for it anywhere while they cover their page. The first click or key in it lets it take the focus.
interface DemoFrameProps {
  hint: string;
  whenNarrow?: string;
  newProjectPicks?: string[];
  children: (demo: DemoApp) => ReactNode;
}

export function DemoFrame({ hint, whenNarrow, newProjectPicks, children }: DemoFrameProps) {
  const ids = IdSource.useIdSource();
  const [run, setRun] = useState(() => ({ id: 0, scenario: DemoScenarios.FIRST, demo: new DemoApp(DemoScenarios.FIRST, newProjectPicks) }));
  const { demo } = run;
  DemoApp.useChanges(demo);

  useEffect(() => () => demo.stop(), [demo]);

  function handlePick(scenario: DemoScenario) {
    setRun({ id: ids.newId(), scenario, demo: new DemoApp(scenario, newProjectPicks) });
  }

  function handleUse() {
    demo.markUsed();
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape') event.stopPropagation();
  }

  return (
    <div className="@container relative flex flex-col gap-3">
      <p className="text-small-relaxed text-pretty text-muted-foreground">
        {hint}
        {/* The panel is 40px wider than what it's in. */}
        {whenNarrow && <span className="@min-[740px]:hidden"> {whenNarrow}</span>}
      </p>
      <ScenarioPicker picked={run.scenario} onPick={handlePick} />
      <div
        key={run.id}
        data-demo
        onClickCapture={handleUse}
        onKeyDownCapture={handleUse}
        onKeyDown={handleKeyDown}
        className="@container relative -mx-5 h-[680px] overflow-clip border-y border-border bg-background"
      >
        {children(demo)}
      </div>
      <p role="status" className="sr-only">
        {demo.announcement()}
      </p>
    </div>
  );
}
