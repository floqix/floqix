import { SyncLabel } from '@/components/skills-page/components/SyncLabel';
import { CustomizationLines } from '@/components/skills-page/lib/customizationLines';
import { McpServerStatuses } from '@/components/skills-page/lib/mcp-server-status/mcpServerStatuses';
import { McpServerWords } from '@/components/skills-page/lib/mcp-server-words/mcpServerWords';
import type { ProjectCopy } from '@/components/skills-page/lib/project-copies/interfaces/ProjectCopy';
import type { McpServer } from '@/lib/bridge';

// An MCP server in the Skills page's list, drawn as a skill's row (SkillRow): its name, what it
// runs or is for under it (see CustomizationLines), and at its right how many tools it gives
// Claude, or what stops it, in a colour by its state (see McpServerStatus.tone), over how its
// copies in your projects are, for one that has any (copies; see SyncLabel). As a skill's row
// doesn't, it doesn't say where the server comes from: its page does. A click opens its page
// (onOpen).
//
// Its look is SkillRow's, with the name of a removed server in grey, and what it says at its right
// in 11px, in line with the name and the line under it.
interface McpServerRowProps {
  server: McpServer;
  copies?: ProjectCopy[];
  onOpen: () => void;
}

export function McpServerRow({ server, copies, onOpen }: McpServerRowProps) {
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
      <div className="flex shrink-0 flex-col items-end gap-1">
        <span className={`text-caption tabular-nums ${McpServerStatuses.of(server.status).tone}`}>{McpServerWords.status(server)}</span>
        {copies && <SyncLabel copies={copies} />}
      </div>
    </button>
  );
}
