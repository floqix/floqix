import { Login, Refresh, Trash } from '@mynaui/icons-react';
import { SidePanel, SidePanelSection } from '@/components/common/SidePanel';
import { PageButtons } from '@/components/skills-page/pageButtons';
import type { DemoMcpServer } from '../lib/DemoMcpServer';
import { DemoWords } from '../lib/demoWords';
import { UnavailableRemoveButton } from './UnavailableRemoveButton';

// Where the details' width is remembered, the same for every demo.
const WIDTH_KEY = 'mcp-servers-review-details-width';

// Why a server's Remove can't be used, as its tooltip says: one that comes with Floqix,
// and a connector on your claude.ai account, which is removed there.
const WHY_NOT_REMOVED = {
  system: "It comes with Floqix, so it can't be removed.",
  account: "It's a connector on your claude.ai account, so it's removed there.",
};

// The details of an MCP server picked in a demo's list, laid out as a skill's are
// (SkillDetails), in the side panel beside the list, with its ✕ (onClose): where it comes
// from, what it does, whether Claude Code connects to it, with Sign in or Try again when
// it doesn't, where Claude has it, its tools with what each does, and how it runs, with
// its command or address. Its Remove is greyed out, and says why, for a server that comes
// with Floqix or with your claude.ai account. Its buttons do nothing here, as the server
// is made up.
interface McpServerDetailsProps {
  server: DemoMcpServer;
  onClose: () => void;
}

export function McpServerDetails({ server, onClose }: McpServerDetailsProps) {
  const fixed = server.scope === 'system' || server.scope === 'account' ? WHY_NOT_REMOVED[server.scope] : undefined;

  return (
    <SidePanel
      title={server.name}
      subtitle={server.place}
      storageKey={WIDTH_KEY}
      onClose={onClose}
      actions={
        fixed ? (
          <UnavailableRemoveButton why={fixed} />
        ) : (
          <button type="button" className={PageButtons.QUIET_SM}>
            <Trash size={14} aria-hidden="true" />
            Remove
          </button>
        )
      }
    >
      <SidePanelSection title="What it does">
        <p className="text-body text-foreground">{server.description}</p>
      </SidePanelSection>
      <SidePanelSection title="Status">
        <p className="text-body text-foreground">{DemoWords.serverState(server)}</p>
        {server.status === 'needs-sign-in' && (
          <div className="pt-2">
            <button type="button" className={PageButtons.PRIMARY_SM}>
              <Login size={14} aria-hidden="true" />
              Sign in
            </button>
          </div>
        )}
        {server.status === 'failed' && (
          <div className="pt-2">
            <button type="button" className={PageButtons.SECONDARY_SM}>
              <Refresh size={14} aria-hidden="true" />
              Try again
            </button>
          </div>
        )}
      </SidePanelSection>
      <SidePanelSection title="Where Claude uses it">
        <p className="text-body text-foreground">{DemoWords.whereClaudeUsesServer(server)}</p>
      </SidePanelSection>
      {server.tools.length > 0 && (
        <SidePanelSection title={`Tools (${server.tools.length})`}>
          <ul className="flex flex-col gap-2 pt-1">
            {server.tools.map((tool) => (
              <li key={tool.name} className="flex flex-col">
                <span className="font-mono text-small text-foreground">{tool.name}</span>
                <span className="text-caption-snug text-muted-foreground">{tool.description}</span>
              </li>
            ))}
          </ul>
        </SidePanelSection>
      )}
      <SidePanelSection title="How it runs">
        <p className="text-body text-foreground">{DemoWords.howServerRuns(server)}</p>
        {DemoWords.showsWhatRuns(server) && <p className="font-mono text-caption break-all text-foreground">{server.runs}</p>}
      </SidePanelSection>
    </SidePanel>
  );
}
