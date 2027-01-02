// A host that takes two seconds to answer, as one far away or busy can. What asks it something
// hears that it's slow (onSlow) once the wait has passed 200ms, and then the answer (onAnswer).
export class SlowHost {
  private static readonly SLOW_AFTER = 200;
  private static readonly ANSWERS_AFTER = 2000;

  private timers: number[] = [];

  ask(onSlow: () => void, onAnswer: () => void) {
    this.timers = [window.setTimeout(onSlow, SlowHost.SLOW_AFTER), window.setTimeout(onAnswer, SlowHost.ANSWERS_AFTER)];
  }

  // No longer waited for, as the button that asked goes.
  readonly forget = () => {
    for (const timer of this.timers) window.clearTimeout(timer);
  };
}
