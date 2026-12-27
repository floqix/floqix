import { PluginScope } from '@/components/skills-page/lib/plugin-scope/pluginScope';

// A plugin your home folder's .claude/settings.json installs, shared with its repository.
export class ProjectPluginScope extends PluginScope {
  readonly text = 'project';
  readonly whereClaudeHasIt = 'Claude has it in sessions in your home folder, as its .claude/settings.json installs it.';
}
