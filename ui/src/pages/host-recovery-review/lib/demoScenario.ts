import { useSyncExternalStore } from 'react';

// What went wrong on a demo's container or SSH host: Anthropic rejects Claude's sign-in there;
// it does, and signing in there fails too; what runs Claude there has stopped; or the app can't
// reach it.
export type DemoFailure = 'sign-in' | 'sign-in-fails' | 'stopped' | 'unreachable';

// Where Claude runs: a container on a remote host, one on the local machine, or an SSH host.
export type DemoKind = 'container' | 'local' | 'ssh';

// What went wrong in the demos, and where, as picked over any one of them: they're drawn apart,
// so this keeps the pick for them all, and every option is tried on the same thing.
export class DemoScenario {
  private static now = new DemoScenario('sign-in', 'container');
  private static readonly listeners = new Set<() => void>();

  readonly failure: DemoFailure;
  readonly kind: DemoKind;

  private constructor(failure: DemoFailure, kind: DemoKind) {
    this.failure = failure;
    this.kind = kind;
  }

  // The scenario picked now, for a component that draws again when another is.
  static useDemoScenario() {
    return useSyncExternalStore(DemoScenario.subscribe, DemoScenario.current);
  }

  static pickFailure(failure: DemoFailure) {
    DemoScenario.change(new DemoScenario(failure, DemoScenario.now.kind));
  }

  static pickKind(kind: DemoKind) {
    DemoScenario.change(new DemoScenario(DemoScenario.now.failure, kind));
  }

  private static change(scenario: DemoScenario) {
    DemoScenario.now = scenario;
    for (const listener of DemoScenario.listeners) listener();
  }

  private static readonly subscribe = (listener: () => void) => {
    DemoScenario.listeners.add(listener);
    return () => {
      DemoScenario.listeners.delete(listener);
    };
  };

  private static readonly current = () => DemoScenario.now;
}
