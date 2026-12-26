// Which features in development are switched on, as FeaturesInDevelopment keeps them in
// the page's localStorage: a list of their IDs (saved). Each switch replaces it with a new
// one (with). What's saved there that isn't such a list, such as something written by hand,
// counts as none switched on.
export class SwitchedOnFeatures {
  private readonly ids: ReadonlySet<string>;

  private constructor(ids: Iterable<string>) {
    this.ids = new Set(ids);
  }

  // The features switched on as saved, or none when it's undefined. What's saved may be
  // anything, so it's taken only as a list, and only its strings.
  static fromSaved(saved: unknown): SwitchedOnFeatures {
    return new SwitchedOnFeatures(Array.isArray(saved) ? saved.filter((id): id is string => typeof id === 'string') : []);
  }

  has(id: string) {
    return this.ids.has(id);
  }

  // These features with the feature id switched on or off (on).
  with(id: string, on: boolean) {
    const next = new Set(this.ids);
    if (on) next.add(id);
    else next.delete(id);
    return new SwitchedOnFeatures(next);
  }

  // These features as localStorage keeps them.
  saved() {
    return [...this.ids];
  }
}
