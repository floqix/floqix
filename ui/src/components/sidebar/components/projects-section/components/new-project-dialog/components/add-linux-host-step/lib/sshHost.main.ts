// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the Linux host at the address and port given to Add a host, which the app sets up
// over SSH (see LinuxSetup). The app authenticates with its own SSH key (AppKey) as floqix,
// the user that the command you ran there created for it, which runs the app's commands as
// you, and connects the app to the host server when there's no command (see site/host.sh, at
// the repository's root).
//
// Until the setup has verified the host by its pairing code, the app can't tell whose host
// key it was presented with, so it accepts any, and runs only what reads the code. From then
// on it trusts that host key, and no other, for the host (trustHostKey). Each connection it
// makes has a known_hosts file of its own, as the app's own may get the host's old key back
// meanwhile: the app keeps trying to connect to a host it has already as it reached it
// before, though the host has a new key since it was installed again (see HostReach).
import type { ChildProcessWithoutNullStreams } from 'node:child_process';
import crypto from 'node:crypto';
import { once } from 'node:events';
import fs from 'node:fs';
import path from 'node:path';
import { AppKey } from '../../../../../../../../../lib/appKey.main.ts';
import { KnownHosts } from '../../../../../../../../../lib/knownHosts.main.ts';
import type { PairingRequest } from '../../../../../../../../../lib/bridge.ts';
import { HostLine } from '../../../../../../../../../lib/hostLine.ts';
import { HostServerConnection } from '../../../../../../../../../lib/hostServerConnection.main.ts';
import { Ssh } from '../../../../../../../../../lib/ssh.main.ts';
import { WrongHostKind } from '../../../../../../../../../lib/wrongHostKind.main.ts';
import { PortProbe, type PortAnswer } from '../../../lib/portProbe.main.ts';
import type { SetupHost } from './interfaces/SetupHost.main.ts';
import type { SetupScript } from './interfaces/SetupScript.main.ts';
import type { ScriptOutput } from './script-output/scriptOutput.main.ts';
import { SetupFailure } from './setupFailure.main.ts';

export class SshHost implements SetupHost {
  // ssh's exit code when it couldn't connect or authenticate, or its connection was lost.
  // Otherwise its exit code is the script's.
  private static readonly SSH_FAILED = 255;

  // What ssh says when the host accepted no connection from it, before why.
  private static readonly NO_CONNECTION = /^ssh: connect to host /;

  private readonly request: PairingRequest;
  private readonly folder: string;
  // The host key that the host presented as the app last connected, such as "ssh-ed25519
  // AAAA…", and whether the app trusts it, and accepts no other, from then on.
  private hostKey = '';
  private trustsHostKey = false;

  // The host at request's address and port, for the app whose files are in its data folder
  // (folder).
  constructor(request: PairingRequest, folder: string) {
    this.request = request;
    this.folder = folder;
  }

  probe(signal: AbortSignal): Promise<PortAnswer> {
    return PortProbe.run(this.request, signal);
  }

  async run(script: SetupScript, output: ScriptOutput, signal: AbortSignal) {
    signal.throwIfAborted();
    const { address, port } = this.request;
    await this.withKnownHosts(async (knownHosts) => {
      const ssh = Ssh.run(this.folder, knownHosts, !this.trustsHostKey, Ssh.USER, address, port, script.command);
      const code = await SshHost.exitCode(ssh, script.input, output, signal);
      if (code !== 0) throw this.failureOf(code, output.lastError());
      if (!this.trustsHostKey) this.hostKey = await SshHost.hostKeyIn(knownHosts);
    });
  }

  isKnown() {
    return KnownHosts.knows(this.folder, this.target());
  }

  isHostKeyTrusted() {
    return KnownHosts.trusts(this.folder, this.target());
  }

  async trustHostKey() {
    await KnownHosts.pin(this.folder, this.target());
    this.trustsHostKey = true;
    return HostLine.lineOf(this.target());
  }

