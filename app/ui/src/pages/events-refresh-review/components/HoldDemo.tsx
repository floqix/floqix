import { EventCount } from '@/components/performance-monitor/components/events-section/components/EventCount';
import type { DemoBus } from '../lib/demoBus';
import { EventReadings } from '../lib/eventReadings';
import { HeldEvents } from '../lib/heldEvents';
import { DemoFrame } from './DemoFrame';
import { EventsPage } from './EventsPage';
import { NewEventsBar } from './NewEventsBar';

// Option C: the table holds still, and the events that come in wait until you ask for them.
export function HoldDemo() {
  return <DemoFrame hint="Send a message, then show its events. Scroll down and send another: the button comes along.">{(bus) => <HoldPage bus={bus} />}</DemoFrame>;
}

interface HoldPageProps {
  bus: DemoBus;
}

function HoldPage({ bus }: HoldPageProps) {
  const readings = EventReadings.useEventReadings(bus);
  const held = HeldEvents.useHeldEvents(readings.listed());

  return (
    <EventsPage
      readings={readings}
      events={held.shown()}
      heading={<EventCount all={readings.count()} onBus={readings.onBus()} />}
      bar={<NewEventsBar waiting={held.waiting()} live={readings.live()} onShow={held.show} />}
      scrollerRef={held.ref}
    />
  );
}
