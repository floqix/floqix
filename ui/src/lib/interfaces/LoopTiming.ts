// How a looping animation runs: how long each iteration takes (duration, in ms), where in
// its first iteration it starts (delay, negative to start partway through), and the
// pseudo-element it animates, such as '::before', rather than the element itself.
export interface LoopTiming {
  duration: number;
  delay?: number;
  pseudoElement?: string;
}
