import type { HostSetupRun } from './interfaces/HostSetupRun.ts';
import type { LinuxHost } from './interfaces/LinuxHost.ts';
import { PretendHostSetup } from './pretend-host-setup/pretendHostSetup.ts';

// How Add a host starts setting a Linux host up, once Connect is pressed. The real setup
// over SSH isn't built yet, so it plays PretendHostSetup's new computer, whatever address
// it's given, and changes nothing there, which New project says under Add a host's title
// (see NewProjectDialog). The real setup, once it's built, starts here, and reports
// through HostSetupRun as the stand-in does, and that line goes.
export class HostSetupRuns {
  static start(host: LinuxHost): HostSetupRun {
    return new PretendHostSetup(host, 'fresh');
  }
}
