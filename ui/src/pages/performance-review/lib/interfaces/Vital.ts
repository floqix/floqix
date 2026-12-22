import type { Rating, Thresholds } from '../performanceRatings.ts';

// One of the four figures option A leads with (see Vitals): which it is (name), what it's
// called (label), its figure as written (figure), and a line on what that means
// (caption); and its value, in the unit its thresholds are in (unit), with how it rates.
export interface Vital {
  name: 'typing' | 'frames' | 'main' | 'resources';
  label: string;
  figure: string;
  caption: string;
  value: number;
  unit: 'ms' | '%';
  thresholds: Thresholds;
  rating: Rating;
}
