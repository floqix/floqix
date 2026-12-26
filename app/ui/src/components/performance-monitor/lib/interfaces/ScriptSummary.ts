// One function's runs in long animation frames, added up for the Performance page (see
// ScriptTotal): the function (source, its name fn in its file), its time in all (ms), the
// number of frames it ran in, its time on style and layout it forced (forcedLayout), in
// ms, and what called it the most (invoker).
export interface ScriptSummary {
  source: string;
  fn: string;
  file: string;
  ms: number;
  frames: number;
  forcedLayout: number;
  invoker: string;
}
