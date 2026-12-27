// Animations that loop for as long as something is under way, such as a spinner or
// the dots of the thinking row, run with element.animate rather than as CSS animations.
//
// React listens at its root for every event the page can send, animationiteration among
// them, and while anything listens for it, Chromium wakes the page's main thread at each
// iteration of every infinite CSS animation, to send the event. Each wake draws a whole
// frame on the main thread, styling, painting and layering the open conversation, so with
// many sessions working, their spinners and the thinking row's dots kept the main thread
// busy drawing frames, and the app slowed down. An animation started with element.animate
// sends no such events, so it runs on the compositor alone, as an opacity or transform
// animation can, and the main thread stays free.
//
// Unlike a CSS animation, it must be cancelled once its element goes: it would go on
// running without one, then on the main thread.
import { useCallback, useLayoutEffect, useState, useSyncExternalStore, type RefCallback } from 'react';
import type { LoopTiming } from './interfaces/LoopTiming';

export class LoopAnimation {
  // Whether the system is set to reduce motion, as it is now: the CSS that these
  // animations replace followed the setting as it changed, so they do too, where motion's
  // useReducedMotion reads it once, as a component comes.
  private static readonly REDUCE_MOTION = '(prefers-reduced-motion: reduce)';

  // One full turn, as Tailwind's animate-spin draws it.
  private static readonly SPIN: Keyframe[] = [{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }];

  // A ref that runs keyframes (as element.animate takes them, which must stay the same
  // array from one render to the next, such as a constant) on its element over and over,
  // while active and the element is there, and not at all under reduced motion, when the
  // element shows as its CSS leaves it. Started before the window paints, as a CSS
  // animation would be.
  //
  // The ref only keeps the element, or none once React takes it out; the animation follows
  // it and active. So it works the same through a component that passes a ref on and calls
  // it only as its element comes and goes, such as motion's.
  static useLoopAnimation<T extends Element>(keyframes: Keyframe[], { duration, delay = 0, pseudoElement }: LoopTiming, active = true) {
    const reduceMotion = useSyncExternalStore(LoopAnimation.watchReducedMotion, LoopAnimation.reducesMotion);
    const [element, setElement] = useState<T>();
    useLayoutEffect(() => {
      if (!element || !active || reduceMotion) return undefined;
      const animation = element.animate(keyframes, { duration, delay, pseudoElement, iterations: Infinity });
      return () => animation.cancel();
    }, [element, active, reduceMotion, keyframes, duration, delay, pseudoElement]);
    return useCallback<RefCallback<T>>((shown) => setElement(shown ?? undefined), []);
  }

  // A ref for a spinner, which turns it once a second, at an even pace, as Tailwind's
  // animate-spin did, and holds it still under reduced motion.
  static useSpin<T extends Element>() {
    return LoopAnimation.useLoopAnimation<T>(LoopAnimation.SPIN, { duration: 1000 });
  }

  private static watchReducedMotion(onChange: () => void) {
    const query = window.matchMedia(LoopAnimation.REDUCE_MOTION);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }

  private static reducesMotion() {
    return window.matchMedia(LoopAnimation.REDUCE_MOTION).matches;
  }
}
