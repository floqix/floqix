import type { Plugin } from '@/lib/bridge';
import { PluginWords } from '@/components/skills-page/lib/pluginWords';

// A plugin in the Skills page's list, drawn as an MCP server's row (McpServerRow): its
// name, what it's for under it (see PluginWords.line), and at its right whether Claude
// Code loads it (see PluginWords.status). As a skill's row doesn't, it doesn't say where
// the plugin comes from: its details do. A click opens its details, or closes them while
// they're open (selected), through onSelect.
//
// Its look is McpServerRow's: 8px in and 10px above and below, 8px corners, the name in
// 13px medium near-black, grey for a disabled plugin, and the line under it in 11px grey,
// the 4% fill while pointed at, focused or open; and what it says at its right in 11px
// light grey, or medium red once the plugin failed to load, 12px from the words.
interface PluginRowProps {
  plugin: Plugin;
  selected: boolean;
  onSelect: () => void;
}

export function PluginRow({ plugin, selected, onSelect }: PluginRowProps) {
  function handleClick() {
    onSelect();
  }

  return (
    <button
      type="button"
      aria-expanded={selected}
      onClick={handleClick}
      className={[
        'flex w-full min-w-0 cursor-pointer items-center gap-3 rounded-md px-2 py-2.5 text-left outline-none focus-visible:bg-interactive-hover',
        selected ? 'bg-interactive-hover' : 'hover:bg-interactive-hover',
      ].join(' ')}
    >
      <div className="min-w-0 flex-1">
        <p className={`truncate text-control font-medium ${plugin.enabled ? 'text-foreground' : 'text-muted-foreground'}`}>{plugin.name}</p>
        <p className="truncate text-caption text-muted-foreground">{PluginWords.line(plugin)}</p>
      </div>
      <span className={`shrink-0 text-caption ${PluginWords.failed(plugin) ? 'font-medium text-destructive' : 'text-passive'}`}>{PluginWords.status(plugin)}</span>
    </button>
  );
}
