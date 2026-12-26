import { DemoHostsPage } from './DemoHostsPage';
import { HealthSection } from './HealthSection';

// Option B: option A's Status column, with every check in the host's panel.
export function PanelChecksDemo() {
  return <DemoHostsPage hint="The Status column is A's. A host's name opens its panel, which now has every check, under Health." Health={HealthSection} />;
}
