import { useState } from 'react';
import { Refresh, Trash, Undo } from '@mynaui/icons-react';
import { SidePanel, SidePanelSection } from '@/components/common/SidePanel';
import type { McpServer, McpServerChange } from '@/lib/bridge';
import { UnavailableRemoveButton } from '@/components/skills-page/components/UnavailableRemoveButton';
import { McpServerStatuses } from '@/components/skills-page/lib/mcp-server-status/mcpServerStatuses';
import { McpServerWords } from '@/components/skills-page/lib/mcpServerWords';
import { PageButtons } from '@/components/common/lib/pageButtons';

// Where the panel's width is remembered between runs: the same as a skill's details', as
// both open in the same place.
const WIDTH_KEY = 'skill-details-width';

// The details of the MCP server picked in the MCP servers tab's list, laid out as a
// skill's are (see SkillDetails), in a side panel beside the list, whose left edge you drag
// to resize it, or over it where there isn't room for both (covering), with its ✕
// (onClose): its name and where it comes from; what it's for, for one that comes with
// Floqix; whether Claude Code connects to it, and if not why; where Claude has it; its
// tools, with what each does when the app knows; and how it runs, with its command or URL.
// A removed server's say only that it's removed, as claude says nothing more of it.
//
// Its buttons, by the server: for one of yours, Check again while Claude Code doesn't
// connect to it (onCheckAgain), which asks claude again for every server, and says
// Checking… until it has (checking), then Remove (onRemove), which asks first, as a
// skill's does, as the user picked from a design review; for a removed one, Put back
// (onPutBack), which says Putting back… while it's under way, and, when it couldn't be
// done, why, in red, over the rest; and for one that comes with Floqix, Remove disabled,
// saying why.
//
// Its look is SidePanel's, with the page's grey buttons for Check again and Put back and
// its quiet one for Remove, each with a 14px icon before its words, and why Put back
// couldn't be done in 11px red. A tool's name is in 12px monospace, with what it does under
// it in 11px grey, 8px between tools.
interface McpServerDetailsProps {
  server: McpServer;
  covering: boolean;
  checking: boolean;
  onCheckAgain: () => void;
  onRemove: () => void;
  onPutBack: () => Promise<McpServerChange>;
  onClose: () => void;
}

export function McpServerDetails({ server, covering, checking, onCheckAgain, onRemove, onPutBack, onClose }: McpServerDetailsProps) {
  const [puttingBack, setPuttingBack] = useState(false);
  // Why putting the server back couldn't be done, once that's known.
  const [problem, setProblem] = useState<string | null>(null);
  const removed = server.status === 'removed';
  const notConnected = McpServerStatuses.of(server.status).offersCheckAgain;

  async function putBack() {
    setPuttingBack(true);
    setProblem(null);
    const change = await onPutBack();
    setPuttingBack(false);
    setProblem(change.problem ?? null);
  }

  function handleCheckAgain() {
    if (!checking) onCheckAgain();
  }

  function handleRemove() {
    onRemove();
  }

  function handlePutBack() {
    if (puttingBack) return;
    putBack().catch((error: unknown) => console.error("Couldn't put the MCP server back:", error));
  }

  function actions() {
    if (server.scope === 'system') return <UnavailableRemoveButton />;
    if (removed) {
      return (
        <button type="button" aria-disabled={puttingBack} onClick={handlePutBack} className={PageButtons.SECONDARY_SM}>
          <Undo size={14} aria-hidden="true" />
          {puttingBack ? 'Putting back…' : 'Put back'}
        </button>
      );
    }
    return (
      <>
        {notConnected && (
          <button type="button" aria-disabled={checking} onClick={handleCheckAgain} className={PageButtons.SECONDARY_SM}>
            <Refresh size={14} aria-hidden="true" />
            {checking ? 'Checking…' : 'Check again'}
          </button>
        )}
        <button type="button" onClick={handleRemove} className={PageButtons.QUIET_SM}>
          <Trash size={14} aria-hidden="true" />
          Remove
        </button>
      </>
    );
  }

  return (
    <SidePanel title={server.name} subtitle={server.place} storageKey={WIDTH_KEY} covering={covering} onClose={onClose} actions={actions()}>
      {problem && (
        <p role="alert" className="text-caption text-destructive">
          {problem}
        </p>
      )}
      {server.description && (
        <SidePanelSection title="Description">
          <p className="text-body text-foreground">{server.description}</p>
        </SidePanelSection>
      )}
      {server.scope !== 'system' && (
        <SidePanelSection title="Status">
          <p className="text-body break-words text-foreground">{McpServerWords.state(server)}</p>
        </SidePanelSection>
      )}
      {!removed && (
        <SidePanelSection title="Where Claude uses it">
          <p className="text-body text-foreground">{McpServerWords.whereClaudeUsesIt(server)}</p>
        </SidePanelSection>
      )}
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
      {!removed && (
        <SidePanelSection title="How it runs">
          <p className="text-body text-foreground">{McpServerWords.howItRuns(server)}</p>
          {McpServerWords.showsWhatRuns(server) && <p className="font-mono text-caption break-all text-foreground">{server.runs}</p>}
        </SidePanelSection>
      )}
    </SidePanel>
  );
}
