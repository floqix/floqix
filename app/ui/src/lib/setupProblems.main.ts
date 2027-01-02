// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: what keeps the app from starting a container, or from connecting to what the
// command starts on a host, in words for the dialog that sets it up: what went wrong, and
// what to do about it (HostProblem). Each is worked out from the error that says so (error):
// what docker, ssh, or the host server printed, or a program that the local machine doesn't
// have. docker prints the same on every system, but for how it says that Docker isn't running,
// as each has it listen in a way of its own.
import type { HostProblem } from './bridge.ts';
import { HostKinds } from './host-kind/hostKinds.ts';

export class SetupProblems {
  // How docker says that Docker isn't running, on each system and across its versions.
  private static readonly NOT_RUNNING = /cannot connect to the docker daemon|failed to connect to the docker api|error during connect|daemon (is )?running/i;

  // How Docker says that it couldn't reach where the image is, rather than that it was
  // refused there.
  private static readonly OFFLINE = /failed to do request|dial tcp|no such host|timeout|network is unreachable|connection (refused|reset)/i;

  // How Docker Desktop says that a folder isn't one it shares with containers.
  private static readonly NOT_SHARED = /mounts denied|is not shared/i;

  // The lines that docker prints after it has said what went wrong: where to read more of its
  // command, and which container it couldn't start. Its older versions word both otherwise.
  private static readonly AFTER_THE_REASON = /^(Run 'docker .+ --help' for more information|See 'docker .+ --help'\.?|(Error: )?failed to start containers: .+)$/;

  // Why Docker on the local machine doesn't answer. The app goes on by itself once it does,
  // but an app that's open doesn't find a docker installed since, as it keeps the PATH it
  // started with.
  static ofDocker(error: unknown): HostProblem {
    if (SetupProblems.isMissing(error)) {
      return {
        what: "Docker isn't installed.",
        fix: "Install Docker Desktop, or Docker Engine on Linux, and start it. If this doesn't go on by itself then, close Floqix and open it again.",
      };
    }
    const said = SetupProblems.saidIn(error);
    if (/permission denied/i.test(said)) {
      return {
        what: "Your user isn't allowed to use Docker.",
        fix: "Add it to the docker group, as Docker's post-installation steps for Linux say, then log out and back in.",
      };
    }
    if (SetupProblems.NOT_RUNNING.test(said)) {
      return { what: "Docker isn't running.", fix: 'Start it, such as by opening Docker Desktop, and this goes on by itself.' };
    }
    return { what: "Docker isn't answering yet.", fix: SetupProblems.lastLine(said) };
  }

  // Why the container's image didn't download.
  static ofDownload(error: unknown): HostProblem {
    const what = "The container's image didn't download.";
    const said = SetupProblems.saidIn(error);
    if (/no space left/i.test(said)) return { what, fix: "Docker's disk is full. Make some room on it, then try again." };
    if (SetupProblems.OFFLINE.test(said)) return { what, fix: 'Check your internet connection, then try again.' };
    return { what, fix: SetupProblems.lastLine(said) };
  }

  // That there's no folder at path on the local machine, to mount in the container.
  static ofFolder(path: string): HostProblem {
    return { what: `There's no folder at ${path}.`, fix: 'Create it, then try again, or enter another folder under Advanced.' };
  }

  // That there's no folder at path any more, which the container on the local machine has
  // mounted, as the container is updated, where you can't enter another.
  static ofMountedFolder(path: string): HostProblem {
    return { what: `There's no folder at ${path}.`, fix: 'Create it, then try again. To mount another folder, or none, add the container again.' };
  }

  // Why the container didn't start, with the folder at mount mounted, if there's one. Docker
  // Desktop says itself which folders it shares with containers, on a Mac and on Linux.
  static ofStart(error: unknown, mount?: string): HostProblem {
    const said = SetupProblems.saidIn(error);
    if (mount !== undefined && SetupProblems.NOT_SHARED.test(said)) {
      return { what: `Docker Desktop doesn't share ${mount} with containers.`, fix: "Add it in Docker Desktop's settings, under Resources > File sharing, then try again." };
    }
    return { what: "The container didn't start.", fix: SetupProblems.lastLine(said) };
  }

