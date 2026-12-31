import { useCallback, useMemo, useState, type KeyboardEvent, type ReactNode } from 'react';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { IdSource } from '@/lib/idSource';
import { DemoScenarios } from '../lib/demo-scenario/demoScenarios';
import { DemoBus } from '../lib/demoBus';
import { OnScreen } from '../lib/onScreen';
import { ScenarioPicker } from './ScenarioPicker';

// A demo of an option: what to try in it (hint), what its event buses do (ScenarioPicker), a button
// that has a message sent in a session, whose events then come in, one that starts it over, and the
// Performance page as it sits in the centre panel, 620px tall, which children draws, given the
// demo's event buses.
//
// The page reaches both edges of the option's card, so that a demo has as much of the window's width
// as it can. It clips what's in it, so each option's panel stays in its own demo, and Escape stays in
// it too, or it would close the panels of the other demos, which listen for it anywhere while they
// cover their table.
interface DemoFrameProps {
  hint: string;
  children: (bus: DemoBus) => ReactNode;
}

export function DemoFrame({ hint, children }: DemoFrameProps) {
  const scenario = DemoScenarios.usePicked();
  const runs = IdSource.useIdSource();
  const [run, setRun] = useState(0);
  const bus = useMemo(() => new DemoBus(scenario), [scenario, run]);
  const watch = useCallback((onScreen: boolean) => bus.watch(onScreen), [bus]);
  const frameRef = OnScreen.useOnScreen<HTMLDivElement>(watch);

  function handleSend() {
    bus.sendMessage();
  }

  function handleStartOver() {
    setRun(runs.newId());
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape') event.stopPropagation();
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-small-relaxed text-pretty text-muted-foreground">{hint}</p>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <ScenarioPicker />
        <div className="flex gap-1">
          <button type="button" onClick={handleSend} className={PageButtons.PRIMARY_SM}>
            Send a message
          </button>
          <button type="button" onClick={handleStartOver} className={PageButtons.QUIET_SM}>
            Start over
          </button>
        </div>
      </div>
      <div ref={frameRef} data-demo onKeyDown={handleKeyDown} className="-mx-5 h-[620px] overflow-hidden border-y border-border bg-background">
        <div key={`${scenario.label} ${run}`} className="h-full">
          {children(bus)}
        </div>
      </div>
    </div>
  );
}
