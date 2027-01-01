// The version that the host server has updated itself to, once it's installed, after which the
// server restarts.
import type { HostServerUpdater } from '../../../../host-server-updater/hostServerUpdater.ts';
import type { Requests } from '../../../../protocol/interfaces/Requests.ts';
import { RequestOutput } from '../requestOutput.ts';

export class UpdateRequestOutput extends RequestOutput {
  readonly later: Promise<Requests['update']['result']>;

  private readonly updater: HostServerUpdater;

  constructor(updater: HostServerUpdater) {
    super();
    this.updater = updater;
    this.later = updater.install().then((version) => ({ version }));
  }

  override afterReply() {
    this.updater.restart();
  }
}
