// Runs in the main process (see the top of main.ts): whether the app can reach a host, for
// the Add a host popup (AddHostDialog), checked in the steps the app will take to reach
// one (see host/CLAUDE.md, at the repository's root):
//   0. the computer, at its address, on SSH's port;
//   1. signing in to it over SSH, with the user's own login (Ssh);
//   2. the app's container there: ssh <address> docker exec -i floqix host-server
//      connect, and the host server answering hello.
// Each step resolves with null once it has passed, or with what went wrong and what to do
// about it (HostCheckProblem). The page runs them in turn (see ConnectionCheck), so it can
// say which is under way, and stops a check when you do (stop).
import net from 'node:net';
import type { HostCheckProblem } from '../../../../../../../../../lib/bridge.ts';
import { Ssh } from './ssh.main.ts';

export class HostCheck {
  // SSH's port, which a computer that takes SSH connections listens on.
  static readonly SSH_PORT = 22;

  // How long reaching the computer may take, and how long signing in or finding the
  // container may, in ms, before the step gives up. ssh itself waits 10s for an answer.
  private static readonly REACH_MS = 8000;
  private static readonly SSH_MS = 20000;

  // How long a pretend step takes (see pretend), in ms, about as long as a step on a home
  // network.
  private static readonly PRETEND_MS = 500;

  // The host server's protocol, as PROTOCOL in host/src/protocol.ts gives it: the host
  // server answers hello only when the app speaks its own. The app's installers can't
  // take that file, so it's copied here: change the two together.
  private static readonly PROTOCOL = 1;

  // What a step ends with when its check is stopped, which the page passes over.
  private static readonly STOPPED: HostCheckProblem = { what: 'Stopped.', fix: '' };

  // What ends the step under way of each check, by the check's name, for stop.
  private static readonly running = new Map<string, () => void>();

  // Whether address can be handed to ssh: letters, digits and the dots, colons and
  // dashes of an IP address or a name on the network, as Add a host takes them (see
  // HostSetup.problemWith), and never a dash first, which ssh would take for an option.
  // The page checks this first; this holds whatever it sends.
  static isAddress(address: string) {
    return /^[A-Za-z0-9.:%-]+$/.test(address) && !address.startsWith('-');
  }

  // Runs the step numbered step of the check named check, of the host at address, and
  // resolves with what went wrong, or null once it has passed (see above).
  static step(check: string, address: string, step: number): Promise<HostCheckProblem | null> {
    if (!HostCheck.isAddress(address)) {
      return Promise.resolve({ what: `${address} isn't an address.`, fix: 'Give its IP address, such as 192.168.1.20.' });
    }
    if (step === 0) return HostCheck.reach(check, address, HostCheck.SSH_PORT);
    if (step === 1) return HostCheck.signIn(check, address);
    return HostCheck.findContainer(check, address);
  }

  // Ends the step under way of the check named check, if one is, which then resolves as
  // stopped.
  static stop(check: string) {
    HostCheck.running.get(check)?.();
  }

  // A step of the check named check that passes after PRETEND_MS, as on a host that
  // answers, for an app started with --mock-hosts (see AddHostDialog.main.ts).
  static pretend(check: string): Promise<HostCheckProblem | null> {
    return new Promise((resolve) => {
      HostCheck.finisher(check, resolve, () => {}, HostCheck.PRETEND_MS, null);
    });
  }

  // Step 0: whether something at address takes connections on port, which is SSH's but
  // for tests.
  static reach(check: string, address: string, port: number): Promise<HostCheckProblem | null> {
    return new Promise((resolve) => {
      const socket = net.connect({ host: address, port });
      const finish = HostCheck.finisher(check, resolve, () => socket.destroy(), HostCheck.REACH_MS, HostCheck.reachProblem(address, 'ETIMEDOUT'));
      socket.once('connect', () => finish(null));
      socket.once('error', (error: NodeJS.ErrnoException) => finish(HostCheck.reachProblem(address, error.code)));
    });
  }

