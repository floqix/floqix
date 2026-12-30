import type { CustomizationKind } from '../customization-kind/customizationKind';
import type { DemoCustomization } from './DemoCustomization';

// The things of one kind in a list, such as the skills in what a search found.
export interface CustomizationGroup {
  kind: CustomizationKind;
  items: DemoCustomization[];
}
