import { PluginScope } from '@/components/skills-page/lib/plugin-scope/pluginScope';

// A plugin your Claude Code settings install for your home folder alone.
export class LocalPluginScope extends PluginScope {
  readonly text = 'local';
  readonly whereClaudeHasIt = 'Claude has it in sessions in your home folder, as your Claude Code settings install it for that folder alone.';
}
