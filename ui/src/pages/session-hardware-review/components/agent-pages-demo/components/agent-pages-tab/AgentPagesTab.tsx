import { useState } from 'react';
import { ArtifactViewFocus } from '@/components/claude-input/components/chat-side-panel/components/artifact-list/lib/artifactViewFocus';
import { TabTitle } from '@/pages/session-hardware-review/components/TabTitle';
import { HeldOrder } from '@/pages/session-hardware-review/lib/heldOrder';
import { Loads } from '@/pages/session-hardware-review/lib/loads';
import { LoadWords } from '@/pages/session-hardware-review/lib/loadWords';
import { SessionParts } from '@/pages/session-hardware-review/lib/sessionParts';
import type { SessionSimulation } from '@/pages/session-hardware-review/lib/session-simulation/sessionSimulation';
import { SimulatedMachine } from '@/pages/session-hardware-review/lib/simulatedMachine';
import { MachineShare } from './components/MachineShare';
import { PartLine } from './components/PartLine';
import { PartPage } from './components/part-page/PartPage';

// Option D's tab: one thing at a time (simulation). First, how much of the local machine
// the session takes now, how much the rest of it does, and what's left, a bar each for the
// CPU and the memory (see MachineShare); under them, a line for each part of the session,
// the busiest first, then the agents that have ended (see PartLine). A click on a line
// opens that part's own page in the list's place (see PartPage), as a commit's line opens
// the commit's on the Artifacts tab, with arrows to the one before and after it in the
// list, whose order holds still meanwhile (see HeldOrder), and a back arrow. The focus goes
// to the back arrow as a page opens, and back to the line as it closes.
//
// Its look: the title as every tab's in the panel; the two bars on a white card with 10px
// corners and the hairline; the lines under a caption in 12px medium grey, with the heads
// of their columns; the page over the list, which stays where it is, unseen.
interface AgentPagesTabProps {
  simulation: SessionSimulation;
}

export function AgentPagesTab({ simulation }: AgentPagesTabProps) {
  const [shownKey, setShownKey] = useState<string>();
  const [using, setUsing] = useState(false);
  const focus = ArtifactViewFocus.useArtifactViewFocus();
  const order = HeldOrder.useHeldOrder();
  const now = simulation.clock();
  const parts = simulation.parts();
  const live = parts.filter((part) => SessionParts.takesSomething(part));
  const rows = order
    .next(SessionParts.busiest(live, 'cpu'), now, using || shownKey !== undefined, false)
    .map((key) => live.find((part) => part.key === key))
    .filter((part) => part !== undefined);
  const ended = parts.filter((part) => !SessionParts.takesSomething(part));
  const listed = [...rows, ...ended];
  const shownAt = listed.findIndex((part) => part.key === shownKey);
  const shown = listed[shownAt];
  const before = shownAt > 0 ? listed[shownAt - 1] : undefined;
  const after = shownAt >= 0 ? listed[shownAt + 1] : undefined;
  const session = Loads.at(simulation.session());
  const machine = Loads.at(simulation.machine());

  function open(key: string) {
    setShownKey(key);
    focus.toBackArrow();
  }

  function back() {
    if (shownKey) focus.toOpener(shownKey);
    setShownKey(undefined);
  }

  function stop(key: string) {
    simulation.stop(key);
  }

  function handlePointerEnter() {
    setUsing(true);
  }

  function handlePointerLeave() {
    setUsing(false);
  }

  return (
    <div className="relative h-full">
      <div inert={shown !== undefined} className={`flex h-full flex-col ${shown ? 'invisible' : ''}`}>
        <TabTitle parts={parts} />
        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-2 pb-4 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
          <div className="mx-2 flex shrink-0 flex-col gap-4 rounded-[10px] border border-border bg-card p-3">
            <MachineShare title="CPU" session={session.cpu} machine={machine.cpu} total={100} words={(cpu) => LoadWords.cpu({ ...Loads.NOTHING, cpu })} />
            <MachineShare
              title="Memory"
              session={session.memory}
              machine={machine.memory}
              total={SimulatedMachine.MEMORY}
              words={(memory) => LoadWords.memory({ ...Loads.NOTHING, memory })}
            />
          </div>
          <section onPointerEnter={handlePointerEnter} onPointerLeave={handlePointerLeave} className="@container flex shrink-0 flex-col gap-1">
            <div className="flex items-center gap-3 px-2 text-caption text-muted-foreground">
              <h3 className="min-w-0 flex-1 truncate text-small font-medium">Breakdown</h3>
              <span className="w-11 text-right">CPU</span>
              <span className="w-14.5 text-right">Memory</span>
              <span className="w-3" />
            </div>
            <ul className="flex flex-col">
              {rows.map((part) => (
                <PartLine key={part.key} part={part} buttonRef={focus.openerRef(part.key)} onOpen={() => open(part.key)} />
              ))}
            </ul>
          </section>
          {ended.length > 0 ? (
            <section className="@container flex shrink-0 flex-col gap-1">
              <h3 className="px-2 text-small font-medium text-muted-foreground">
                Ended <span className="tabular-nums">{ended.length}</span>
              </h3>
              <ul className="flex flex-col">
                {ended.map((part) => (
                  <PartLine key={part.key} part={part} buttonRef={focus.openerRef(part.key)} onOpen={() => open(part.key)} />
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      </div>
      {shown ? (
        <div className="absolute inset-0">
          <PartPage
            part={shown}
            now={now}
            backArrow={focus.backArrow}
            onPrevious={before ? () => setShownKey(before.key) : undefined}
            onNext={after ? () => setShownKey(after.key) : undefined}
            onBack={back}
            onStop={stop}
          />
        </div>
      ) : null}
    </div>
  );
}
