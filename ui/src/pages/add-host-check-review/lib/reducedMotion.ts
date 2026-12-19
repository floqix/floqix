// Whether the system is set to reduce motion, read as it is at the moment a demo is about
// to move something, as the CSS that follows the setting reads it then too. motion's
// useReducedMotion reads it once, as a component comes, so the two could disagree.
export class ReducedMotion {
  private static readonly QUERY = '(prefers-reduced-motion: reduce)';

  static now() {
    return window.matchMedia(ReducedMotion.QUERY).matches;
  }
}
