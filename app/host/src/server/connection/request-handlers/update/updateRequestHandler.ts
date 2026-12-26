// Updates the host server to the latest version, and has it restart as that once the app has
// been told (see HostServerUpdate).
import type { HostServerUpdate } from '../../../../host-server-update/hostServerUpdate.ts';
import { Refusal } from '../../../../refusal.ts';
import { RequestHandler } from '../requestHandler.ts';
import type { RequestInput } from '../requestInput.ts';
import { UpdateRequestOutput } from './updateRequestOutput.ts';

export class UpdateRequestHandler extends RequestHandler {
  private readonly update: HostServerUpdate | undefined;

  // On a server that updates itself (update), if it does.
  constructor(update: HostServerUpdate | undefined) {
    super();
    this.update = update;
  }

  isMatch(given: RequestInput) {
    return given.method === 'update';
  }

  handle() {
    if (!this.update) throw new Refusal("This host server doesn't update itself.");
    return new UpdateRequestOutput(this.update);
  }
}
