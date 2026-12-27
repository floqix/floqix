import type { PluginScope } from '@/components/skills-page/lib/plugin-scope/pluginScope';
import { UserPluginScope } from '@/components/skills-page/lib/plugin-scope/userPluginScope';
import { ProjectPluginScope } from '@/components/skills-page/lib/plugin-scope/projectPluginScope';
import { LocalPluginScope } from '@/components/skills-page/lib/plugin-scope/localPluginScope';
import { ManagedPluginScope } from '@/components/skills-page/lib/plugin-scope/managedPluginScope';

// Every PluginScope, in order, and the one a Plugin's scope names.
export class PluginScopes {
  // What text that names none of them is taken as: your own settings, as the page took it.
  private static readonly FALLBACK = new UserPluginScope();

  // Every value, in order.
  static readonly ALL: PluginScope[] = [PluginScopes.FALLBACK, new ProjectPluginScope(), new LocalPluginScope(), new ManagedPluginScope()];

  // The value whose text is text, or FALLBACK for text that names none.
  static of(text: string): PluginScope {
    return PluginScopes.ALL.find((each) => each.text === text) ?? PluginScopes.FALLBACK;
  }
}
