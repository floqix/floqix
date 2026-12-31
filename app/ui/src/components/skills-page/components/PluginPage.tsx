import { useState } from 'react';
import { ToggleLeft, ToggleRight, Trash } from '@mynaui/icons-react';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { DetailSection } from '@/components/skills-page/components/DetailSection';
import { PluginWords } from '@/components/skills-page/lib/plugin-words/pluginWords';
import type { ProjectCopy } from '@/components/skills-page/lib/project-copies/interfaces/ProjectCopy';
import type { Plugin, PluginChange } from '@/lib/bridge';
import { CustomizationPage } from './customization-page/CustomizationPage';

// A plugin's page (plugin), which a click on its row opens in the Skills page's place, laid out as
// an MCP server's is (see McpServerPage): where it comes from, its name, what it's for and what you
// can do with it, and two tabs. Details, which it opens on, says whether Claude Code loads it, with
// why it couldn't when it failed to, in claude's words, and when a change reaches Claude; where
// Claude has it; what it gives Claude, kind by kind; and its version, author and ID. Projects has
// how its copy in each project is (copies, onResync), for one of yours: one built into Claude Code
// or managed by your organization isn't copied, so it has no tabs. Plugins, over the page, or
// Escape, goes back to the list (onBack).
//
// Its buttons: Disable or Enable (onEnabledChange), which says Disabling… or Enabling… while it's
// under way, and, when it couldn't be done, why, in red; and, for one not built into Claude Code,
// Uninstall (onUninstall), which asks first, as an MCP server's Remove does. A plugin your
// organization keeps as it is has neither, and its status says why.
//
// Its look is McpServerPage's: the page's grey button for Disable or Enable and its quiet one for
// Uninstall, each with a 14px icon before its words, and Details in sections (DetailSection). A name
// in what it gives Claude is in 12px monospace, 8px between names.
interface PluginPageProps {
  plugin: Plugin;
  copies?: ProjectCopy[];
  onResync: (projectIds: number[]) => Promise<ProjectCopy[]>;
  onEnabledChange: (enabled: boolean) => Promise<PluginChange>;
  onUninstall: () => void;
  onBack: () => void;
}

export function PluginPage({ plugin, copies, onResync, onEnabledChange, onUninstall, onBack }: PluginPageProps) {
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
    <CustomizationPage
      back="Plugins"
      place={plugin.place}
      name={plugin.name}
      description={plugin.description}
      actions={actions()}
      problem={problem}
      detailsTab="Details"
      copies={copies}
      onResync={onResync}
      onBack={onBack}
    >
      <div className="flex flex-col">
        <DetailSection title="Status">
          <p className="text-control text-foreground">{PluginWords.state(plugin)}</p>
          {PluginWords.loadErrors(plugin).map((error) => (
            <p key={error} className="text-control wrap-anywhere text-foreground">
              {error}
            </p>
          ))}
          <p className="text-caption text-muted-foreground">{PluginWords.WHEN_CHANGES_APPLY}</p>
        </DetailSection>
        <DetailSection title="Where Claude uses it">
          <p className="text-control text-foreground">{PluginWords.whereClaudeUsesIt(plugin)}</p>
        </DetailSection>
        {groups.map((group) => (
          <DetailSection key={group.title} title={group.title}>
            <ul className="flex flex-col gap-2 pt-0.5">
              {group.names.map((name) => (
                <li key={name} className="font-mono text-small break-all text-foreground">
                  {name}
                </li>
              ))}
            </ul>
          </DetailSection>
        ))}
        {plugin.contents.hooks && (
          <DetailSection title="Hooks">
            <p className="text-control text-foreground">It has hooks, which run as Claude works, such as before or after a tool call.</p>
          </DetailSection>
        )}
        <DetailSection title="About">
          {plugin.version && <p className="text-control text-foreground">Version {plugin.version}</p>}
          {plugin.author && <p className="text-control text-foreground">By {plugin.author}</p>}
          <p className="font-mono text-caption break-all text-foreground">{plugin.id}</p>
        </DetailSection>
      </div>
    </CustomizationPage>
  );
}
