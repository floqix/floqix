import type { DemoMcpServer } from '../lib/DemoMcpServer';
import { DemoWords } from '../lib/demoWords';
import { ItemRow } from './ItemRow';

// The colour of what a server's row says at its right, by its status: light grey for
// how many tools a connected server gives Claude, as the time at the end of a sidebar
// row; the amber of a tab that needs your input while it waits for you to sign in; and
// the red of what failed when it can't connect. Kept whole for Tailwind to find.
const STATUS_TONES = {
  connected: 'text-passive',
  'needs-sign-in': 'font-medium text-needs-input',
  failed: 'font-medium text-destructive',
};

// An MCP server in a demo's list, drawn as a skill's row is (ItemRow): its name, what it
// does under it, and at its right how many tools it gives Claude, or what stops it, as
// Claude Code's /mcp lists its servers. As the user asked of a skill's row, it doesn't
// say where the server comes from: its details do. In a list of both kinds, the mark of
// a server comes before it (marked). A click opens its details (onSelect; selected
// while they're open).
interface McpServerRowProps {
  server: DemoMcpServer;
  selected: boolean;
  marked?: boolean;
  onSelect: () => void;
}

export function McpServerRow({ server, selected, marked = false, onSelect }: McpServerRowProps) {
  return (
    <ItemRow
      name={server.name}
      line={server.description}
      status={<span className={`shrink-0 text-caption tabular-nums ${STATUS_TONES[server.status]}`}>{DemoWords.serverStatus(server)}</span>}
      kind={marked ? 'server' : undefined}
      selected={selected}
      onSelect={onSelect}
    />
  );
}
