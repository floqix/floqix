import { useSyncExternalStore } from 'react';

// Which projects the demos have: those on the local machine and on two hosts, only the local
// ones, a single one, or none yet.
export type ProjectSet = 'hosts' | 'local' | 'one' | 'none';

// The projects picked over any one of the demos: they're drawn apart, so this keeps the pick for
// them all, and every option is tried on the same ones.
export class DemoScenario {
  private static picked: ProjectSet = 'hosts';
  private static readonly listeners = new Set<() => void>();

  // The set picked now, for a component that draws again when another is.
  static useProjectSet() {
    return useSyncExternalStore(DemoScenario.subscribe, DemoScenario.current);
  }

  static pick(set: ProjectSet) {
    DemoScenario.picked = set;
    for (const listener of DemoScenario.listeners) listener();
  }

  private static readonly subscribe = (listener: () => void) => {
    DemoScenario.listeners.add(listener);
    return () => {
      DemoScenario.listeners.delete(listener);
    };
  };

  private static readonly current = () => DemoScenario.picked;
}
