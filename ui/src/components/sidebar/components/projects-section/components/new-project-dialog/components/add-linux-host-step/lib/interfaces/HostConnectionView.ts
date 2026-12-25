import type { LinuxSetupState } from '../../../../../../../../../../lib/bridge.ts';
import type { ConnectionProblem } from '../connectionDetails.ts';
import type { SetupStep } from './SetupStep.ts';

// The Linux host that Add a host sets up, as it shows it now (see HostSetupRun).
export interface HostConnectionView {
  // Where the app reaches it, as typed.
  address: string;
  port: string;
  // What's wrong with the address or the port, once you've stopped typing.
  problem?: ConnectionProblem;
  // The setup's steps, as they are by now, or undefined while there's nowhere to connect to.
  steps?: readonly SetupStep[];
  // How the app reaches the host, and who it runs Claude as there, once it can, or null.
  host: LinuxSetupState['host'];
  // Whether it has taken so long since you copied the command that something may be in the
  // way.
  overdue: boolean;
  // Whether the app has connected, and shows the setup in place of the fields.
  settingUp: boolean;
  // Whether you've gone back from that setup, which stopped it. Its steps stay as they were.
  stopped: boolean;
}
