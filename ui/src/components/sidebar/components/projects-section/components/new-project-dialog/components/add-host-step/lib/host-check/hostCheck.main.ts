// Runs in the main process (see the top of main.ts): whether the app can reach a host, for
// Add a container (AddHostStep), checked a step at a time, as the app will reach it (see
// host/CLAUDE.md, at the repository's root), by what Existing container was given (see
// HostLine):
// - the app's container on this computer, in one step: docker exec -i floqix host-server
//   connect, here (Docker), and the host server answering hello;
// - a host on another computer, in two: one of its addresses answering on its port, then
//   signing in there over SSH with the app's own key (Ssh), which the container's own SSH
//   server lets in to the app's connect command alone, and the host server answering
//   hello.
// Each step resolves with null once it has passed, or with what went wrong and what to do
// about it (HostCheckProblem). The page runs them in turn (see ConnectionCheck), so it can
// say which is under way, and stops a check when you do (stop).
import net from 'node:net';
import type { ChildProcessWithoutNullStreams } from 'node:child_process';
import type { HostCheckProblem } from '../../../../../../../../../../lib/bridge.ts';
import { AppKey } from '../../../../../../../../../../lib/appKey.main.ts';
import { Docker } from '../../../../../../../../../../lib/docker/docker.main.ts';
import { HostCheckStep } from '../hostCheckStep.main.ts';
import { HostLine, type HostTarget } from '../../../../../../../../../../lib/hostLine.ts';
import { HostServerConnection } from '../../../../../../../../../../lib/hostServerConnection.main.ts';
import { Ssh } from '../../../../../../../../../../lib/ssh.main.ts';

// An address of a host, and its SSH port.
type Address = { host: string; port: number };

export class HostCheck {
  // How long reaching a host may take, and how long reaching the app's container may, in
  // ms, before the step gives up. ssh itself waits 10s for an answer.
  private static readonly REACH_MS = 8000;
  private static readonly CONTAINER_MS = 20000;

  // How long a pretend step takes (see pretend), in ms, about as long as a step on a home
  // network.
  private static readonly PRETEND_MS = 500;

  // The address each check reached in its first step, for its second.
  private static readonly reachedAt = new Map<string, Address>();

  // Runs the step numbered step of the check named check, of the host line (see
  // HostLine) says how to reach, with the app's files in its data folder (folder), and
  // resolves with what went wrong, or null once it has passed (see above).
  static step(check: string, line: string, step: number, folder: string): Promise<HostCheckProblem | null> {
    const target = HostLine.read(line);
    if ('problem' in target) return Promise.resolve({ what: target.problem, fix: '' });
    if (target.kind === 'local') return HostCheck.talkHere(check);
    if (step === 0) return HostCheck.reachAny(check, target.addresses);
    const at = HostCheck.reachedAt.get(check) ?? target.addresses[0];
    HostCheck.reachedAt.delete(check);
    return at ? HostCheck.signIn(check, target, at, folder) : Promise.resolve({ what: 'There was no address to sign in at.', fix: 'Try again.' });
  }

  // Ends the step under way of the check named check, if one is, which then resolves as
  // stopped.
  static stop(check: string) {
    HostCheck.reachedAt.delete(check);
    HostCheckStep.stop(check);
  }

  // A step of the check named check that passes after PRETEND_MS, as on a host that
  // answers, for an app started with --mock-hosts (see AddHostStep.main.ts).
  static pretend(check: string): Promise<HostCheckProblem | null> {
    return new HostCheckStep(check, HostCheck.PRETEND_MS, null, () => {}).result();
  }

  // Whether something at host takes connections on port, as the first step does for each
  // of a host's addresses; for tests.
  static reach(check: string, host: string, port: number): Promise<HostCheckProblem | null> {
    return HostCheck.reachAny(check, [{ host, port }]);
  }

  // The first step for a host on another computer: whether something at one of its
  // addresses takes connections on its port. All are tried at once, and the first to
  // answer is the one the next step signs in at. When none does, it says what went wrong
  // at the one that came closest: one that turned the connection away, then one the
  // network doesn't know, and otherwise that nothing answered, on the port of the first,
  // as a host's addresses share one.
  private static reachAny(check: string, addresses: Address[]): Promise<HostCheckProblem | null> {
    const sockets: net.Socket[] = [];
    const codes: (string | undefined)[] = [];
    const step = new HostCheckStep(check, HostCheck.REACH_MS, HostCheck.nothingAnswered(addresses), () => {
      for (const socket of sockets) socket.destroy();
    });
    addresses.forEach((address, index) => {
      const socket = net.connect({ host: address.host, port: address.port });
      sockets.push(socket);
      socket.once('connect', () => {
        HostCheck.reachedAt.set(check, address);
        step.end(null);
      });
      socket.once('error', (error: NodeJS.ErrnoException) => {
        codes[index] = error.code ?? 'ERROR';
        if (codes.filter(Boolean).length < addresses.length) return;
        step.end(HostCheck.closestProblem(addresses, codes));
      });
    });
    return step.result();
  }