  runningClaudes() {
    const { address, port } = this.request;
    return this.withKnownHosts(async (knownHosts) => {
      const ssh = Ssh.connect(this.folder, Ssh.USER, address, port, knownHosts);
      // When it can't start, its output closes too, which ends the connection.
      ssh.on('error', () => {});
      const closed = once(ssh, 'close').then(
        ([code]) => code,
        () => null,
      );
      try {
        const server = await HostServerConnection.open(ssh, 'ssh-host');
        const { processes } = await server.request('list', {}).finally(() => server.close());
        return processes.filter((each) => each.running).length;
      } catch (error) {
        if ((await closed) !== SshHost.SSH_FAILED) return null;
        throw this.failureOf(SshHost.SSH_FAILED, error instanceof Error ? error.message : '');
      }
    });
  }

  // Runs connect with a known_hosts file for its one connection (see the top of this file),
  // which has the host key the app trusts for the host, once it does, and is empty until then.
  private async withKnownHosts<Result>(connect: (knownHosts: string) => Promise<Result>) {
    const file = path.join(AppKey.folderIn(this.folder), `known_hosts.setup-${crypto.randomUUID()}`);
    try {
      if (this.trustsHostKey) await fs.promises.writeFile(file, `${HostLine.knownHostsLine(this.target())}\n`, { mode: 0o600 });
      return await connect(file);
    } finally {
      await fs.promises.rm(file, { force: true });
    }
  }

  // How the app reaches the host, with the host key it presented.
  private target() {
    const { address, port } = this.request;
    return { kind: 'ssh' as const, user: Ssh.USER, addresses: [{ host: address, port }], hostKey: this.hostKey };
  }

  // Why a script failed, by ssh's exit code, and the last line of its stderr (said): ssh
  // couldn't authenticate or connect, the host is the app's container, which runs no scripts,
  // or the script said why itself. Until the app trusts the host, that may be anyone's, so
  // what it says there isn't passed on as the app's own words, beside a command the user is
  // asked to run.
  private failureOf(code: number | null, said: string) {
    const { address, port } = this.request;
    if (WrongHostKind.isContainer(said)) {
      return new SetupFailure(`${address} on port ${port} is a container, not an SSH host. Enter the port of the host's own SSH server, such as 22, or go back and add this as a container.`);
    }
    if (code !== SshHost.SSH_FAILED) {
      if (!this.trustsHostKey) return new SetupFailure(`${address} has no pairing code from this command yet.`, 'no-code');
      return new SetupFailure(said || `It failed with exit code ${code}.`);
    }
    if (/permission denied/i.test(said)) {
      return new SetupFailure(`${address} refused the app's SSH key. The log of its SSH server says why.`, 'not-authorized');
    }
    return new SetupFailure(`The SSH connection to ${address} failed${said ? `: ${said}` : '.'}`, SshHost.NO_CONNECTION.test(said) ? 'no-connection' : 'disconnected');
  }

  // Sends ssh input, passes what it prints to output, and resolves with its exit code once it
  // has ended. It rejects when ssh can't start, or once signal is aborted, which ends ssh.
  private static async exitCode(ssh: ChildProcessWithoutNullStreams, input: string, output: ScriptOutput, signal: AbortSignal): Promise<number | null> {
    ssh.stdout.setEncoding('utf8').on('data', output.print);
    ssh.stderr.setEncoding('utf8').on('data', output.printError);
    // Input it no longer reads once it has ended goes nowhere, which its exit code tells.
    ssh.stdin.on('error', () => {});
    ssh.stdin.end(input);
    // It can still fail to start after signal is aborted.
    ssh.on('error', () => {});
    try {
      const [code] = await once(ssh, 'close', { signal });
      output.end();
      return code;
    } catch (error) {
      if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
        throw new SetupFailure("The local machine has no SSH client, which the app connects to a host with. Install OpenSSH's, then try again.");
      }
      throw error;
    } finally {
      ssh.kill();
    }
  }

  // The host key in the known_hosts file at file, where ssh wrote the one it was presented
  // with, after the names it goes by.
  private static async hostKeyIn(file: string) {
    return (await fs.promises.readFile(file, 'utf8')).trim().split(' ').slice(1, 3).join(' ');
  }
}
