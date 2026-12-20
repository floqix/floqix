import type { AppKeyResult, HostCheckProblem } from '../bridge.ts';

// What the Add a host popup asks of the main process (see AddHostDialog.main.ts): the
// app's own SSH public key, for the snippets that let it in to a host, and checking that
// the app can reach a host, a step at a time, so the popup can say which is under way.
export interface HostsBridge {
  // The app's public key, made the first time it's asked for, or what kept it from
  // being made.
  appKey(): Promise<AppKeyResult>;
  // Runs the step numbered step (from 0) of the check named check, of the host line says
  // how to reach (see HostLine), and resolves with what went wrong, or null once it has
  // passed.
  checkStep(check: string, line: string, step: number): Promise<HostCheckProblem | null>;
  // Ends the step under way of the check named check, if any.
  stopCheck(check: string): Promise<void>;
}
