import type { CommandTiming, LinuxSetupState, PairingRequest } from '../../../../../../../../../../lib/bridge.ts';
import type { HostSetupBridge } from './hostSetupRun.ts';

// The main process, as hostSetupRun.test.ts has a HostSetupRun ask it for setups: it runs
// none, but records what it's asked for, in order, and tells the run where the last setup it
// started has got to when the test says so.
export class RecordingHostSetupBridge implements HostSetupBridge {
  readonly asked: (PairingRequest | CommandTiming | 'retry' | 'stop')[] = [];
  private setupId = '';
  private listener: ((setupId: string, state: LinuxSetupState) => void) | undefined;

  async startLinuxSetup(setupId: string, request: PairingRequest) {
    this.setupId = setupId;
    this.asked.push(request);
  }

  async retryLinuxSetup() {
    this.asked.push('retry');
  }

  async linuxCommandMayHaveRun(_setupId: string, timing: CommandTiming) {
    this.asked.push(timing);
  }

  async stopLinuxSetup() {
    this.asked.push('stop');
  }

  onLinuxSetup(listener: (setupId: string, state: LinuxSetupState) => void) {
    this.listener = listener;
    return () => {
      this.listener = undefined;
    };
  }

  tell(state: LinuxSetupState) {
    this.listener?.(this.setupId, state);
  }
}
