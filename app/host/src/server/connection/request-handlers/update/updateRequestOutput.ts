// The version that the host server has updated itself to, once it's installed, after which the
// server restarts.
import type { HostServerUpdate } from '../../../../host-server-update/hostServerUpdate.ts';
import type { Requests } from '../../../../interfaces/Requests.ts';
import { RequestOutput } from '../requestOutput.ts';

export class UpdateRequestOutput extends RequestOutput {
  readonly later: Promise<Requests['update']['result']>;

  private readonly update: HostServerUpdate;

  constructor(update: HostServerUpdate) {
    super();
    this.update = update;
    this.later = update.install().then((version) => ({ version }));
  }

  override afterReply() {
    this.update.restart();
  }
}
