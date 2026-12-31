import { EventCount } from '@/components/performance-monitor/components/events-section/components/EventCount';
import type { DemoBus } from '../lib/demoBus';
import { EventReadings } from '../lib/eventReadings';
import { DemoFrame } from './DemoFrame';
import { EventsPage } from './EventsPage';
import { LiveStatus } from './LiveStatus';

// Option A: the tab works as it does now, and says that it's live.
export function LiveDemo() {
  return <DemoFrame hint="Send a message, and its events come in by themselves. Then try Reading fails, for what it says when it isn't live.">{(bus) => <LivePage bus={bus} />}</DemoFrame>;
}

interface LivePageProps {
  bus: DemoBus;
}

function LivePage({ bus }: LivePageProps) {
  const readings = EventReadings.useEventReadings(bus);

  return (
    <EventsPage
      readings={readings}
      events={readings.listed()}
      heading={
        <>
          <LiveStatus readings={readings} />
          <EventCount all={readings.count()} onBus={readings.onBus()} />
        </>
      }
    />
  );
}
