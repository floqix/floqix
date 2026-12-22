// Numbers that look random but come out the same on every run, from a seed, so the
// review's sample figures are the same each time it opens (the mulberry32 generator).
export class SeededRandom {
  private state: number;

  constructor(seed: number) {
    this.state = seed >>> 0;
  }

  // A number from 0 up to 1.
  next() {
    this.state = (this.state + 0x6d2b79f5) >>> 0;
    let mixed = this.state;
    mixed = Math.imul(mixed ^ (mixed >>> 15), mixed | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4_294_967_296;
  }

  // A number from min up to max.
  between(min: number, max: number) {
    return min + (max - min) * this.next();
  }

  // Whether something with the given chance, from 0 to 1, happens.
  chance(share: number) {
    return this.next() < share;
  }
}
