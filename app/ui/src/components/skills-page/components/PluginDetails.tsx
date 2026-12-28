import { useState } from 'react';
import { ToggleLeft, ToggleRight, Trash } from '@mynaui/icons-react';
import { SidePanel, SidePanelSection } from '@/components/common/SidePanel';
import type { Plugin, PluginChange } from '@/lib/bridge';
import { PluginWords } from '@/components/skills-page/lib/pluginWords';
import { PageButtons } from '@/components/common/lib/pageButtons';

// Where the panel's width is remembered between runs: the same as a skill's details', as
// both open in the same place.
const WIDTH_KEY = 'skill-details-width';

// The details of the plugin picked in the Plugins tab's list, laid out as an MCP server's
// are (see McpServerDetails), in a side panel beside the list, whose left edge you drag to
// resize it, or over it where there isn't room for both (covering), with its ✕ (onClose):
// its name and where it comes from; what it's for; whether Claude Code loads it, with why
// it couldn't when it failed to, in claude's words, and when a change reaches Claude; where
// Claude has it; what it gives Claude, kind by kind; and its version, author and ID.
//
// Its buttons: Disable or Enable (onEnabledChange), which says Disabling… or Enabling…
// while it's under way, and, when it couldn't be done, why, in red, over the rest; and,
// for one not built into Claude Code, Uninstall (onUninstall), which asks first, as an MCP
// server's Remove does. A plugin your organization keeps as it is has neither, and its
// state says why.
//
// Its look is McpServerDetails': the page's grey button for Disable or Enable and its
// quiet one for Uninstall, each with a 14px icon before its words, and why a change
// couldn't be done in 11px red. A name in what it gives Claude is in 12px monospace, 8px
// between names.
interface PluginDetailsProps {
  plugin: Plugin;
  covering: boolean;
  onEnabledChange: (enabled: boolean) => Promise<PluginChange>;
  onUninstall: () => void;
  onClose: () => void;
}

export function PluginDetails({ plugin, covering, onEnabledChange, onUninstall, onClose }: PluginDetailsProps) {
  const [changing, setChanging] = useState(false);
  // Why enabling or disabling the plugin couldn't be done, once that's known.
  const [problem, setProblem] = useState<string>();
  const groups = PluginWords.contents(plugin.contents);

  async function changeEnabled() {
    setChanging(true);
    setProblem(undefined);
    const change = await onEnabledChange(!plugin.enabled);
    setChanging(false);
    setProblem(change.problem);
  }

  function handleEnabledClick() {
    if (changing) return;
    changeEnabled().catch((error: unknown) => console.error("Couldn't change the plugin:", error));
  }

  function handleUninstall() {
    onUninstall();
  }

  function enabledLabel() {
    if (changing) return plugin.enabled ? 'Disabling…' : 'Enabling…';
    return plugin.enabled ? 'Disable' : 'Enable';
  }

  function actions() {
    if (plugin.locked) return undefined;
    const Icon = plugin.enabled ? ToggleLeft : ToggleRight;
    return (
      <>
        <button type="button" aria-disabled={changing} onClick={handleEnabledClick} className={PageButtons.SECONDARY_SM}>
          <Icon size={14} aria-hidden="true" />
          {enabledLabel()}
        </button>
        {!plugin.builtIn && (
          <button type="button" onClick={handleUninstall} className={PageButtons.QUIET_SM}>
            <Trash size={14} aria-hidden="true" />
            Uninstall
          </button>
        )}
      </>
    );
  }

  return (
    <SidePanel title={plugin.name} subtitle={plugin.place} storageKey={WIDTH_KEY} covering={covering} onClose={onClose} actions={actions()}>
      {problem && (
        <p role="alert" className="text-caption text-destructive">
          {problem}
        </p>
      )}
      {plugin.description && (
        <SidePanelSection title="Description">
          <p className="text-body text-foreground">{plugin.description}</p>
        </SidePanelSection>
      )}
      <SidePanelSection title="Status">
        <p className="text-body text-foreground">{PluginWords.state(plugin)}</p>
        {PluginWords.loadErrors(plugin).map((error) => (
          <p key={error} className="text-body break-words text-foreground">
            {error}
          </p>
        ))}
        <p className="text-caption text-muted-foreground">{PluginWords.WHEN_CHANGES_APPLY}</p>
      </SidePanelSection>
      <SidePanelSection title="Where Claude uses it">
        <p className="text-body text-foreground">{PluginWords.whereClaudeUsesIt(plugin)}</p>
      </SidePanelSection>
      {groups.map((group) => (
        <SidePanelSection key={group.title} title={group.title}>
          <ul className="flex flex-col gap-2 pt-1">
            {group.names.map((name) => (
              <li key={name} className="font-mono text-small break-all text-foreground">
                {name}
              </li>
            ))}
          </ul>
        </SidePanelSection>
      ))}
      {plugin.contents.hooks && (
        <SidePanelSection title="Hooks">
          <p className="text-body text-foreground">It has hooks, which run as Claude works, such as before or after a tool call.</p>
        </SidePanelSection>
      )}
      <SidePanelSection title="About">
        {plugin.version && <p className="text-body text-foreground">Version {plugin.version}</p>}
        {plugin.author && <p className="text-body text-foreground">By {plugin.author}</p>}
        <p className="font-mono text-caption break-all text-foreground">{plugin.id}</p>
      </SidePanelSection>
    </SidePanel>
  );
}
