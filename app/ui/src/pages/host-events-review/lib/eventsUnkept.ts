import { UnsaidByHostServer } from '@/components/hosts-page/lib/unsaid-by-host-server/unsaidByHostServer';

// The host server is from before it kept the events that its event bus receives, so there are none
// to show, said as a host's page says what else a host server is too old for (see OutdatedNote).
export class EventsUnkept extends UnsaidByHostServer {
  sentence() {
    return "doesn't keep its events.";
  }

  updateWords() {
    return 'to see those that come in from then on.';
  }
}
