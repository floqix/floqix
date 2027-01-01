// Gives the host server what updates it, as HostServerUpdater, so that nothing else knows which it
// is: the one that downloads the latest version. A test that runs a server itself gives that a
// mock, and one of the whole program has this one download an archive of its own (see ARCHIVE in
// ServerSettings).
import { ServerSettings } from '../../server-settings/serverSettings.ts';
import type { HostServerUpdater } from './hostServerUpdater.ts';
import type { HostServerUpdaterOptions } from './HostServerUpdaterOptions.ts';
import { RealHostServerUpdater } from './real-host-server-updater/realHostServerUpdater.ts';

export class HostServerUpdaterProvider {
  static get(options: HostServerUpdaterOptions): HostServerUpdater {
    return new RealHostServerUpdater({ ...options, archive: ServerSettings.ARCHIVE });
  }
}
