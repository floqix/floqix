// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: what keeps Add a container from starting a container, or from connecting to
// it, in words for the popup: what went wrong, and what to do about it (HostProblem). Each
// is worked out from the error that says so (error): what docker, ssh, or the host server
// in the container printed, or a program that this computer doesn't have. docker prints the
// same on every system, but for how it says that Docker isn't running, as each has it take
// connections in a way of its own.
import type { HostProblem } from '../../../../../../../../../lib/bridge.ts';

export class ContainerProblems {
  // How docker says that Docker isn't running, on each system and across its versions.
  private static readonly NOT_RUNNING = /cannot connect to the docker daemon|failed to connect to the docker api|error during connect|daemon (is )?running/i;

  // How Docker says that it couldn't reach where the image is, rather than that it was
  // turned down there.
  private static readonly OFFLINE = /failed to do request|dial tcp|no such host|timeout|network is unreachable|connection (refused|reset)/i;

  // Why Docker on this computer doesn't answer. The app goes on by itself once it does, but
  // an app that's open doesn't find a docker installed since, as it keeps the PATH it
  // started with.
  static ofDocker(error: unknown): HostProblem {
    if (ContainerProblems.isMissing(error)) {
      return {
        what: "This computer doesn't have Docker.",
        fix: "Install Docker Desktop, or Docker Engine on Linux, and start it. If this doesn't go on by itself then, close Floqix and open it again.",
      };
    }
    const said = ContainerProblems.saidIn(error);
    if (/permission denied/i.test(said)) {
      return {
        what: "Your login on this computer can't use Docker.",
        fix: "Add it to the docker group, as Docker's steps for Linux say, then sign out of this computer and back in.",
      };
    }
    if (ContainerProblems.NOT_RUNNING.test(said)) {
      return { what: "Docker isn't running.", fix: 'Start it, such as by opening Docker Desktop, and this goes on by itself.' };
    }
    return { what: "Docker isn't answering yet.", fix: ContainerProblems.lastLine(said) };
  }

  // Why the container's image didn't download.
  static ofDownload(error: unknown): HostProblem {
    const what = "The container didn't download.";
    const said = ContainerProblems.saidIn(error);
    if (/no space left/i.test(said)) return { what, fix: "Docker's disk is full. Make some room on it, then try again." };
    if (ContainerProblems.OFFLINE.test(said)) return { what, fix: 'Check that this computer is online, then try again.' };
    return { what, fix: ContainerProblems.lastLine(said) };
  }

  // Why the container didn't start.
  static ofStart(error: unknown): HostProblem {
    return { what: "The container didn't start.", fix: ContainerProblems.lastLine(ContainerProblems.saidIn(error)) };
  }

  // Why the container on this computer, which is running, didn't answer the app.
  static ofConnection(error: unknown): HostProblem {
    const said = ContainerProblems.saidIn(error);
    if (ContainerProblems.isNewer(said)) return ContainerProblems.newer('this computer');
    if (ContainerProblems.isOlder(said)) {
      return {
        what: 'The container on this computer is from an older version of Floqix.',
        fix: 'Remove it with docker rm -f floqix, then try again. The app starts a new one, with your projects and sign-ins still in it.',
      };
    }
    return { what: "The container is running, but didn't answer.", fix: ContainerProblems.lastLine(said) };
  }

  // Why ssh, which the app reaches a container on another computer with, didn't start.
  static ofSsh(error: unknown): HostProblem {
    if (ContainerProblems.isMissing(error)) return { what: "This computer doesn't have ssh.", fix: "Install OpenSSH's client, then try again." };
    return { what: "ssh didn't start.", fix: ContainerProblems.lastLine(ContainerProblems.saidIn(error)) };
  }

  // Why the app's own SSH key, which a container lets in, couldn't be made.
  static ofKey(error: unknown): HostProblem {
    if (ContainerProblems.isMissing(error)) return { what: "This computer doesn't have ssh-keygen.", fix: "Install OpenSSH's client, then try again." };
    return { what: "The app couldn't make its SSH key.", fix: ContainerProblems.lastLine(ContainerProblems.saidIn(error)) };
  }

  // Why the app couldn't write down the key of a container it paired with.
  static ofKeeping(error: unknown): HostProblem {
    return { what: "The app couldn't keep the container's key.", fix: ContainerProblems.lastLine(ContainerProblems.saidIn(error)) };
  }

  // Why the app stopped waiting for a container on another computer, which it otherwise
  // does for as long as it takes.
  static ofWaiting(error: unknown): HostProblem {
    return { what: 'The app stopped looking for the container.', fix: ContainerProblems.lastLine(ContainerProblems.saidIn(error)) };
  }

  // That the container at where, an address or this computer, needs a newer app.
  static newer(where: string): HostProblem {
    return { what: `The container on ${where} is from a newer version of Floqix.`, fix: 'Update Floqix on this computer, then try again.' };
  }

  // Whether said, what a container's host server said, means that the container is from a
  // newer version of the app: it turns down an app that doesn't speak its version of the
  // protocol, saying which of the two to update (see host/src/server/server.ts).
  static isNewer(said: string) {
    return said.includes('update the app');
  }

  // Whether error, from connecting to a container, is that it's from another version of the
  // app, which waiting for it to start won't change.
  static isAnotherVersion(error: unknown) {
    const said = ContainerProblems.saidIn(error);
    return ContainerProblems.isNewer(said) || ContainerProblems.isOlder(said);
  }

  // Whether said means that the container is from an older version of the app, the oldest of
  // which have no host server at all.
  private static isOlder(said: string) {
    return said.includes('update the container') || said.includes('executable file not found');
  }

  // Whether error, which kept a program from starting, is that this computer doesn't have it.
  private static isMissing(error: unknown) {
    return error instanceof Error && 'code' in error && error.code === 'ENOENT';
  }

  private static saidIn(error: unknown) {
    return error instanceof Error ? error.message : String(error);
  }

  // The last line that text has anything on, which is where a program says what went wrong.
  private static lastLine(text: string) {
    return text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean).pop() ?? '';
  }
}
