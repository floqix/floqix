import { SideBySide } from '@/pages/side-panel-diff-review/lib/diff-places/sideBySide';
import { DemoStage } from './demo-stage/DemoStage';
import { DiffColumnPanels } from './diff-column-panels/DiffColumnPanels';

const PLACE = new SideBySide();

// The option where the diff opens between the chat and the side panel, and both stay in view.
export function SideBySideDemo() {
  return (
    <DemoStage
      place={PLACE}
      Panels={DiffColumnPanels}
      hint="Click Open diff with a preview open, and compare the two as you allow the three changes. A window of 1,280px has no room for all three columns, so there it works as A does."
    />
  );
}
