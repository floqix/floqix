import { CollapseChevron } from '@/components/common/CollapseChevron';
import type { McpServer } from '@/lib/bridge';
import { McpServerRow } from '@/components/skills-page/components/McpServerRow';
import { McpServerLists } from '@/components/skills-page/lib/mcpServerLists';

// MCP servers folded away at the end of the MCP servers tab's list, after yours, as the
// system skills are (see SystemSkills): the servers removed, which Claude Code's settings
// now block, and the ones that come with the app, its system MCP servers. They're under a
// quiet line that says how many there are, or how many a search finds (label), such as
// "1 system MCP server", in a section named for them (name). A click on the line unfolds
// them under it, after a line saying what they are (what), and another folds them away
// again (open, said through onOpenChange). Each is a row as yours are, and a click on one
// opens its details (onSelect; selectedKey is the server whose details are open, see
// McpServerLists.keyOf).
//
// Its look is SystemSkills': a 32px row as wide as the rows, 8px in, with the sidebar's
// 14px chevron turning over 150ms, 6px before 12px medium grey text, which darkens as you
// point at it, tinted 4% with a mouse or keyboard focus; and once open, what they are in
// 11px faint grey, 8px in.
interface McpServerFoldProps {
  name: string;
  label: string;
  what: string;
  servers: McpServer[];
  open: boolean;
  selectedKey: string | undefined;
  onOpenChange: (open: boolean) => void;
  onSelect: (server: McpServer) => void;
}

export function McpServerFold({ name, label, what, servers, open, selectedKey, onOpenChange, onSelect }: McpServerFoldProps) {
  function handleToggle() {
    onOpenChange(!open);
  }

  return (
    <section aria-label={name} className="-mx-2 flex flex-col gap-0.5">
      <button
        type="button"
        aria-expanded={open}
        onClick={handleToggle}
        className="flex h-8 w-full cursor-pointer items-center gap-1.5 rounded-md px-2 text-left text-small font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:bg-interactive-hover [@media(hover:hover)_and_(pointer:fine)]:hover:bg-interactive-hover"
      >
        <CollapseChevron open={open} animated />
        {label}
      </button>
      {open && (
        <>
          <p className="px-2 pb-1 text-caption text-passive">{what}</p>
          {servers.map((server) => (
            <McpServerRow
              key={McpServerLists.keyOf(server)}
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
