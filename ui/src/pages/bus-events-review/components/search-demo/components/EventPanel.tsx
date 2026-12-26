import { Fragment } from 'react';
import { Copy } from 'lucide-react';
import { IconButton } from '@/components/common/IconButton';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { SidePanel, SidePanelSection } from '@/components/common/SidePanel';
import { ChatTime } from '@/components/claude-input/lib/chatTime';
import type { DemoBus } from '../../../lib/demoBus';
import { EventSubject } from '../../../lib/eventSubject';
import { EventTime } from '../../../lib/eventTime';
import { EventWords } from '../../../lib/eventWords';
import type { DemoEvent } from '../../../lib/interfaces/DemoEvent';

// The panel beside option B's table, for the event you clicked (event): what happened and what it
// means, what it's about, when it happened, to the millisecond, by its host's clock, and every
// field of it as it was published, to copy as JSON. For a session's event, it opens the session, or
// has the table show only that session's events (onOnlySession). Where the page hasn't room for
// both, it covers the table (covering; see SidePanel).
interface EventPanelProps {
  bus: DemoBus;
  event: DemoEvent;
  covering: boolean;
  onOnlySession: (title: string) => void;
  onClose: () => void;
}

export function EventPanel({ bus, event, covering, onOnlySession, onClose }: EventPanelProps) {
  const session = EventSubject.session(event);
  const subject = EventSubject.nameOf(event);
  const host = bus.hostOf(event.hostId);
  const fields = { type: event.type, occurredAt: event.occurredAt, ...event.details };

  function handleOpenSession() {
    if (session) bus.say(`Opens the chat of “${session.title}”, as its row in the sidebar does.`);
  }

  function handleOnlySession() {
    if (session) onOnlySession(session.title);
  }

  function handleCopy() {
    bus.say("Copies the event as JSON, as the app's other copy buttons do.");
  }

  return (
    <SidePanel
      title={EventWords.title(event)}
      subtitle={EventWords.change(event) && EventWords.type(event.type)}
      storageKey="demo-event-panel-width"
      covering={covering}
      onClose={onClose}
      actions={
        session && (
          <>
            {session.openable && (
              <button type="button" onClick={handleOpenSession} className={PageButtons.SECONDARY_SM}>
                Open session
              </button>
            )}
            <button type="button" onClick={handleOnlySession} className={PageButtons.SECONDARY_SM}>
              Only this session
            </button>
          </>
        )
      }
    >
      <p className="text-control text-pretty text-foreground">{EventWords.meaning(event)}</p>
      {subject && (
        <SidePanelSection title="Subject">
          <p className="text-control text-pretty text-foreground">{subject}</p>
        </SidePanelSection>
      )}
      <SidePanelSection title="Published">
        <p className="text-control text-foreground tabular-nums">
          {ChatTime.day(event.occurredAt)}, {EventTime.exact(event.occurredAt)}
        </p>
        <p className="text-small text-muted-foreground">{host?.kind === 'local' ? 'On your local machine' : `On ${host?.name}, by its own clock`}</p>
      </SidePanelSection>
      <SidePanelSection title="Every field">
        <div className="relative rounded-md border border-border bg-card py-2 pr-9 pl-3">
          <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 font-mono text-small">
            {Object.entries(fields).map(([name, value]) => (
              <div key={name} className="contents">
                <dt className="text-muted-foreground">{name}</dt>
                <FieldValue value={value} />
              </div>
            ))}
          </dl>
          <span className="absolute top-1.5 right-1.5">
            <IconButton label="Copy as JSON" tooltip="Copy as JSON" onClick={handleCopy}>
              <Copy size={14} strokeWidth={1.5} aria-hidden="true" />
            </IconButton>
          </span>
        </div>
      </SidePanelSection>
    </SidePanel>
  );
}

// The value of one of an event's fields. One that's too long for its line, such as the type, which
// is a class's name, wraps between its words rather than inside one.
interface FieldValueProps {
  value: string | number;
}

function FieldValue({ value }: FieldValueProps) {
  const words = String(value).split(/(?=[A-Z])/);
  return (
    <dd className="break-words text-foreground">
      {words.map((word, index) => (
        <Fragment key={index}>
          <wbr />
          {word}
        </Fragment>
      ))}
    </dd>
  );
}
