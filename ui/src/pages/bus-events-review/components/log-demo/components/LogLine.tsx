import { useEffect, useEffectEvent, useRef } from 'react';
import { Copy } from 'lucide-react';
import { CollapseChevron } from '@/components/common/CollapseChevron';
import { IconButton } from '@/components/common/IconButton';
import type { DemoBus } from '../../../lib/demoBus';
import { EventSubject } from '../../../lib/eventSubject';
import { EventTime } from '../../../lib/eventTime';
import { EventWords } from '../../../lib/eventWords';
import type { DemoEvent } from '../../../lib/interfaces/DemoEvent';

// A line of option C's log, for an event (event), as it was published: when, to the millisecond,
// its class's name, what changed, or else its fields, and, for the names behind its IDs, its
// session's title and its host. A click opens the JSON under it (open, onToggle), as a step in a
// chat opens, and hands that to onOpened, so the log can bring it into view.
//
// Its look: 12px monospaced text, the time in grey and the new state in medium, and what the app
// adds in grey Geist. A line too long for the log wraps between its parts.
interface LogLineProps {
  bus: DemoBus;
  event: DemoEvent;
  open: boolean;
  onToggle: () => void;
  onOpened: (body: HTMLElement) => void;
}

export function LogLine({ bus, event, open, onToggle, onOpened }: LogLineProps) {
  const { type, occurredAt, details } = event;
  const to = details.state ?? details.status;
  const from = details.previousState ?? details.previousStatus;
  const names = [EventSubject.nameOf(event), bus.hosts.length > 1 && bus.hostOf(event.hostId)?.name].filter(Boolean).join(' · ');

  function handleClick() {
    onToggle();
  }

  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        onClick={handleClick}
        className="flex w-full cursor-pointer items-start gap-1.5 py-1 pr-3 pl-2 text-left font-mono text-small outline-none hover:bg-interactive-hover focus-visible:bg-interactive-hover"
      >
        <span className="flex h-4 items-center">
          <CollapseChevron open={open} tone="muted" />
        </span>
        <span className="flex min-w-0 flex-1 flex-wrap gap-x-3">
          <span className="shrink-0 text-muted-foreground tabular-nums">{EventTime.exact(occurredAt)}</span>
          <span className="shrink-0 text-foreground">{type}</span>
          <span className="min-w-0 break-words text-foreground">
            {to === undefined ? (
              EventWords.details(event)
            ) : (
              <>
                {from !== undefined && <span className="text-muted-foreground">{from} → </span>}
                <span className="font-medium">{to}</span>
              </>
            )}
          </span>
          {names && <span className="max-w-full min-w-0 truncate font-sans text-muted-foreground">{names}</span>}
        </span>
      </button>
      {open && <LogBody bus={bus} event={event} onOpened={onOpened} />}
    </div>
  );
}

// An event's JSON, under its line, with a button that copies it, in a box as a command's output has
// in a chat. It tells onOpened of itself once, as it opens.
interface LogBodyProps {
  bus: DemoBus;
  event: DemoEvent;
  onOpened: (body: HTMLElement) => void;
}

function LogBody({ bus, event, onOpened }: LogBodyProps) {
  const bodyRef = useRef<HTMLDivElement>(null);
  const handleOpened = useEffectEvent(onOpened);

  useEffect(() => {
    if (bodyRef.current) handleOpened(bodyRef.current);
  }, []);

  function handleCopy() {
    bus.say("Copies the event as JSON, as the app's other copy buttons do.");
  }

  return (
    <div ref={bodyRef} className="pt-1 pr-3 pb-2 pl-7">
      <div className="relative rounded-md border border-border bg-background py-2 pr-9 pl-3">
        <pre className="font-mono text-small-code break-words whitespace-pre-wrap text-foreground">
          {JSON.stringify({ type: event.type, occurredAt: event.occurredAt, ...event.details }, null, 2)}
        </pre>
        <span className="absolute top-1.5 right-1.5">
          <IconButton label="Copy as JSON" tooltip="Copy as JSON" onClick={handleCopy}>
            <Copy size={14} strokeWidth={1.5} aria-hidden="true" />
          </IconButton>
        </span>
      </div>
    </div>
  );
}
