import { OwnPanel } from '@/pages/side-panel-diff-review/lib/diff-places/ownPanel';
import { DemoStage } from './demo-stage/DemoStage';
import { DiffColumnPanels } from './diff-column-panels/DiffColumnPanels';

const PLACE = new OwnPanel();

// The option where the diff has a panel of its own, in the side panel's place while it's open.
export function OwnPanelDemo() {
  return <DemoStage place={PLACE} Panels={DiffColumnPanels} hint="Click Open diff, then Allow once, and watch the side panel come back. The next change takes another click." />;
}
