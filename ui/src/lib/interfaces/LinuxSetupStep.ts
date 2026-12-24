import type { LinuxSetupStepId, LinuxSetupStepState } from '../bridge.ts';
import type { LinuxSetupOutputLine } from './LinuxSetupOutputLine.ts';

// A step of setting up a Linux host, as the main process tells the page (see LinuxSetup in
// add-linux-host-step's lib/linux-setup/): where it has got to, what it found, and what it
// ran there. The words it's shown with are the page's (see HostSetupSteps).
export interface LinuxSetupStep {
  id: LinuxSetupStepId;
  state: LinuxSetupStepState;
  // While it runs, whether it's still finding out what's there, such as whether Claude
  // Code is installed, before it says that it installs it.
  checking: boolean;
  // The version it installed or found, such as Node.js's, or null until it knows.
  version: string | null;
  // What it found on the host, in a few words, such as its operating system and
  // architecture, "Ubuntu 24.04 · x86-64", or the user to sign in to Claude as there.
  found: string | null;
  // Why it failed, in a sentence or two, once it has, or what it waits for, while it does.
  problem: string | null;
  // The command it asks the user to run on the host, while it waits on them.
  command: string | null;
  // How much of its download has come, from 0 to 1, while one does, and how much there is
  // in all, in bytes.
  progress: number | null;
  size: number | null;
  // When it started and when it ended, in seconds after the setup did, or null before it
  // has. One that waits on the user hasn't ended.
  started: number | null;
  ended: number | null;
  output: LinuxSetupOutputLine[];
}
