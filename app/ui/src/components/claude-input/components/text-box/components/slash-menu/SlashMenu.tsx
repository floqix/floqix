import { useRef } from 'react';
import type { SlashCommand } from '@/lib/bridge';
import type { SlashMenuView } from '../../lib/interfaces/SlashMenuView';
import { SlashCommandRow } from '@/components/SlashCommandRow';
import { RoomAbove } from './lib/roomAbove';

// The menu of slash commands that typing a slash in the text box opens (see SlashMenuState
// for when): a panel as wide as the box, 6px above it, on a line of no height at the box's
// top, as the box itself isn't positioned, in the look of the menus under the
// box (see PickerMenu), white with 10px corners, a faint edge and a soft shadow, listing the
// commands that match what's typed (view), best first, with the one picked filled. Its
// rows scroll past 300px, or sooner where there's less room above the box (see RoomAbove),
// and a line at its foot says what the keys do. Until the commands
// are read, it says it's loading them. listId names the list, and each row's ID starts
// with it, for the text box to say which is picked to screen readers. onPoint picks a
// command as the pointer moves over it, and onPick takes one, as Tab does.
interface SlashMenuProps {
  view: SlashMenuView;
  listId: string;
  onPoint: (name: string) => void;
  onPick: (command: SlashCommand) => void;
}

export function SlashMenu({ view, listId, onPoint, onPick }: SlashMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);
  const room = RoomAbove.useRoomAbove(menuRef);

  return (
    <div className="relative h-0">
      <div
        ref={menuRef}
        style={{ maxHeight: room }}
        className="absolute -inset-x-px bottom-[7px] z-20 flex cursor-default flex-col rounded-lg border border-border-overlay bg-popover p-1 shadow-popover"
      >
        {view.loading ? (
          <p role="status" className="px-2 py-1.5 text-control text-muted-foreground">
            Loading commands…
          </p>
        ) : (
          <ul id={listId} role="listbox" aria-label="Slash commands" className="flex max-h-[300px] min-h-0 scroll-py-1 flex-col gap-px overflow-y-auto overscroll-contain [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
            {view.matches.map((match) => (
              <SlashCommandRow
                key={match.command.name}
                id={`${listId}-${match.command.name}`}
                match={match}
                picked={match === view.picked}
                onPoint={() => onPoint(match.command.name)}
                onPick={() => onPick(match.command)}
              />
            ))}
          </ul>
        )}
        <p className="mt-1 flex shrink-0 flex-wrap gap-x-3 border-t border-border px-2 pt-1.5 pb-0.5 text-small text-passive">
          <span>↑↓ to move</span>
          <span>Tab to complete</span>
          <span>Enter to run</span>
          <span>Esc to close</span>
        </p>
      </div>
    </div>
  );
}
