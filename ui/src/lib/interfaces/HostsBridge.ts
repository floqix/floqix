import type { AppKeyResult, HostCheckProblem, HostStatus, LinuxSetupState, PairingRequest, Unsubscribe } from '../bridge.ts';

// What the page asks of the main process about hosts: what New project's Add a container
// asks (see AddHostStep.main.ts), the app's own SSH public key, for the snippets that let
// it in to a host, and checking that the app can reach a host, and pairing with a new one,
// a step at a time, so it can say which is under way; setting up a Linux host, as Add a host
// does (see AddLinuxHostStep.main.ts), which goes on by itself and says where it has got to;
// and whether the app can reach each host it has, which the sidebar and the chats show (see
// HostConnections in hostConnections.main.ts).
export interface HostsBridge {
  // The app's public key, made the first time it's asked for, or what kept it from
  // being made.
  appKey(): Promise<AppKeyResult>;
  // Runs the step numbered step (from 0) of the check named check, of the host line says
  // how to reach (see HostLine), and resolves with what went wrong, or null once it has
  // passed.
  checkStep(check: string, line: string, step: number): Promise<HostCheckProblem | null>;
  // Runs the step numbered step (from 0) of the check named check, which pairs with the
  // new host request names (see HostPairing), and resolves with what went wrong, or null
  // once it has passed.
  pairStep(check: string, request: PairingRequest, step: number): Promise<HostCheckProblem | null>;
  // The line that says how to reach the host the check named check paired with (see
  // HostLine), with the key the app now trusts there, once its steps have passed, or
  // null.
  pairedLine(check: string, request: PairingRequest): Promise<string | null>;
  // Ends the step under way of the check named check, if any.
  stopCheck(check: string): Promise<void>;
  // Sets up the Linux host that request names, in place of any setup under way, telling where
  // it has got to with setupId, an ID the page makes for it (see onLinuxSetup).
  startLinuxSetup(setupId: string, request: PairingRequest): Promise<void>;
  // Runs the step that failed again, of the setup whose ID is setupId, and goes on from it.
  retryLinuxSetup(setupId: string): Promise<void>;
  // Stops the setup whose ID is setupId, if it's under way.
  stopLinuxSetup(setupId: string): Promise<void>;
  // Calls listener with a setup's ID and where it has got to, each time it moves on.
  onLinuxSetup(listener: (setupId: string, state: LinuxSetupState) => void): Unsubscribe;
  // Whether the app can reach each host it has, by the host's number.
  statuses(): Promise<[id: number, status: HostStatus][]>;
  // Tries to reach the host numbered id now, as Retry asks, and as a host just added
  // needs.
  connect(id: number): Promise<void>;
  // Calls listener with a host's number and its status each time its status changes, and
  // when a try to reach it that you asked for ends.
  onStatus(listener: (id: number, status: HostStatus) => void): Unsubscribe;
}
