import { Servers } from '@mynaui/icons-react';
import type { McpServer } from '@/lib/bridge';
import { McpServerRow } from '@/components/skills-page/components/McpServerRow';
import { SystemMcpServers } from '@/components/skills-page/components/SystemMcpServers';
import { McpServerLists } from '@/components/skills-page/lib/mcpServerLists';
import { PageButtons } from '@/components/skills-page/pageButtons';

// What the tab says while it has no list of yours: while claude is first asked, which
// takes a few seconds, and when it has none.
const ASKING = 'Asking Claude Code which MCP servers it has…';
const NONE = 'No MCP servers yet. Add one with claude mcp add in a terminal, or connect one to your claude.ai account, and it shows here.';

// The Skills page's MCP servers tab: your servers, A to Z, as claude said them (servers),
// each a row (McpServerRow), or, until claude has said, that it's being asked; when it
// couldn't say (problem), why; with none, how to add one; and after them the system MCP
// servers (system), folded away until you unfold them (systemOpen, said through
// onSystemOpenChange). A search (query) narrows both, and says when it finds none, with
// Clear search (onClearSearch). A click on a row opens its details (onSelect; selectedKey
// is the server whose details are open, see McpServerLists.keyOf).
//
// Its look is the skills tab's: with no list, a faint icon over a grey line, under a
// hairline, as with no skills yet; the rows 2px apart, and the folded line 24px under
// them.
interface McpServerListProps {
  servers: McpServer[] | undefined;
  system: McpServer[];
  problem: string | undefined;
  query: string;
  selectedKey: string | undefined;
  systemOpen: boolean;
  onSystemOpenChange: (open: boolean) => void;
  onSelect: (server: McpServer) => void;
  onClearSearch: () => void;
}

export function McpServerList({ servers, system, problem, query, selectedKey, systemOpen, onSystemOpenChange, onSelect, onClearSearch }: McpServerListProps) {
  const shown = McpServerLists.matching(servers ?? [], query);
  const systemShown = McpServerLists.matching(system, query);
  const without = problem ?? (servers === undefined ? ASKING : servers.length === 0 ? NONE : undefined);

  function handleClearSearch() {
    onClearSearch();
  }

  return (
    <>
      {without && (
        <div className="flex flex-col items-center gap-3 border-t border-border pt-12 pb-8 text-center">
          <Servers size={20} aria-hidden="true" className="text-passive" />
          <p className="max-w-[52ch] text-control text-muted-foreground">{without}</p>
        </div>
      )}
      {shown.length > 0 && (
        <section aria-label="Your MCP servers" className="flex flex-col gap-0.5">
          {shown.map((server) => (
            <McpServerRow
              key={McpServerLists.keyOf(server)}
              server={server}
              selected={McpServerLists.keyOf(server) === selectedKey}
              onSelect={() => onSelect(server)}
            />
          ))}
        </section>
      )}
      {systemShown.length > 0 && (
        <SystemMcpServers servers={systemShown} open={systemOpen} selectedKey={selectedKey} onOpenChange={onSystemOpenChange} onSelect={onSelect} />
      )}
      {query.trim() !== '' && servers !== undefined && servers.length > 0 && shown.length === 0 && systemShown.length === 0 && (
        <div className="flex flex-col items-center gap-1 py-12 text-center">
          <p className="text-control font-medium text-foreground">No MCP servers match.</p>
          <button type="button" onClick={handleClearSearch} className={PageButtons.QUIET_SM}>
            Clear search
          </button>
        </div>
      )}
    </>
  );
}