  // Step 1: whether SSH signs the user in to the host at address: it runs exit there.
  private static signIn(check: string, address: string): Promise<HostCheckProblem | null> {
    return new Promise((resolve) => {
      const child = Ssh.run(address, ['exit']);
      let stderr = '';
      const finish = HostCheck.finisher(check, resolve, () => child.kill(), HostCheck.SSH_MS, {
        what: `${address} didn't finish signing you in.`,
        fix: `Check that ssh ${address} signs you in from a terminal here.`,
      });
      child.stderr.setEncoding('utf8');
      child.stderr.on('data', (chunk: string) => {
        stderr += chunk;
      });
      child.once('error', (error: NodeJS.ErrnoException) => finish(HostCheck.startProblem(error)));
      child.once('close', (code) => finish(code === 0 ? null : HostCheck.signInProblem(address, stderr)));
    });
  }

  // Step 2: whether the app's container on the host at address answers, as the app will
  // reach it: through docker exec over SSH, saying hello to the host server, which answers
  // with a line of JSON (see host/src/protocol.ts).
  private static findContainer(check: string, address: string): Promise<HostCheckProblem | null> {
    return new Promise((resolve) => {
      const child = Ssh.run(address, ['docker', 'exec', '-i', 'floqix', 'host-server', 'connect']);
      let stdout = '';
      let stderr = '';
      const finish = HostCheck.finisher(check, resolve, () => child.kill(), HostCheck.SSH_MS, {
        what: `The app's container on ${address} didn't answer.`,
        fix: 'Start it again there with the snippet in New host.',
      });
      child.stdout.setEncoding('utf8');
      child.stdout.on('data', (chunk: string) => {
        stdout += chunk;
        const end = stdout.indexOf('\n');
        if (end >= 0) finish(HostCheck.helloProblem(address, stdout.slice(0, end)));
      });
      child.stderr.setEncoding('utf8');
      child.stderr.on('data', (chunk: string) => {
        stderr += chunk;
      });
      child.once('error', (error: NodeJS.ErrnoException) => finish(HostCheck.startProblem(error)));
      child.once('close', (code) => finish(HostCheck.containerProblem(address, code, stderr)));
      // What's written can't arrive when ssh has already ended, which close says.
      child.stdin.on('error', () => {});
      child.stdin.write(`${JSON.stringify({ id: 1, method: 'hello', params: { protocol: HostCheck.PROTOCOL } })}\n`);
    });
  }

