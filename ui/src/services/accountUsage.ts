import { createContext, useContext, useEffect, useState, useSyncExternalStore } from 'react';
import type { PlanUsage } from '@/lib/bridge';

// How much of your Claude plan is used, as the newest report of it in any chat's answers
// said (see UsageLimits in src/components/claude-input/lib/tab-claude/usageLimits.main.ts),
// or undefined until an answer has brought one. One reading for the whole app, as the
// plan is the account's: the indicator under every chat's text box, the banner over the
// chat and Settings' Usage tab show the same one. It's kept in the page's localStorage,
// so it's there again when the app starts, with when claude reported it.
//
// One AccountUsage keeps it for the whole page, a service that components are handed
// rather than import: renderer.tsx makes it as the page loads and provides it
// (AccountUsage.Context). A chat reports each answer's reading to it (report), and what
// shows it reads the newest (AccountUsage.usePlanUsage). It's named for the account, as
// the plan is the account's.
export class AccountUsage {
  // Hands the one AccountUsage down from renderer.tsx to every part of the page. It holds
  // null outside it, where there's none.
  static readonly Context = createContext<AccountUsage | null>(null);

  // Where the newest reading is kept between runs of the app, in the page's localStorage.
  private static readonly KEY = 'plan-usage';

  // The longest a timer can wait, in ms, as setTimeout takes a 32-bit number.
  private static readonly LONGEST_WAIT = 2 ** 31 - 1;

  private current: PlanUsage | undefined = AccountUsage.kept();
  private readonly listeners = new Set<() => void>();

  // The AccountUsage that renderer.tsx made, for a chat that reports its answers'
  // readings to it.
  static useAccountUsage(): AccountUsage {
    const usage = useContext(AccountUsage.Context);
    if (!usage) throw new Error('useAccountUsage found no AccountUsage.Context above it (see renderer.tsx).');
    return usage;
  }

  // The newest reading, and a new render whenever there's a newer one, or one of its
  // limits resets, so what shows it moves on then.
  static usePlanUsage(): PlanUsage | undefined {
    const usage = AccountUsage.useAccountUsage();
    const reading = useSyncExternalStore(usage.subscribe, usage.latest);
    AccountUsage.useRedrawAtNextReset(reading);
    return reading;
  }

  // Takes the reading an answer brought (usage), when it's newer than the one kept: a
  // chat that hasn't run for a while still carries the reading of its last turn.
  report(usage: PlanUsage | undefined) {
    if (!usage || (this.current && usage.readAt <= this.current.readAt)) return;
    this.current = usage;
    localStorage.setItem(AccountUsage.KEY, JSON.stringify(usage));
    for (const listener of this.listeners) listener();
  }

  private readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private readonly latest = () => this.current;

  // Draws the component that calls it again when the next of a reading's limits to reset
  // does (see nextReset).
  private static useRedrawAtNextReset(reading: PlanUsage | undefined) {
    const [, setNow] = useState(0);
    const next = AccountUsage.nextReset(reading, Date.now());
    useEffect(() => {
      if (next === undefined) return undefined;
      const timer = setTimeout(() => setNow(Date.now()), Math.min(next - Date.now(), AccountUsage.LONGEST_WAIT));
      return () => clearTimeout(timer);
    }, [next]);
  }

  // When the first of a reading's limits still to reset after now resets (a Date.now()
  // time), or undefined when none will.
  private static nextReset(reading: PlanUsage | undefined, now: number) {
    const coming = (reading?.limits ?? []).flatMap((limit) => (limit.resetsAt && limit.resetsAt > now ? [limit.resetsAt] : []));
    return coming.length > 0 ? Math.min(...coming) : undefined;
  }

  // The reading kept from an earlier run of the app, if there is one in the shape it was
  // kept in, as what's in storage comes from outside this run.
  private static kept(): PlanUsage | undefined {
    try {
      const kept: unknown = JSON.parse(localStorage.getItem(AccountUsage.KEY) ?? 'null');
      return AccountUsage.isReading(kept) ? kept : undefined;
    } catch {
      return undefined;
    }
  }

  // Whether something read from storage (value) is a reading: { limits, readAt }, each
  // limit with its window, percent and state.
  private static isReading(value: unknown): value is PlanUsage {
    if (typeof value !== 'object' || value === null) return false;
    if (!('readAt' in value) || typeof value.readAt !== 'number') return false;
    return 'limits' in value && Array.isArray(value.limits) && value.limits.every(AccountUsage.isLimit);
  }

  private static isLimit(limit: unknown) {
    if (typeof limit !== 'object' || limit === null) return false;
    return 'window' in limit && typeof limit.window === 'string' && 'percent' in limit && typeof limit.percent === 'number' && 'state' in limit && typeof limit.state === 'string';
  }
}
