import { useEffect, useId, useLayoutEffect, useRef, useState, type ClipboardEvent, type KeyboardEvent, type MouseEvent } from 'react';
import type { SlashCommand } from '@/lib/bridge';
import type { DemoSkillLibrary } from '../../lib/demoSkillLibrary';
import type { MenuAnchor } from '../../lib/interfaces/MenuAnchor';
import type { SkillReference } from '../../lib/interfaces/SkillReference';
import { SkillCompletions } from '../../lib/skillCompletions';
import { SkillCard } from '../SkillCard';
import { SkillMenu } from '../SkillMenu';
import { ChipCaret } from './lib/chipCaret';
import type { ChipToken } from './lib/ChipToken';
import { ChipContent } from './lib/chipContent';

// Option C's description: an editable element in the task editor's look, where a skill is
// a chip in the text (see ChipContent). The skills that text (initialText) names become
// chips once they're read, and so does each skill you pick from the skill menu, which
// opens and takes keys as option A's does. Backspace after a chip deletes it whole, and
// with the cursor just after one, or after a click on it, its card opens under it. A chip
// stays when you pick another project, struck through if that project has no such skill.
// What Claude would get, the text with each chip as its /name, shows under it.
interface ChipEditorProps {
  library: DemoSkillLibrary;
  initialText: string;
}

export function ChipEditor({ library, initialText }: ChipEditorProps) {
  const listId = useId();
  const areaRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const chipped = useRef(false);
  const [token, setToken] = useState<ChipToken | undefined>(undefined);
  const [dismissedAt, setDismissedAt] = useState<number | null>(null);
  const [pointed, setPointed] = useState<{ query: string; name: string } | undefined>(undefined);
  const [chip, setChip] = useState<HTMLElement | undefined>(undefined);
  const [sent, setSent] = useState(initialText);
  const skills = library.skillsKnown();
  const skillsKey = `${library.projectId()}:${skills.map((skill) => skill.name).join(' ')}`;

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const pieces = root.childNodes.length === 0 ? [{ kind: 'text' as const, text: initialText }] : ChipContent.read(root);
    const shouldChip = !chipped.current && skills.length > 0;
    if (shouldChip) chipped.current = true;
    ChipContent.write(root, shouldChip ? ChipContent.fromText(ChipContent.toText(pieces), skills) : pieces, skills);
    setChip(undefined);
    setSent(ChipContent.toText(ChipContent.read(root)));
    // Written again only when the project or its skills change, not as you type.
  }, [skillsKey]);

  useEffect(() => {
    function track() {
      const root = rootRef.current;
      if (!root || document.activeElement !== root) return;
      // The menu opens only where you've just typed (see changed), so moving the cursor
      // into a name already written closes it rather than opening it.
      const now = ChipCaret.tokenAt(root);
      setToken((typed) => (typed && now && typed.node === now.node && typed.start === now.start && typed.end === now.end ? now : undefined));
      setChip(ChipCaret.chipBefore(root));
    }
    document.addEventListener('selectionchange', track);
    return () => document.removeEventListener('selectionchange', track);
  }, []);

  const completion = token && dismissedAt !== token.start ? SkillCompletions.of(library, token.query, pointed?.query === token.query ? pointed.name : undefined) : undefined;
  const area = areaRef.current;
  const anchor: MenuAnchor | undefined = completion && token && area ? ChipCaret.pointOf(token, area) : undefined;
  const chipName = ChipContent.chipName(chip);
  const chipAnchor = chip && area && chip.isConnected ? ChipCaret.pointUnder(chip, area) : undefined;

  function changed() {
    const root = rootRef.current;
    if (!root) return;
    setSent(ChipContent.toText(ChipContent.read(root)));
    setToken(ChipCaret.tokenAt(root));
    setChip(ChipCaret.chipBefore(root));
    setDismissedAt(null);
  }

  function complete(skill: SlashCommand) {
    if (!token) return;
    const range = document.createRange();
    range.setStart(token.node, token.start);
    // A space already after the name goes with it, as the chip brings its own.
    range.setEnd(token.node, token.node.data[token.end] === ' ' ? token.end + 1 : token.end);
    range.deleteContents();
    const space = document.createTextNode(' ');
    range.insertNode(space);
    range.insertNode(ChipContent.chip(skill.name, skills));
    ChipCaret.placeAfter(space);
    changed();
  }

  function replaceChip(_reference: SkillReference, name: string) {
    if (!chip) return;
    const replacement = ChipContent.chip(name, skills);
    chip.replaceWith(replacement);
    ChipCaret.placeAfter(replacement);
    changed();
  }

  function move(step: number) {
    if (!completion || !token || completion.matches.length === 0) return;
    const index = completion.matches.findIndex((match) => match === completion.picked);
    const next = index === -1 ? (step > 0 ? 0 : completion.matches.length - 1) : (index + step + completion.matches.length) % completion.matches.length;
    setPointed({ query: token.query, name: completion.matches[next].command.name });
  }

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
      setDismissedAt(token?.start ?? null);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      document.execCommand('insertLineBreak');
    }
  }

  // Only text is pasted, so what's pasted can't bring markup of its own.
  function handlePaste(event: ClipboardEvent<HTMLDivElement>) {
    event.preventDefault();
    document.execCommand('insertText', false, event.clipboardData.getData('text/plain'));
  }

  // A click on a chip puts the cursor just after it, which opens its card.
  function handleClick(event: MouseEvent<HTMLDivElement>) {
    if (!(event.target instanceof HTMLElement) || ChipContent.chipName(event.target) === undefined) return;
    ChipCaret.placeAfter(event.target);
    changed();
  }

  return (
    <div className="flex flex-col gap-4">
      <div ref={areaRef} className="relative">
        <div
          ref={rootRef}
          contentEditable
          suppressContentEditableWarning
          role="combobox"
          aria-label="Description"
          aria-multiline="true"
          aria-autocomplete="list"
          aria-expanded={completion !== undefined && completion.matches.length > 0}
          aria-controls={listId}
          aria-activedescendant={completion?.picked ? `${listId}-${completion.picked.command.name}` : undefined}
          spellCheck={false}
          onInput={changed}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
          onClick={handleClick}
          onBlur={() => setToken(undefined)}
          className="min-h-[10lh] w-full text-body whitespace-pre-wrap wrap-break-word text-foreground outline-none selection:bg-selection"
        />
        {completion && anchor && (
          <SkillMenu
            completion={completion}
            anchor={anchor}
            width={rootRef.current?.clientWidth ?? 0}
            listId={listId}
            onPoint={(name) => token && setPointed({ query: token.query, name })}
            onPick={complete}
          />
        )}
        <div aria-live="polite" className="absolute inset-x-0 top-0 z-20 h-0">
          {!completion && chipName !== undefined && chipAnchor && (
            <div style={{ left: Math.max(0, chipAnchor.left - 8), top: chipAnchor.top + 4 }} className="pointer-events-none absolute max-w-full">
              <SkillCard reference={ChipContent.referenceOf(chipName, skills)} whereLabel={library.whereLabel()} onReplace={replaceChip} />
            </div>
          )}
        </div>
      </div>
      <div className="flex flex-col gap-1 rounded-lg bg-muted px-3 py-2">
        <p className="text-small font-medium text-muted-foreground">What Claude gets</p>
        <p className="text-small-relaxed whitespace-pre-wrap text-muted-foreground">{sent}</p>
      </div>
    </div>
  );
}
