import type { SlashCommand } from '@/lib/bridge';
import { ChipCaret } from '@/components/task-editor/components/description-editor/lib/chipCaret';
import { ChipContent } from '@/components/task-editor/components/description-editor/lib/chipContent';

// Names a skill in a demo's description, as picking it in the menu that / opens does: as a
// chip, which undo takes out again.
export class SkillNaming {
  private static readonly AT_WORD_START = /(^|\s)$/;
  private static readonly SPACE_NEXT = /^\s/;

  // Puts the chip of the skill named name, one of skills, in field, whose text is text, where
  // the cursor is, or at the end when the cursor isn't in it, with a space on each side
  // unless one is there, and the cursor after them, to type on.
  static put(field: HTMLElement, text: string, name: string, skills: SlashCommand[]) {
    if (ChipCaret.offsetIn(field) === undefined) ChipCaret.toEnd(field);
    field.focus({ preventScroll: true });
    const cursor = ChipCaret.offsetIn(field) ?? text.length;
    const spaceBefore = SkillNaming.AT_WORD_START.test(text.slice(0, cursor)) ? '' : ' ';
    const spaceNext = SkillNaming.SPACE_NEXT.test(text.slice(cursor));
    if (spaceBefore) document.execCommand('insertText', false, spaceBefore);
    document.execCommand('insertHTML', false, `${ChipContent.html([{ kind: 'skill', name }], skills)}${spaceNext ? '' : '\u00a0'}`);
    ChipCaret.placeAt(field, cursor + `${spaceBefore}/${name} `.length);
  }
}
