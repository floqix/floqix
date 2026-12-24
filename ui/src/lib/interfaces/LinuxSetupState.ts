import type { LinuxSetupStep } from './LinuxSetupStep.ts';

// Where setting up a Linux host has got to, as the main process tells the page (see
// LinuxSetup in add-linux-host-step's lib/linux-setup/): its steps, in the order they run,
// and once the app can run Claude there, what it keeps of the host (host): the line that
// says how to reach it (reach, see HostLine), and the user Claude runs as there.
export interface LinuxSetupState {
  steps: LinuxSetupStep[];
  host: { reach: string; user: string } | null;
}
