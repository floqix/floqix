import type { Rating } from '../performanceRatings.ts';

// Something option B found about what slows the app, or that's fine (see SlowdownCauses):
// how it rates; what it is, in a few words (title); the figures that show it (evidence);
// what it costs, such as the time it adds to a key (cost); what to do about it (advice);
// and the page's sections that hold its figures (details).
export interface Finding {
  rating: Rating;
  title: string;
  evidence: string;
  cost?: string;
  advice?: string;
  details: ('typing' | 'frames' | 'renders' | 'main' | 'cpu' | 'processes' | 'setup' | 'page')[];
}
