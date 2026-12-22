import { CollapseChevron } from '@/components/common/CollapseChevron';
import type { McpServer } from '@/lib/bridge';
import { McpServerRow } from '@/components/skills-page/components/McpServerRow';
import { McpServerLists } from '@/components/skills-page/lib/mcpServerLists';
import { McpServerWords } from '@/components/skills-page/lib/mcpServerWords';

// What the system MCP servers are, said over them once they're unfolded, as over the
// system skills.
const WHAT = 'They come with Floqix, and Claude has them in every session.';

// The MCP servers that come with the app, its system MCP servers, at the end of the
// MCP servers tab's list, after yours, folded away as the system skills are (see
// SystemSkills): under a quiet line that says how many there are, or how many a search
// finds, such as "1 system MCP server". A click on the line unfolds them under it, after
// a line saying what they are, and another folds them away again (open, said through
// onOpenChange). Each is a row as yours are, and a click on one opens its details
// (onSelect; selectedKey is the server whose details are open, see
// McpServerLists.keyOf).
//
// Its look is SystemSkills': a 32px row as wide as the rows, 8px in, with the sidebar's
// 14px chevron turning over 150ms, 6px before 12px medium grey text, which darkens as you
// point at it, tinted 4% with a mouse or keyboard focus; and once open, what they are in
// 11px faint grey, 8px in.
interface SystemMcpServersProps {
  servers: McpServer[];
  open: boolean;
  selectedKey: string | undefined;
  onOpenChange: (open: boolean) => void;
  onSelect: (server: McpServer) => void;
}

export function SystemMcpServers({ servers, open, selectedKey, onOpenChange, onSelect }: SystemMcpServersProps) {
  function handleToggle() {
    onOpenChange(!open);
  }

  return (
    <section aria-label="System MCP servers" className="flex flex-col gap-0.5">
      <button
        type="button"
        aria-expanded={open}
        onClick={handleToggle}
        className="flex h-8 w-full cursor-pointer items-center gap-1.5 rounded-md px-2 text-left text-small font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:bg-interactive-hover [@media(hover:hover)_and_(pointer:fine)]:hover:bg-interactive-hover"
      >
        <CollapseChevron open={open} animated />
        {McpServerWords.systemServers(servers.length)}
      </button>
      {open && (
        <>
          <p className="px-2 pb-1 text-caption text-passive">{WHAT}</p>
          {servers.map((server) => (
            <McpServerRow
              key={server.name}
              server={server}
              selected={McpServerLists.keyOf(server) === selectedKey}
              onSelect={() => onSelect(server)}
            />
          ))}
        </>
      )}
    </section>
  );
}
