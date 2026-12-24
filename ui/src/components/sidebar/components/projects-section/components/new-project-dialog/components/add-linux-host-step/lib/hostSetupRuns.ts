import type { HostSetupRun } from './interfaces/HostSetupRun.ts';
import type { LinuxHost } from './interfaces/LinuxHost.ts';
import { PretendHostSetup } from './pretend-host-setup/pretendHostSetup.ts';

// How Add a host starts setting a Linux host up, once Connect is pressed. The real setup
// over SSH isn't built yet, so it plays PretendHostSetup's new computer, which New project
// offers only where the hosts are stand-ins, in an app started with --mock-hosts (see
// SshHostSetup in New project's lib). The real setup, once it's built, starts here, and
// reports through HostSetupRun as the stand-in does.
export class HostSetupRuns {
  static start(host: LinuxHost): HostSetupRun {
    return new PretendHostSetup(host, 'fresh');
  }
}
