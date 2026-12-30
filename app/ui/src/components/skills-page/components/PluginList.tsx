import { Puzzle } from '@mynaui/icons-react';
import type { Plugin } from '@/lib/bridge';
import { BuiltInPlugins } from '@/components/skills-page/components/BuiltInPlugins';
import { PluginRow } from '@/components/skills-page/components/PluginRow';
import type { CustomizationCopies } from '@/components/skills-page/lib/customizationCopies';
import { PluginLists } from '@/components/skills-page/lib/pluginLists';
import { PageButtons } from '@/components/common/lib/pageButtons';

// What the tab says while it has no list of yours: while claude is first asked, and when
// you've installed none.
const ASKING = 'Asking Claude Code which plugins it has…';
const NONE = 'No plugins installed yet. Install one with claude plugin install in a terminal, or /plugin in Claude Code, and it shows here.';

// The Skills page's Plugins tab: your plugins, A to Z, as claude said them (plugins), each
// a row (PluginRow), with how its copies in your projects are (copies), or, until claude has
// said, that it's being asked; when it couldn't say (problem), why; with none, how to
// install one. After them come the plugins built into
// Claude Code (builtIn), folded away until you unfold them (builtInOpen, said through
// onBuiltInOpenChange). A search (query) narrows them all, and says when it finds none,
// with Clear search (onClearSearch). A click on a row opens its page (onOpenPlugin).
//
// Its look is the MCP servers tab's: with no list, a faint icon over a grey line, under a
// hairline; the rows 2px apart, and the folded line 24px under them.
interface PluginListProps {
  plugins?: Plugin[];
  builtIn: Plugin[];
  copies: CustomizationCopies;
  problem?: string;
  query: string;
  builtInOpen: boolean;
  onBuiltInOpenChange: (open: boolean) => void;
  onOpenPlugin: (plugin: Plugin) => void;
  onClearSearch: () => void;
}

export function PluginList({ plugins, builtIn, copies, problem, query, builtInOpen, onBuiltInOpenChange, onOpenPlugin, onClearSearch }: PluginListProps) {
  const shown = PluginLists.matching(plugins ?? [], query);
  const builtInShown = PluginLists.matching(builtIn, query);
  const without = problem ?? (plugins === undefined ? ASKING : plugins.length === 0 ? NONE : undefined);

  function handleClearSearch() {
    onClearSearch();
  }

  return (
    <>
      {without && (
        <div className="flex flex-col items-center gap-3 border-t border-border pt-12 pb-8 text-center">
          <Puzzle size={20} aria-hidden="true" className="text-passive" />
          <p className="max-w-[52ch] text-control text-muted-foreground">{without}</p>
        </div>
      )}
      {shown.length > 0 && (
        <section aria-label="Your plugins" className="-mx-2 flex flex-col gap-0.5">
          {shown.map((plugin) => (
            <PluginRow key={PluginLists.keyOf(plugin)} plugin={plugin} copies={copies.ofPlugin(plugin)} onOpen={() => onOpenPlugin(plugin)} />
          ))}
        </section>
      )}
      {builtInShown.length > 0 && (
        <BuiltInPlugins plugins={builtInShown} open={builtInOpen} onOpenChange={onBuiltInOpenChange} onOpenPlugin={onOpenPlugin} />
      )}
      {query.trim() !== '' && plugins !== undefined && plugins.length + builtIn.length > 0 && shown.length === 0 && builtInShown.length === 0 && (
        <div className="flex flex-col items-center gap-1 py-12 text-center">
          <p className="text-control font-medium text-foreground">No plugins match.</p>
          <button type="button" onClick={handleClearSearch} className={PageButtons.QUIET_SM}>
            Clear search
          </button>
        </div>
      )}
    </>
  );
}
