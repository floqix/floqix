import { useMemo, useRef, useState } from 'react';
import { SidePanelRoom } from '@/lib/sidePanelRoom';
import type { DemoBus } from '../../lib/demoBus';
import { TablePlace } from '../../lib/tablePlace';
import { DemoFrame } from '../demo-frame/DemoFrame';
import { EventsTable } from '../events-table/EventsTable';
import { PerformancePage } from '../PerformancePage';
import { EventPanel } from './components/EventPanel';

// Option C: a line to each event, which opens its metadata in a panel beside the table as you click
// it, as a host's details open on Hosts.
export function PanelDemo() {
  return <DemoFrame hint="Click an event for its metadata, then another. Click it again, or the panel's close button, to close it.">{(bus) => <PanelPage bus={bus} />}</DemoFrame>;
}

// The page of option C, and the panel beside it, or over it where there's no room for both.
interface PanelPageProps {
  bus: DemoBus;
}

function PanelPage({ bus }: PanelPageProps) {
  const rowRef = useRef<HTMLDivElement>(null);
  const covering = SidePanelRoom.useTooNarrow(rowRef);
  const [openId, setOpenId] = useState<number | null>(null);
  // The row of the event you opened last.
  const openRowRef = useRef<Element>(null);
  const open = useMemo(() => new Set(openId === null ? [] : [openId]), [openId]);
  const place = TablePlace.useTablePlace(bus.events(), open);
  const event = bus.events().find((each) => each.id === openId);

  function handleToggle(id: number, row: Element) {
    place.hold(row);
    openRowRef.current = row;
    setOpenId(id === openId ? null : id);
  }

  function handleClose() {
    if (openRowRef.current) place.hold(openRowRef.current);
    setOpenId(null);
  }

  function handleCopy() {
    bus.say("Copies the metadata as JSON, as the app's other copy buttons do.");
  }

  return (
    <div ref={rowRef} className="relative flex h-full min-h-0">
      <PerformancePage
        line="Every event that the event bus has received, the newest first. Any still on the bus are at the top."
        covered={covering && event !== undefined}
        scrollerRef={place.ref}
        onScroll={place.scrolled}
      >
        <EventsTable bus={bus} open={open} onToggle={handleToggle} />
      </PerformancePage>
      {event && <EventPanel event={event} covering={covering} onCopy={handleCopy} onClose={handleClose} />}
    </div>
  );
}
