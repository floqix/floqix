import { useSyncExternalStore } from 'react';

// Which events the demos start from: those of a usual day on four hosts, those with types that
// the bus doesn't carry yet, those of hosts that something is wrong with, only the local
// machine's, more than the app keeps, or none yet.
export type Scenario = 'usual' | 'later' | 'problems' | 'local' | 'many' | 'none';

// The events picked over any one of the demos. They're drawn apart, so this keeps the pick for
// them all, and every option is tried on the same events.
export class DemoScenario {
  private static picked: Scenario = 'usual';
  private static readonly listeners = new Set<() => void>();

  // The one picked now, for a component that draws again when another is.
  static useScenario() {
    return useSyncExternalStore(DemoScenario.subscribe, DemoScenario.current);
  }

  static pick(scenario: Scenario) {
    DemoScenario.picked = scenario;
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
