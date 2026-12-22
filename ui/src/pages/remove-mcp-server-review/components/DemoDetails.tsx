import type { ReactNode } from 'react';
import { SidePanel, SidePanelSection } from '@/components/common/SidePanel';
import type { McpServer } from '@/lib/bridge';
import { McpServerWords } from '@/components/skills-page/lib/mcpServerWords';

// Where the demos remember the width of their details, apart from the page's own.
const WIDTH_KEY = 'remove-mcp-server-review-details-width';

// The details of the server picked in a demo's list, laid out as the page's are
// (McpServerDetails), in a side panel beside the list, whose left edge you drag to resize
// it, with its ✕ (onClose): the option's buttons (actions); what it's for, for the server
// that comes with Floqix; its state, or what the demo says of it instead (state), such as
// that it's removed; where Claude has it; its tools; and how it runs.
interface DemoDetailsProps {
  server: McpServer;
  state?: string;
  actions?: ReactNode;
  onClose: () => void;
}

export function DemoDetails({ server, state, actions, onClose }: DemoDetailsProps) {
  return (
    <SidePanel title={server.name} subtitle={server.place} storageKey={WIDTH_KEY} onClose={onClose} actions={actions}>
      {server.description && (
        <SidePanelSection title="What it's for">
          <p className="text-body text-foreground">{server.description}</p>
        </SidePanelSection>
      )}
      {server.scope !== 'system' && (
        <SidePanelSection title="Status">
          <p className="text-body break-words text-foreground">{state ?? McpServerWords.state(server)}</p>
        </SidePanelSection>
      )}
      <SidePanelSection title="Where Claude uses it">
        <p className="text-body text-foreground">{McpServerWords.whereClaudeUsesIt(server)}</p>
      </SidePanelSection>
      {server.tools.length > 0 && (
        <SidePanelSection title={`Tools (${server.tools.length})`}>
          <ul className="flex flex-col gap-2 pt-1">
            {server.tools.map((tool) => (
              <li key={tool.name} className="flex flex-col">
                <span className="font-mono text-small break-all text-foreground">{tool.name}</span>
                {tool.description && <span className="text-caption-snug text-muted-foreground">{tool.description}</span>}
              </li>
            ))}
          </ul>
        </SidePanelSection>
      )}
      <SidePanelSection title="How it runs">
        <p className="text-body text-foreground">{McpServerWords.howItRuns(server)}</p>
        {McpServerWords.showsWhatRuns(server) && <p className="font-mono text-caption break-all text-foreground">{server.runs}</p>}
      </SidePanelSection>
    </SidePanel>
  );
}
