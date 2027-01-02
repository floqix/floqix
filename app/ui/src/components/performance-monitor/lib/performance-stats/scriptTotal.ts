import type { ScriptSummary } from '../interfaces/ScriptSummary.ts';
import type { Frame } from './interfaces/Frame.ts';

// A run of code in a long animation frame, as Frame has it.
type Script = Frame['scripts'][number];

// One function's runs in long animation frames, added up as they're recorded, for the
// Performance page's list of the code that ran longest in them (see
// PerformanceStats.topScripts): the function (source, its name fn in its file), its time
// in all, the frames it ran in, its time on style and layout it forced, in ms, and what
// called it the most.
export class ScriptTotal {
  private readonly source: string;
  private readonly fn: string;
  private readonly file: string;
  private ms = 0;
  // The frames it ran in, each once, however many times it ran in one.
  private readonly frames = new Set<Frame>();
  private forcedLayout = 0;
  // Its time by what called it (invoker), in ms.
  private readonly invokers = new Map<string, number>();

  // The total for the function that script ran, with no runs recorded yet.
  constructor(script: Script) {
    this.source = ScriptTotal.sourceOf(script);
    this.fn = script.fn;
    this.file = script.file;
  }

  // The function that script ran, which tells it from the others: its name in its file, such
  // as 'handleKeyDown in TextBox.tsx'.
  static sourceOf(script: Script) {
    return `${script.fn} in ${script.file}`;
  }

  // A run of the function (script) in frame.
  record(script: Script, frame: Frame) {
    this.ms += script.ms;
    this.forcedLayout += script.forcedLayout;
    this.invokers.set(script.invoker, (this.invokers.get(script.invoker) ?? 0) + script.ms);
    this.frames.add(frame);
  }

  // Its runs added up, as the Performance page lists them: how many frames it ran in, and
  // what called it the most (invoker).
  summary(): ScriptSummary {
    return {
      source: this.source,
      fn: this.fn,
      file: this.file,
      ms: this.ms,
      frames: this.frames.size,
      forcedLayout: this.forcedLayout,
      invoker: [...this.invokers].reduce((most, each) => (each[1] > most[1] ? each : most), ['', -1])[0],
    };
  }
}
