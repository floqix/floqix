import { useState } from 'react';
import type { DemoBus } from '../lib/demoBus';
import { TablePlace } from '../lib/tablePlace';
import { DemoFrame } from './demo-frame/DemoFrame';
import { EventsTable } from './events-table/EventsTable';
import { MetadataBox } from './MetadataBox';
import { PerformancePage } from './PerformancePage';

// Option B: a line to each event, which unfolds its metadata under it as you click it.
export function UnderRowDemo() {
  return <DemoFrame hint="Click an event for its metadata, and again to close it. Several can be open at once.">{(bus) => <UnderRowPage bus={bus} />}</DemoFrame>;
}

interface UnderRowPageProps {
  bus: DemoBus;
}

function UnderRowPage({ bus }: UnderRowPageProps) {
  // The IDs of the events that are open.
  const [open, setOpen] = useState<ReadonlySet<number>>(new Set());
  const place = TablePlace.useTablePlace(bus.events(), open);

  function handleToggle(id: number, row: Element) {
    place.hold(row);
    const others = [...open].filter((each) => each !== id);
    setOpen(new Set(open.has(id) ? others : [...others, id]));
  }

  function handleCopy() {
    bus.say("Copies the metadata as JSON, as the app's other copy buttons do.");
  }

  return (
    <PerformancePage line="Every event that the event bus has received, the newest first. Any still on the bus are at the top." scrollerRef={place.ref} onScroll={place.scrolled}>
      <EventsTable
        bus={bus}
        open={open}
        unfolds
        onToggle={handleToggle}
        under={(event) =>
          open.has(event.id) && (
            <div className="pt-2">
              <MetadataBox metadata={event.metadata} on="card" onCopy={handleCopy} />
            </div>
          )
        }
      />
    </PerformancePage>
  );
}
