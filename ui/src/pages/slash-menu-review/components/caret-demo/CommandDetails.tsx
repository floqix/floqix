import type { MenuEntry } from '../../lib/interfaces/MenuEntry';
import { KeyHints } from '../KeyHints';

// The card beside option C's menu, 240px wide, in the menu's look: the picked command
// (entry) as you'd type it, what it does, what it is, its other names, and what the keys
// do.
const KINDS = { builtin: 'Comes with Claude Code', skill: 'A skill', plugin: 'A plugin’s skill', mcp: 'A prompt from an MCP server' };

interface CommandDetailsProps {
  entry: Extract<MenuEntry, { type: 'command' }>;
}

export function CommandDetails({ entry }: CommandDetailsProps) {
  const { command } = entry;
  return (
    <div aria-live="polite" className="flex w-60 shrink-0 flex-col gap-1.5 rounded-lg border border-border-overlay bg-popover p-3 pb-1.5 shadow-popover">
      <p className="text-control font-medium text-foreground">
        /{command.name}
        {command.argumentHint && <span className="font-normal text-passive"> {command.argumentHint}</span>}
      </p>
      <p className="text-small-relaxed text-muted-foreground">{command.description}</p>
      <p className="text-small text-passive">
        {KINDS[command.kind]}
        {command.aliases && `, also /${command.aliases.join(', /')}`}
      </p>
      <KeyHints />
    </div>
  );
}
