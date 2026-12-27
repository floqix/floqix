// A piece of a line of a change (text), and whether it's what changed in a line that was rewritten,
// such as a word (changed).
export interface LinePart {
  text: string;
  changed: boolean;
}
