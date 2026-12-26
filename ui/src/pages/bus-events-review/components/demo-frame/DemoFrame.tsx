import { Fragment, useState, type ReactNode } from 'react';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { IdSource } from '@/lib/idSource';
import { DemoBus } from '../../lib/demoBus';
import { DemoScenario } from '../../lib/demoScenario';
import { ScenarioPicker } from './components/ScenarioPicker';

// Where an option's page (children, drawn for the demo's event bus) is tried: the app's centre
// panel as it would be, as wide as the option's card, from one edge to the other, and 680px tall.
// Over it are which events it starts from, which every demo shares (ScenarioPicker), a button that
// publishes an event, so one comes in while you look, one that starts over, and what to try (hint).
// Under it is what a click that does nothing in the demo would do.
interface DemoFrameProps {
  hint: string;
  children: (bus: DemoBus) => ReactNode;
}

export function DemoFrame({ hint, children }: DemoFrameProps) {
  const scenario = DemoScenario.useScenario();
  const runs = IdSource.useIdSource();
  const [run, setRun] = useState(0);
  const bus = DemoBus.useDemoBus(scenario, run);

  function handlePublish() {
    bus.publish();
  }

  function handleStartOver() {
    setRun(runs.newId());
  }

  return (
    <div className="flex flex-col gap-3">
      <ScenarioPicker picked={scenario} />
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <div className="flex shrink-0 gap-2">
          <button type="button" onClick={handlePublish} className={PageButtons.PRIMARY_SM}>
            Publish an event
          </button>
          <button type="button" onClick={handleStartOver} className={PageButtons.SECONDARY_SM}>
            Start over
          </button>
        </div>
        <p className="min-w-60 flex-1 text-small text-pretty text-muted-foreground">
          {hint} One you publish stays on the bus for two seconds here, so you can see it there. The real bus takes milliseconds.
        </p>
      </div>
      <div className="-mx-5 h-[680px] overflow-hidden border-y border-border bg-background">
        <Fragment key={`${scenario} ${run}`}>{children(bus)}</Fragment>
      </div>
      <p aria-live="polite" className="min-h-4 text-small text-muted-foreground">
        {bus.said()}
      </p>
    </div>
  );
}
