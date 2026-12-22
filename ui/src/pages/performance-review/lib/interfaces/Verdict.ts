import type { Rating } from '../performanceRatings.ts';

// The line at the top of option A: how the app is doing, as the worst of its figures
// rates (rating), in a sentence about that figure (text).
export interface Verdict {
  rating: Rating;
  text: string;
}
