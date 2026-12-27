import type { PlanUsage } from '@/lib/bridge';
import { JsonStorage } from '@/lib/jsonStorage';

// The newest reading of how much of your Claude plan is used, as AccountUsage keeps it
// between runs of the app, in the page's localStorage.
export class SavedPlanUsage {
  private static readonly KEY = 'plan-usage';

  // The reading kept from an earlier run of the app, if there is one in the shape it was
  // kept in, as what's in storage comes from outside this run.
  static read(): PlanUsage | undefined {
    const kept = JsonStorage.read(localStorage, SavedPlanUsage.KEY);
    return SavedPlanUsage.isReading(kept) ? kept : undefined;
  }

  // Keeps usage, in place of the reading kept before.
  static write(usage: PlanUsage) {
    JsonStorage.write(localStorage, SavedPlanUsage.KEY, usage);
  }

  // Whether something read from storage (value) is a reading: { limits, readAt }, each
  // limit with its window, percent and state.
  private static isReading(value: unknown): value is PlanUsage {
    if (typeof value !== 'object' || value === null) return false;
    if (!('readAt' in value) || typeof value.readAt !== 'number') return false;
    return 'limits' in value && Array.isArray(value.limits) && value.limits.every(SavedPlanUsage.isLimit);
  }

  private static isLimit(limit: unknown) {
    if (typeof limit !== 'object' || limit === null) return false;
    return 'window' in limit && typeof limit.window === 'string' && 'percent' in limit && typeof limit.percent === 'number' && 'state' in limit && typeof limit.state === 'string';
  }
}
