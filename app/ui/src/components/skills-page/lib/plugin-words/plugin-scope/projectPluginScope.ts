import { PluginScope } from '@/components/skills-page/lib/plugin-words/plugin-scope/pluginScope';

// A plugin that the .claude/settings.json in your home folder installs. Claude Code calls it
// that project's, but the file is your own settings, so Claude has it wherever it has your others.
export class ProjectPluginScope extends PluginScope {
  readonly text = 'project';
  readonly whereClaudeHasIt = "Claude has it in your sessions, as your Claude Code settings install it, except in projects where you've turned it off.";
}
