import { PluginScope } from '@/components/skills-page/lib/plugin-words/plugin-scope/pluginScope';

// A plugin your organization's managed settings install, which Floqix can't change.
export class ManagedPluginScope extends PluginScope {
  readonly text = 'managed';
  readonly whereClaudeHasIt = "Claude has it in every session, as your organization's managed settings install it.";
}
