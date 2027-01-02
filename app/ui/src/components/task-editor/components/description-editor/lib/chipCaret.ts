import type { SlashCommand } from '@/lib/bridge';
import { SkillReferences } from '../../../lib/skill-references/skillReferences';
import { ChipContent } from './chipContent';

// Where the cursor is in a task's editable description (root), and what's at it: the
// /name being typed, as the chat's text box finds the slash command being typed (see
// SlashToken), the chip just before it, or a skill named in text around it; and moving it,
// by element or by its place in the description's text, which a chip counts as its /name.
// Where these are drawn is EditorPoints'.
export class ChipCaret {
  private static readonly BEFORE_CURSOR = /(^|\s)\/([^\s/]*)$/;
  private static readonly AFTER_CURSOR = /^\S*/;
  // A skill's /name at the cursor, with the space just typed after it, if there's one.
  private static readonly ENDED_NAME = /(^|\s)\/([A-Za-z0-9][\w:.-]*)\s?$/;

  // The /name typed at the cursor in root, all of it, on both sides of the cursor, as the
  // skill picked takes its place, or undefined.
  static tokenAt(root: HTMLElement) {
    const at = ChipCaret.textAt(root);
    if (!at) return undefined;
    const found = ChipCaret.BEFORE_CURSOR.exec(at.node.data.slice(0, at.offset));
    if (!found) return undefined;
    const after = ChipCaret.AFTER_CURSOR.exec(at.node.data.slice(at.offset))?.[0] ?? '';
    if (after.includes('/')) return undefined;
    return { node: at.node, start: found.index + found[1].length, end: at.offset + after.length, query: found[2] + after };
  }

  // The /name of a skill in skills at the cursor in root, for it to become a chip as a space
  // or a line break ends it, without the space, when that's typed already, or undefined.
  static endedNameAt(root: HTMLElement, skills: SlashCommand[]) {
    const at = ChipCaret.textAt(root);
    if (!at) return undefined;
    const found = ChipCaret.ENDED_NAME.exec(at.node.data.slice(0, at.offset));
    if (!found || !skills.some((skill) => skill.name.toLowerCase() === found[2].toLowerCase())) return undefined;
    const start = found.index + found[1].length;
    return { node: at.node, start, end: start + 1 + found[2].length, query: found[2] };
  }

  // The chip just before the cursor in root, or undefined.
  static chipBefore(root: HTMLElement) {
    const selection = window.getSelection();
    const node = selection?.anchorNode;
    if (!selection?.isCollapsed || !node || !root.contains(node)) return undefined;
    const before = node === root ? root.childNodes[selection.anchorOffset - 1] : selection.anchorOffset === 0 ? node.previousSibling : null;
    return before instanceof HTMLElement && ChipContent.chipName(before) !== undefined ? before : undefined;
  }

  // The skill named in text that the cursor is in or just after in root, against skills,
  // or undefined.
  static textReferenceAt(root: HTMLElement, skills: SlashCommand[]) {
    const at = ChipCaret.textAt(root);
    if (!at) return undefined;
    const reference = SkillReferences.in(at.node.data, skills).find((each) => at.offset > each.start && at.offset <= each.end);
    return reference && { node: at.node, reference };
  }

  // Puts the cursor in root on the first chip of the skill named name, just after it, or
  // else at the end of the first place its text names it. Says whether it found one.
  static placeAtSkill(root: HTMLElement, name: string, skills: SlashCommand[]): boolean {
    for (const node of Array.from(root.childNodes)) {
      if (ChipContent.chipName(node) === name) {
        ChipCaret.placeAfter(node);
        return true;
      }
      const reference = node instanceof Text ? SkillReferences.in(node.data, skills).find((each) => each.name === name) : undefined;
      if (node instanceof Text && reference) {
        ChipCaret.select(node, reference.end, reference.end);
        return true;
      }
    }
    return false;
  }

