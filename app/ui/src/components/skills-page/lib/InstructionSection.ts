// A part of a skill's instructions, from one heading of level 1 or 2 to the next: the
// heading's text (title, '' for what comes before the first heading), its level, an id
// that names it among the others, and its Markdown without the heading (text).
export interface InstructionSection {
  title: string;
  level: number;
  id: string;
  text: string;
}
