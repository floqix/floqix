// Its imports come by their path rather than through @/, and with their extension, so the
// test beside this file, which Node runs, can load it.
import { useEffect, useRef } from 'react';
import { MountedFolder } from '../../../../../../host/src/host/container/mountedFolder.ts';
import type { Host, LocalSetupState } from '../../../../lib/bridge.ts';
import { ChangeNotifier } from '../../../../lib/changeNotifier.ts';
import { ContainerCommand } from '../../../../lib/host-kind/containerCommand.ts';
import { HostKinds } from '../../../../lib/host-kind/hostKinds.ts';
import { SshTarget } from '../../../../lib/host-target/sshTarget.ts';
import { HostLine } from '../../../../lib/hostLine.ts';
import { PairingCode } from '../../../../lib/pairingCode.ts';
import type { HostSetupView } from '../HostSetupView.ts';
import type { SetupBridge } from './SetupBridge.ts';

// Setting a host up, for the steps that show it (HostSetupSteps): the address you give, which
// says where the host is, the host's folder to mount in a container there, if you give one, and
// what the app has done or found there.
// For a container on the local machine, the main process gets it running itself (see
// LocalContainer in localContainer.main.ts); anywhere else, and for an SSH host wherever it is,
// it looks for the host server that the command starts, and pairs with it (see RemoteHost in
// remoteHost.main.ts). It goes on by itself from the moment there's an address, and says
// where it has got to each time it moves on, which this keeps for the page. A change to the
// address, the port or the folder starts it over there. One HostSetupRun is made for what shows
// the steps, by useHostSetupRun, and stops as it goes.
//
// Given a host that the app has already (known), as Reconnect gives it, it starts at once at
// that host's address, and the app connects as it did before, if it still can, so the host
// takes the command only once it can't, or for a container, to have another folder mounted there
// (takesCommand).
export class HostSetupRun {
  // How long after the last key you press the app acts on an address, in ms, so it doesn't
  // for each part of one, and on a folder, whose path takes longer to type, and which the
  // container may have to be recreated for.
  private static readonly TYPED_MS = 400;
  private static readonly MOUNT_TYPED_MS = 1000;

  // How long the host server may take to answer once you've copied the command, in ms, before
  // something may be in the way: longer than what the command downloads should take.
  private static readonly OVERDUE_MS = 120_000;

  private readonly bridge: SetupBridge;
  // The host the app has already, if it's one, and the app's others of its kind.
  private readonly known?: Host;
  private readonly others: Host[];
  // How the app last connected to the host, before the steps came up or since: the line that
  // reached it, and for a container, the folder that it had mounted, as HostAddress has them.
  private last: { reach?: string; mount?: string };
  // The pairing code of the command for each folder it has had in it (see code).
  private readonly codes = new Map<string, string>();
  // Whether the app has looked for the host, and couldn't connect to it by itself.
  private couldntConnect = false;
  // Whether the app has created the container on the local machine since the steps came up, so
  // that there's nothing in it yet that recreating it could stop, and the folder that you've
  // said one from before may be recreated with, or '' for without any, once you have.
  private created = false;
  private allowed?: string;
  // The host as it is now, and what has the steps drawn again when that changes.
  private now: HostSetupView;
  private readonly changes = new ChangeNotifier();
  // The name the setup under way was started with, which the main process says each of its
  // states with, so that those of one before it are passed over; or '' while there's none.
  private name = '';
  // What acts on the address once you've stopped typing, and what says the host server is
  // overdue, once you've copied the command.
  private typedTimer?: ReturnType<typeof setTimeout>;
  private overdueTimer?: ReturnType<typeof setTimeout>;
  private copied = false;

  constructor(bridge: SetupBridge, kind: string, known?: Host, others: Host[] = []) {
    this.bridge = bridge;
    this.known = known;
    this.others = others;
    this.last = { reach: known?.reach, mount: known?.mount };
    this.now = { kind, address: known?.address ?? '', port: String(HostSetupRun.portOf(kind, known)), mount: known?.mount ?? '', overdue: false };
  }

  // The run for the component that calls it, made once for it, to set up a host of the kind
  // given, which asks the main process through bridge, and draws the component again each time
  // the host changes. For one the app has already (known), it takes no address where the app
  // has one of its others.
  static useHostSetupRun(bridge: SetupBridge, kind: string, known?: Host, others?: Host[]) {
    const made = useRef<HostSetupRun>(null);
    made.current ??= new HostSetupRun(bridge, kind, known, others);
    const run = made.current;
    ChangeNotifier.useChanges(run.changes);
    useEffect(() => run.begin(), [run]);
    return run;
  }

