// Whether the app can reach each host (see Host in bridge.ts), for the sidebar and the
// chats, which both show it. The app keeps no connection to hosts yet: a host is
// connected once Add a host's check has reached it (reached), until the app restarts, and
// otherwise offline, and Retry (retry) shows it trying for a moment, as it will once
// there is a connection to try. That connection's state comes in here.
//
// One HostStatuses keeps it for the whole page, a service that components are handed
// rather than import: renderer.tsx makes it as the page loads and provides it
// (HostStatuses.Context), and a component that shows a host's status gets it with
// HostStatuses.useHostStatuses.
import { createContext, useContext, useSyncExternalStore } from 'react';

// connected while the app can reach the host; connecting while it tries, after Retry;
// offline otherwise.
export type HostStatus = 'connected' | 'connecting' | 'offline';

export class HostStatuses {
  // How long a try to reach a host takes, in ms.
  private static readonly TRY_MS = 1200;

  // Hands the one HostStatuses down from renderer.tsx to every part of the page. It holds
  // null outside it, where there's none.
  static readonly Context = createContext<HostStatuses | null>(null);

  // The hosts the app is trying to reach, and those a check has reached since the app
  // started, by number, and what to tell when that changes.
  private readonly trying = new Set<number>();
  private readonly reachedHosts = new Set<number>();
  private readonly listeners = new Set<() => void>();
  // Goes up with each change, for React to tell one state from the next.
  private version = 0;

  // The HostStatuses that renderer.tsx made, for a component that shows whether the app
  // can reach a host, which draws again each time a host's status changes.
  static useHostStatuses(): HostStatuses {
    const statuses = useContext(HostStatuses.Context);
    if (!statuses) throw new Error('useHostStatuses found no HostStatuses.Context above it (see renderer.tsx).');
    useSyncExternalStore(statuses.subscribe, statuses.getVersion);
    return statuses;
  }

  // Whether the app can reach the host numbered id.
  statusOf(id: number): HostStatus {
    if (this.trying.has(id)) return 'connecting';
    return this.reachedHosts.has(id) ? 'connected' : 'offline';
  }

  // Marks the host numbered id as reached, as Add a host's check has just found it, so it
  // shows as connected until the app restarts. With no connection kept to it, the app
  // can't tell if it goes, and a chat on it still can't send (see ClaudeInput).
  reached(id: number) {
    this.reachedHosts.add(id);
    this.changed();
  }

  // Tries to reach the host numbered id again, as Retry asks.
  retry(id: number) {
    if (this.trying.has(id)) return;
    this.trying.add(id);
    this.changed();
    setTimeout(() => {
      this.trying.delete(id);
      this.changed();
    }, HostStatuses.TRY_MS);
  }

  private readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private readonly getVersion = () => this.version;

  private changed() {
    this.version++;
    for (const listener of this.listeners) listener();
  }
}
