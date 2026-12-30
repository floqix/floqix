import type { PluginContents } from './PluginContents.ts';

// A Claude Code plugin installed on the local machine, as the Skills page lists it (see
// InstalledPlugins in src/components/skills-page/lib/claude-plugins/installedPlugins.main.ts):
// its ID, as Claude Code knows it, such as code-review@claude-plugins-official; its name,
// what it's for (description, '' when it says nothing) and its version and author, when
// it gives them; the marketplace it comes from, after the @ in its ID, which is builtin for
// one built into Claude Code (builtIn); whether Claude Code is to load it (enabled), and
// why it couldn't load it, or a part of it, each reason in claude's words (loadErrors),
// when it couldn't; which of Claude Code's settings install it (scope), and what the page
// calls where it comes from (place); whether your organization keeps it as it is (locked),
// so it can't be enabled, disabled or uninstalled here; the folder it's installed in, which
// one built in has none of (folder); and what it gives Claude (contents).
//
// scope, as claude plugin enable, disable and uninstall take it (their --scope): your own,
// for every folder (user); a folder's own, shared with its repository (project), or yours
// for that folder alone (local), the folder being your home folder, where the page asks
// claude; or your organization's managed settings (managed), which Floqix can't change.
// The page reads it as a PluginScope (see skills-page/lib/plugin-scope/).
export interface Plugin {
  id: string;
  name: string;
  description: string;
  version?: string;
  author?: string;
  marketplace: string;
  builtIn: boolean;
  enabled: boolean;
  loadErrors?: string[];
  scope: string;
  place: string;
  locked: boolean;
  folder?: string;
  contents: PluginContents;
}
