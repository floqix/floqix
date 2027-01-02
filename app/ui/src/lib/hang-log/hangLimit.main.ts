// Keeps the hang log from filling up while everything is slow (see HangLog), as nothing deletes what
// it has logged: of each kind of hang, it allows MOST within WITHIN_MS, and after that only one that
// stands out, at least twice as long as any of those.
export class HangLimit {
  private static readonly MOST = 10;
  private static readonly WITHIN_MS = 10 * 60_000;

  // Those it allowed within WITHIN_MS, each with when that was, a Date.now() time.
  private allowed: { kind: string; ms: number; at: number }[] = [];
  private leftOut = 0;

  // Whether a hang of kind, such as 'click', that took ms can be logged now.
  allows(kind: string, ms: number) {
    const now = Date.now();
    this.allowed = this.allowed.filter(({ at }) => now - at < HangLimit.WITHIN_MS);
    const alike = this.allowed.filter((hang) => hang.kind === kind);
    if (alike.length >= HangLimit.MOST && alike.some((hang) => ms < hang.ms * 2)) {
      this.leftOut += 1;
      return false;
    }
    this.allowed.push({ kind, ms, at: now });
    return true;
  }

  // How many hangs, of any kind, it hasn't allowed since this was last asked, for the next one
  // logged to say so.
  takeLeftOut() {
    const { leftOut } = this;
    this.leftOut = 0;
    return leftOut;
  }
}
