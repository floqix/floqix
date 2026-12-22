// Which of the sample features in development a demo has turned on. Each switch replaces
// it with a new one (withSwitched), so a demo can keep it as React state.
export class FeaturePicks {
  private readonly on: ReadonlySet<string>;

  constructor(on: Iterable<string> = []) {
    this.on = new Set(on);
  }

  isOn(id: string) {
    return this.on.has(id);
  }

  // The picks with the feature id turned on or off (on).
  withSwitched(id: string, on: boolean) {
    const next = new Set(this.on);
    if (on) next.add(id);
    else next.delete(id);
    return new FeaturePicks(next);
  }
}
