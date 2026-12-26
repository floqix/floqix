import { useState } from 'react';
import { ChatTime } from '@/components/claude-input/lib/chatTime';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { ToolbarSearch } from '@/components/common/ToolbarSearch';
import type { BusItem, DemoBus } from '../../lib/demoBus';
import { EventDays } from '../../lib/eventDays';
import { EventTime } from '../../lib/eventTime';
import type { Outage } from '../../lib/interfaces/Outage';
import { DemoFrame } from '../demo-frame/DemoFrame';
import { EventCount } from '../EventCount';
import { HostNotices } from '../HostNotices';
import { NewEventsButton } from '../NewEventsButton';
import { OlderEvents } from '../OlderEvents';
import { PerformancePage } from '../PerformancePage';
import { EventFilter } from '../search-demo/lib/eventFilter';
import { LogLine } from './components/LogLine';
import { LogFollow } from './lib/logFollow';

// How many events it shows at first, and how many more each time you ask.
const STEP = 100;

// Option C: a log of the events as they were published, with the newest at its end, which it
// follows as a chat does.
export function LogDemo() {
  return (
    <DemoFrame hint="It follows the newest, at the bottom. Scroll up or open a line, then send a message: the log stays where you are.">{(bus) => <LogPage bus={bus} />}</DemoFrame>
  );
}

// The page of option C: a line for each event, the oldest first, in a log that has the height the
// page has left and scrolls on its own, under a bar with how many there are and the search. While
// it doesn't follow its end, a button goes there, and says how many have come since.
interface LogPageProps {
  bus: DemoBus;
}

function LogPage({ bus }: LogPageProps) {
  const [query, setQuery] = useState('');
  const [openIds, setOpenIds] = useState<ReadonlySet<number>>(new Set());
  const [limit, setLimit] = useState(STEP);
  const follow = LogFollow.useLogFollow();
  const matching = EventFilter.ALL.withQuery(query).shown<BusItem>(bus.items(), bus);
  const waiting = matching.filter((item) => follow.isNew(item.id)).length;
  // Those that came while it held still don't push the oldest lines out.
  const shown = matching.slice(-limit - waiting);
  const days = EventDays.of(shown);

  function handleScroll() {
    follow.scrolled(bus.latestId());
  }

  function handleToggle(id: number) {
    setOpenIds(openIds.has(id) ? new Set([...openIds].filter((each) => each !== id)) : new Set([...openIds, id]));
  }

  function handleOpened(body: HTMLElement) {
    follow.opened(body, bus.latestId());
  }

  function handleShowMore() {
    setLimit(limit + STEP);
  }

  function handleShowLatest() {
    follow.toEnd();
  }

  function handleQueryChange(next: string) {
    setQuery(next);
  }

  function handleClearSearch() {
    setQuery('');
  }

  function handleClear() {
    setOpenIds(new Set());
    follow.toEnd();
  }

  return (
    <PerformancePage bus={bus} line="every event published on the event bus, as it was published, the newest last." fills onClear={handleClear}>
      <section aria-label="Event bus" className="flex min-h-0 flex-1 flex-col gap-2">
        <div className="flex min-h-7 items-center gap-3 pl-4">
          <div className="flex min-w-0 flex-1 items-baseline gap-2">
            <h5 className="shrink-0 text-label font-medium text-foreground">Event bus</h5>
            <EventCount bus={bus} shown={query ? matching.length : undefined} />
          </div>
          <ToolbarSearch label="Search events" query={query} onQueryChange={handleQueryChange} />
        </div>
        <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-md bg-card">
          <div
            ref={follow.ref}
            role="log"
            aria-label="Events on the event bus"
            tabIndex={0}
            onScroll={handleScroll}
            className="min-h-0 flex-1 overflow-y-auto py-1 outline-none [overflow-anchor:none] [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
          >
            {bus.items().length === 0 && (
              <p className="px-4 py-2 text-control text-pretty text-muted-foreground">No events yet. Send a message in any session, and what its host publishes shows here.</p>
            )}
            {bus.items().length > 0 && shown.length === 0 && (
              <div className="flex flex-col items-center gap-1 py-12 text-center">
                <p className="text-control font-medium text-foreground">No events match.</p>
                <button type="button" onClick={handleClearSearch} className={PageButtons.QUIET_SM}>
                  Clear search
                </button>
              </div>
            )}
            {shown.length > 0 && <OlderEvents bus={bus} more={matching.length - shown.length} step={STEP} onShowMore={handleShowMore} />}
            {days.map((day) => (
              <div key={day.start}>
                {days.length > 1 && <p className="px-7 pt-3 pb-1 text-small font-medium text-muted-foreground">{ChatTime.day(day.start)}</p>}
                {day.items.map((item) =>
                  item.is === 'outage' ? (
                    <OutageLine key={item.id} bus={bus} outage={item} />
                  ) : (
                    <LogLine key={item.id} bus={bus} event={item} open={openIds.has(item.id)} onToggle={() => handleToggle(item.id)} onOpened={handleOpened} />
                  ),
                )}
              </div>
            ))}
          </div>
          {!follow.follows() && (
            <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center">
              <div className="pointer-events-auto">
                <NewEventsButton count={waiting} towards="down" onShow={handleShowLatest} />
              </div>
            </div>
          )}
          <div className="flex flex-col divide-y divide-border border-t border-border empty:hidden">
            <HostNotices bus={bus} />
          </div>
        </div>
      </section>
    </PerformancePage>
  );
}

// The line of a while in which a host was offline (outage).
interface OutageLineProps {
  bus: DemoBus;
  outage: Outage;
}

function OutageLine({ bus, outage }: OutageLineProps) {
  return (
    <p className="py-1 pr-3 pl-7 text-small text-pretty text-muted-foreground">
      <span className="font-mono tabular-nums">{EventTime.exact(outage.to)}</span> {bus.hostOf(outage.hostId)?.name} was offline from {EventTime.toSecond(outage.from)} until now.
      What was published there meanwhile isn't here.
    </p>
  );
}
