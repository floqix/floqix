// Stops the local backend, as the app asks before it's replaced (see Requests).
import { Refusal } from '../../../../refusal.ts';
import { StopSignals } from '../../../../stopSignals.ts';
import { RequestHandler } from '../requestHandler.ts';
import type { RequestInput } from '../requestInput.ts';
import { StopRequestOutput } from './stopRequestOutput.ts';

export class StopRequestHandler extends RequestHandler {
  override readonly needsHello = false;

  private readonly local: boolean;

  // On the local backend (local), or another server, which refuses to stop.
  constructor(local: boolean) {
    super();
    this.local = local;
  }

  isMatch(given: RequestInput) {
    return given.method === 'stop';
  }

  handle() {
    if (!this.local) throw new Refusal('Only the local backend stops when the app asks.');
    return new StopRequestOutput(StopSignals.stop);
  }
}
