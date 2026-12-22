import type { Target } from '../pageElements.ts';

// What a test points at on the page (see Target in ../pageElements.ts), when its name
// alone isn't enough: name, its text, or the name it has for a screen reader (its
// aria-label, title or placeholder), the whole of it or as a pattern; selector, a CSS
// selector it matches, such as 'button' or '[role="menuitem"]'; within, what it's inside;
// and nth, which of those that match it is, from 0, or from the end when it's negative,
// the first when it's left out.
export interface Locator {
  name?: string | RegExp;
  selector?: string;
  within?: Target;
  nth?: number;
}
