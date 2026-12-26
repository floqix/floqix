import { useEffect, useId, useLayoutEffect, useRef, useState, type ComponentType, type KeyboardEvent } from 'react';
import { SlashToken } from '@/components/claude-input/components/text-box/lib/slashToken';
import type { SlashCommand } from '@/lib/bridge';
import { CaretPoint } from '../lib/caretPoint';
import type { DemoSkillLibrary } from '../lib/demoSkillLibrary';
import type { MenuAnchor } from '../lib/interfaces/MenuAnchor';
import type { SkillDecorationProps } from '../lib/interfaces/SkillDecorationProps';
import { SkillCompletions } from '../lib/skillCompletions';
import type { TextSelection } from '../lib/textSelection';
import { SkillMenu } from './SkillMenu';

// A demo's description, in the task editor's look (TaskEditor), plain text that grows as
// you write, where typing a slash at the start of a line or after a space opens the skill
// menu at the slash (SkillMenu), as the chat's text box does (see SlashToken), matched as
// its menu matches. Up and Down pick, Tab or Enter put the skill picked in the text with
// a space after it, Escape closes the menu until you type again, and with no row picked,
// as after a typo, Enter starts a new line. The menu closes as soon as nothing matches,
// so a path or a word doesn't keep it open. Decoration draws over and behind the text,
// as option B's highlight does, which draws the text itself (textBehind), and selection
// selects a range, as option D's list of skills asks.
interface SkillTextareaProps {
  library: DemoSkillLibrary;
  text: string;
  onTextChange: (text: string) => void;
  Decoration?: ComponentType<SkillDecorationProps>;
  textBehind?: boolean;
  selection?: TextSelection;
}

export function SkillTextarea({ library, text, onTextChange, Decoration, textBehind = false, selection }: SkillTextareaProps) {
  const listId = useId();
  const boxRef = useRef<HTMLTextAreaElement>(null);
  const nextCursor = useRef<number | null>(null);
  const [cursor, setCursor] = useState(0);
  const [focused, setFocused] = useState(false);
  const [dismissedAt, setDismissedAt] = useState<number | null>(null);
  // Where the cursor was left by the last thing you typed: the menu opens only there, so
  // clicking into a name already written opens its card rather than the menu.
  const [typedAt, setTypedAt] = useState<number | null>(null);
  const [pointed, setPointed] = useState<{ query: string; name: string } | undefined>(undefined);

  useLayoutEffect(() => {
    const box = boxRef.current;
    if (!box || nextCursor.current === null) return;
    box.setSelectionRange(nextCursor.current, nextCursor.current);
    setCursor(nextCursor.current);
    nextCursor.current = null;
  }, [text]);

  useEffect(() => {
    const box = boxRef.current;
    if (!box || !selection) return;
    box.focus();
    box.setSelectionRange(selection.start, selection.end);
    setCursor(selection.end);
  }, [selection]);

  const token = focused && typedAt === cursor ? SlashToken.at(text, cursor) : undefined;
  const completion = token && dismissedAt !== token.start ? SkillCompletions.of(library, token.query, pointed?.query === token.query ? pointed.name : undefined) : undefined;
  const anchor = completion && token ? anchorOf(token.start) : undefined;

  function anchorOf(index: number): MenuAnchor | undefined {
    const box = boxRef.current;
    if (!box) return undefined;
    const point = CaretPoint.of(box, index);
    return { left: point.left, top: point.top + point.height };
  }

  function replace(start: number, end: number, value: string) {
    onTextChange(`${text.slice(0, start)}${value}${text.slice(end)}`);
    nextCursor.current = start + value.length;
    boxRef.current?.focus();
  }

  function complete(skill: SlashCommand) {
    if (!token) return;
    const rest = text.slice(token.end).replace(/^ /, '');
    onTextChange(`${text.slice(0, token.start)}/${skill.name} ${rest}`);
    nextCursor.current = token.start + skill.name.length + 2;
  }

  function move(step: number) {
    if (!completion || !token || completion.matches.length === 0) return;
    const index = completion.matches.findIndex((match) => match === completion.picked);
    const next = index === -1 ? (step > 0 ? 0 : completion.matches.length - 1) : (index + step + completion.matches.length) % completion.matches.length;
    setPointed({ query: token.query, name: completion.matches[next].command.name });
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (!completion || event.nativeEvent.isComposing) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      move(event.key === 'ArrowDown' ? 1 : -1);
    } else if ((event.key === 'Tab' || event.key === 'Enter') && !event.shiftKey && completion.picked) {
      event.preventDefault();
      complete(completion.picked.command);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      setDismissedAt(token?.start ?? null);
    }
  }

  function handleChange(value: string, at: number) {
    onTextChange(value);
    setCursor(at);
    setTypedAt(at);
    setDismissedAt(null);
  }

  function handleSelect() {
    setCursor(boxRef.current?.selectionStart ?? 0);
  }

  return (
    <div className="relative">
      {Decoration && <Decoration text={text} cursor={cursor} focused={focused} box={boxRef.current} library={library} onReplace={replace} />}
      <textarea
        ref={boxRef}
        aria-label="Description"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={completion !== undefined && completion.matches.length > 0}
        aria-controls={listId}
        aria-activedescendant={completion?.picked ? `${listId}-${completion.picked.command.name}` : undefined}
        value={text}
        spellCheck={false}
        onChange={(event) => handleChange(event.target.value, event.target.selectionStart)}
        onSelect={handleSelect}
        onKeyDown={handleKeyDown}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder="Add a description: what Claude should do, and how you'll know it's done. Type / for skills."
        className={[
          'relative block min-h-[10lh] w-full resize-none appearance-none border-0 bg-transparent p-0 text-body outline-none field-sizing-content placeholder:text-passive',
          textBehind ? 'text-transparent caret-foreground selection:bg-selection selection:text-transparent' : 'text-foreground selection:bg-selection selection:text-foreground',
        ].join(' ')}
      />
      {completion && anchor && (
        <SkillMenu
          completion={completion}
          anchor={anchor}
          width={boxRef.current?.clientWidth ?? 0}
          listId={listId}
          onPoint={(name) => token && setPointed({ query: token.query, name })}
          onPick={complete}
        />
      )}
    </div>
  );
}
