import { createContext, useContext, useSyncExternalStore } from 'react';
import type { UsageLimit } from '@/lib/bridge';

// How close your account is to its usage limit, as Claude's latest answer in any chat
// reported it (see UsageLimits in
// src/components/claude-input/lib/tab-claude/usageLimits.main.ts): { percent, window,
// resetsAt }, or undefined until an answer has said. One reading for the whole app, as
// the limit is the account's: every chat's text box shows the same one.
//
// One AccountUsage keeps it for the whole page, a service that components are handed
// rather than import: renderer.tsx makes it as the page loads and provides it
// (AccountUsage.Context). A chat reports each reading to it (report), and the text box
// shows the latest (AccountUsage.useUsageLimit). It's named for the account, as
// UsageLimit is the type of one reading.
export class AccountUsage {
  // Hands the one AccountUsage down from renderer.tsx to every part of the page. It holds
  // null outside it, where there's none.
  static readonly Context = createContext<AccountUsage | null>(null);

  private current: UsageLimit | undefined;
  private readonly listeners = new Set<() => void>();

  // The AccountUsage that renderer.tsx made, for a chat that reports its answers'
  // readings to it.
  static useAccountUsage(): AccountUsage {
    const usage = useContext(AccountUsage.Context);
    if (!usage) throw new Error('useAccountUsage found no AccountUsage.Context above it (see renderer.tsx).');
    return usage;
  }

  // The latest reading, and a new render whenever there's a newer one.
  static useUsageLimit(): UsageLimit | undefined {
    const usage = AccountUsage.useAccountUsage();
    return useSyncExternalStore(usage.subscribe, usage.latest);
  }

  // Takes a new reading from an answer (limit), if it brought one.
  report(limit: UsageLimit | undefined) {
    if (!limit) return;
    this.current = limit;
    for (const listener of this.listeners) listener();
  }

  private readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private readonly latest = () => this.current;
}