  // What went wrong at the address that came closest, once none of addresses has answered,
  // by the error each gave (codes, in the same order): one that turned the connection
  // away, then one the network doesn't know, and otherwise that nothing answered.
  private static closestProblem(addresses: Address[], codes: (string | undefined)[]) {
    const refused = codes.indexOf('ECONNREFUSED');
    const unknown = codes.findIndex((code) => code === 'ENOTFOUND' || code === 'EAI_AGAIN');
    const closest = refused >= 0 ? refused : unknown;
    const at = addresses[closest];
    return at ? HostCheck.reachProblem(at.host, codes[closest], at.port) : HostCheck.nothingAnswered(addresses);
  }

  // What went wrong when nothing answered at any of addresses, on the port of the first, as
  // a host's addresses share one.
  private static nothingAnswered(addresses: Address[]) {
    return HostCheck.reachProblem(addresses.map((each) => each.host).join(' or '), 'ETIMEDOUT', addresses[0]?.port ?? HostLine.SSH_PORT);
  }

  // The second step for a host on another computer: signing in at address with the app's
  // key, which the snippet let in (see HostSetup), trusting only the host's key that
  // target gives (AppKey.pin), and the host server answering hello.
  private static async signIn(check: string, target: Extract<HostTarget, { kind: 'ssh' }>, at: Address, folder: string) {
    try {
      await AppKey.publicKey(folder);
      await AppKey.pin(folder, target);
    } catch (error) {
      return { what: "This computer couldn't make the app's SSH key.", fix: error instanceof Error ? error.message : 'Try again.' };
    }
    return HostCheck.talk(check, Ssh.connect(folder, target.user, at.host, at.port), 'ssh', at.host, at.port);
  }

  // Joins the host server in the container on this computer, as talk does.
  private static async talkHere(check: string) {
    try {
      return await HostCheck.talk(check, await new Docker().connect(), 'docker', 'this computer');
    } catch (error) {
      return HostCheck.startProblem('docker', error instanceof Error ? error : new Error(String(error)));
    }
  }

  // Joins the host server through child, docker or ssh (program), says hello, and resolves
  // once it has answered, or with what went wrong reaching the app's container at where:
  // this computer, or a host's address, which ssh reaches on port. The host server answers
  // with a line of JSON (see host/src/protocol.ts).
  private static talk(check: string, child: ChildProcessWithoutNullStreams, program: 'docker' | 'ssh', where: string, port = HostLine.SSH_PORT) {
    const step = new HostCheckStep(check, HostCheck.CONTAINER_MS, HostCheck.unansweredProblem(where), () => child.kill());
    let stdout = '';
    let stderr = '';
    child.stdout.setEncoding('utf8');
    child.stdout.on('data', (chunk: string) => {
      stdout += chunk;
      const end = stdout.indexOf('\n');
      if (end >= 0) step.end(HostCheck.helloProblem(where, stdout.slice(0, end)));
    });
    child.stderr.setEncoding('utf8');
    child.stderr.on('data', (chunk: string) => {
      stderr += chunk;
    });
    child.once('error', (error: NodeJS.ErrnoException) => step.end(HostCheck.startProblem(program, error)));
    child.once('close', (code) =>
      step.end(program === 'ssh' && code === 255 ? HostCheck.signInProblem(where, stderr, port) : HostCheck.containerProblem(where, stderr)),
    );
    // What's written can't arrive when the program has already ended, which close says.
    child.stdin.on('error', () => {});
    child.stdin.write(`${JSON.stringify({ id: 1, method: 'hello', params: { protocol: HostServerConnection.PROTOCOL_VERSION } })}\n`);
    return step.result();
  }

  // "on" where, for a sentence: on 192.168.1.20, or on this computer.
  private static on(where: string) {
    return `on ${where}`;
  }

  // What went wrong reaching address on port, by the error Node gave (code). Something
  // that turns the connection away is most likely a computer without the app's container
  // running, as it publishes the port (see HostSetup).
  static reachProblem(address: string, code: string | undefined, port: number): HostCheckProblem {
    if (code === 'ECONNREFUSED') {
      return {
        what: `${address} doesn't take the app's connections on port ${port}.`,
        fix: "Run the snippet in New container on it, which starts the app's container there.",
      };
    }
    if (code === 'ENOTFOUND' || code === 'EAI_AGAIN') {
      return { what: `There's no ${address} on the network.`, fix: 'Check the name, or paste the line the snippet printed again.' };
    }
    return {
      what: `Nothing answered at ${address}.`,
      fix: `Check that it's on, and on this network or the internet, with port ${port} open, such as in an AWS security group.`,
    };
  }

