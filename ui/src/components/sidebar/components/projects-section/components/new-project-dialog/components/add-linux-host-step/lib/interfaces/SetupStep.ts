import type { LinuxSetupStep } from '../../../../../../../../../../lib/bridge.ts';

// A step of setting up a Linux host, as Add a host shows it: as the main process says it
// is, with how long it took, or has taken so far, in seconds (elapsed).
export interface SetupStep extends LinuxSetupStep {
  elapsed: number;
}
