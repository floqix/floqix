import { Servers } from '@mynaui/icons-react';
import type { McpServer } from '@/lib/bridge';
import { McpServerFold } from '@/components/skills-page/components/McpServerFold';
import { McpServerRow } from '@/components/skills-page/components/McpServerRow';
import { McpServerLists } from '@/components/skills-page/lib/mcpServerLists';
import { McpServerWords } from '@/components/skills-page/lib/mcpServerWords';
import { PageButtons } from '@/components/common/lib/pageButtons';

// What the tab says while it has no list of yours: while claude is first asked, which
// takes a few seconds, and when it has none.
const ASKING = 'Asking Claude Code which MCP servers it has…';
const NONE = 'No MCP servers yet. Add one with claude mcp add in a terminal, or connect one to your claude.ai account, and it shows here.';

// The Skills page's MCP servers tab: your servers, A to Z, as claude said them (servers),
// each a row (McpServerRow), or, until claude has said, that it's being asked; when it
// couldn't say (problem), why; with none, how to add one. After them come those removed,
// which Claude Code's settings now block (removed), folded away until you unfold them
// (removedOpen, said through onRemovedOpenChange), when there are any; and then the
// system MCP servers (system), folded away the same way (systemOpen, said through
// onSystemOpenChange). A search (query) narrows them all, and says when it finds none,
// with Clear search (onClearSearch). A click on a row opens its details (onSelect;
// selectedKey is the server whose details are open, see McpServerLists.keyOf).
//
// Its look is the skills tab's: with no list, a faint icon over a grey line, under a
// hairline, as with no skills yet; the rows 2px apart, and each folded line 24px under
// what's over it.
interface McpServerListProps {
  servers: McpServer[] | undefined;
  removed: McpServer[];
  system: McpServer[];
  problem: string | undefined;
  query: string;
  selectedKey: string | undefined;
  removedOpen: boolean;
  systemOpen: boolean;
  onRemovedOpenChange: (open: boolean) => void;
  onSystemOpenChange: (open: boolean) => void;
  onSelect: (server: McpServer) => void;
  onClearSearch: () => void;
}

export function McpServerList({
  servers,
  removed,
  system,
  problem,
  query,
  selectedKey,
  removedOpen,
  systemOpen,
  onRemovedOpenChange,
  onSystemOpenChange,
  onSelect,
  onClearSearch,
}: McpServerListProps) {
  const shown = McpServerLists.matching(servers ?? [], query);
  const removedShown = McpServerLists.matching(removed, query);
  const systemShown = McpServerLists.matching(system, query);
  const without = problem ?? (servers === undefined ? ASKING : servers.length === 0 ? NONE : undefined);
  const nothingMatches = shown.length === 0 && removedShown.length === 0 && systemShown.length === 0;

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
        <section aria-label="Your MCP servers" className="-mx-2 flex flex-col gap-0.5">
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
      {removedShown.length > 0 && (
        <McpServerFold
          name="Removed MCP servers"
          label={McpServerWords.removedServers(removedShown.length)}
          what={McpServerWords.REMOVED}
          servers={removedShown}
          open={removedOpen}
          selectedKey={selectedKey}
          onOpenChange={onRemovedOpenChange}
          onSelect={onSelect}
        />
      )}
      {systemShown.length > 0 && (
        <McpServerFold
          name="System MCP servers"
          label={McpServerWords.systemServers(systemShown.length)}
          what={McpServerWords.SYSTEM}
          servers={systemShown}
          open={systemOpen}
          selectedKey={selectedKey}
          onOpenChange={onSystemOpenChange}
          onSelect={onSelect}
        />
      )}
      {query.trim() !== '' && servers !== undefined && servers.length + removed.length > 0 && nothingMatches && (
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
