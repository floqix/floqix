import { SlashCommandRow } from '@/components/SlashCommandRow';
import type { SlashCommand } from '@/lib/bridge';
import type { MenuAnchor } from '../lib/interfaces/MenuAnchor';
import type { SkillCompletion } from '../lib/interfaces/SkillCompletion';

// The menu of skills that typing a slash in a task's description opens, 4px under the line
// you type on, at the slash (anchor), kept inside the description's width (width): the
// chat's slash menu's panel and rows (SlashCommandRow), at most 420px wide, its rows
// scrolling past 240px, with a line at its foot that says what the keys do. Enter
// completes, as Tab does, since nothing in a task runs until it's started. Until the
// skills are read, it says it's loading them, and while they can't be, so. listId names
// the list, and each row's ID starts with it, for the description to say which is picked
// to screen readers. A press keeps the focus in the description.
interface SkillMenuProps {
  completion: SkillCompletion;
  anchor: MenuAnchor;
  width: number;
  listId: string;
  onPoint: (name: string) => void;
  onPick: (skill: SlashCommand) => void;
}

const MENU_WIDTH = 420;

export function SkillMenu({ completion, anchor, width, listId, onPoint, onPick }: SkillMenuProps) {
  const menuWidth = Math.min(MENU_WIDTH, width);
  const left = Math.max(0, Math.min(anchor.left - 8, width - menuWidth));

  return (
    <div
      style={{ left, top: anchor.top + 4, width: menuWidth }}
      onMouseDown={(event) => event.preventDefault()}
      className="absolute z-30 flex cursor-default flex-col rounded-lg border border-border-overlay bg-popover p-1 shadow-popover"
    >
      {completion.loading && (
        <p role="status" className="px-2 py-1.5 text-control text-muted-foreground">
          Loading skills…
        </p>
      )}
      {completion.unreadable && (
        <p role="status" className="px-2 py-1.5 text-control text-muted-foreground">
          Couldn't read the skills. You can still type a skill's name.
        </p>
      )}
      {completion.matches.length > 0 && (
        <>
          <ul
            id={listId}
            role="listbox"
            aria-label="Skills"
            className="flex max-h-[240px] min-h-0 scroll-py-1 flex-col gap-px overflow-y-auto overscroll-contain [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]"
          >
            {completion.matches.map((match) => (
              <SlashCommandRow
                key={match.command.name}
                id={`${listId}-${match.command.name}`}
                match={match}
                picked={match === completion.picked}
                onPoint={() => onPoint(match.command.name)}
                onPick={() => onPick(match.command)}
              />
            ))}
          </ul>
          <p className="mt-1 flex shrink-0 flex-wrap gap-x-3 border-t border-border px-2 pt-1.5 pb-0.5 text-small text-passive">
            <span>↑↓ to move</span>
            <span>Tab or Enter to complete</span>
            <span>Esc to close</span>
          </p>
        </>
      )}
    </div>
  );
}
