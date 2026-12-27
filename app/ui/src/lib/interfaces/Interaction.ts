import type { MeasuredInteraction } from './MeasuredInteraction.ts';

// A key press or a click (an interaction) that took 16ms or more to show on the screen,
// the least the browser reports (see the Event Timing API): its ID (id), when it
// happened (at, a performance.now() time), whether it was a key or a click (kind, 'key' or 'click'), and how
// long until the screen showed what it did (ms), in three parts:
// - inputDelay: before the page could start on it, being busy with something else;
// - processingDuration: the app's code that ran for it, React's renders in it included;
// - presentationDelay: from then until the screen showed it: style, layout and paint, and
//   whatever else ran before the next frame.
export interface Interaction extends MeasuredInteraction {
  inputDelay: number;
  processingDuration: number;
  presentationDelay: number;
}
