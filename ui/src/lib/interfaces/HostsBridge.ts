import type { AppKeyResult, HostCheckProblem, HostStatus, Unsubscribe } from '../bridge.ts';

// What the page asks of the main process about hosts: what the Add a host popup asks (see
// AddHostDialog.main.ts), the app's own SSH public key, for the snippets that let it in to
// a host, and checking that the app can reach a host, a step at a time, so the popup can
// say which is under way; and whether the app can reach each host it has, which the
// sidebar and the chats show (see HostConnections in hostConnections.main.ts).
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
  // Whether the app can reach each host it has, by the host's number.
  statuses(): Promise<[id: number, status: HostStatus][]>;
  // Tries to reach the host numbered id now, as Retry asks, and as a host just added
  // needs.
  connect(id: number): Promise<void>;
  // Calls listener with a host's number and its status each time its status changes, and
  // when a try to reach it that you asked for ends.
  onStatus(listener: (id: number, status: HostStatus) => void): Unsubscribe;
}
