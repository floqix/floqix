import type { Method } from '../protocol.ts';
import type { Requests } from './Requests.ts';

// The server's answer to a request (see protocol.ts): the request's ID, as the request had it,
// which the answer to a line that had none leaves out; and what the request came to (result), or
// why it failed (error), which has only the other. The app's requests have a string for their
// ID, and a server that tries out another version a number (see DownloadedServer), so what reads
// the ID checks which it is. A server from before IDs could be left out said null for none.
export interface Response {
  id?: unknown;
  result?: Requests[Method]['result'];
  error?: { message: string };
}
