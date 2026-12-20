import { useSyncExternalStore } from 'react';

// What the demos call the skills that come with Floqix, as the switch over each demo
// picks it.
export type Wording = 'system' | 'built-in' | 'bundled' | 'floqix' | 'harness';

// The words for one wording: its name in the switch; the heading over the skills once
// they show; the short label of a checkbox that shows them; and one of them, and more,
// as a count says them.
type Words = { name: string; heading: string; short: string; one: string; many: string };

// The wording the demos use. It's the same in every demo, and kept here, as the demos
// have no parent of their own to keep it in: the switch over any demo changes them all.
export class DemoWording {
  // The recommended wording first, which the demos start with.
  static readonly ALL: Wording[] = ['system', 'built-in', 'bundled', 'floqix', 'harness'];

  private static readonly WORDS: Record<Wording, Words> = {
    system: { name: 'System', heading: 'System skills', short: 'Show system', one: 'system skill', many: 'system skills' },
    'built-in': { name: 'Built-in', heading: 'Built-in skills', short: 'Show built-in', one: 'built-in skill', many: 'built-in skills' },
    bundled: { name: 'Bundled', heading: 'Bundled skills', short: 'Show bundled', one: 'bundled skill', many: 'bundled skills' },
    floqix: { name: 'From Floqix', heading: 'Skills from Floqix', short: "Show Floqix's", one: 'skill from Floqix', many: 'skills from Floqix' },
    harness: { name: 'Harness', heading: 'Harness skills', short: 'Show harness', one: 'harness skill', many: 'harness skills' },
  };

  private static current: Wording = 'system';
  private static readonly listeners = new Set<() => void>();

  static wordsOf(wording: Wording) {
    return DemoWording.WORDS[wording];
  }

  // How many of them there are (n), as "2 built-in skills".
  static count(wording: Wording, n: number) {
    const words = DemoWording.WORDS[wording];
    return `${n} ${n === 1 ? words.one : words.many}`;
  }

  static set(wording: Wording) {
    DemoWording.current = wording;
    for (const listener of DemoWording.listeners) listener();
  }

  // The wording now, for a demo that draws again each time the switch changes it.
  static useWording() {
    return useSyncExternalStore(DemoWording.subscribe, DemoWording.get);
  }

  private static readonly subscribe = (listener: () => void) => {
    DemoWording.listeners.add(listener);
    return () => {
      DemoWording.listeners.delete(listener);
    };
  };

  private static readonly get = () => DemoWording.current;
}
