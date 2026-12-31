import { EventCount } from '@/components/performance-monitor/components/events-section/components/EventCount';
import type { DemoBus } from '../lib/demoBus';
import { EventReadings } from '../lib/eventReadings';
import { DemoFrame } from './DemoFrame';
import { EventsPage } from './EventsPage';
import { RefreshLine } from './RefreshLine';

// Option B: the tab works as it does now, says when it was last updated, and has a Refresh button,
// which also tries a host that's offline again.
export function RefreshDemo() {
  return <DemoFrame hint="Press Refresh. Then send a message and press it again. With SSH host offline, it has something to do.">{(bus) => <RefreshPage bus={bus} />}</DemoFrame>;
}

interface RefreshPageProps {
  bus: DemoBus;
}

function RefreshPage({ bus }: RefreshPageProps) {
  const readings = EventReadings.useEventReadings(bus);

  return (
    <EventsPage
      readings={readings}
      events={readings.listed()}
      reconnects={false}
      heading={
        <>
          <EventCount all={readings.count()} onBus={readings.onBus()} />
          <RefreshLine readings={readings} />
        </>
      }
    />
  );
}
