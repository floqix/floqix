// A message's bubble as it's drawn over the strip above the conversation (see
// PromptsAbove): which message it is, by its place among those you sent (index); its top,
// from the chat's, its height and its width, in px; whether all of its text shows
// (whole); and whether it stays in the strip, with the message's own place scrolled away
// above it (stays).
export interface DockedBubble {
  index: number;
  top: number;
  height: number;
  width: number;
  whole: boolean;
  stays: boolean;
}
