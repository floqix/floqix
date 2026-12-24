import { useState } from 'react';
import { AgentDot } from '@/components/claude-input/components/AgentDot';
import { CollapseChevron } from '@/components/common/CollapseChevron';
import type { SessionPart } from '@/pages/session-hardware-review/lib/interfaces/SessionPart';
import { LoadWords } from '@/pages/session-hardware-review/lib/loadWords';

// The agents that have ended and take nothing any more (parts), folded away under option
// A's list: how many there are, and, opened, a line each with how long it ran and the most
// it took, in the list's columns, as what it takes now is nothing. now is the time on the
// simulation's clock. buttonRef gets the button that opens it, to give it the focus.
//
// Its look: the caption in 12px medium grey, as the list's, after the app's small chevron;
// each line 28px tall, the name in 13px grey, and the figures in 12px grey under heads
// that say they're the most.
interface EndedPartsProps {
  parts: readonly SessionPart[];
  now: number;
  buttonRef: (button: HTMLButtonElement | null) => void;
}

export function EndedParts({ parts, now, buttonRef }: EndedPartsProps) {
  const [open, setOpen] = useState(false);

  function handleClick() {
    setOpen(!open);
  }

  return (
    <section className="flex shrink-0 flex-col gap-1">
      <div className="grid grid-cols-[minmax(0,1fr)_44px_58px] items-center gap-x-3 px-2">
        <h3 className="flex">
          <button
            ref={buttonRef}
            type="button"
            aria-expanded={open}
            onClick={handleClick}
            className="flex cursor-pointer items-center gap-2 rounded-xs text-small font-medium text-muted-foreground outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <CollapseChevron open={open} tone="muted" animated />
            Ended <span className="tabular-nums">{parts.length}</span>
          </button>
        </h3>
        {open ? <span className="col-span-2 text-right text-caption text-muted-foreground">Peak</span> : null}
      </div>
      {open ? (
        <ul className="flex flex-col">
          {parts.map((part) => (
            <li key={part.key} className="grid h-7 grid-cols-[minmax(0,1fr)_44px_58px] items-center gap-x-3 px-2 pl-7.5">
              <span className="flex min-w-0 items-center gap-2">
                <AgentDot state={part.state} />
                <span className="truncate text-control text-muted-foreground">{part.name}</span>
                <span className="min-w-0 shrink-[8] truncate text-caption text-passive tabular-nums">
                  ran {LoadWords.duration((part.endedAt ?? now) - part.startedAt)}
                </span>
              </span>
              <span className="text-right text-small text-muted-foreground tabular-nums">{part.peak.memory > 0 ? LoadWords.cpu(part.peak) : '–'}</span>
              <span className="text-right text-small text-muted-foreground tabular-nums">{part.peak.memory > 0 ? LoadWords.memory(part.peak) : '–'}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
