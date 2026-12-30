import type { CustomizationKind } from './customizationKind';
import { McpServerKind } from './mcpServerKind';
import { PluginKind } from './pluginKind';
import { SkillKind } from './skillKind';

// Every CustomizationKind, each made once, so that a thing's kind is told by which it is, in the
// order of the Skills page's tabs.
export class CustomizationKinds {
  static readonly SKILL: CustomizationKind = new SkillKind();
  static readonly MCP_SERVER: CustomizationKind = new McpServerKind();
  static readonly PLUGIN: CustomizationKind = new PluginKind();
  static readonly ALL: CustomizationKind[] = [CustomizationKinds.SKILL, CustomizationKinds.MCP_SERVER, CustomizationKinds.PLUGIN];

  // The one titled title, such as a tab's value, or the skills where none is.
  static titled(title: string) {
    return CustomizationKinds.ALL.find((kind) => kind.title === title) ?? CustomizationKinds.SKILL;
  }
}
