import { DemoHostsPage } from './DemoHostsPage';
import { StatusSection } from './StatusSection';

// Option C: a column for each part of a host, in place of Status and Version.
export function PartColumnsDemo() {
  return <DemoHostsPage byPart hint="Each part has a column. Where the table is too narrow for them, it has A's Status instead." Health={StatusSection} />;
}
