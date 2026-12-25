import type { MenuProps } from '../../lib/interfaces/MenuProps';
import { CommandRow } from '../CommandRow';
import { CommandDetails } from './CommandDetails';

// A 240px list of the commands' names, each after its icon, which opens 4px above the
// slash, lined up with it, and the details of the one picked in a card beside it (see
// CommandDetails), or above it where the box is too narrow for both. Near the right
// edge, they move left to stay in the box.
export function CaretMenu({ entries, activeKey, anchor, onPoint, onPick }: MenuProps) {
  if (!anchor) return null;
  const picked = entries.find((entry) => entry.type === 'command' && entry.key === activeKey);
  return (
    <div
      className="absolute z-10 flex flex-col-reverse items-start gap-1.5 [--menu-width:240px] @min-[520px]/area:flex-row @min-[520px]/area:items-end @min-[520px]/area:[--menu-width:486px]"
      style={{ left: `max(12px, min(${anchor.left - 8}px, calc(100% - var(--menu-width) - 12px)))`, bottom: `calc(100% - ${anchor.top}px + 4px)` }}
    >
      <ul role="listbox" aria-label="Commands and skills" className="flex max-h-[240px] w-60 shrink-0 flex-col gap-px overflow-y-auto overscroll-contain rounded-lg border border-border-overlay bg-popover p-1 shadow-popover [scrollbar-width:thin]">
        {entries.map(
          (entry) =>
            entry.type === 'command' && (
              <CommandRow key={entry.key} entry={entry} icon description={false} active={entry.key === activeKey} onPoint={() => onPoint(entry.key)} onPick={() => onPick(entry.command)} />
            ),
        )}
      </ul>
      {picked?.type === 'command' && <CommandDetails entry={picked} />}
    </div>
  );
}
