import type { DemoFailure, DemoKind } from './demoScenario';
import type { HostWords } from './interfaces/HostWords';

// The words the demos share, by the kind of host, so that each option says the same thing the
// same way and only the design differs.
export class DemoWords {
  private static readonly WORDS: Record<DemoKind, HostWords> = {
    container: {
      name: 'build-box',
      where: 'Container · build-box.lan:2222',
      noun: 'container',
      runner: 'container',
      unreachable: "build-box doesn't answer",
      noAnswer: "It doesn't answer",
      unreachableRaw: 'the connection timed out',
      unreachableFix: "Check that it's on, and that your network or VPN reaches it.",
      unreachableFixed: 'build-box is on again',
      startCommand: 'docker start floqix',
      restartCommand: 'docker restart floqix',
      signInFrom: 'the container',
    },
    local: {
      name: 'floqix',
      where: 'Container · Local machine',
      noun: 'container',
      runner: 'container',
      unreachable: "Docker isn't running",
      noAnswer: "Docker isn't running",
      unreachableRaw: "Docker isn't running",
      unreachableFix: 'Start it, such as by opening Docker Desktop.',
      unreachableFixed: 'Docker is running',
      restartCommand: 'docker restart floqix',
      signInFrom: 'the container',
    },
    ssh: {
      name: 'gpu-01',
      where: 'SSH host · gpu-01.lan:2222',
      noun: 'host',
      runner: 'host server',
      unreachable: "gpu-01 doesn't answer",
      noAnswer: "It doesn't answer",
      unreachableRaw: 'the connection timed out',
      unreachableFix: "Check that it's on, and that your network or VPN reaches it.",
      unreachableFixed: 'gpu-01 is on again',
      startCommand: 'systemctl --user start floqix',
      restartCommand: 'systemctl --user restart floqix',
      signInFrom: 'gpu-01',
      signInFix: 'Check its internet connection, proxy and hosts file, then sign in again.',
      signInFixed: 'gpu-01 reaches platform.claude.com again',
    },
  };

  static of(kind: DemoKind) {
    return DemoWords.WORDS[kind];
  }

  // What went wrong, as the pickers over the demos name it.
  static failure(failure: DemoFailure, kind: DemoKind) {
    const { name, runner } = DemoWords.WORDS[kind];
    if (failure === 'sign-in') return 'Sign-in rejected';
    if (failure === 'sign-in-fails') return 'Signing in fails too';
    if (failure === 'stopped') return runner === 'container' ? 'Container stopped' : 'Host server stopped';
    return kind === 'local' ? 'Docker not running' : `${name} unreachable`;
  }

  static sessions(count: number) {
    return `${count} ${count === 1 ? 'session' : 'sessions'}`;
  }

  // "The container" or "The host server", to start a sentence with.
  static theRunner({ runner }: HostWords) {
    return `The ${runner}`;
  }
}
