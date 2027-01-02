import type {
  AppKeyResult,
  HostHealth,
  HostServerVersion,
  HostUpdateResult,
  LatestHostServer,
  LocalSetupRequest,
  LocalSetupState,
  PairingRequest,
  RemoteSetupState,
  SignInState,
  Unsubscribe,
} from '../bridge.ts';

// What the page asks of the main process about hosts: what the steps that set one up ask (see
// HostSetupSteps.main.ts), the app's own SSH public key, for the command that authorizes it on
// a host, and setting a host up, which goes on by itself and says where it has got to;
// whether the app can reach each host it has, which the sidebar and the chats show (see
// HostClients in hostClients.main.ts), and whether a session would work there (see
// HostHealths in hostHealths.main.ts); which version each runs, beside the latest (see
// LatestHostVersion in latestHostVersion.main.ts), and having one update itself to that (see
// UpdateHostDialog.main.ts); and signing Claude in on each (see HostSignIns in
// hostSignIns.main.ts).
export interface HostsBridge {
  // The app's public key, generated the first time it's asked for, or what kept it from
  // being generated.
  appKey(): Promise<AppKeyResult>;
  // Gets the container running on the local machine, as request says, in place of any setup
  // under way, telling where it has got to under the name setup.
  startLocalSetup(setup: string, request: LocalSetupRequest): Promise<void>;
  // Waits for the host server on the host that request names, in a container there or on the
  // host itself, and pairs with it, in place of any setup under way, telling where it has got
  // to under the name setup.
  startRemoteSetup(setup: string, request: PairingRequest): Promise<void>;
  // Updates the container on the local machine: downloads the latest image, and recreates
  // the container from it, keeping its volumes, telling where it has got to under the name
  // setup, as startLocalSetup does.
  startLocalUpdate(setup: string): Promise<void>;
  // Stops the setup named setup, if it's under way.
  stopSetup(setup: string): Promise<void>;
  // Calls listener with a setup's name and where it has got to, each time it moves on.
  onLocalSetup(listener: (setup: string, state: LocalSetupState) => void): Unsubscribe;
  onRemoteSetup(listener: (setup: string, state: RemoteSetupState) => void): Unsubscribe;
  // Whether the app can reach each host it has, by the host's ID (see HostClient in
  // hostClient.main.ts): 'connected' while it can; 'connecting' while it tries because you
  // asked, as with Retry; and 'offline' otherwise.
  statuses(): Promise<[id: number, status: string][]>;
  // Tries to reach the host whose ID is id now, as Retry asks, and as a host just added or
  // reconnected needs.
  connect(id: number): Promise<void>;
  // Calls listener with a host's ID and its status each time its status changes, and when a
  // try to reach it that you asked for ends.
  onStatus(listener: (id: number, status: string) => void): Unsubscribe;
  // How each host is, by the host's ID: every container and SSH host the app has, and the
  // local machine, as 0, once a chat there, or checkHealth, has had the app start its host
  // server.
  healths(): Promise<[id: number, health: HostHealth][]>;
  // Has the host whose ID is id, or the local machine for 0, check itself now, rather than
  // when it next would by itself, as when you open its page. onHealth's listener hears that it
  // does, and what it found.
  checkHealth(id: number): Promise<void>;
  // Calls listener with a host's ID and how it is each time that changes, and as the app
  // comes to have the host.
  onHealth(listener: (id: number, health: HostHealth) => void): Unsubscribe;
  // The version of each host's host server that the app has connected to since it started,
  // and whether it can update itself (see update), by the host's ID.
  versions(): Promise<[id: number, version: HostServerVersion][]>;
  // Calls listener with a host's ID and the same of it each time the app connects to it.
  onVersion(listener: (id: number, version: HostServerVersion) => void): Unsubscribe;
  // The latest version of the host server published that this version of the app can use,
  // once the app has found one.
  latestVersion(): Promise<LatestHostServer>;
  // Calls listener with the latest version each time it changes.
  onLatestVersion(listener: (latest: LatestHostServer) => void): Unsubscribe;
  // Has the host server on the host whose ID is id update itself to the latest version, and
  // resolves once it has installed it, or with why it couldn't. It then restarts, and the app
  // connects to it again, on the version onVersion says.
  update(id: number): Promise<HostUpdateResult>;
  // Where signing Claude in has got to on each host it has been asked about, by the host's
  // ID.
  signIns(): Promise<[id: number, state: SignInState][]>;
  // Asks claude on the host whose ID is id whether it's signed in, unless it's being
  // installed or signed in now.
  checkSignIn(id: number): Promise<void>;
  // Installs Claude Code on the host whose ID is id, unless it's there already, and then
  // asks claude there whether it's signed in.
  installClaude(id: number): Promise<void>;
  // Stops installing Claude Code on the host whose ID is id, or signing Claude in there,
  // whichever is under way.
  stopSignIn(id: number): Promise<void>;
  // Opens claude's page in your browser, to sign it in on the host whose ID is id, the way
  // given, or opens it again: on a page that redirects your browser back to the app
  // ('browser'), or one that shows a code you give the app ('code').
  signIn(id: number, way: string): Promise<void>;
  // Gives claude on the host whose ID is id the code its page showed you.
  giveSignInCode(id: number, code: string): Promise<void>;
  // Calls listener with a host's ID and where signing Claude in there has got to, each time
  // it moves on.
  onSignIn(listener: (id: number, state: SignInState) => void): Unsubscribe;
}
