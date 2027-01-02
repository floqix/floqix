// Its imports come by their path rather than through @/, and with their extension, as its
// test runs it in Node.
import type { LongAnimationFrame } from '../../lib/interfaces/LongAnimationFrame.ts';
import { UntypedFields } from './untypedFields.ts';

// The entry that the browser reports a long animation frame with, read for the Performance
// page (see PagePerformance).
export class FrameEntry {
  // The frame that entry, a PerformanceEntry, reports (see LongAnimationFrame).
  static read(entry: { startTime: number; duration: number }): LongAnimationFrame {
    const layoutStart = UntypedFields.numberIn(entry, 'styleAndLayoutStart');
    const scripts: unknown = Reflect.get(entry, 'scripts');
    return {
      at: entry.startTime,
      ms: entry.duration,
      blocking: UntypedFields.numberIn(entry, 'blockingDuration'),
      drawing: layoutStart > 0 ? Math.max(0, entry.startTime + entry.duration - layoutStart) : 0,
      scripts: (Array.isArray(scripts) ? scripts : []).map((script: unknown) => ({
        invoker: FrameEntry.invokerName(script),
        fn: UntypedFields.textIn(script, 'sourceFunctionName') || '(anonymous)',
        file: FrameEntry.fileName(UntypedFields.textIn(script, 'sourceURL')) || 'the page',
        position: UntypedFields.numberIn(script, 'sourceCharPosition'),
        ms: UntypedFields.numberIn(script, 'duration'),
        forcedLayout: UntypedFields.numberIn(script, 'forcedStyleAndLayoutDuration'),
      })),
    };
  }

  // What called code in a long animation frame: an event listener, a timer or a callback
  // by name, or a script by its file's name. An image's listener comes with the image's URL,
  // such as 'IMG[src=file:///home/me/plan.png].onload', which is left out, as it can hold
  // the path of a file of yours, or the whole image.
  private static invokerName(script: unknown) {
    const invoker = UntypedFields.textIn(script, 'invoker') || UntypedFields.textIn(script, 'invokerType');
    return /^[a-z]+:\/\//i.test(invoker) ? FrameEntry.fileName(invoker) : invoker.replace(/\[src=.*\]/s, '');
  }

  // A file's name from its URL, as the page loaded it: 'TextBox.tsx' for
  // http://localhost:5173/src/.../TextBox.tsx?t=1, or the URL itself when it has none.
  private static fileName(url: string) {
    const name = url.split(/[?#]/)[0].split('/').pop();
    return name || url;
  }
}
