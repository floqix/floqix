import type { LinuxSetupState } from '../../../../../../../../../../../lib/bridge.ts';

// What the steps of a Linux host's setup have found so far, for those after them.
export interface SetupFindings {
  // The line that says how to reach the host (see HostLine).
  reach: string;
  // The user the app's commands run as there.
  user: string;
  // The host's architecture, as it names it.
  arch: string | undefined;
  // Whether the host server that's running there started before the files it's now installed
  // with.
  serverIsOutdated: boolean;
  // What the page adds the host with, once the app can run Claude there.
  host: LinuxSetupState['host'];
}
