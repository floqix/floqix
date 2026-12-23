// Which features in development a developer has switched on, as FeaturesInDevelopment
// keeps them in the page's localStorage: a list of their ids, in JSON (saved). Each switch
// replaces it with a new one (with). What's saved there that isn't such a list, such as
// something written by hand, counts as none switched on.
export class SwitchedOnFeatures {
  private readonly ids: ReadonlySet<string>;

  private constructor(ids: Iterable<string>) {
    this.ids = new Set(ids);
  }

  // The features switched on as saved, the text localStorage holds, or none for null.
  static fromSaved(saved: string | null): SwitchedOnFeatures {
    return new SwitchedOnFeatures(SwitchedOnFeatures.idsIn(saved));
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
    return JSON.stringify([...this.ids]);
  }

  // The ids in saved: each string in the list it holds, or none when it holds no list.
  private static idsIn(saved: string | null): string[] {
    if (saved === null) return [];
    try {
      // What localStorage holds may be anything, so it's taken only as a list, and only its
      // strings.
      const parsed: unknown = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
    } catch {
      return [];
    }
  }
}
