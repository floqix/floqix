import { useEffect, useRef } from 'react';
import { ChevronLeft } from '@mynaui/icons-react';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { BusEventReadings } from '@/components/performance-monitor/lib/bus-event-readings/busEventReadings';
import type { DemoHost } from '../lib/demo-host/demoHost';
import { EventsCard } from './EventsCard';
import { EventTablePage } from './EventTablePage';

// The page of a host's event bus (host), which takes the host's page's place: every event that it
// has received, read as the page opens, with a way back to the host's page (onBack), named for the
// host. As it opens, its heading takes the focus, as the host's name does on the host's page.
interface BusPageProps {
  host: DemoHost;
  onBack: () => void;
}

export function BusPage({ host, onBack }: BusPageProps) {
  const readings = BusEventReadings.useBusEventReadings(host.keepsEvents(), host.readEvents);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const { name } = host.listing();

  useEffect(() => headingRef.current?.focus({ preventScroll: true }), []);

  function handleBack() {
    onBack();
  }

  return (
    <EventTablePage
      name={`Event bus on ${host.nameInSentence()}`}
      bar={
        <button type="button" onClick={handleBack} className={PageButtons.QUIET_SM}>
          <ChevronLeft size={14} aria-hidden="true" />
          {name}
        </button>
      }
      readings={readings}
    >
      {({ openId, onToggle }) => (
        <>
          <header className="flex flex-col gap-1">
            <h4 ref={headingRef} tabIndex={-1} className="text-heading text-foreground outline-none">
              Event bus
            </h4>
            <p className="text-control text-pretty text-muted-foreground">Every event that the event bus on {host.nameInSentence()} has received, the newest first. Any still on the bus are at the top.</p>
          </header>
          <EventsCard title="Events" host={host} readings={readings} openId={openId} onToggle={onToggle} />
        </>
      )}
    </EventTablePage>
  );
}
