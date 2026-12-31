import { EventCount } from '@/components/performance-monitor/components/events-section/components/EventCount';
import type { DemoBus } from '../lib/demoBus';
import { EventReadings } from '../lib/eventReadings';
import { UnseenEvents } from '../lib/unseenEvents';
import { DemoFrame } from './DemoFrame';
import { EventsPage } from './EventsPage';
import { LiveStatus } from './LiveStatus';
import { NewEventsButton } from './NewEventsButton';

// Option D: the tab says that it's live, as in option A, and when events come in out of sight above
// what you're reading, a button goes to them.
export function FollowDemo() {
  return <DemoFrame hint="Scroll down, then send a message, and press the button that appears.">{(bus) => <FollowPage bus={bus} />}</DemoFrame>;
}

interface FollowPageProps {
  bus: DemoBus;
}

function FollowPage({ bus }: FollowPageProps) {
  const readings = EventReadings.useEventReadings(bus);
  const unseen = UnseenEvents.useUnseenEvents(readings.listed());

  return (
    <EventsPage
      readings={readings}
      events={unseen.listed()}
      heading={
        <>
          <LiveStatus readings={readings} />
          <EventCount all={readings.count()} onBus={readings.onBus()} />
        </>
      }
      over={<NewEventsButton count={unseen.count()} onShow={unseen.show} />}
      scrollerRef={unseen.ref}
      onScroll={unseen.scrolled}
    />
  );
}