  // What went wrong when docker or ssh (program) didn't start (error): most likely, it
  // isn't installed.
  static startProblem(program: 'docker' | 'ssh', error: NodeJS.ErrnoException): HostCheckProblem {
    if (error.code !== 'ENOENT') return { what: `${program} didn't start.`, fix: error.message };
    if (program === 'ssh') return { what: 'This computer has no ssh.', fix: "Install OpenSSH's client, then try again." };
    return { what: 'This computer has no docker command.', fix: 'Install Docker Desktop, then start the container with the snippet in New container.' };
  }

  // What went wrong signing in at address on port over SSH, by what ssh printed (stderr).
  static signInProblem(address: string, stderr: string, port: number): HostCheckProblem {
    const said = stderr.toLowerCase();
    if (said.includes('remote host identification has changed') || said.includes('host key verification failed')) {
      return {
        what: `${address}'s SSH key isn't the one in the line you pasted.`,
        fix: 'Paste the line the snippet printed on it again, as the computer there may have changed.',
      };
    }
    if (said.includes('permission denied')) {
      return { what: `${address} didn't let the app in.`, fix: 'Run the snippet in New container on it again, which lets the app in.' };
    }
    if (said.includes('connection refused')) return HostCheck.reachProblem(address, 'ECONNREFUSED', port);
    if (said.includes('could not resolve hostname')) return HostCheck.reachProblem(address, 'ENOTFOUND', port);
    if (said.includes('timed out') || said.includes('no route to host')) return HostCheck.reachProblem(address, 'ETIMEDOUT', port);
    return { what: `SSH couldn't sign in to ${address}.`, fix: HostCheck.lastLine(stderr) || 'Try again.' };
  }

  // What went wrong when the app's container at where, this computer or a host's address,
  // didn't answer in time.
  private static unansweredProblem(where: string): HostCheckProblem {
    return { what: `The app's container ${HostCheck.on(where)} didn't answer.`, fix: 'Start it again with the snippet in New container.' };
  }

  // What went wrong reaching the app's container at where, this computer or a host's
  // address, by what docker, or the connect command that ssh ran there, printed (stderr).
  // ssh's own errors, which it ends with 255, are signInProblem's.
  static containerProblem(where: string, stderr: string): HostCheckProblem {
    const on = HostCheck.on(where);
    const said = stderr.toLowerCase();
    if (said.includes('no such container')) return { what: `The app's container isn't ${on}.`, fix: 'Start it with the snippet in New container.' };
    if (said.includes('is not running')) return { what: `The app's container is stopped ${on}.`, fix: 'Start it with docker start floqix.' };
    if (said.includes('executable file not found')) {
      return { what: `The container ${on} is from an older version of the app.`, fix: 'Start it again with the snippet in New container.' };
    }
    if (said.includes('permission denied') && said.includes('docker')) {
      return { what: `Your login ${on} can't use Docker.`, fix: "Add it to the docker group, as Docker's steps for Linux say, then try again." };
    }
    if (
      said.includes('cannot connect to the docker daemon') ||
      said.includes('failed to connect to the docker api') ||
      said.includes('error during connect') ||
      said.includes('daemon running') ||
      said.includes('daemon is running')
    ) {
      return { what: `Docker isn't running ${on}.`, fix: 'Start it, such as Docker Desktop on a Mac or a PC, then try again.' };
    }
    if (said.includes("can't reach the server")) {
      return { what: `The app's container ${on} isn't taking connections.`, fix: 'Start it again with docker restart floqix.' };
    }
    if (said.includes('not found') || said.includes('is not recognized')) {
      return { what: `There's no docker command ${on}.`, fix: 'Install Docker there, then run the snippet in New container again.' };
    }
    return { what: `The app couldn't reach its container ${on}.`, fix: HostCheck.lastLine(stderr) || 'Try again.' };
  }

  // What the host server's first line (line), its answer to hello, says went wrong at
  // where, or null when it answered with the protocol the app speaks.
  static helloProblem(where: string, line: string): HostCheckProblem | null {
    let answer: unknown;
    try {
      answer = JSON.parse(line);
    } catch {
      answer = undefined;
    }
    if (answer && typeof answer === 'object' && 'result' in answer) return null;
    const on = HostCheck.on(where);
    const newer = answer && typeof answer === 'object' && 'error' in answer && JSON.stringify(answer.error).includes('update the app');
    if (newer) return { what: `The container ${on} is from a newer version of the app.`, fix: 'Update the app here, then try again.' };
    return { what: `The container ${on} is from an older version of the app.`, fix: 'Start it again with the snippet in New container.' };
  }

  // The last line text has that isn't empty, trimmed, as what a program said last.
  private static lastLine(text: string) {
    return text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean).pop() ?? '';
  }
}
