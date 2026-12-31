// Updates the host server to the latest version, and has it restart as that once the app has
// been told (see HostServerUpdater).
import type { HostServerUpdater } from '../../../../host-server-updater/hostServerUpdater.ts';
import { Refusal } from '../../../../protocol/refusal.ts';
import { RequestHandler } from '../requestHandler.ts';
import type { RequestInput } from '../requestInput.ts';
import { UpdateRequestOutput } from './updateRequestOutput.ts';

export class UpdateRequestHandler extends RequestHandler {
  private readonly updater?: HostServerUpdater;

  // On a server that updates itself (updater), if it does.
  constructor(updater?: HostServerUpdater) {
    super();
    this.updater = updater;
  }

  isMatch(given: RequestInput) {
    return given.method === 'update';
  }

  handle() {
    if (!this.updater) throw new Refusal("This host server doesn't update itself.");
    return new UpdateRequestOutput(this.updater);
  }
}
