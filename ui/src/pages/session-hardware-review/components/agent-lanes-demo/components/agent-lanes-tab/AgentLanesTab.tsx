import { useState } from 'react';
import { MeasureSwitch } from '@/pages/session-hardware-review/components/MeasureSwitch';
import { TabTitle } from '@/pages/session-hardware-review/components/TabTitle';
import type { Load } from '@/pages/session-hardware-review/lib/interfaces/Load';
import { GraphShape } from '@/pages/session-hardware-review/lib/graphShape';
import { Loads } from '@/pages/session-hardware-review/lib/loads';
import { LoadWords } from '@/pages/session-hardware-review/lib/loadWords';
import { SimulatedMachine } from '@/pages/session-hardware-review/lib/simulatedMachine';
import { SessionParts } from '@/pages/session-hardware-review/lib/sessionParts';
import type { SessionSimulation } from '@/pages/session-hardware-review/lib/session-simulation/sessionSimulation';
import { AgentLane } from './components/AgentLane';
import { SessionLane } from './components/SessionLane';

// How many readings the lanes hold: 10 minutes.
const SLOTS = 300;

// Option C's tab: what happened, and when (simulation). Everything that uses the machine
// has a lane of its own over the last 10 minutes, all on one time axis and one scale: the
// session, under the local machine's line, then its agents in the order they started,
// ended ones too, then Claude Code and the MCP servers (see AgentLane). It shows the CPU or
// the memory, one at a time (measure). Pointing anywhere along a lane marks that moment in
// all of them, and turns each lane's figure, and the command it names, to what it was then.
// A lane opens in place to the processes it runs.
//
// Its look: the title as every tab's in the panel; under it, the ends of the time axis in
// 10px light grey, with the switch between CPU and memory at the right; the session's lane
// 48px tall and the others 24px, each under its name, 12px apart.
interface AgentLanesTabProps {
  simulation: SessionSimulation;
}

export function AgentLanesTab({ simulation }: AgentLanesTabProps) {
  const [measure, setMeasure] = useState<keyof Load>('cpu');
  const [open, setOpen] = useState<string>();
  const [back, setBack] = useState<number>();
  const now = simulation.clock();
  const parts = simulation.parts();
  const agents = parts.filter((part) => SessionParts.isAgent(part));
  const shared = parts.filter((part) => !SessionParts.isAgent(part));
  const tallest = parts.flatMap((part) => part.history.map((load) => load[measure]));
  const ceiling = measure === 'cpu' ? GraphShape.percentCeiling(tallest) : GraphShape.memoryCeiling(tallest);

  function stop(key: string) {
    simulation.stop(key);
  }

  return (
    <div className="flex h-full flex-col">
      <TabTitle parts={parts} />
      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-2 pb-4 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
        <div className="flex shrink-0 items-center justify-between gap-3 px-2">
          <p className="truncate text-caption text-muted-foreground tabular-nums">{back === undefined ? 'The last 10 minutes' : LoadWords.ago(back)}</p>
          <MeasureSwitch measure={measure} onMeasureChange={setMeasure} />
        </div>
        <SessionLane
          session={simulation.session()}
          machine={simulation.machine()}
          measure={measure}
          ceiling={measure === 'cpu' ? 100 : SimulatedMachine.MEMORY}
          slots={SLOTS}
          back={back}
          onBackChange={setBack}
        />
        <ul className="flex shrink-0 flex-col gap-1">
          {[...agents, ...shared].map((part) => (
            <AgentLane
              key={part.key}
              part={part}
              measure={measure}
              ceiling={ceiling}
              slots={SLOTS}
              now={now}
              back={back}
              onBackChange={setBack}
              open={open === part.key}
              onToggle={() => setOpen(open === part.key ? undefined : part.key)}
              onStop={stop}
            />
          ))}
        </ul>
        <p className="shrink-0 px-2 text-caption text-pretty text-passive tabular-nums">
          Each lane’s top is {measure === 'cpu' ? `${ceiling}% of the machine’s CPU` : LoadWords.memory({ ...Loads.NOTHING, memory: ceiling })}. The thick line under it is a command running.
        </p>
      </div>
    </div>
  );
}
