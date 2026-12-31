import { PluginScope } from '@/components/skills-page/lib/plugin-words/plugin-scope/pluginScope';

// A plugin your own Claude Code settings install, for every folder.
export class UserPluginScope extends PluginScope {
  readonly text = 'user';
  readonly whereClaudeHasIt = "Claude has it in your sessions, as your Claude Code settings install it, except in projects where you've turned it off.";
}
