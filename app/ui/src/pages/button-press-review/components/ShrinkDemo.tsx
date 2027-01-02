import { PressLooks } from '../lib/press-look/pressLooks';
import { StillStates } from '../lib/still-state/stillStates';
import { PressDemo } from './press-demo/PressDemo';

// Option B (see ShrinkPressLook).
export function ShrinkDemo() {
  return <PressDemo look={PressLooks.SHRINK} states={[StillStates.AT_REST, StillStates.POINTED_AT, StillStates.PRESSED]} />;
}
