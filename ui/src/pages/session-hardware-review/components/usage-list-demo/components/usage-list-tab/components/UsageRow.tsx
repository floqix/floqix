import type { FocusEvent } from 'react';
import { AgentDot } from '@/components/claude-input/components/AgentDot';
import { Subagents } from '@/components/claude-input/subagents';
import { CollapseChevron } from '@/components/common/CollapseChevron';
import { EarlierCommands } from '@/pages/session-hardware-review/components/EarlierCommands';
import { ProgramDetails } from '@/pages/session-hardware-review/components/program-details/ProgramDetails';
import { SmallGraph } from '@/pages/session-hardware-review/components/SmallGraph';
import { UsageFigure } from '@/pages/session-hardware-review/components/UsageFigure';
import type { SessionPart } from '@/pages/session-hardware-review/lib/interfaces/SessionPart';
import { HeldHeight } from '@/pages/session-hardware-review/lib/heldHeight';
import { Loads } from '@/pages/session-hardware-review/lib/loads';
import { LoadWords } from '@/pages/session-hardware-review/lib/loadWords';
import { SessionParts } from '@/pages/session-hardware-review/lib/sessionParts';
import { SessionSimulation } from '@/pages/session-hardware-review/lib/session-simulation/sessionSimulation';

// A part of the session in option A's list (part): its name, over what it's running, such
// as an agent's command; a small graph of its CPU over the last 5 minutes (see SmallGraph);
// and what it takes. The words and figures are as they are now (now, on the simulation's
// clock), or, while a graph is pointed at, as they were so many readings back (back), which
// a hairline marks in the small graph too. The row is a button that opens the part in
// place, and closes it again (open and onToggle): each command it runs, with its processes
// (see ProgramDetails), those it ran before, folded away (see EarlierCommands), and what
// can't be measured, said in words. buttonRef gets the button, to give it the focus. What
// it opened keeps its height while a graph is pointed at, so the rows under it don't jump
// about (see HeldHeight). Pointing at the row or what it opens, or having the keyboard in
// it, goes to onPoint, with its key, and leaving it with nothing. onStop stops one of its
// programs.
//
// Its look: 44px tall, with 8px corners and the 4% tint while pointed at; the app's small
// chevron, the agent's dot in its state's colour, or none for what isn't an agent, the
// name in 13px over what it runs in 11px grey, a command in the mono font, both cut short
// to fit, and shown whole while the row is open; the small graph 64px by 24px, which
// gives way in a panel under 440px; the figures in 13px in columns of 44px and 58px. What
// it opens starts under the name, 46px in.
interface UsageRowProps {
  part: SessionPart;
  now: number;
  back: number | undefined;
  open: boolean;
  onToggle: () => void;
  onPoint: (key: string | undefined) => void;
  onStop: (key: string) => void;
  buttonRef: (button: HTMLButtonElement | null) => void;
}

export function UsageRow({ part, now, back, open, onToggle, onPoint, onStop, buttonRef }: UsageRowProps) {
  const load = Loads.at(part.history, back);
  const takes = load.memory > 0;
  const running = SessionParts.running(part, back);
  const doing = SessionParts.doing(part, back);
  const height = HeldHeight.useHeldHeight(back !== undefined);

  function handleClick() {
    onToggle();
  }

  function handlePointerEnter() {
    onPoint(part.key);
  }

  function handlePointerLeave() {
    onPoint(undefined);
  }

  function handleFocus() {
    onPoint(part.key);
  }

  function handleBlur(event: FocusEvent<HTMLLIElement>) {
    if (!event.currentTarget.contains(event.relatedTarget)) onPoint(undefined);
  }

  return (
    <li onPointerEnter={handlePointerEnter} onPointerLeave={handlePointerLeave} onFocus={handleFocus} onBlur={handleBlur} className="flex flex-col">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        onClick={handleClick}
        className="grid min-h-11 w-full cursor-pointer grid-cols-[minmax(0,1fr)_64px_44px_58px] items-center gap-x-3 rounded-lg px-2 py-1 @max-[440px]:grid-cols-[minmax(0,1fr)_44px_58px] text-left outline-none transition-colors duration-150 hover:bg-interactive-hover focus-visible:bg-interactive-hover motion-reduce:transition-none"
      >
        <span className="flex min-w-0 items-start gap-2">
          <span className="flex h-5 shrink-0 items-center gap-2">
            <CollapseChevron open={open} tone="muted" animated />
            {SessionParts.isAgent(part) ? <AgentDot state={part.state} /> : <span className="w-2" />}
          </span>
          <span className="flex min-w-0 flex-col">
            <span className={`text-control text-foreground ${open ? 'wrap-anywhere' : 'truncate'}`}>{part.name}</span>
            <span className={`text-caption text-muted-foreground ${open ? 'wrap-anywhere' : 'truncate'}`}>
              {SessionParts.isAgent(part) ? <span className="sr-only">{Subagents.STATE_LABELS[part.state]}. </span> : null}
              {doing.words}
              {doing.command ? <span className="font-mono">{doing.command}</span> : null}
            </span>
          </span>
        </span>
        <span className="@max-[440px]:hidden">
          <SmallGraph history={part.history} back={back} />
        </span>
        <UsageFigure words={takes ? LoadWords.cpu(load) : undefined} large />
        <UsageFigure words={takes ? LoadWords.memory(load) : undefined} large />
      </button>
      {open ? (
        <div ref={height.element} style={{ minHeight: height.least(back !== undefined) }} className="flex flex-col gap-2 pr-2 pb-3 pl-11.5">
          {running.length > 0 ? (
            <ul className="flex flex-col gap-3">
              {running.map((program) => (
                <ProgramDetails
                  key={program.key}
                  part={part}
                  program={program}
                  named={running.length > 1}
                  at={now - (back ?? 0) * SessionSimulation.STEP_SECONDS}
                  back={back}
                  onStop={onStop}
                />
              ))}
            </ul>
          ) : null}
          <EarlierCommands part={part} />
          {SessionParts.unmeasured(part).map((words) => (
            <p key={words} className="text-caption text-pretty text-muted-foreground">
              {words}
            </p>
          ))}
        </div>
      ) : null}
    </li>
  );
}
