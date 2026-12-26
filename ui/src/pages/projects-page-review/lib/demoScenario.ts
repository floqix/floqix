import { useSyncExternalStore } from 'react';

// How you get to the page from the sidebar: a row of its own over Tasks, a click on the
// Projects heading, the first row of its list, or a button on the heading.
export type WayIn = 'row' | 'heading' | 'first' | 'button';

// How many projects there are: many, a single one, or none yet.
export type ProjectCount = 'many' | 'one' | 'none';

// The way in, and how many projects there are, as picked over any one of the demos: they're
// drawn apart, so this keeps the pick for them all, and every option is tried on the same thing.
export class DemoScenario {
  private static now = new DemoScenario('row', 'many');
  private static readonly listeners = new Set<() => void>();

  readonly wayIn: WayIn;
  readonly count: ProjectCount;

  private constructor(wayIn: WayIn, count: ProjectCount) {
    this.wayIn = wayIn;
    this.count = count;
  }

  // The scenario picked now, for a component that draws again when another is.
  static useDemoScenario() {
    return useSyncExternalStore(DemoScenario.subscribe, DemoScenario.current);
  }

  static pickWayIn(wayIn: WayIn) {
    DemoScenario.change(new DemoScenario(wayIn, DemoScenario.now.count));
  }

  static pickCount(count: ProjectCount) {
    DemoScenario.change(new DemoScenario(DemoScenario.now.wayIn, count));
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
