import type { CustomizationKind } from '../customization-kind/customizationKind';

// A skill, an MCP server or a plugin on the demos' Skills page: its ID, which tells it from one of
// another kind with its name, what kind it is, its name, what it's for, and whether its folder has
// gone (gone), so that there's nothing left to copy.
export interface DemoCustomization {
  id: string;
  kind: CustomizationKind;
  name: string;
  description: string;
  gone?: boolean;
}
