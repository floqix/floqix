import type { Rating } from '../performanceRatings.ts';

// A short fact about how the app runs (text), such as "Drawn on the GPU", and how it
// rates: worth a look or a problem when it costs the app speed (see SetupFacts).
export interface SetupFact {
  text: string;
  rating: Rating;
}
