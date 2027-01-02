import { PressLooks } from '../lib/press-look/pressLooks';
import { StillStates } from '../lib/still-state/stillStates';
import { PressDemo } from './press-demo/PressDemo';

// Option C (see SinkPressLook).
export function SinkDemo() {
  return <PressDemo look={PressLooks.SINK} states={[StillStates.AT_REST, StillStates.POINTED_AT, StillStates.PRESSED]} />;
}
