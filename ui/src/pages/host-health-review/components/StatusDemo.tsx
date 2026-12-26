import { DemoHostsPage } from './DemoHostsPage';
import { StatusSection } from './StatusSection';

// Option A: the Status column says Healthy only once every check has passed, and otherwise
// what's wrong. The panel's Status section says the same, with what to do.
export function StatusDemo() {
  return <DemoHostsPage hint="The Status column tells it all. A host's name opens its panel, as it does now." Health={StatusSection} />;
}
