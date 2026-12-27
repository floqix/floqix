import type { McpServer } from '@/lib/bridge';
import { McpServerStatuses } from '@/components/skills-page/lib/mcp-server-status/mcpServerStatuses';
import { McpServerWords } from '@/components/skills-page/lib/mcpServerWords';

// An MCP server in the Skills page's list, drawn as a skill's row (SkillRow): its name,
// what it runs or is for under it (see McpServerWords.line), and at its right how many
// tools it gives Claude, or what stops it, in a colour by its state (see
// McpServerStatus.tone), as Claude Code's /mcp lists its servers. As a
// skill's row doesn't, it doesn't say where the server comes from: its details do. A
// click opens its details, or closes them while they're open (selected), through
// onSelect.
//
// Its look is SkillRow's: 8px in and 10px above and below, 8px corners, the name in 13px
// medium near-black, grey for a removed server, and the line under it in 11px grey, the
// 4% fill while pointed at, focused or open; and what it says at its right in 11px, 12px
// from the words.
interface McpServerRowProps {
  server: McpServer;
  selected: boolean;
  onSelect: () => void;
}

export function McpServerRow({ server, selected, onSelect }: McpServerRowProps) {
  function handleClick() {
    onSelect();
  }

  return (
    <button
      type="button"
      aria-expanded={selected}
      onClick={handleClick}
      className={[
        'flex w-full min-w-0 cursor-pointer items-center gap-3 rounded-md px-2 py-2.5 text-left outline-none focus-visible:bg-interactive-hover',
        selected ? 'bg-interactive-hover' : 'hover:bg-interactive-hover',
      ].join(' ')}
    >
      <div className="min-w-0 flex-1">
        <p className={`truncate text-control font-medium ${server.status === 'removed' ? 'text-muted-foreground' : 'text-foreground'}`}>{server.name}</p>
        <p className="truncate text-caption text-muted-foreground">{McpServerWords.line(server)}</p>
      </div>
      <span className={`shrink-0 text-caption tabular-nums ${McpServerStatuses.of(server.status).tone}`}>{McpServerWords.status(server)}</span>
    </button>
  );
}
