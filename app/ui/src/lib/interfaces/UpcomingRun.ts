import type { MessagePicks } from './MessagePicks.ts';

// A run that's to start in a chat for a message that isn't in its queue: the one that asks
// Claude to pick up the session's task, or one that goes again (see ResentMessage): the run's ID
// (id, a crypto.randomUUID()), since when the message waits to go (sentAt, a Date.now() time),
// which gives the session its place in line when it has to wait its turn (see
// ConcurrencyManager), and what the message goes with (see MessagePicks).
export interface UpcomingRun extends MessagePicks {
  id: string;
  sentAt: number;
}
