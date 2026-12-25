import type { ReactNode } from 'react';
import type { MenuEntry } from '../lib/interfaces/MenuEntry';
import { KindIcon } from './KindIcon';

// A command's row in a menu (entry): its icon, if icon, then /name, what it takes after
// its name in grey, and its description, if description, truncated to the row, with
// what the option puts at its end (end). It's drawn as the + menu's skill rows are,
// 32px tall with the row the pointer or the keys are on (active) filled. A press keeps
// the focus in the text box.
interface CommandRowProps {
  entry: Extract<MenuEntry, { type: 'command' }>;
  active: boolean;
  icon?: boolean;
  description?: boolean;
  end?: ReactNode;
  onPoint: () => void;
  onPick: () => void;
}

export function CommandRow({ entry, active, icon = false, description = true, end, onPoint, onPick }: CommandRowProps) {
  const { command } = entry;
  return (
    <li
      role="option"
      aria-selected={active}
      onPointerMove={onPoint}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onPick}
      className={`flex h-8 min-w-0 shrink-0 cursor-default items-center gap-2 rounded-md px-2 text-control select-none ${active ? 'bg-interactive-hover' : ''}`}
    >
      {icon && <KindIcon command={command} />}
      <span className="flex min-w-0 flex-1 items-baseline gap-2">
        <span className={`truncate text-foreground ${description ? 'max-w-3/5 shrink-0' : 'min-w-0 flex-1'}`}>
          /{command.name}
          {command.argumentHint && <span className="text-passive"> {command.argumentHint}</span>}
        </span>
        {description && <span className="min-w-0 flex-1 truncate text-muted-foreground">{entry.alias ? `Also /${entry.alias}. ${command.description}` : command.description}</span>}
      </span>
      {end}
    </li>
  );
}
