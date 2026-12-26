// What preload.ts gives the page, window.claude and the rest (see Bridges in bridge.ts),
// mocked for a design review built into a file (see src/reviewRenderer.ts), which opens
// outside the app's window, with no main process to ask. A request is never answered, so
// what a component asks for stays as it is while it waits, and no event ever comes: a
// review's demos bring what they show themselves.
import type { Bridges, Unsubscribe } from './bridge';

export class MockBridges {
  // Each bridge, with what it has that's neither a request nor an event: a file has no path
  // here, and the system is none the page knows, so it draws no title bar for a window that
  // isn't there (see WindowTitlebar).
  private static readonly VALUES: { [Name in keyof Bridges]: Partial<Bridges[Name]> } = {
    claude: {},
    sessions: {},
    notifications: {},
    projects: {},
    hosts: {},
    skills: {},
    forks: {},
    artifacts: {},
    clipboard: {},
    files: { pathOf: () => '' },
    speech: {},
    appWindow: { platform: 'none' },
    performanceMonitor: {},
    updates: {},
    earlyDevelopment: {},
  };

  // Puts each in place as this file loads, before the page's code that asks for them.
  static {
    for (const [name, values] of Object.entries(MockBridges.VALUES)) {
      Object.defineProperty(window, name, { value: MockBridges.bridge(values) });
    }
  }

  // The bridge with values, whose every other function is an event's, when its name starts
  // with on, or else a request's.
  private static bridge(values: object) {
    return new Proxy(values, {
      get: (_, name) => Reflect.get(values, name) ?? (String(name).startsWith('on') ? MockBridges.subscribe : MockBridges.request),
    });
  }

  private static request() {
    return new Promise<never>(() => {});
  }

  private static subscribe(): Unsubscribe {
    return () => {};
  }
}
