// A piece of a line of a diff (text), and whether it's what changed in a line that was
// otherwise kept, such as a word (changed).
export interface LinePart {
  text: string;
  changed: boolean;
}
