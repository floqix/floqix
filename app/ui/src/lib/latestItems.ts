// The latest items of a list that goes on growing, such as the frames that the browser
// reports (see PagePerformance): it keeps only so many, and lets the oldest go.
export class LatestItems<T> {
  private readonly most: number;
  private items: T[] = [];

  // A list, empty so far, that keeps the latest most items.
  constructor(most: number) {
    this.most = most;
  }

  add(item: T) {
    this.items.push(item);
    // It lets many go at once, as taking them off the list copies the rest.
    if (this.items.length >= this.most * 2) this.items = this.all();
  }

  // Those it keeps, the latest last, as a copy.
  all() {
    return this.items.slice(-this.most);
  }

  clear() {
    this.items = [];
  }
}
