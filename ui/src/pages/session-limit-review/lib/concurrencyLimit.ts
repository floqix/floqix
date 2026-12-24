import type { LimitDraft } from './LimitDraft';

// A project's limit on concurrent sessions, a number, or null for none: how it becomes what
// the project's settings dialog shows before you save (LimitDraft) and back again, and what
// the demos say of it.
export class ConcurrencyLimit {
  // What a limit does, as the dialog says it under the setting.
  static readonly RULE = 'The rest wait their turn. Only running sessions count.';
  // What the dialog says in its place when the number can't be saved.
  static readonly FIX = 'Enter a number, 1 or more.';

  // What the number field starts at when you first want a limit.
  private static readonly STARTS_AT = 3;

  static toDraft(limit: number | null): LimitDraft {
    return { limited: limit !== null, number: String(limit ?? ConcurrencyLimit.STARTS_AT) };
  }

  // The limit that a draft sets, once it can be saved.
  static fromDraft(draft: LimitDraft) {
    return draft.limited ? Number(draft.number) : null;
  }

  // Whether a draft can be saved: with a limit, its number has to be 1 or more.
  static canSave(draft: LimitDraft) {
    return !draft.limited || Number(draft.number) >= 1;
  }

  // How many sessions a limit lets run: "3 concurrent sessions", "1 concurrent session", or
  // with none, "unlimited concurrent sessions".
  static inWords(limit: number | null) {
    return `${limit ?? 'unlimited'} concurrent ${limit === 1 ? 'session' : 'sessions'}`;
  }
}
