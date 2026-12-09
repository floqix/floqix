// How an animation runs each lap: how long a lap takes (duration, in ms), where in its
// first lap it starts (delay, negative to start partway through), and the pseudo-element
// it animates, such as '::before', rather than the element itself.
export interface LoopTiming {
  duration: number;
  delay?: number;
  pseudoElement?: string;
}
