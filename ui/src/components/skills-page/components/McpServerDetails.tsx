import { Refresh } from '@mynaui/icons-react';
import { SidePanel, SidePanelSection } from '@/components/common/SidePanel';
import type { McpServer } from '@/lib/bridge';
import { McpServerWords } from '@/components/skills-page/lib/mcpServerWords';
import { PageButtons } from '@/components/skills-page/pageButtons';

// Where the panel's width is remembered between runs: the same as a skill's details', as
// both open in the same place.
const WIDTH_KEY = 'skill-details-width';

// The details of the MCP server picked in the MCP servers tab's list, laid out as a
// skill's are (see SkillDetails), in a side panel beside the list, whose left edge you drag
// to resize it, with its ✕ (onClose): its name and where it comes from; what it's for, for
// one that comes with Floqix; whether Claude Code connects to it, and if not why, with
// Check again (onCheckAgain), which asks claude again for every server, and says Checking…
// until it has (checking); where Claude has it; its tools, with what each does when the
// app knows; and how it runs, with its command or address.
//
// Its look is SidePanel's, with the page's grey button for Check again, a 14px icon
// before its words. A tool's name is in 12px monospace, with what it does under it in
// 11px grey, 8px between tools.
interface McpServerDetailsProps {
  server: McpServer;
  checking: boolean;
  onCheckAgain: () => void;
  onClose: () => void;
}

export function McpServerDetails({ server, checking, onCheckAgain, onClose }: McpServerDetailsProps) {
  const notConnected = server.status === 'failed' || server.status === 'needs-sign-in' || server.status === 'connecting';

  function handleCheckAgain() {
    if (!checking) onCheckAgain();
  }

  return (
    <SidePanel
      title={server.name}
      subtitle={server.place}
      storageKey={WIDTH_KEY}
      onClose={onClose}
      actions={
        notConnected && (
          <button type="button" aria-disabled={checking} onClick={handleCheckAgain} className={PageButtons.SECONDARY_SM}>
            <Refresh size={14} aria-hidden="true" />
            {checking ? 'Checking…' : 'Check again'}
          </button>
        )
      }
    >
      {server.description && (
        <SidePanelSection title="What it's for">
          <p className="text-body text-foreground">{server.description}</p>
        </SidePanelSection>
      )}
      {server.scope !== 'system' && (
        <SidePanelSection title="Status">
          <p className="text-body break-words text-foreground">{McpServerWords.state(server)}</p>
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
