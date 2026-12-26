import type { DemoSkillLibrary } from '../demoSkillLibrary.ts';

// What a demo's description (SkillTextarea) hands what it draws over and behind its text,
// as option B's highlight: the text, where the cursor is, whether the description has the
// focus, the description's element, to measure where its characters are drawn, the
// skills (library), and onReplace, to change the text between start and end to value.
export interface SkillDecorationProps {
  text: string;
  cursor: number;
  focused: boolean;
  box: HTMLTextAreaElement | null;
  library: DemoSkillLibrary;
  onReplace: (start: number, end: number, value: string) => void;
}
