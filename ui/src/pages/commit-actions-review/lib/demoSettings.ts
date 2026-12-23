import { useSyncExternalStore } from 'react';
import type { DemoSwitches } from './interfaces/DemoSwitches';

// The switches over the demos (see DemoSwitches), which every demo shares: change one over
// any of them and all four follow, so the options are always compared alike.
export class DemoSettings {
  // The widths a demo's side panel can take, in px: the narrowest the panel goes, the
  // width it starts at, and a wide one (see ChatSidePanel).
  static readonly WIDTHS = [340, 500, 700];

  private static readonly shared = new DemoSettings();

  private current: DemoSwitches = { width: 500, pushed: true, tabs: true };
  private readonly listeners = new Set<() => void>();

  // The one every demo shares, drawing the component that calls it again as a switch
  // changes.
  static useDemoSettings() {
    const settings = DemoSettings.shared;
    useSyncExternalStore(settings.subscribe, settings.switches);
    return settings;
  }

  // What the switches are set to now.
  readonly switches = () => this.current;

  // Sets the switches named in changes, and leaves the others as they are.
  change(changes: Partial<DemoSwitches>) {
    this.current = { ...this.current, ...changes };
    for (const listener of this.listeners) listener();
  }

  private readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };
}
