// A project's limit on its concurrent sessions, as New project or the project's settings
// have it until you create the project or save them (see ProjectAdvancedSection): whether
// there is one (limited), and the number in the field for it (digits), which stays while
// there's none, so it's back if you want a limit after all. Each change makes a new one.
export class LimitDraft {
  // The numbers the field takes, and the one it starts at in a project with no limit.
  private static readonly LOWEST = 1;
  private static readonly HIGHEST = 99;
  private static readonly STARTS_AT = 3;

  readonly limited: boolean;
  readonly digits: string;

  private constructor(limited: boolean, digits: string) {
    this.limited = limited;
    this.digits = digits;
  }

  // The one for the limit a project has (limit), or undefined for none.
  static of(limit: number | undefined) {
    return new LimitDraft(limit !== undefined, String(limit ?? LimitDraft.STARTS_AT));
  }

  // With a limit, or without one.
  withLimited(limited: boolean) {
    return new LimitDraft(limited, this.digits);
  }

  // With what you've typed in the field (typed), of which it takes the digits, two at most.
  withTyped(typed: string) {
    return new LimitDraft(true, typed.replace(/\D/g, '').slice(0, String(LimitDraft.HIGHEST).length));
  }

  // With a number that much higher (by), or lower.
  withStep(by: number) {
    const next = Number(this.digits) + by;
    return new LimitDraft(true, String(Math.min(LimitDraft.HIGHEST, Math.max(LimitDraft.LOWEST, next))));
  }

  // Whether it can be saved: a limit lets one session run at the least.
  canSave() {
    return !this.limited || Number(this.digits) >= LimitDraft.LOWEST;
  }

  // The limit to save, or undefined for none, once it can be saved.
  limit() {
    return this.limited ? Number(this.digits) : undefined;
  }
}
