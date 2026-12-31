import { PluginScope } from '@/components/skills-page/lib/plugin-words/plugin-scope/pluginScope';

// A plugin that the .claude/settings.json in your home folder installs. Claude Code calls it
// that project's, but the file is your own settings, so Claude has it in every session.
export class ProjectPluginScope extends PluginScope {
  readonly text = 'project';
  readonly whereClaudeHasIt = 'Claude has it in every session, as your Claude Code settings install it.';
}
