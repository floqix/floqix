// A key press or a click (an interaction) that took 16ms or more to show on the screen,
// the least the browser reports (see the Event Timing API): its number (id), when it
// happened (at, a performance.now() time), whether it was a key or a click, and how
// long until the screen showed what it did (ms), in three parts:
// - waiting: before the page could start on it, being busy with something else;
// - handling: the app's code that ran for it, React's renders in it included;
// - drawing: from then until the screen showed it: style, layout and paint, and
//   whatever else ran before the next frame.
export interface Interaction {
  id: number;
  at: number;
  kind: 'key' | 'click';
  ms: number;
  waiting: number;
  handling: number;
  drawing: number;
}
