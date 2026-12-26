import type { ProjectMcpServer } from '@/lib/bridge';
import { CustomizationPill } from './CustomizationPill';

// An MCP server that a task's project gives Claude (server), by its name, whose card says
// what it is, with the command it runs, or its URL, in 12px grey monospace, as claude doesn't
// say what a server is for.
interface McpServerPillProps {
  server: ProjectMcpServer;
}

export function McpServerPill({ server }: McpServerPillProps) {
  return (
    <CustomizationPill name={server.name}>
      <div className="flex min-w-0 flex-col gap-0.5">
        <p className="text-control wrap-anywhere text-foreground">
          {server.name}
          <span className="text-small text-passive"> · MCP server</span>
        </p>
        {server.runs && <p className="font-mono text-small-code wrap-anywhere text-muted-foreground">{server.runs}</p>}
      </div>
    </CustomizationPill>
  );
}
