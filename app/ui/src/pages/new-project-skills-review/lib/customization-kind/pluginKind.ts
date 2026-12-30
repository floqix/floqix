import { CustomizationKind } from './customizationKind';

// Plugins, those installed in Claude Code.
export class PluginKind extends CustomizationKind {
  readonly title = 'Plugins';
  readonly one = 'plugin';
  readonly none = "No plugins installed yet. Install one with claude plugin install in a terminal, and it'll be here to pick.";
}