  // Follows what the main process says, and gives what ends the run. A host that the app has
  // already has its address, so that starts at once. The container on the local machine says
  // which folder it has mounted, which shows from then on, as it may have one from before.
  begin() {
    const unsubscribeLocal = this.bridge.onLocalSetup((name, localSetup) => {
      if (name !== this.name) return;
      this.noteCreated(localSetup);
      if (localSetup.step !== 'connected') {
        this.change({ localSetup });
        return;
      }
      const { reach, mount = '' } = localSetup;
      this.last = { reach, mount };
      this.change({ localSetup, mount });
    });
    const unsubscribeRemote = this.bridge.onRemoteSetup((name, remoteSetup) => {
      if (name !== this.name) return;
      if (remoteSetup.step === 'look' && remoteSetup.found !== 'looking') this.couldntConnect = true;
      if (remoteSetup.step === 'connected') this.last = { reach: remoteSetup.reach, mount: this.mount() ?? this.last.mount };
      this.change({ remoteSetup });
    });
    if (this.known) this.startAfresh(0);
    return () => {
      unsubscribeLocal();
      unsubscribeRemote();
      this.stop();
      clearTimeout(this.overdueTimer);
    };
  }

  // The host, and where setting it up has got to.
  host() {
    return this.now;
  }

  // Whether the app needs its command run on a remote host: a new one always does, one the app
  // has already does from when the app couldn't connect to it by itself, and so does a container
  // that's to have another folder mounted.
  takesCommand() {
    return !this.known || this.couldntConnect || this.isMountChanged();
  }

  // The host's folder to mount in the container, as the command and the main process take it:
  // its path; '' for a container that's to have none mounted any more; or nothing, which leaves
  // the container as it is, as while what you've typed can't be a folder.
  mount() {
    if (this.mountProblem() !== undefined) return undefined;
    return MountedFolder.pathOf(this.now.mount) ?? (this.last.mount ? '' : undefined);
  }

  // The pairing code in the command, the same for as long as the steps show, so that a command
  // you copied stays the right one, but another for each folder: that way, the app pairs only
  // with a container that has the folder mounted, as only its command gave it that code.
  code() {
    const mount = this.mount() ?? '';
    const code = this.codes.get(mount) ?? PairingCode.create();
    this.codes.set(mount, code);
    return code;
  }

  // The host as the app keeps it, once it has connected to it: how it reaches it (see
  // HostLine); for a container, the folder mounted in it, where the app can tell; and for an SSH
  // host, the user Claude runs as there and its port. One that the app connected to as it did
  // before doesn't say the user, who is the same. Nothing until then.
  reached() {
    const { kind, localSetup, remoteSetup } = this.now;
    if (localSetup?.step !== 'connected' && remoteSetup?.step !== 'connected') return undefined;
    const { reach, mount } = this.last;
    const user = remoteSetup?.user ?? this.known?.linux?.user;
    const port = HostLine.portOf(this.now.port);
    return { reach, ...(mount !== undefined && { mount }), ...(kind === 'ssh-host' && user !== undefined && port !== null && { linux: { user, port } }) };
  }

  readonly changeAddress = (address: string) => {
    this.change({ address });
    this.startAfresh();
  };

  readonly changePort = (port: string) => {
    this.change({ port });
    this.startAfresh();
  };

  readonly changeMount = (mount: string) => {
    this.change({ mount });
    this.startAfresh(HostSetupRun.MOUNT_TYPED_MS);
  };

  // You've copied the command, so from now on the host server may answer.
  readonly commandCopied = () => {
    this.copied = true;
    this.waitFromNow();
  };

  // Starts over with the same host, as Try again asks.
  readonly retry = () => {
    this.startAfresh();
  };

  // Recreates the container on the local machine with the folder that it doesn't have mounted,
  // as you've said it may. Another folder takes your word again.
  readonly recreate = () => {
    this.allowed = this.mount() ?? '';
    this.startAfresh(0);
  };

  // Stops what's under way, and sets the host up at the address and port as they are now, once
  // you've stopped typing, or in afterMs.
  private startAfresh(afterMs = HostSetupRun.TYPED_MS) {
    this.stop();
    const local = this.isLocalMachine();
    const remote = !local && this.now.address.trim() !== '';
    this.change({
      problem: undefined,
      mountProblem: undefined,
      localSetup: local ? { step: 'docker', ...this.mounting() } : undefined,
      remoteSetup: remote ? { step: 'look', found: 'looking' } : undefined,
    });
    this.waitFromNow();
    this.typedTimer = setTimeout(() => this.start(), afterMs);
  }

