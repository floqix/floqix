import { useState } from 'react';
import { ArtifactViewFocus } from '@/components/claude-input/components/chat-side-panel/components/artifact-list/lib/artifactViewFocus';
import { TabTitle } from '@/pages/session-hardware-review/components/TabTitle';
import type { Load } from '@/pages/session-hardware-review/lib/interfaces/Load';
import type { SessionPart } from '@/pages/session-hardware-review/lib/interfaces/SessionPart';
import { GraphShape } from '@/pages/session-hardware-review/lib/graphShape';
import { HeldOrder } from '@/pages/session-hardware-review/lib/heldOrder';
import { Loads } from '@/pages/session-hardware-review/lib/loads';
import { LoadWords } from '@/pages/session-hardware-review/lib/loadWords';
import { SimulatedMachine } from '@/pages/session-hardware-review/lib/simulatedMachine';
import { SessionParts } from '@/pages/session-hardware-review/lib/sessionParts';
import { SessionSimulation } from '@/pages/session-hardware-review/lib/session-simulation/sessionSimulation';
import { ColumnHead } from './components/ColumnHead';
import { EndedParts } from './components/EndedParts';
import { GraphLegend } from './components/GraphLegend';
import { LeftRunning } from './components/LeftRunning';
import { UsageRow } from './components/UsageRow';
import { UsageTile } from './components/UsageTile';

// How many readings the graphs hold: 5 minutes.
const SLOTS = 150;

// What the line that folds away the agents that ended is known by where the focus goes
// (see ArtifactViewFocus), beside the rows, which are known by their parts' keys.
const ENDED = 'ended';

// Option A's tab: what the session takes from the machine, over one list of what takes it
// (simulation). At the top, two graphs, the CPU and the memory, each with the session's
// figure now, its line over the last 5 minutes, and the local machine's behind it, so you
// see at a glance whether it's this session that keeps the machine busy (see UsageTile).
// Under them, when a command outlived the agent that started it, a line that says so (see
// LeftRunning); then each part of the session on a row (see UsageRow): the agents, Claude
// Code itself and the MCP servers, the one that holds the most memory first, each opening
// in place to the commands it runs and their processes; then the rest of the local machine,
// so the column adds up to the whole; and, folded away, the agents that ended and left
// nothing running.
//
// The graphs and the list answer each other. Pointing at a row, or reaching it with the
// keyboard, draws its share in the graphs, over the session's in grey. Pointing at a graph
// turns every figure to that moment, so a peak names who made it. A click on CPU or Memory
// over the list sorts it by that. The order holds still while you use the list, and moves
// only every so often otherwise (see HeldOrder).
//
// Its look: the title as every tab's in the panel (see ArtifactList); the graphs side by
// side; the list's caption in 12px medium grey, as the Artifacts tab's, with the heads of
// its columns; rows 44px tall; the body scrolling on its own under the title.
interface UsageListTabProps {
  simulation: SessionSimulation;
}

