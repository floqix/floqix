// Random numbers for the demos' simulated session that come out the same on every run from
// the same seed, so each demo on the review shows the same session (mulberry32, a small
// generator good enough for jitter).
export class DemoRandom {
  private state: number;

  constructor(seed: number) {
    this.state = seed >>> 0;
  }

  // The next number in the sequence, from 0 up to but not including 1.
  next() {
    this.state = (this.state + 0x6d2b79f5) >>> 0;
    let mixed = this.state;
    mixed = Math.imul(mixed ^ (mixed >>> 15), mixed | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4_294_967_296;
  }

  // A number from low up to high.
  between(low: number, high: number) {
    return low + (high - low) * this.next();
  }

  // A whole number from low to high, both included.
  wholeBetween(low: number, high: number) {
    return Math.floor(this.between(low, high + 1));
  }

  // Whether something with this chance of happening (probability, from 0 to 1) happens.
  chance(probability: number) {
    return this.next() < probability;
  }

  // One of items, each as likely.
  pick<Item>(items: readonly Item[]): Item {
    return items[Math.floor(this.next() * items.length)];
  }
}