  // Sets the host up at the address and port, or says what's wrong with them, or with the folder.
  private start() {
    const problem = this.addressProblem();
    const mountProblem = this.mountProblem();
    if (problem || mountProblem !== undefined) {
      this.change({ problem, mountProblem, localSetup: !problem && this.isLocalMachine() ? { step: 'idle' } : undefined, remoteSetup: undefined });
      return;
    }
    const address = HostLine.hostOf(this.now.address);
    const port = HostLine.portOf(this.now.port);
    if (!address || port === null) return;
    this.name = crypto.randomUUID();
    const mount = this.mount();
    const reach = this.isMountChanged() ? undefined : this.last.reach;
    if (this.isLocalMachine()) void this.bridge.startLocalSetup(this.name, { ...(mount !== undefined && { mount }), ...(this.mayRecreate() && { recreate: true }) });
    else void this.bridge.startRemoteSetup(this.name, { kind: this.now.kind, address, port, code: this.code(), ...(reach !== undefined && { reach }) });
  }

  // Whether the container on the local machine may be recreated, if that's what the folder takes.
  private mayRecreate() {
    return this.created || this.allowed === (this.mount() ?? '');
  }

  // Notes whether the app has created the container on the local machine, from where setting it
  // up has got to. Without your word that it may be recreated, the app downloads the image only
  // where there's no container yet. With it, the one from before stays when recreating it fails,
  // so the new one counts only once the app has connected to it.
  private noteCreated({ step, size }: LocalSetupState) {
    if (step === 'download' && !this.mayRecreate()) this.created = true;
    if (step === 'connected' && size !== undefined) this.created = true;
  }

  // What's wrong with the port, or with the address, once there's one.
  private addressProblem() {
    const port = HostLine.portOf(this.now.port);
    if (port === null) return { onPort: true, text: 'The port must be a number from 1 to 65535.' };
    const { lowestPort } = HostKinds.of(this.now.kind);
    if (port < lowestPort) return { onPort: true, text: `The port must be a number from ${lowestPort} to 65535, as only root can listen on a lower one.` };
    const typed = this.now.address.trim();
    if (!typed) return undefined;
    const address = HostLine.hostOf(typed);
    if (!address) return { onPort: false, text: `${typed} isn't a valid hostname or IP address.` };
    // Two of the app's hosts in one place would each end the other's sessions there.
    const other = this.others.find((each) => each.reach !== undefined && HostLine.isAt(each.reach, address, port));
    return other && { onPort: false, text: `The app already has ${other.name} at this address and port.` };
  }

  // What's wrong with the folder to mount, if there's one, as far as its path alone says. That
  // it's there shows as it's mounted, as the user asked.
  private mountProblem() {
    if (this.now.mount.trim() === '') return undefined;
    const path = MountedFolder.pathOf(this.now.mount);
    if (path === undefined) return 'Give the absolute path to the folder, starting with / or a drive, such as C:\\.';
    if (!this.isLocalMachine() && !ContainerCommand.canMount(path)) return 'The command can\'t have a path with ", $, ` or ! in it. Enter another folder.';
    return undefined;
  }

  // The folder to mount, as a state of the setup on the local machine has it.
  private mounting() {
    const mount = this.mount();
    return mount ? { mount } : {};
  }

  // Whether the container is to have another folder mounted than the one it had when the app
  // last connected to it, or none any more.
  private isMountChanged() {
    return this.mountProblem() === undefined && !MountedFolder.isSame(this.mount() ?? '', this.last.mount ?? '');
  }

  // The port that the app reaches known on, a host of the kind given, or the usual one when it
  // has none: for a new host, for the container on the local machine, and for an SSH host that
  // the app last reached through the host's own SSH server, as the command sets up another.
  private static portOf(kind: string, known?: Host) {
    const target = HostLine.read(known?.reach ?? '');
    if (!(target instanceof SshTarget)) return HostLine.DEFAULT_PORT;
    const { port } = target.addresses.find((each) => each.host === known?.address) ?? target.addresses[0] ?? { port: HostLine.DEFAULT_PORT };
    return port < HostKinds.of(kind).lowestPort ? HostLine.DEFAULT_PORT : port;
  }

  // Whether it's a container on the local machine, where the app needs no port, as it reaches
  // the container there through Docker. With a port you gave in place of the usual one, it's
  // that port you want, such as the end of an SSH tunnel to a remote host. An SSH host takes
  // the command at every address, as at the local machine's own it may be WSL, or a tunnel.
  private isLocalMachine() {
    return this.now.kind === 'container' && HostLine.isLocalMachine(this.now.address) && HostLine.portOf(this.now.port) === HostLine.DEFAULT_PORT;
  }

  // Counts how long the host server takes from now, once you've copied the command.
  private waitFromNow() {
    clearTimeout(this.overdueTimer);
    this.change({ overdue: false });
    if (this.copied) this.overdueTimer = setTimeout(() => this.change({ overdue: true }), HostSetupRun.OVERDUE_MS);
  }

  private stop() {
    clearTimeout(this.typedTimer);
    if (this.name) void this.bridge.stopSetup(this.name);
    this.name = '';
  }

  private change(changes: Partial<HostSetupView>) {
    this.now = { ...this.now, ...changes };
    this.changes.notify();
  }
}
