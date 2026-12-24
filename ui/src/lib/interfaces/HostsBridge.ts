import type {
  AppKeyResult,
  HostCheckProblem,
  HostStatus,
  LocalSetupState,
  PairingRequest,
  RemoteSetupState,
  SignInState,
  SignInWay,
  Unsubscribe,
} from '../bridge.ts';

// What the page asks of the main process about hosts: what New project's Add a container
// asks (see AddHostStep.main.ts), the app's own SSH public key, for the snippets that let
// it in to a host, and checking that the app can reach a host, and pairing with a new one,
// a step at a time, so it can say which is under way; whether the app can reach each host
// it has, which the sidebar and the chats show (see HostConnections in
// hostConnections.main.ts); and signing Claude in on each (see HostSignIns in
// hostSignIns.main.ts).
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
  // Gets the container running on this computer, in place of any setup under way, telling
  // where it has got to under the name setup.
  startLocalSetup(setup: string): Promise<void>;
  // Waits for the container on the computer request names, and pairs with it, in place of
  // any setup under way, telling where it has got to under the name setup.
  startRemoteSetup(setup: string, request: PairingRequest): Promise<void>;
  // Stops the setup named setup, if it's under way.
  stopSetup(setup: string): Promise<void>;
  // Calls listener with a setup's name and where it has got to, each time it moves on.
  onLocalSetup(listener: (setup: string, state: LocalSetupState) => void): Unsubscribe;
  onRemoteSetup(listener: (setup: string, state: RemoteSetupState) => void): Unsubscribe;
  // Whether the app can reach each host it has, by the host's number.
  statuses(): Promise<[id: number, status: HostStatus][]>;
  // Tries to reach the host numbered id now, as Retry asks, and as a host just added
  // needs.
  connect(id: number): Promise<void>;
  // Calls listener with a host's number and its status each time its status changes, and
  // when a try to reach it that you asked for ends.
  onStatus(listener: (id: number, status: HostStatus) => void): Unsubscribe;
  // Where signing Claude in has got to on each host it has been asked about, by the host's
  // number.
  signIns(): Promise<[id: number, state: SignInState][]>;
  // Asks claude on the host numbered id whether it's signed in, unless it's being signed in
  // now.
  checkSignIn(id: number): Promise<void>;
  // Opens claude's page in your browser, to sign it in on the host numbered id, the way
  // given, or opens it again.
  signIn(id: number, way: SignInWay): Promise<void>;
  // Gives claude on the host numbered id the code its page showed you.
  giveSignInCode(id: number, code: string): Promise<void>;
  // Calls listener with a host's number and where signing Claude in there has got to, each
  // time it moves on.
  onSignIn(listener: (id: number, state: SignInState) => void): Unsubscribe;
}
