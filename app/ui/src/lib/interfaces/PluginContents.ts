import type { PluginNamedContents } from './PluginNamedContents.ts';

// What a Claude Code plugin gives Claude, as the Skills page lists it in the plugin's
// details (see PluginFolder in
// src/components/skills-page/lib/claude-plugins/pluginFolder.main.ts): what it gives by
// name (see PluginNamedContents), and whether it has hooks, which run on Claude's events.
export interface PluginContents extends PluginNamedContents {
  hooks: boolean;
}
