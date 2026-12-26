// Something on a page of what Claude reads of a session (see Page): its number in the list
// it's from, from 1, and what Claude is given of it (shown), as JSON.
export interface PageItem {
  number: number;
  shown: object;
}
