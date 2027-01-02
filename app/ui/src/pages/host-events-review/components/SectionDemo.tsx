import { BusEventReadings } from '@/components/performance-monitor/lib/bus-event-readings/busEventReadings';
import type { DemoHost } from '../lib/demo-host/demoHost';
import { DemoFrame } from './DemoFrame';
import { EventsCard } from './EventsCard';
import { EventTablePage } from './EventTablePage';
import { HealthCard } from './HealthCard';
import { HostBar } from './HostBar';
import { HostSummary } from './HostSummary';

// How many events the section lists at first.
const FIRST = 10;

// Option A: the host's events in a section of its page, under Health.
export function SectionDemo() {
  return (
    <DemoFrame hint="Scroll down to Event bus, click an event, and press Refresh.">
      {(host) => <SectionPage host={host} />}
    </DemoFrame>
  );
}

// The host's page (host), which reads the events as it opens, and lists the newest ten at first, so
// that Health and the events fit on one page.
interface SectionPageProps {
  host: DemoHost;
}

function SectionPage({ host }: SectionPageProps) {
  const readings = BusEventReadings.useBusEventReadings(host.keepsEvents(), host.readEvents);

  return (
    <EventTablePage name={host.listing().name} bar={<HostBar host={host} />} readings={readings}>
      {({ openId, onToggle }) => (
        <>
          <HostSummary host={host} />
          <HealthCard host={host} />
          <EventsCard title="Event bus" host={host} readings={readings} first={FIRST} openId={openId} onToggle={onToggle} />
        </>
      )}
    </EventTablePage>
  );
}
