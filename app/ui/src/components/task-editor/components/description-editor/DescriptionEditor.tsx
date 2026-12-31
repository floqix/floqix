import { useEffect, useId, useLayoutEffect, useRef, useState, type ClipboardEvent, type DragEvent, type FormEvent, type KeyboardEvent, type MouseEvent } from 'react';
import { FileDrop } from '@/components/common/lib/fileDrop';
import type { SlashCommand } from '@/lib/bridge';
import type { CustomizationStore } from '@/lib/customization-store/customizationStore';
import { ReadCustomizations } from '@/lib/customization-store/readCustomizations';
import type { DescriptionCursor } from '../../lib/descriptionCursor';
import { SkillReferences } from '../../lib/skill-references/skillReferences';
import type { SkillToShow } from '../../lib/skillToShow';
import { SkillCard } from './components/SkillCard';
import { SkillMenu } from './components/SkillMenu';
import { ChipCaret } from './lib/chipCaret';
import { ChipContent } from './lib/chipContent';
import { ChipPieces } from './lib/chipPieces';
import { EditorPoints } from './lib/editorPoints';
import type { ChipPiece } from './lib/chipPiece';
import { SkillPiece } from './lib/skillPiece';
import { TextPiece } from './lib/textPiece';
import type { ChipToken } from './lib/interfaces/ChipToken';
import type { PointedSkill } from './lib/interfaces/PointedSkill';
import type { MenuAnchor } from './lib/interfaces/MenuAnchor';
import type { TextReference } from './lib/interfaces/TextReference';
import { SkillCompletions } from './lib/skillCompletions';

// A task's description, where each skill it names is a chip in the text (see ChipContent),
// as the user picked from a design review. It starts from description, with each skill that
// customizations has as a chip once they're read, and hands on its text as you type
// (onChange), each chip as its /name, as it's kept and as Claude gets it, and onLeave as
// you leave it. Typing a slash at the start of a line or after a space opens the skill
// menu at the slash (SkillMenu), matched as the chat's slash menu matches: Up and Down
// pick, Tab or Enter make the skill picked a chip with a space after it, and Escape closes
// it until you type again. It opens only while you type the name, not when you click into
// one, and closes once nothing matches, so a path or a word doesn't keep it open. A skill's
// whole name followed by a space or a line break becomes a chip too, as does each one in
// text you paste or drop. Backspace after a chip deletes it whole, and the browser can
// undo each of these. With the cursor just after a chip, or after a click on it, or in a
// skill named in text, its card opens under it (SkillCard), with a fix for a typo, and a
// screen reader hears what it says. A chip stays when you pick another project, struck
// through if that project has no such skill. When description changes other than by your
// typing, as when Claude changes the task, the new one takes its place. skillToShow puts
// the cursor on a skill, as the list of the skills it names asks, or adds the skill where
// the cursor is, or at the end when it isn't here, as the card of one of the project's
// skills asks (see SkillToShow); cursor puts it at the end as the page opens.
//
// Its look: the task editor's description (see TaskEditor), in the 14px body text, ten
// lines tall at least, with its placeholder in light grey while it's empty, and text
// selected in the light selection blue.
interface DescriptionEditorProps {
  description: string;
  customizations: CustomizationStore;
  whereLabel: string;
  cursor: DescriptionCursor;
  skillToShow?: SkillToShow;
  onChange: (description: string) => void;
  onLeave: () => void;
}

// The widest the card gets (see SkillCard).
const CARD_WIDTH = 340;

