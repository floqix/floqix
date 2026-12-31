import { useState } from 'react';
import { Refresh, Trash, Undo } from '@mynaui/icons-react';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { DetailSection } from '@/components/skills-page/components/DetailSection';
import { UnavailableRemoveButton } from '@/components/skills-page/components/UnavailableRemoveButton';
import { McpServerStatuses } from '@/components/skills-page/lib/mcp-server-status/mcpServerStatuses';
import { McpServerWords } from '@/components/skills-page/lib/mcp-server-words/mcpServerWords';
import type { ProjectCopy } from '@/components/skills-page/lib/project-copies/interfaces/ProjectCopy';
import type { McpServer, McpServerChange } from '@/lib/bridge';
import { CustomizationPage } from './customization-page/CustomizationPage';

// An MCP server's page (server), which a click on its row opens in the Skills page's place, as a
// skill's does (see CustomizationPage): where it comes from, its name, what it's for, for one that
// comes with Floqix, and what you can do with it, and two tabs. Details, which it opens on, says
// whether Claude Code connects to it, and if not why; where Claude has it; its tools, with what each
// does when the app knows; and how it runs, with its command or URL. Projects has how its copy in
// each project is (copies, onResync), for one in your own Claude Code settings: no other is copied,
// so it has no tabs. A removed server's page says only that it's removed, as claude says nothing
// more of it. MCP servers, over the page, or Escape, goes back to the list (onBack).
//
// Its buttons, by the server: for one of yours, Check again while Claude Code doesn't connect to it
// (onCheckAgain), which asks claude again for every server, and says Checking… until it has
// (checking), then Remove (onRemove), which asks first, as a skill's does, as the user picked from a
// design review; for a removed one, Put back (onPutBack), which says Putting back… while it's under
// way, and, when it couldn't be done, why, in red; and for one that comes with Floqix, Remove
// disabled, saying why.
//
// Its look is CustomizationPage's, with the page's grey buttons for Check again and Put back and its
// quiet one for Remove, each with a 14px icon before its words. A Remove on its own starts under the
// name's first letter, its hover pill reaching past the column, as a row's fill does on the list.
// Details is in sections (DetailSection), in 13px. A tool's name is in 12px monospace, with what it
// does under it in 11px grey, 8px between tools.
interface McpServerPageProps {
  server: McpServer;
  checking: boolean;
  copies?: ProjectCopy[];
  onResync: (projectIds: number[]) => Promise<ProjectCopy[]>;
  onCheckAgain: () => void;
  onRemove: () => void;
  onPutBack: () => Promise<McpServerChange>;
  onBack: () => void;
}

export function McpServerPage({ server, checking, copies, onResync, onCheckAgain, onRemove, onPutBack, onBack }: McpServerPageProps) {
  const [puttingBack, setPuttingBack] = useState(false);
  // Why putting the server back couldn't be done, once that's known.
  const [problem, setProblem] = useState<string>();
  const removed = server.status === 'removed';
  const notConnected = McpServerStatuses.of(server.status).offersCheckAgain;

  async function putBack() {
    setPuttingBack(true);
    setProblem(undefined);
    const change = await onPutBack();
    setPuttingBack(false);
    setProblem(change.problem);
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
    if (server.scope === 'system') {
      return (
        <div className="-ml-2.5">
          <UnavailableRemoveButton />
        </div>
      );
    }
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
        <div className={notConnected ? '' : '-ml-2.5'}>
          <button type="button" onClick={handleRemove} className={PageButtons.QUIET_SM}>
            <Trash size={14} aria-hidden="true" />
            Remove
          </button>
        </div>
      </>
    );
  }

  return (
    <CustomizationPage
      back="MCP servers"
      place={server.place}
      name={server.name}
      description={server.description}
      actions={actions()}
      problem={problem}
      detailsTab="Details"
      copies={copies}
      onResync={onResync}
      onBack={onBack}
    >
      <div className="flex flex-col">
        {server.scope !== 'system' && (
          <DetailSection title="Status">
            <p className="text-control wrap-anywhere text-foreground">{McpServerWords.state(server)}</p>
          </DetailSection>
        )}
        {!removed && (
          <DetailSection title="Where Claude uses it">
            <p className="text-control text-foreground">{McpServerWords.whereClaudeUsesIt(server)}</p>
          </DetailSection>
        )}
        {server.tools.length > 0 && (
          <DetailSection title={`Tools (${server.tools.length})`}>
            <ul className="flex flex-col gap-2 pt-0.5">
              {server.tools.map((tool) => (
                <li key={tool.name} className="flex flex-col">
                  <span className="font-mono text-small break-all text-foreground">{tool.name}</span>
                  {tool.description && <span className="text-caption-snug text-muted-foreground">{tool.description}</span>}
                </li>
              ))}
            </ul>
          </DetailSection>
        )}
        {!removed && (
          <DetailSection title="How it runs">
            <p className="text-control text-foreground">{McpServerWords.howItRuns(server)}</p>
            {McpServerWords.showsWhatRuns(server) && <p className="font-mono text-caption break-all text-foreground">{server.runs}</p>}
          </DetailSection>
        )}
      </div>
    </CustomizationPage>
  );
}
