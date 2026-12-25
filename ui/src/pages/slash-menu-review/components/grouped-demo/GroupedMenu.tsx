import { CornerDownLeft } from '@mynaui/icons-react';
import type { MenuEntry } from '../../lib/interfaces/MenuEntry';
import type { MenuProps } from '../../lib/interfaces/MenuProps';
import { CommandRow } from '../CommandRow';
import { MenuPanel } from '../MenuPanel';

// The commands in sections under headings, as the + menu's skill list
// has them, each row after an icon for what it is. A skill's row ends in Personal or
// Project, and one that isn't installed in Not installed, or Install while it's picked,
// as Enter installs it.
const PLACES = { personal: 'Personal', project: 'Project', session: '', notInstalled: 'Not installed' };

export function GroupedMenu({ entries, activeKey, onPoint, onPick }: MenuProps) {
  function endOf(entry: Extract<MenuEntry, { type: 'command' }>, active: boolean) {
    const place = entry.command.place;
    if (place === 'notInstalled' && active)
      return (
        <span className="flex shrink-0 items-center gap-1 text-small text-muted-foreground">
          <CornerDownLeft size={12} aria-hidden="true" />
          Install
        </span>
      );
    return place && PLACES[place] ? <span className="shrink-0 text-small text-passive">{PLACES[place]}</span> : undefined;
  }

  return (
    <MenuPanel>
      {entries.map((entry) =>
        entry.type === 'heading' ? (
          <li key={entry.key} role="presentation" className="shrink-0 px-2 pt-2 pb-1 text-micro-wide text-passive first:pt-1">
            {entry.label}
          </li>
        ) : (
          <CommandRow
            key={entry.key}
            entry={entry}
            icon
            active={entry.key === activeKey}
            end={endOf(entry, entry.key === activeKey)}
            onPoint={() => onPoint(entry.key)}
            onPick={() => onPick(entry.command)}
          />
        ),
      )}
    </MenuPanel>
  );
}
