import type { DemoFailure, DemoKind } from './demoScenario';
import type { HostWords } from './HostWords';

// The words the demos share, by kind, so that each option says the same thing the same way and
// only the design differs.
export class DemoWords {
  private static readonly WORDS: Record<DemoKind, HostWords> = {
    container: {
      name: 'build-box',
      where: 'Container · build-box.lan',
      noun: 'container',
      runner: 'container',
      reaching: 'Connecting to build-box',
      reached: 'build-box answers',
      unreachable: "build-box doesn't answer",
      unreachableFix: "Check that it's on, and that your network or VPN reaches it. The app connects by itself once it answers.",
      unreachableFixed: 'build-box is on again',
      startCommand: 'docker start floqix',
      signInFrom: 'the container',
    },
    local: {
      name: 'floqix',
      where: 'Container · Local machine',
      noun: 'container',
      runner: 'container',
      reaching: 'Looking for Docker',
      reached: 'Docker is running',
      unreachable: "Docker isn't running",
      unreachableFix: 'Start it, such as by opening Docker Desktop. The app connects by itself once it runs.',
      unreachableFixed: 'Docker is running',
      signInFrom: 'the container',
    },
    ssh: {
      name: 'gpu-01',
      where: 'SSH host · dev@gpu-01.lan',
      noun: 'host',
      runner: 'host server',
      reaching: 'Connecting to gpu-01',
      reached: 'gpu-01 answers',
      unreachable: "gpu-01 doesn't answer",
      unreachableFix: "Check that it's on, and that your network or VPN reaches it. The app connects by itself once it answers.",
      unreachableFixed: 'gpu-01 is on again',
      startCommand: 'systemctl --user start floqix',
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
