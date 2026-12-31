import type { BusEventListing } from '@/lib/bridge';
import { DemoScenario } from './demoScenario';

// No event bus has received anything yet, as when you've just installed the app.
export class NoEventsScenario extends DemoScenario {
  readonly label = 'No events yet';

  override events(): BusEventListing[] {
    return [];
  }
}
