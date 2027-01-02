import { CustomizationLines } from '@/lib/customizationLines';
import { McpServerStatuses } from '@/lib/mcp-server-status/mcpServerStatuses';
import { McpServerWords } from '@/lib/mcp-server-words/mcpServerWords';
import type { McpServer } from '@/lib/bridge';

// An MCP server in the Skills page's list, drawn as a skill's row (SkillRow): its name, what it
// runs or is for under it (see CustomizationLines), and at its right how many tools it gives
// Claude, or what stops it, in a colour by its state (see McpServerStatus.tone). As a skill's row
// doesn't, it doesn't say where the server comes from: its page does. A click opens its page
// (onOpen).
//
// Its look is SkillRow's, with the name of a removed server in grey, and what it says at its right
// in 11px, 12px from the words.
interface McpServerRowProps {
  server: McpServer;
  onOpen: () => void;
}

export function McpServerRow({ server, onOpen }: McpServerRowProps) {
  function handleClick() {
    onOpen();
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className="flex w-full min-w-0 cursor-pointer items-center gap-3 rounded-md px-2 py-2.5 text-left outline-none hover:bg-interactive-hover focus-visible:bg-interactive-hover"
    >
      <div className="min-w-0 flex-1">
        <p className={`truncate text-control font-medium ${server.status === 'removed' ? 'text-muted-foreground' : 'text-foreground'}`}>{server.name}</p>
        <p className="truncate text-caption text-muted-foreground">{CustomizationLines.ofMcpServer(server)}</p>
      </div>
      <span className={`shrink-0 text-caption tabular-nums ${McpServerStatuses.of(server.status).tone}`}>{McpServerWords.status(server)}</span>
    </button>
  );
}
