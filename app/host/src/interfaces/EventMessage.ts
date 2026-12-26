import type { ProcessEvent } from '../protocol.ts';

// What the server sends a connection for each event of a process it follows.
export interface EventMessage {
  method: 'event';
  params: ProcessEvent;
}
