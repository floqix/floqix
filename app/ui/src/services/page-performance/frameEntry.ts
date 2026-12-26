import type { LongAnimationFrame } from '@/lib/interfaces/LongAnimationFrame';
import { UntypedFields } from './untypedFields';

// The entry that the browser reports a long animation frame with, read for the Performance
// page (see PagePerformance).
export class FrameEntry {
  // The frame that entry reports (see LongAnimationFrame).
  static read(entry: PerformanceEntry): LongAnimationFrame {
    const layoutStart = UntypedFields.numberIn(entry, 'styleAndLayoutStart');
    const scripts: unknown = Reflect.get(entry, 'scripts');
    return {
      at: entry.startTime,
      ms: entry.duration,
      blocking: UntypedFields.numberIn(entry, 'blockingDuration'),
      drawing: layoutStart > 0 ? Math.max(0, entry.startTime + entry.duration - layoutStart) : 0,
      scripts: (Array.isArray(scripts) ? scripts : []).map((script: unknown) => {
        const fn = UntypedFields.textIn(script, 'sourceFunctionName') || '(anonymous)';
        const file = FrameEntry.fileName(UntypedFields.textIn(script, 'sourceURL')) || 'the page';
        return {
          invoker: FrameEntry.invokerName(script),
          fn,
          file,
          source: `${fn} in ${file}`,
          ms: UntypedFields.numberIn(script, 'duration'),
          forcedLayout: UntypedFields.numberIn(script, 'forcedStyleAndLayoutDuration'),
        };
      }),
    };
  }

  // What called code in a long animation frame: an event listener, a timer or a callback
  // by name, or a script by its file's name.
  private static invokerName(script: unknown) {
    const invoker = UntypedFields.textIn(script, 'invoker') || UntypedFields.textIn(script, 'invokerType');
    return /^[a-z]+:\/\//i.test(invoker) ? FrameEntry.fileName(invoker) : invoker;
  }

  // A file's name from its URL, as the page loaded it: 'TextBox.tsx' for
  // http://localhost:5173/src/.../TextBox.tsx?t=1, or the URL itself when it has none.
  private static fileName(url: string) {
    const name = url.split(/[?#]/)[0].split('/').pop();
    return name || url;
  }
}
