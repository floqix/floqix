// How a piece of a subagent's timeline entry ends the timeline (see TimelineStep.css).
export class TimelineEnd {
  // The class that takes away the margin below a piece of a subagent's timeline entry
  // when that piece ends the timeline: when it's the last thing in the last entry, which
  // has nothing below it, so the chat's own gap sits under the subagent. Each piece that
  // has a margin below it, such as a step's box (ToolCallBox) or the line that says what
  // came of it (OutputLine), carries it on its own element. Written out in full for
  // Tailwind.
  static readonly ENDS_TIMELINE = '[.timeline-step[data-last]>&:last-child]:mb-0';
}
