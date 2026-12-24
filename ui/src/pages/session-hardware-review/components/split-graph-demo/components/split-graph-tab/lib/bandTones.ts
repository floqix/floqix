import { useState } from 'react';

// The colours a band of option B's graph can take (see share-1 to share-5 in
// src/styles/colors.css): one of five, or the light grey of what's left once they're all
// taken, and of what isn't an agent's.
export type BandTone = 'first' | 'second' | 'third' | 'fourth' | 'fifth' | 'rest';

// Which band has which colour. Each keeps its own for as long as it's at work, so a
// colour always means the same agent, and hands it to the next that needs one only once it
// has ended.
export class BandTones {
  // Each colour's classes, for a band and for the square beside its name. Kept whole for
  // Tailwind to find.
  static readonly FILLS: Record<BandTone, string> = {
    first: 'fill-share-1',
    second: 'fill-share-2',
    third: 'fill-share-3',
    fourth: 'fill-share-4',
    fifth: 'fill-share-5',
    rest: 'fill-passive',
  };

  static readonly SQUARES: Record<BandTone, string> = {
    first: 'bg-share-1',
    second: 'bg-share-2',
    third: 'bg-share-3',
    fourth: 'bg-share-4',
    fifth: 'bg-share-5',
    rest: 'bg-passive',
  };

  static readonly ORDER: BandTone[] = ['first', 'second', 'third', 'fourth', 'fifth'];

  // Each colour's owner, by its key.
  private readonly owners = new Map<BandTone, string>();

  // The colours for the tab that calls it, handed out once for it.
  static useBandTones() {
    const [tones] = useState(() => new BandTones());
    return tones;
  }

  // Hands out the colours to those that need one, in order: first to what's at work
  // (working), taking over from what no longer is, then, while there are any left, to what
  // has ended (ended).
  handOut(working: readonly string[], ended: readonly string[]) {
    for (const key of [...working, ...ended]) {
      if (this.toneOf(key) !== 'rest') continue;
      const free =
        BandTones.ORDER.find((tone) => !this.owners.has(tone)) ??
        (working.includes(key) ? BandTones.ORDER.find((tone) => !working.includes(this.owners.get(tone) ?? '')) : undefined);
      if (free) this.owners.set(free, key);
    }
  }

  // The colour of a band, by its key.
  toneOf(key: string): BandTone {
    return BandTones.ORDER.find((tone) => this.owners.get(tone) === key) ?? 'rest';
  }
}
