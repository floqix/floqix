// The ring that a click leaves around a button in option D: in the button's after pseudo-element,
// whose text colour is the ring's (see RingPressLook), it spreads 6px from the edge as it fades,
// over half a second. Under reduced motion it stays 3px wide, and only fades.
export class ClickRing {
  private static readonly SPREADING: Keyframe[] = [
    { boxShadow: '0 0 0 0 currentColor', opacity: 1 },
    { boxShadow: '0 0 0 6px currentColor', opacity: 0 },
  ];
  private static readonly FADING: Keyframe[] = [
    { boxShadow: '0 0 0 3px currentColor', opacity: 1 },
    { boxShadow: '0 0 0 3px currentColor', opacity: 0 },
  ];
  private static readonly TIMING = { duration: 500, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', pseudoElement: '::after' };

  static show(button: HTMLElement) {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    button.animate(still ? ClickRing.FADING : ClickRing.SPREADING, ClickRing.TIMING);
  }
}