  // Puts the cursor just after the chip it's in in root, if it's in one: the browser leaves
  // it there after it inserts a chip, and nothing can be typed there.
  static leaveChip(root: HTMLElement) {
    const node = window.getSelection()?.anchorNode;
    const chip = Array.from(root.childNodes).find((child) => ChipContent.chipName(child) !== undefined && child.contains(node ?? null));
    if (chip) ChipCaret.placeAfter(chip);
  }

  // Puts the cursor just after node.
  static placeAfter(node: Node) {
    const range = document.createRange();
    range.setStartAfter(node);
    range.collapse(true);
    ChipCaret.use(range);
  }

  // Selects node from start to end, or puts the cursor there when they're the same.
  static select(node: Node, start: number, end: number) {
    const range = document.createRange();
    range.setStart(node, start);
    range.setEnd(node, end);
    ChipCaret.use(range);
  }

  // Selects node itself, such as a chip, for the browser to replace it.
  static selectNode(node: Node) {
    const range = document.createRange();
    range.selectNode(node);
    ChipCaret.use(range);
  }

  // Puts the cursor at the end of root.
  static toEnd(root: HTMLElement) {
    const range = document.createRange();
    range.selectNodeContents(root);
    range.collapse(false);
    ChipCaret.use(range);
  }

  // Puts the cursor where something is added to root: where it is, or at the end of what's
  // selected there, or at the end of root when it isn't in root. Says where that is, as
  // offsetIn does.
  static toInsertion(root: HTMLElement): number {
    const selection = window.getSelection();
    if (ChipCaret.offsetIn(root) === undefined) ChipCaret.toEnd(root);
    else if (!selection?.isCollapsed) selection?.collapseToEnd();
    return ChipCaret.offsetIn(root) ?? 0;
  }

  // Where the cursor is in root, as a place in the description's text, or undefined when
  // it isn't in root.
  static offsetIn(root: HTMLElement) {
    const selection = window.getSelection();
    const node = selection?.anchorNode;
    if (!selection || !node || !root.contains(node)) return undefined;
    const children = Array.from(root.childNodes);
    const index = node === root ? selection.anchorOffset : children.findIndex((child) => child === node || child.contains(node));
    const before = ChipCaret.lengthOf(children.slice(0, index));
    return node === root || !(node instanceof Text) ? before : before + selection.anchorOffset;
  }

  // Puts the cursor in root at offset, a place in the description's text, as offsetIn says:
  // in the text there, or just after the chip there, as nothing can be typed in one.
  static placeAt(root: HTMLElement, offset: number) {
    const children = Array.from(root.childNodes);
    // The cursor can be right at the end of text, but not of a chip, as it's in what comes
    // next then.
    const index = children.findIndex((child, i) => {
      const end = ChipCaret.lengthOf(children.slice(0, i + 1));
      return child instanceof Text ? offset <= end : offset < end;
    });
    const child = index === -1 ? undefined : children[index];
    if (!child) ChipCaret.toEnd(root);
    else if (child instanceof Text) {
      const at = offset - ChipCaret.lengthOf(children.slice(0, index));
      ChipCaret.select(child, at, at);
    } else ChipCaret.placeAfter(child);
  }

  // Puts the cursor back in root at offset, as placeAt does, once what root holds has been
  // written again. The browser moves the focus along with a cursor that's put in an editable
  // element, so while something else has the focus, such as the project's button once you've
  // picked a project, root isn't editable for as long as that takes, and the focus stays.
  static putBackAt(root: HTMLElement, offset: number) {
    const focused = document.activeElement === root;
    if (!focused) root.contentEditable = 'false';
    ChipCaret.placeAt(root, offset);
    if (!focused) root.contentEditable = 'true';
  }

  // How many characters nodes, next to each other in the description, stand for in its text.
  private static lengthOf(nodes: Node[]) {
    return nodes.reduce((sum, node) => sum + ChipContent.lengthOf(node), 0);
  }

  private static textAt(root: HTMLElement) {
    const selection = window.getSelection();
    const node = selection?.anchorNode;
    if (!selection?.isCollapsed || !(node instanceof Text) || !root.contains(node)) return undefined;
    return { node, offset: selection.anchorOffset };
  }

  private static use(range: Range) {
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
  }
}