// Text that a skill's /name can follow as it is (see SkillReferences): nothing, or a space,
// a line break or an opening bracket or quote last.
const STARTS_NAME = /(^|[\s(["'])$/;

export function DescriptionEditor({ description, customizations, whereLabel, cursor, skillToShow, onChange, onLeave }: DescriptionEditorProps) {
  const listId = useId();
  const areaRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const written = useRef(false);
  const [focused, setFocused] = useState(false);
  const [empty, setEmpty] = useState(description === '');
  const [token, setToken] = useState<ChipToken>();
  const [dismissedAt, setDismissedAt] = useState<ChipToken>();
  const [pointed, setPointed] = useState<PointedSkill>();
  const [chip, setChip] = useState<HTMLElement>();
  const [textReference, setTextReference] = useState<TextReference>();
  const list = customizations.state();
  const known = customizations.knownSkills();
  const skillsKey = list.skillsKey();

  // Written as the page opens, and again with chips for the skills that were read, but not
  // as you type.
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const first = !written.current;
    write(root, first ? [new TextPiece(description)] : ChipContent.read(root));
    written.current = true;
    if (first) cursor.ref(root);
    // description is only where it starts, and known changes with skillsKey.
  }, [skillsKey]);

  // Written again once Claude has changed it. What you type is in it already.
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || ChipPieces.toText(ChipContent.read(root)) === description) return;
    write(root, [new TextPiece(description)]);
    setEmpty(description === '');
  }, [description]);

  useEffect(() => {
    function track() {
      const root = rootRef.current;
      if (!root || document.activeElement !== root) return;
      // The menu opens only where you've just typed (see handleInput), so moving the
      // cursor into a name already written closes it rather than opening it.
      const now = ChipCaret.tokenAt(root);
      setToken((typed) => (typed && now && typed.node === now.node && typed.start === now.start && typed.end === now.end ? now : undefined));
      setChip(ChipCaret.chipBefore(root));
      setTextReference(ChipCaret.textReferenceAt(root, customizations.knownSkills()));
    }
    document.addEventListener('selectionchange', track);
    return () => document.removeEventListener('selectionchange', track);
  }, [customizations]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !skillToShow) return;
    const skill = known.find((each) => each.name === skillToShow.name);
    if (ChipCaret.placeAtSkill(root, skillToShow.name, known)) {
      root.focus({ preventScroll: true });
      scrollToChip(root);
      changed();
    } else if (skill) add(root, skill);
    // Only a new request moves the cursor.
  }, [skillToShow]);

  const dismissed = token && dismissedAt && token.node === dismissedAt.node && token.start === dismissedAt.start;
  const shown = focused && token && !dismissed ? token : undefined;
  const completion = shown ? SkillCompletions.of(list, shown.query, pointed?.query === shown.query ? pointed.name : undefined) : undefined;
  const area = areaRef.current;
  const menuAnchor = completion && shown && area ? EditorPoints.ofToken(shown, area) : undefined;
  const card = focused && !completion && list instanceof ReadCustomizations ? cardOf() : undefined;

  // Puts pieces in root in place of what it holds, with each skill they name as a chip,
  // keeping the cursor and the focus where they were.
  function write(root: HTMLElement, pieces: ChipPiece[]) {
    const offset = ChipCaret.offsetIn(root);
    ChipContent.write(root, ChipPieces.withChips(pieces, known), known);
    if (offset !== undefined) ChipCaret.putBackAt(root, offset);
  }

  // What the card is for, and where it opens: the chip just before the cursor, or the
  // skill named in text that it's in.
  function cardOf() {
    if (!area) return undefined;
    const name = ChipContent.chipName(chip);
    if (chip?.isConnected && name !== undefined) {
      const reference = { start: 0, end: 0, name, ...SkillReferences.of(name, known) };
      return { reference, anchor: EditorPoints.ofElement(chip, area) };
    }
    if (textReference?.node.isConnected) return { reference: textReference.reference, anchor: EditorPoints.ofText(textReference, area) };
    return undefined;
  }

  // Where the card starts: under what it's for, but moved left as far as it must be to
  // stay inside the description at its widest.
  function cardLeft(anchor: MenuAnchor) {
    const width = rootRef.current?.clientWidth ?? 0;
    return Math.max(0, Math.min(anchor.left - 8, width - CARD_WIDTH));
  }

  // What the description holds changed: hands on its text, and finds what's at the cursor.
  function changed() {
    const root = rootRef.current;
    if (!root) return;
    const text = ChipPieces.toText(ChipContent.read(root));
    setEmpty(text === '');
    onChange(text);
    setToken(ChipCaret.tokenAt(root));
    setChip(ChipCaret.chipBefore(root));
    setTextReference(ChipCaret.textReferenceAt(root, known));
  }

  // Has the browser put html where the cursor is, or in place of what's selected, as it
  // does what you type, so it can undo it, with the cursor after it, for you to type on.
  function insert(html: string) {
    document.execCommand('insertHTML', false, html);
    if (rootRef.current) ChipCaret.leaveChip(rootRef.current);
  }

  function chipHtml(skill: SlashCommand) {
    return ChipContent.html([new SkillPiece(skill.name)], known);
  }

  function complete(skill: SlashCommand) {
    if (!shown) return;
    // A space already after the name goes with it, as the chip brings its own.
    ChipCaret.select(shown.node, shown.start, shown.node.data[shown.end] === ' ' ? shown.end + 1 : shown.end);
    insert(`${chipHtml(skill)}\u00a0`);
    changed();
  }

  // Scrolls to the chip just before the cursor, where it isn't in view already.
  function scrollToChip(root: HTMLElement) {
    ChipCaret.chipBefore(root)?.scrollIntoView({ block: 'nearest' });
  }

  // Adds skill as a chip where the cursor is, or at the end when it isn't in the
  // description, with a space on each side where there's none, and the cursor after both.
  function add(root: HTMLElement, skill: SlashCommand) {
    const offset = ChipCaret.toInsertion(root);
    const text = ChipPieces.toText(ChipContent.read(root));
    const before = STARTS_NAME.test(text.slice(0, offset)) ? '' : ' ';
    const after = text[offset] === ' ' ? '' : '\u00a0';
    root.focus({ preventScroll: true });
    insert(`${before}${chipHtml(skill)}${after}`);
    ChipCaret.placeAt(root, offset + `${before}/${skill.name}`.length);
    scrollToChip(root);
    window.getSelection()?.modify('move', 'forward', 'character');
    changed();
  }

  // A skill's whole name at the cursor becomes a chip once you've typed a space after it, or
  // as a line break goes in there, and the cursor stays where it was in the text.
  function chipEndedName() {
    const root = rootRef.current;
    const ended = root && ChipCaret.endedNameAt(root, known);
    const skill = ended && known.find((each) => each.name.toLowerCase() === ended.query.toLowerCase());
    if (!ended || !skill) return;
    const offset = ChipCaret.offsetIn(root);
    ChipCaret.select(ended.node, ended.start, ended.end);
    insert(chipHtml(skill));
    if (offset !== undefined) ChipCaret.placeAt(root, offset);
  }

  function replace(name: string) {
    const skill = known.find((each) => each.name === name);
    if (!skill) return;
    if (chip?.isConnected) ChipCaret.selectNode(chip);
    else if (textReference) ChipCaret.select(textReference.node, textReference.reference.start, textReference.reference.end);
    else return;
    insert(chipHtml(skill));
    changed();
  }

  // Text from elsewhere goes in as text, with each skill it names as a chip.
  function insertText(text: string) {
    insert(ChipContent.html(ChipPieces.fromText(text, known), known));
  }

  function move(step: number) {
    if (!completion || !shown || completion.matches.length === 0) return;
    const index = completion.matches.findIndex((match) => match === completion.picked);
    const next = index === -1 ? (step > 0 ? 0 : completion.matches.length - 1) : (index + step + completion.matches.length) % completion.matches.length;
    setPointed({ query: shown.query, name: completion.matches[next].command.name });
  }

  function handleInput(event: FormEvent<HTMLDivElement>) {
    const typed = event.nativeEvent instanceof InputEvent ? event.nativeEvent : undefined;
    if (typed?.inputType === 'insertText' && typed.data === ' ') chipEndedName();
    changed();
    setDismissedAt(undefined);
  }

  // Enter, with Shift or without, starts a new line, as a line of its own in the text,
  // but not with Ctrl or Cmd, which the page takes (see NewTaskPage).
  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.nativeEvent.isComposing) return;
    if (completion && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
      event.preventDefault();
      move(event.key === 'ArrowDown' ? 1 : -1);
    } else if (completion?.picked && (event.key === 'Tab' || event.key === 'Enter') && !event.shiftKey) {
      event.preventDefault();
      complete(completion.picked.command);
    } else if (completion && event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      setDismissedAt(shown);
    } else if (event.key === 'Enter' && !event.ctrlKey && !event.metaKey && !event.altKey) {
      event.preventDefault();
      // Before the line break, not once it's in, as the browser inserts nothing more while it
      // tells of what one command inserted.
      chipEndedName();
      document.execCommand('insertLineBreak');
    }
  }

  // Pasted text goes in as text. Files the page adds as images (see TaskEditor), and a
  // copy that holds text as well pastes its text too.
  function handlePaste(event: ClipboardEvent<HTMLDivElement>) {
    const text = event.clipboardData.getData('text/plain');
    if (!text) return;
    event.preventDefault();
    insertText(text);
  }

  // Dropped text goes in as text where it's dropped. Dropped files go on to the page,
  // which adds them as images (see TaskEditor).
  function handleDrop(event: DragEvent<HTMLDivElement>) {
    const root = rootRef.current;
    if (!root || FileDrop.hasFiles(event.dataTransfer)) return;
    event.preventDefault();
    const text = event.dataTransfer.getData('text/plain');
    const place = document.caretPositionFromPoint(event.clientX, event.clientY);
    if (!text) return;
    root.focus({ preventScroll: true });
    if (place && root.contains(place.offsetNode)) ChipCaret.select(place.offsetNode, place.offset, place.offset);
    insertText(text);
  }

  // A click on a chip puts the cursor just after it, which opens its card.
  function handleClick(event: MouseEvent<HTMLDivElement>) {
    if (!(event.target instanceof HTMLElement) || ChipContent.chipName(event.target) === undefined) return;
    ChipCaret.placeAfter(event.target);
    changed();
  }

  function handleFocus() {
    setFocused(true);
  }

  function handleBlur() {
    setFocused(false);
    setToken(undefined);
    onLeave();
  }

  return (
    <div ref={areaRef} className="relative">
      {empty && (
        <p aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 text-body text-passive">
          Add a description: what Claude should do, and how you'll know it's done. Type / for skills.
        </p>
      )}
      <div
        ref={rootRef}
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-label="Description"
        aria-multiline="true"
        aria-autocomplete="list"
        aria-controls={completion?.matches.length ? listId : undefined}
        aria-activedescendant={completion?.picked ? `${listId}-${completion.picked.command.name}` : undefined}
        spellCheck
        onInput={handleInput}
        onKeyDown={handleKeyDown}
        onPaste={handlePaste}
        onDrop={handleDrop}
        onClick={handleClick}
        onFocus={handleFocus}
        onBlur={handleBlur}
        className="relative min-h-[10lh] w-full text-body whitespace-pre-wrap wrap-break-word text-foreground outline-none selection:bg-selection selection:text-foreground"
      />
      {completion && menuAnchor && (
        <SkillMenu
          completion={completion}
          anchor={menuAnchor}
          width={rootRef.current?.clientWidth ?? 0}
          listId={listId}
          onPoint={(name) => shown && setPointed({ query: shown.query, name })}
          onPick={complete}
        />
      )}
      <div aria-live="polite" className="absolute inset-x-0 top-0 z-20 h-0">
        {card && (
          <div style={{ left: cardLeft(card.anchor), top: card.anchor.top + 4 }} className="pointer-events-none absolute max-w-full">
            <SkillCard reference={card.reference} whereLabel={whereLabel} onReplace={replace} />
          </div>
        )}
      </div>
    </div>
  );
}
