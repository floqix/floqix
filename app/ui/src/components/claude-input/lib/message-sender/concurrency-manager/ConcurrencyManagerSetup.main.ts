import type { EventBus } from '../../../../../../../host/src/event-bus/eventBus.ts';
import type { SessionWait } from '../../../../../lib/interfaces/SessionWait.ts';
import type { SessionStatePublisher } from '../sessionStatePublisher.main.ts';
import type { SessionReaders } from '../session-readers/sessionReaders.main.ts';

// What ConcurrencyManager works with.
export interface ConcurrencyManagerSetup {
  // The bus that has what you send each session, until its reader has read it, and each change
  // of a session's state.
  bus: EventBus;
  // The sessions' readers, and the state each session is in.
  readers: SessionReaders;
  states: SessionStatePublisher;
  // Whether the app has a connection to the host with the ID hostId now.
  isConnected: (hostId: number) => boolean;
  // Tells the page which sessions wait their turn, each time that changes.
  tellPage: (waits: SessionWait[]) => void;
}
