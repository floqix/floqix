import type { PluginScope } from '../bridge.ts';
import type { PluginContents } from './PluginContents.ts';

// A Claude Code plugin installed on the local machine, as the Skills page lists it (see
// InstalledPlugins in src/components/skills-page/lib/claude-plugins/installedPlugins.main.ts):
// its ID, as Claude Code knows it, such as code-review@claude-plugins-official; its name,
// what it's for (description, '' when it says nothing) and its version and author, when
// it gives them; the marketplace it comes from, after the @ in its ID, which is builtin for
// one built into Claude Code (builtIn); whether Claude Code loads it (enabled); which of
// Claude Code's settings install it (scope), and what the page calls where it comes from
// (place); whether your organization keeps it as it is (locked), so it can't be enabled,
// disabled or uninstalled here; and what it gives Claude (contents).
export interface Plugin {
  id: string;
  name: string;
  description: string;
  version?: string;
  author?: string;
  marketplace: string;
  builtIn: boolean;
  enabled: boolean;
  scope: PluginScope;
  place: string;
  locked: boolean;
  contents: PluginContents;
}
