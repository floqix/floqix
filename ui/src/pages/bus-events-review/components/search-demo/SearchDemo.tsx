import { useRef, useState } from 'react';
import { Pause, Play } from '@mynaui/icons-react';
import { ToolbarSearch } from '@/components/common/ToolbarSearch';
import { ToolbarButton } from '@/components/tasks-page/lib/toolbarButton';
import { SidePanelRoom } from '@/lib/sidePanelRoom';
import type { DemoBus } from '../../lib/demoBus';
import { DemoFrame } from '../demo-frame/DemoFrame';
import { EventCount } from '../EventCount';
import { NewEventsButton } from '../NewEventsButton';
import { PerformancePage } from '../PerformancePage';
import { EventList } from './components/EventList';
import { EventPanel } from './components/EventPanel';
import { ShowMenu } from './components/ShowMenu';
import { EventFilter } from './lib/eventFilter';
import { FeedHold } from './lib/feedHold';

// The room between the bar over the table and the table, in px.
const UNDER_BAR = 8;

// Option B: a table with a row of one line for each event, which you search and filter, and whose
// rows open a panel beside it with all there is of an event.
export function SearchDemo() {
  return (
    <DemoFrame hint="Click an event to open it. Then send a message while it's open, once you've scrolled down, or after Pause: what's new waits behind a button.">
      {(bus) => <SearchPage bus={bus} />}
    </DemoFrame>
  );
}

// The page of option B. Over its table is a bar that stays at the top as the table scrolls under
// it: the heading, how many events there are, the search, Show and Pause. New events come in at the
// table's top while you're there. While you've scrolled down, have an event open or paused it, they
// wait behind a button, which takes the count's place in the bar (see FeedHold).
interface SearchPageProps {
  bus: DemoBus;
}

function SearchPage({ bus }: SearchPageProps) {
  const rowRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const covering = SidePanelRoom.useTooNarrow(rowRef);
  const hold = FeedHold.useFeedHold();
  const [filter, setFilter] = useState(EventFilter.ALL);
  const [openId, setOpenId] = useState<number | null>(null);
  const items = filter.shown(hold.shown(bus.items()), bus);
  const waiting = filter.shown(hold.waiting(bus.items()), bus).length;
  const open = bus.events().find((event) => event.id === openId);
  const paused = hold.isHeld('paused');

  // How far the table's top is over where the bar leaves it, in px, once you've scrolled down it.
  function scrolledBy() {
    const [bar, list] = [barRef.current, listRef.current];
    return bar && list ? bar.getBoundingClientRect().bottom + UNDER_BAR - list.getBoundingClientRect().top : 0;
  }

  function handleScroll() {
    if (scrolledBy() > 1) hold.hold('scrolled', bus.latestId());
    else hold.letGo('scrolled', bus.latestId());
  }

  // Shows the events that wait, at the top of the table.
  function handleShowLatest() {
    hold.showLatest(bus.latestId());
    if (scrollerRef.current && scrolledBy() > 0) scrollerRef.current.scrollTop -= scrolledBy();
  }

  function handlePause() {
    if (!paused) {
      hold.hold('paused', bus.latestId());
      return;
    }
    hold.letGo('paused', bus.latestId());
    handleShowLatest();
  }

  function handleToggle(id: number) {
    if (id === openId) {
      handleClose();
      return;
    }
    setOpenId(id);
    hold.hold('open', bus.latestId());
  }

  function handleClose() {
    setOpenId(null);
    hold.letGo('open', bus.latestId());
  }

  function handleOnlySession(title: string) {
    setFilter(EventFilter.ALL.withQuery(title));
    if (covering) handleClose();
  }

  function handleQueryChange(query: string) {
    setFilter(filter.withQuery(query));
  }

  function handleClear() {
    setOpenId(null);
    hold.reset();
  }

  return (
    <div ref={rowRef} className="relative flex h-full min-h-0">
      <PerformancePage
        bus={bus}
        line="every event published on the event bus, the newest first. Clear, use the app, then come back to see what was published."
        steady
        covered={covering && open !== undefined}
        scrollerRef={scrollerRef}
        onScroll={handleScroll}
        onClear={handleClear}
      >
        <section aria-label="Event bus" className="flex flex-col gap-2">
          <div ref={barRef} className="sticky top-0 z-10 flex flex-wrap items-center gap-x-3 gap-y-1 bg-background py-1.5 pl-4">
            <div className="flex min-h-7 grow items-center gap-2">
              <h5 className="shrink-0 text-label font-medium text-foreground">Event bus</h5>
              {/* As wide and as tall with either, so the table never moves as events come. */}
              <div className="flex min-w-32 items-center">
                {waiting > 0 ? (
                  <NewEventsButton count={waiting} towards="up" onShow={handleShowLatest} />
                ) : (
                  <EventCount bus={bus} shown={filter === EventFilter.ALL ? undefined : filter.shown(bus.events(), bus).length} />
                )}
              </div>
            </div>
            <div className="flex min-w-0 items-center gap-1">
              <ToolbarSearch label="Search events" query={filter.query} onQueryChange={handleQueryChange} />
              <ShowMenu bus={bus} filter={filter} onChange={setFilter} />
              <button type="button" onClick={handlePause} className={ToolbarButton.LOOK}>
                {paused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
                {paused ? 'Resume' : 'Pause'}
              </button>
            </div>
          </div>
          <div ref={listRef}>
            <EventList bus={bus} items={items} filter={filter} openId={openId} onToggle={handleToggle} onFilterChange={setFilter} />
          </div>
        </section>
      </PerformancePage>
      {open && <EventPanel key={open.id} bus={bus} event={open} covering={covering} onOnlySession={handleOnlySession} onClose={handleClose} />}
    </div>
  );
}