export function UsageListTab({ simulation }: UsageListTabProps) {
  const now = simulation.clock();
  const parts = simulation.parts();
  const live = parts.filter((part) => SessionParts.takesSomething(part));
  const ended = parts.filter((part) => !SessionParts.takesSomething(part));
  const left = SessionParts.leftRunning(parts);
  const focus = ArtifactViewFocus.useArtifactViewFocus();
  // By memory at first, as that's what a machine runs out of, and it changes less than the
  // CPU does, so the rows keep their places longer.
  const [sortBy, setSortBy] = useState<keyof Load>('memory');
  // It opens on the agent that takes the most, if one runs a command, so what's under a row
  // shows without a click.
  const [open, setOpen] = useState<ReadonlySet<string>>(() => {
    const atWork = live.filter((part) => SessionParts.isAgent(part) && SessionParts.running(part).length > 0);
    return new Set(SessionParts.busiest(atWork, 'memory').slice(0, 1));
  });
  const [pointed, setPointed] = useState<string>();
  const [back, setBack] = useState<number>();
  const order = HeldOrder.useHeldOrder();
  const [sortedBy, setSortedBy] = useState<keyof Load>();

  const rows = order
    .next(SessionParts.busiest(live, sortBy), now, pointed !== undefined, sortedBy !== sortBy)
    .map((key) => live.find((part) => part.key === key))
    .filter((part) => part !== undefined);
  if (sortedBy !== sortBy) setSortedBy(sortBy);

  const session = simulation.session();
  const machine = simulation.machine();
  const shown = Loads.at(session, back);
  const peak = Loads.peak(session.slice(-SLOTS));
  const shownMachine = Loads.at(machine, back);
  const others = Loads.without(shownMachine, shown);
  const highlighted = live.find((part) => part.key === pointed);
  const cpuCeiling = GraphShape.percentCeiling(machine.slice(-SLOTS).map((load) => load.cpu));

  function toggle(part: SessionPart) {
    const next = new Set(open);
    if (!next.delete(part.key)) next.add(part.key);
    setOpen(next);
  }

  // Stops one of a part's programs. Its Stop goes with it, so the focus goes to the part's
  // row, or, once the part has left the list, to the agents that ended, which it's among.
  function stop(part: SessionPart, key: string) {
    simulation.stop(key);
    const stays = simulation.parts().some((each) => each.key === part.key && SessionParts.takesSomething(each));
    if (!stays) setPointed(undefined);
    focus.toOpener(stays ? part.key : ENDED);
  }

  // Opens the agents whose commands outlived them, and goes to the first.
  function showLeftRunning() {
    setOpen(new Set([...open, ...left.map((part) => part.key)]));
    focus.toOpener(left[0].key);
  }

  return (
    <div className="flex h-full flex-col">
      <TabTitle parts={parts} />
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-2 pb-4 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
        <div className="grid shrink-0 grid-cols-2 gap-2 px-2">
          <UsageTile
            title="CPU"
            figure={LoadWords.cpu(shown)}
            peak={LoadWords.cpu(peak)}
            machineFigure={LoadWords.cpu(shownMachine)}
            session={session.map((load) => load.cpu)}
            machine={machine.map((load) => load.cpu)}
            highlighted={highlighted && Loads.readings(highlighted.history, 'cpu')}
            ceiling={cpuCeiling}
            ceilingWords={`${cpuCeiling}% · ${SimulatedMachine.coresIn(cpuCeiling)} cores`}
            slots={SLOTS}
            back={back}
            onBackChange={setBack}
          />
          <UsageTile
            title="Memory"
            figure={LoadWords.memory(shown)}
            peak={LoadWords.memory(peak)}
            machineFigure={LoadWords.memory(shownMachine)}
            session={session.map((load) => load.memory)}
            machine={machine.map((load) => load.memory)}
            highlighted={highlighted && Loads.readings(highlighted.history, 'memory')}
            ceiling={SimulatedMachine.MEMORY}
            ceilingWords={LoadWords.memory({ cpu: 0, memory: SimulatedMachine.MEMORY })}
            slots={SLOTS}
            back={back}
            onBackChange={setBack}
          />
          <div className="col-span-2 min-w-0">
            <GraphLegend row={highlighted?.name} />
          </div>
        </div>
        {left.length > 0 ? <LeftRunning parts={left} onShow={showLeftRunning} /> : null}
        <section className="@container flex shrink-0 flex-col gap-1">
          <div className="grid grid-cols-[minmax(0,1fr)_44px_58px] items-center gap-x-3 px-2">
            <h3 className="truncate text-small font-medium text-muted-foreground tabular-nums">
              {back === undefined ? 'Breakdown' : `Breakdown, ${LoadWords.ago(back)}`}
            </h3>
            <ColumnHead name="CPU" sorted={sortBy === 'cpu'} onSort={() => setSortBy('cpu')} />
            <ColumnHead name="Memory" sorted={sortBy === 'memory'} onSort={() => setSortBy('memory')} />
          </div>
          <ul className="flex flex-col">
            {rows.map((part) => (
              <UsageRow
                key={part.key}
                part={part}
                now={now}
                back={back}
                open={open.has(part.key)}
                onToggle={() => toggle(part)}
                onPoint={setPointed}
                onStop={(key) => stop(part, key)}
                buttonRef={focus.openerRef(part.key)}
              />
            ))}
          </ul>
          <div className="mx-2 mt-1 grid grid-cols-[minmax(0,1fr)_44px_58px] items-center gap-x-3 border-t border-divider pt-2 text-small text-muted-foreground">
            <span className="truncate">Rest of your local machine</span>
            <span className="text-right tabular-nums">{LoadWords.cpu(others)}</span>
            <span className="text-right tabular-nums">{LoadWords.memory(others)}</span>
          </div>
        </section>
        {ended.length > 0 ? <EndedParts parts={ended} now={now} buttonRef={focus.openerRef(ENDED)} /> : null}
      </div>
    </div>
  );
}
