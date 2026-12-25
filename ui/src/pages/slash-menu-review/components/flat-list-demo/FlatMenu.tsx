import type { MenuProps } from '../../lib/interfaces/MenuProps';
import { CommandRow } from '../CommandRow';
import { MenuPanel } from '../MenuPanel';

// One list of the commands that match, best first, each row ending in what it is:
// Built-in, Skill, Plugin or MCP, as claude's list says no more of where it's from.
const KINDS = { builtin: 'Built-in', skill: 'Skill', plugin: 'Plugin', mcp: 'MCP' };

export function FlatMenu({ entries, activeKey, onPoint, onPick }: MenuProps) {
  return (
    <MenuPanel>
      {entries.map(
        (entry) =>
          entry.type === 'command' && (
            <CommandRow
              key={entry.key}
              entry={entry}
              active={entry.key === activeKey}
              end={<span className="shrink-0 text-small text-passive">{KINDS[entry.command.kind]}</span>}
              onPoint={() => onPoint(entry.key)}
              onPick={() => onPick(entry.command)}
            />
          ),
      )}
    </MenuPanel>
  );
}
