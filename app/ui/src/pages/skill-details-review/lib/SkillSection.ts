// A part of a SKILL.md's instructions, from one heading to the next of its level or
// above: the heading's text (title, '' for what comes before the first heading), its
// level (2 for ##), an id to link to it, and its Markdown without the heading (text).
export interface SkillSection {
  title: string;
  level: number;
  id: string;
  text: string;
}
