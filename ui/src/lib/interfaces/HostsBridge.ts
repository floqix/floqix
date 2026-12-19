import type { HostCheckProblem } from '../bridge.ts';

// Checking that the app can reach a host, for the Add a host popup (see
// AddHostDialog.main.ts), a step at a time, so the popup can say which is under way.
export interface HostsBridge {
  // Runs the step numbered step (from 0) of the check named check, of the host at
  // address, and resolves with what went wrong, or null once it has passed.
  checkStep(check: string, address: string, step: number): Promise<HostCheckProblem | null>;
  // Ends the step under way of the check named check, if any.
  stopCheck(check: string): Promise<void>;
}
