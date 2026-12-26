import { useSyncExternalStore } from 'react';

// Tells whoever follows an object each time the object changes, such as the component that
// draws it. A class that keeps what a component draws has one in a private field (changes),
// and calls notify after each change. The hook that gives the component the instance has the
// component drawn again then, through useChanges, or through useValue where the component
// draws one value out of all that changes.
export class ChangeNotifier {
  private readonly listeners = new Set<() => void>();
  // How many changes there have been, for React to tell one state from the next.
  private count = 0;

  // Has the component that calls it drawn again after each change notifier tells of.
  static useChanges(notifier: ChangeNotifier) {
    useSyncExternalStore(notifier.subscribe, notifier.countNow);
  }

  // The value that read gives, for the component that calls it, which is drawn again only
  // after a change that makes it another one. So read gives the same object until then,
  // rather than a new one each time.
  static useValue<T>(notifier: ChangeNotifier, read: () => T): T {
    return useSyncExternalStore(notifier.subscribe, read);
  }

  // Tells everyone who follows the object that it has changed.
  notify() {
    this.count += 1;
    for (const listener of this.listeners) listener();
  }

  // Calls listener after each change from now on, until the function this gives is called.
  readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private readonly countNow = () => this.count;
}
