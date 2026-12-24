import { AgentDot } from '@/components/claude-input/components/AgentDot';
import { Subagents } from '@/components/claude-input/subagents';
import { CollapseChevron } from '@/components/common/CollapseChevron';
import { EarlierCommands } from '@/pages/session-hardware-review/components/EarlierCommands';
import { ProgramDetails } from '@/pages/session-hardware-review/components/program-details/ProgramDetails';
import { TimeCursor } from '@/pages/session-hardware-review/components/TimeCursor';
import type { Load } from '@/pages/session-hardware-review/lib/interfaces/Load';
import type { SessionPart } from '@/pages/session-hardware-review/lib/interfaces/SessionPart';
import { GraphShape } from '@/pages/session-hardware-review/lib/graphShape';
import { Loads } from '@/pages/session-hardware-review/lib/loads';
import { LoadWords } from '@/pages/session-hardware-review/lib/loadWords';
import { SessionParts } from '@/pages/session-hardware-review/lib/sessionParts';
import { SessionSimulation } from '@/pages/session-hardware-review/lib/session-simulation/sessionSimulation';

// A lane of option C's timeline: what one part of the session took over time (part), its
// CPU or its memory (measure), slots readings across, against the top every lane shares
// (ceiling), so their heights compare. The line it stands on runs from when the part
// started to when it ended, and is thick while a command ran, so what it ran, and when,
// shows even where it took next to nothing. A lane that never ran anything is that line
// alone. Its name's line gives the command it was running and its figure, now, or at the
// moment pointed at (back and onBackChange; see TimeCursor). The name is a button that
// opens the lane (open and onToggle) to the commands it runs, with their processes, whose
// programs onStop stops (see ProgramDetails), and to those it ran before (see
// EarlierCommands). now is the time on the simulation's clock.
//
// Its look: the name in 13px after the app's small chevron and the agent's dot, grey once
// it has ended, with the command in 11px mono light grey after it, which gives way first,
// and the figure in 13px at the right; the graph 24px tall, a grey area under a near-black
// line 1px thick; the line it stands on 1px in light grey, or 3px, near-black for what
// runs now and grey for what ended.
interface AgentLaneProps {
  part: SessionPart;
  measure: keyof Load;
  ceiling: number;
  slots: number;
  now: number;
  back: number | undefined;
  onBackChange: (back: number | undefined) => void;
  open: boolean;
  onToggle: () => void;
  onStop: (key: string) => void;
}

export function AgentLane({ part, measure, ceiling, slots, now, back, onBackChange, open, onToggle, onStop }: AgentLaneProps) {
  const shape = new GraphShape(Loads.readings(part.history, measure), slots, ceiling);
  const gone = !SessionParts.takesSomething(part);
  const doing = SessionParts.doing(part, back);
  const running = SessionParts.running(part);
  const spans = part.programs.filter((program) => program.endedAt === undefined || program.endedAt > now - slots * SessionSimulation.STEP_SECONDS);

  // Where a moment of the clock is across the lane, in percent.
  function across(moment: number) {
    const from = now - (slots - 1) * SessionSimulation.STEP_SECONDS;
    return 100 * Math.min(1, Math.max(0, (moment - from) / (now - from)));
  }

  function handleClick() {
    onToggle();
  }

  return (
    <li className="flex flex-col gap-1 px-2 py-1">
      <button
        type="button"
        aria-expanded={open}
        onClick={handleClick}
        className="-mx-1 flex h-6 cursor-pointer items-center gap-2 rounded-md px-1 text-left outline-none transition-colors duration-150 hover:bg-interactive-hover focus-visible:bg-interactive-hover motion-reduce:transition-none"
      >
        <CollapseChevron open={open} tone="muted" animated />
        {SessionParts.isAgent(part) ? <AgentDot state={part.state} /> : null}
        {SessionParts.isAgent(part) ? <span className="sr-only">{Subagents.STATE_LABELS[part.state]}. </span> : null}
        <span className={`max-w-[65%] shrink-0 truncate text-control ${gone ? 'text-muted-foreground' : 'text-foreground'}`}>{part.name}</span>
        <span className="min-w-0 flex-1 truncate font-mono text-caption text-passive">{doing.command}</span>
        <span className="shrink-0 text-control text-foreground tabular-nums">{LoadWords.orDash(Loads.at(part.history, back), measure)}</span>
      </button>
      <TimeCursor label={part.name} words="" slots={slots} back={back} onBackChange={onBackChange} pointOnly>
        {spans.length > 0 ? (
          <svg aria-hidden="true" viewBox={`0 0 ${GraphShape.WIDTH} ${GraphShape.HEIGHT}`} preserveAspectRatio="none" className="h-6 w-full overflow-visible">
            <path d={shape.area()} className="fill-graph-app-fill" />
            <path d={shape.line()} strokeWidth={1} vectorEffect="non-scaling-stroke" className={`fill-none ${gone ? 'stroke-passive' : 'stroke-primary'}`} />
          </svg>
        ) : null}
        <span aria-hidden="true" className={`relative block ${spans.length > 0 ? 'h-1' : 'h-2'}`}>
          <span
            style={{ left: `${across(part.startedAt)}%`, right: `${100 - across(part.endedAt ?? now)}%` }}
            className={`absolute h-px bg-status-quiet ${spans.length > 0 ? 'top-0' : 'top-1'}`}
          />
          {spans.map((program) => (
            <span
              key={program.key}
              style={{ left: `${across(program.startedAt)}%`, right: `${100 - across(program.endedAt ?? now)}%` }}
              className={`absolute top-0 h-[3px] rounded-full ${program.endedAt === undefined ? 'bg-primary' : 'bg-passive'}`}
            />
          ))}
        </span>
      </TimeCursor>
      {open ? (
        <div className="flex flex-col gap-2 pt-1 pb-2 pl-5.5">
          {running.length > 0 ? (
            <ul className="flex flex-col gap-3">
              {running.map((program) => (
                <ProgramDetails key={program.key} part={part} program={program} named={SessionParts.isAgent(part)} at={now} back={undefined} onStop={onStop} />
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