  // How a step ends: once only, whichever comes first of what it waits for, its timeout,
  // which ends it with late, and stop, which ends it as stopped. end lets go of what the
  // step started, such as its ssh.
  private static finisher(
    check: string,
    resolve: (problem: HostCheckProblem | null) => void,
    end: () => void,
    timeoutMs: number,
    late: HostCheckProblem | null,
  ) {
    let done = false;
    const finish = (problem: HostCheckProblem | null) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      HostCheck.running.delete(check);
      end();
      resolve(problem);
    };
    const timer = setTimeout(() => finish(late), timeoutMs);
    HostCheck.running.set(check, () => finish(HostCheck.STOPPED));
    return finish;
  }

  // What went wrong reaching address, by the error Node gave (code).
  static reachProblem(address: string, code: string | undefined): HostCheckProblem {
    if (code === 'ECONNREFUSED') {
      return {
        what: `${address} doesn't take SSH connections.`,
        fix: 'Turn on its SSH server: Remote Login on a Mac, OpenSSH Server on Windows, or openssh-server on Linux.',
      };
    }
    if (code === 'ENOTFOUND' || code === 'EAI_AGAIN') {
      return { what: `There's no ${address} on the network.`, fix: 'Check the name, or give its IP address.' };
    }
    return { what: `Nothing answered at ${address}.`, fix: "Check that it's on and on this network, and that the address is right." };
  }

  // What went wrong when ssh didn't start (error): most likely, it isn't installed.
  private static startProblem(error: NodeJS.ErrnoException): HostCheckProblem {
    if (error.code === 'ENOENT') return { what: 'This computer has no ssh.', fix: "Install OpenSSH's client, then try again." };
    return { what: "ssh didn't start.", fix: error.message };
  }

  // What went wrong signing in to address over SSH, by what ssh printed (stderr).
  static signInProblem(address: string, stderr: string): HostCheckProblem {
    const said = stderr.toLowerCase();
    if (said.includes('remote host identification has changed')) {
      return { what: `${address}'s SSH key has changed since this computer last saw it.`, fix: `Run ssh ${address} in a terminal here to see why.` };
    }
    if (said.includes('host key verification failed')) {
      return { what: `This computer doesn't know ${address}'s SSH key yet.`, fix: `Run ssh ${address} in a terminal here once, to check the key and trust it.` };
    }
    if (said.includes('permission denied')) {
      return { what: `${address} didn't take your SSH login.`, fix: `Check that ssh ${address} signs you in from a terminal here, with a key rather than a password.` };
    }
    if (said.includes('connection refused')) return HostCheck.reachProblem(address, 'ECONNREFUSED');
    if (said.includes('could not resolve hostname')) return HostCheck.reachProblem(address, 'ENOTFOUND');
    if (said.includes('timed out') || said.includes('no route to host')) return HostCheck.reachProblem(address, 'ETIMEDOUT');
    return { what: `SSH couldn't sign you in to ${address}.`, fix: HostCheck.lastLine(stderr) || `Check that ssh ${address} works in a terminal here.` };
  }

  // What went wrong reaching the app's container on address, by how ssh ended (code), 255
  // for its own errors and otherwise docker's code, and what it and docker printed
  // (stderr).
  static containerProblem(address: string, code: number | null, stderr: string): HostCheckProblem {
    if (code === 255) return HostCheck.signInProblem(address, stderr);
    const said = stderr.toLowerCase();
    if (said.includes('no such container')) return { what: `The app's container isn't on ${address}.`, fix: 'Start it there with the snippet in New host.' };
    if (said.includes('is not running')) return { what: `The app's container is stopped on ${address}.`, fix: 'Start it there with docker start floqix.' };
    if (said.includes('executable file not found')) {
      return { what: `The container on ${address} is from an older version of the app.`, fix: 'Start it again there with the snippet in New host.' };
    }
    if (said.includes('permission denied') && said.includes('docker')) {
      return { what: `Your login on ${address} can't use Docker.`, fix: 'Add it to the docker group there, then sign in to it again.' };
    }
    if (said.includes('cannot connect to the docker daemon') || said.includes('error during connect') || said.includes('docker daemon running')) {
      return { what: `Docker isn't running on ${address}.`, fix: 'Start it there, such as Docker Desktop on a Mac or a PC, then try again.' };
    }
    if (said.includes("can't reach the server")) {
      return { what: `The app's container on ${address} isn't taking connections.`, fix: 'Start it again there with docker restart floqix.' };
    }
    if (said.includes('not found') || said.includes('is not recognized')) {
      return { what: `There's no docker command on ${address}.`, fix: `Install Docker there. If it's installed, check that ssh ${address} docker version works here.` };
    }
    return { what: `The app couldn't reach its container on ${address}.`, fix: HostCheck.lastLine(stderr) || 'Try again.' };
  }

  // What the host server's first line (line), its answer to hello, says went wrong, or
  // null when it answered with the protocol the app speaks.
  static helloProblem(address: string, line: string): HostCheckProblem | null {
    let answer: unknown;
    try {
      answer = JSON.parse(line);
    } catch {
      answer = undefined;
    }
    if (answer && typeof answer === 'object' && 'result' in answer) return null;
    const newer =
      answer && typeof answer === 'object' && 'error' in answer && JSON.stringify(answer.error).includes('update the app');
    if (newer) return { what: `The container on ${address} is from a newer version of the app.`, fix: 'Update the app here, then try again.' };
    return { what: `The container on ${address} is from an older version of the app.`, fix: 'Start it again there with the snippet in New host.' };
  }

  // The last line text has that isn't empty, trimmed, as what a program said last.
  private static lastLine(text: string) {
    return text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean).pop() ?? '';
  }
}
