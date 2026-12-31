import type { ProcessEvent } from './ProcessEvent.ts';
import type { Response } from './Response.ts';

// What the server sends a connection, a line of JSON each: the answer to a request (see
// Response), or an event of a process it follows (see EventMessage), whose method is event.
export interface ServerMessage extends Response {
  method?: string;
  params?: ProcessEvent;
}