  // Why the container on the local machine, which is running, didn't answer the app.
  static ofConnection(error: unknown): HostProblem {
    const said = SetupProblems.saidIn(error);
    if (SetupProblems.isNewer(said)) return SetupProblems.newer('container', 'your local machine');
    if (SetupProblems.isOlder(said)) {
      return {
        what: 'The container on your local machine is from an older version of Floqix.',
        fix: 'Remove it with docker rm -f floqix, then try again. The app starts a new one, with your projects and sign-ins still in it.',
      };
    }
    return { what: "The container is running, but didn't answer.", fix: SetupProblems.lastLine(said) };
  }

  // Why ssh, which the app reaches a remote host with, didn't start.
  static ofSsh(error: unknown): HostProblem {
    if (SetupProblems.isMissing(error)) return { what: "ssh isn't installed.", fix: 'Install the OpenSSH client, then try again.' };
    return { what: "ssh didn't start.", fix: SetupProblems.lastLine(SetupProblems.saidIn(error)) };
  }

  // Why the app's own SSH key, which a host authorizes, couldn't be generated.
  static ofKey(error: unknown): HostProblem {
    if (SetupProblems.isMissing(error)) return { what: "ssh-keygen isn't installed.", fix: 'Install the OpenSSH client, then try again.' };
    return { what: "The app couldn't generate its SSH key.", fix: SetupProblems.lastLine(SetupProblems.saidIn(error)) };
  }

  // Why the app couldn't save the host key of a host it paired with.
  static ofKeeping(error: unknown): HostProblem {
    return { what: "The app couldn't save the host key.", fix: SetupProblems.lastLine(SetupProblems.saidIn(error)) };
  }

  // Why the app stopped waiting for what the command starts on a host of the kind given, which
  // it otherwise does for as long as it takes.
  static ofWaiting(kind: string, error: unknown): HostProblem {
    return { what: `The app stopped looking for the ${HostKinds.of(kind).noun}.`, fix: SetupProblems.lastLine(SetupProblems.saidIn(error)) };
  }

  // That what the app reached at where, an address or the local machine, on a host of the kind
  // given, needs a newer app.
  static newer(kind: string, where: string): HostProblem {
    return { what: `The ${HostKinds.of(kind).noun} on ${where} is from a newer version of Floqix.`, fix: 'Update Floqix, then try again.' };
  }

  // That the app reached the other kind of host at address and port than the one it's setting
  // up (kind).
  static wrongKind(kind: string, address: string, port: number): HostProblem {
    if (kind === 'ssh-host') {
      return { what: `${address} on port ${port} is a container, not an SSH host.`, fix: 'Enter another port, and run the command again, or add this as a container instead.' };
    }
    return {
      what: `${address} on port ${port} is an SSH host, not a container.`,
      fix: 'Enter another port, and run the command again, or add this as an SSH host instead.',
    };
  }

  // Whether said, what a host server said, means that it's from a newer version of the app: it
  // refuses an app that doesn't speak its version of the protocol, saying which of the two to
  // update (see Handshake in app/host/src/host-server/connection/request-handlers/).
  static isNewer(said: string) {
    return said.includes('update the app');
  }

  // Whether error, from connecting to a container, is that it's from another version of the
  // app, which waiting for it to start won't change.
  static isAnotherVersion(error: unknown) {
    const said = SetupProblems.saidIn(error);
    return SetupProblems.isNewer(said) || SetupProblems.isOlder(said);
  }

  // Whether said means that the container is from an older version of the app, the oldest of
  // which have no host server at all.
  private static isOlder(said: string) {
    return said.includes('update the container') || said.includes('executable file not found');
  }

  // Whether error, which kept a program from starting, is that the local machine doesn't
  // have it.
  private static isMissing(error: unknown) {
    return error instanceof Error && 'code' in error && error.code === 'ENOENT';
  }

  private static saidIn(error: unknown) {
    return error instanceof Error ? error.message : String(error);
  }

  // The last line that text has anything on, which is where a program says what went wrong,
  // but for what docker prints after that.
  private static lastLine(text: string) {
    const lines = text.split(/\r?\n/).map((line) => line.trim());
    return lines.findLast((line) => line && !SetupProblems.AFTER_THE_REASON.test(line)) ?? '';
  }
}
