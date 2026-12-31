import { SyncLabel } from '@/components/skills-page/components/SyncLabel';
import { CustomizationLines } from '@/components/skills-page/lib/customizationLines';
import { PluginWords } from '@/components/skills-page/lib/plugin-words/pluginWords';
import type { ProjectCopy } from '@/components/skills-page/lib/project-copies/interfaces/ProjectCopy';
import type { Plugin } from '@/lib/bridge';

// A plugin in the Skills page's list, drawn as an MCP server's row (McpServerRow): its name, what
// it's for under it (see CustomizationLines), and at its right whether Claude Code loads it (see
// PluginWords.status), over how its copies in your projects are, for one that has any (copies; see
// SyncLabel). As a skill's row doesn't, it doesn't say where the plugin comes from: its page does. A
// click opens its page (onOpen).
//
// Its look is McpServerRow's, with the name of a disabled plugin in grey, and whether it's loaded in
// light grey, or medium red once it failed to load.
interface PluginRowProps {
  plugin: Plugin;
  copies?: ProjectCopy[];
  onOpen: () => void;
}

export function PluginRow({ plugin, copies, onOpen }: PluginRowProps) {
  function handleClick() {
    onOpen();
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className="flex w-full min-w-0 cursor-pointer items-center gap-3 rounded-md px-2 py-2.5 text-left outline-none hover:bg-interactive-hover focus-visible:bg-interactive-hover"
    >
      <div className="min-w-0 flex-1">
        <p className={`truncate text-control font-medium ${plugin.enabled ? 'text-foreground' : 'text-muted-foreground'}`}>{plugin.name}</p>
        <p className="truncate text-caption text-muted-foreground">{CustomizationLines.ofPlugin(plugin)}</p>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1">
        <span className={`text-caption ${PluginWords.failed(plugin) ? 'font-medium text-destructive' : 'text-passive'}`}>{PluginWords.status(plugin)}</span>
        {copies && <SyncLabel copies={copies} />}
      </div>
    </button>
  );
}
