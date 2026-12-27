import { CollapseChevron } from '@/components/common/CollapseChevron';
import type { Plugin } from '@/lib/bridge';
import { PluginRow } from '@/components/skills-page/components/PluginRow';
import { PluginLists } from '@/components/skills-page/lib/pluginLists';
import { PluginWords } from '@/components/skills-page/lib/pluginWords';

// The plugins built into Claude Code, folded away at the end of the Plugins tab's list,
// after yours, as the system skills are (see SystemSkills), under a quiet line that says
// how many there are, or how many a search finds, such as "9 built-in plugins". A click on
// the line unfolds them under it, after a line saying what they are, and another folds
// them away again (open, said through onOpenChange). Each is a row as yours are, and a
// click on one opens its details (onSelect; selectedKey is the key of the plugin whose
// details are open, see PluginLists.keyOf).
//
// Its look is McpServerFold's: a 32px row as wide as the rows, 8px in, with the sidebar's
// 14px chevron turning over 150ms, 6px before 12px medium grey text, which darkens as you
// point at it, tinted 4% with a mouse or keyboard focus; and once open, what they are in
// 11px faint grey, 8px in.
interface BuiltInPluginsProps {
  plugins: Plugin[];
  open: boolean;
  selectedKey?: string;
  onOpenChange: (open: boolean) => void;
  onSelect: (plugin: Plugin) => void;
}

export function BuiltInPlugins({ plugins, open, selectedKey, onOpenChange, onSelect }: BuiltInPluginsProps) {
  function handleToggle() {
    onOpenChange(!open);
  }

  return (
    <section aria-label="Built-in plugins" className="-mx-2 flex flex-col gap-0.5">
      <button
        type="button"
        aria-expanded={open}
        onClick={handleToggle}
        className="flex h-8 w-full cursor-pointer items-center gap-1.5 rounded-md px-2 text-left text-small font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:bg-interactive-hover [@media(hover:hover)_and_(pointer:fine)]:hover:bg-interactive-hover"
      >
        <CollapseChevron open={open} animated />
        {PluginWords.builtInPlugins(plugins.length)}
      </button>
      {open && (
        <>
          <p className="px-2 pb-1 text-caption text-passive">{PluginWords.BUILT_IN}</p>
          {plugins.map((plugin) => (
            <PluginRow key={PluginLists.keyOf(plugin)} plugin={plugin} selected={PluginLists.keyOf(plugin) === selectedKey} onSelect={() => onSelect(plugin)} />
          ))}
        </>
      )}
    </section>
  );
}
