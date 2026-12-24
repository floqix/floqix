import { ChevronRight } from '@mynaui/icons-react';
import { AgentDot } from '@/components/claude-input/components/AgentDot';
import { Subagents } from '@/components/claude-input/subagents';
import { SmallGraph } from '@/pages/session-hardware-review/components/SmallGraph';
import type { SessionPart } from '@/pages/session-hardware-review/lib/interfaces/SessionPart';
import { Loads } from '@/pages/session-hardware-review/lib/loads';
import { LoadWords } from '@/pages/session-hardware-review/lib/loadWords';
import { SessionParts } from '@/pages/session-hardware-review/lib/sessionParts';

// A part of the session in option D's list (part): its name over what it runs, a small
// graph of its CPU over the last 5 minutes (see SmallGraph), what it takes now, and an
// arrow that says the line opens. The line is a button, which buttonRef gets, that opens
// the part's page (onOpen; see PartPage).
//
// Its look: 44px tall, with 8px corners and the 4% tint while pointed at; the agent's dot
// in its state's colour, or none for what isn't an agent, the name in 13px, grey once it
// has ended, over what it runs in 11px grey, both cut short to fit, a command in the mono
// font; the graph 64px by 24px, which gives way in a panel under 440px; the figures in 13px
// in columns of 44px and 58px; and the arrow 12px in light grey.
interface PartLineProps {
  part: SessionPart;
  buttonRef: (button: HTMLButtonElement | null) => void;
  onOpen: () => void;
}

export function PartLine({ part, buttonRef, onOpen }: PartLineProps) {
  const load = Loads.at(part.history);
  const doing = SessionParts.doing(part);
  const live = SessionParts.takesSomething(part);

  function handleClick() {
    onOpen();
  }

  return (
    <li>
      <button
        ref={buttonRef}
        type="button"
        onClick={handleClick}
        className="flex h-11 w-full cursor-pointer items-center gap-3 rounded-lg px-2 text-left outline-none transition-colors duration-150 hover:bg-interactive-hover focus-visible:bg-interactive-hover motion-reduce:transition-none"
      >
        <span className="flex min-w-0 flex-1 items-start gap-2">
          <span className="flex h-5 shrink-0 items-center">{SessionParts.isAgent(part) ? <AgentDot state={part.state} /> : <span className="w-2" />}</span>
          <span className="flex min-w-0 flex-col">
            <span className={`truncate text-control ${live ? 'text-foreground' : 'text-muted-foreground'}`}>{part.name}</span>
            <span className="truncate text-caption text-muted-foreground">
              {SessionParts.isAgent(part) ? <span className="sr-only">{Subagents.STATE_LABELS[part.state]}. </span> : null}
              {live ? doing.words : `Ran ${LoadWords.duration((part.endedAt ?? 0) - part.startedAt)}`}
              {doing.command ? <span className="font-mono">{doing.command}</span> : null}
            </span>
          </span>
        </span>
        <span className="@max-[420px]:hidden">
          <SmallGraph history={part.history} ended={!live} />
        </span>
        <span className="w-11 shrink-0 text-right text-control text-foreground tabular-nums">{LoadWords.orDash(load, 'cpu')}</span>
        <span className="w-14.5 shrink-0 text-right text-control text-foreground tabular-nums">{LoadWords.orDash(load, 'memory')}</span>
        <ChevronRight size={12} stroke={2} aria-hidden="true" className="shrink-0 text-passive" />
      </button>
    </li>
  );
}
