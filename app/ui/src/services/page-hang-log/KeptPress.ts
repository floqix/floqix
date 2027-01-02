import type { Press } from '../../lib/interfaces/Press.ts';

// A press that the hang log keeps, with when it was (at, a performance.now() time), in case a hang
// follows it (see PageHangLog).
export interface KeptPress extends Press {
  at: number;
}
