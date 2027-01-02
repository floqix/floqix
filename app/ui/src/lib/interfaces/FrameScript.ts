// Code that ran in a long animation frame: what called it (invoker), such as an event
// listener ('DIV#root.onkeydown'), a timer or a promise's callback; the function it ran
// (fn), in which file (file) and where in it (position, as how many characters come before
// it, or -1 when the browser doesn't know); and how long it ran (ms), with how much of that
// was forced style and layout (forcedLayout).
export interface FrameScript {
  invoker: string;
  fn: string;
  file: string;
  position: number;
  ms: number;
  forcedLayout: number;
}
