// Code that ran in a slow frame: what called it (invoker), such as an event listener
// ('DIV#root.onkeydown'), a timer or a promise's callback; the function it ran (fn) and
// its file (file), together its source, such as 'handleKeyDown in TextBox.tsx'; and how
// long it ran (ms), with what of that went on style and layout it forced the page to
// work out (forcedLayout).
export interface FrameScript {
  invoker: string;
  fn: string;
  file: string;
  source: string;
  ms: number;
  forcedLayout: number;
}
