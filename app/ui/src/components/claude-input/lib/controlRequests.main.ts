// Runs in the main process (see the top of main.ts): the control requests the app makes of
// the claude a chat works with (see TabClaude in tabClaude.main.ts), each a line of
// stream-json on claude's stdin, and what's done with claude's answer to each, a
// control_response line with the request's ID, which TabClaude hands on (see answered).
// It needs nothing of Electron's.
import crypto from 'node:crypto';
import type { ClaudeCli } from '../../../lib/claude-cli/claudeCli.main.ts';
import type { ControlResponse } from '../../../lib/claude-client/interfaces/ControlResponse.main.ts';

export class ControlRequests {
  private readonly cli: ClaudeCli;
  // The requests claude hasn't answered yet, by their IDs, each with what's done with its
  // answer.
  private readonly waiting = new Map<string, (response: ControlResponse) => void>();

  // The control requests made of cli.
  constructor(cli: ClaudeCli) {
    this.cli = cli;
  }

  // Asks claude request, with an ID of its own that starts with kind, such as 'mode', and
  // calls then with claude's answer, or with an error once claude has ended (see end).
  ask(kind: string, request: Record<string, unknown>, then: (response: ControlResponse) => void) {
    const id = `${kind}-${crypto.randomUUID()}`;
    this.waiting.set(id, then);
    this.cli.write(ControlRequests.line(id, request));
  }

  // Asks claude request, with the ID id, or one of its own, and leaves its answer unread,
  // as what claude does comes as messages of its own.
  send(request: Record<string, unknown>, id: string = crypto.randomUUID()) {
    this.cli.write(ControlRequests.line(id, request));
  }

  // Hands claude's answer to a request (response) to what waits on it, if anything does.
  answered(response: ControlResponse) {
    const id = response.request_id ?? '';
    const then = this.waiting.get(id);
    if (!then) return;
    this.waiting.delete(id);
    then(response);
  }

  // claude has ended: what waits on an answer gets an error, as none will come.
  end() {
    for (const then of this.waiting.values()) then({ subtype: 'error', error: 'claude exited.' });
    this.waiting.clear();
  }

  // A control request (request) as a line for claude's stdin, with the ID id, as it's
  // written here and to a claude started for one request (see OneOffClaude).
  static line(id: string, request: Record<string, unknown>) {
    return `${JSON.stringify({ type: 'control_request', request_id: id, request })}\n`;
  }
}
