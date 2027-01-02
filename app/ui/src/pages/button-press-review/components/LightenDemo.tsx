import { PressLooks } from '../lib/press-look/pressLooks';
import { StillStates } from '../lib/still-state/stillStates';
import { PressDemo } from './press-demo/PressDemo';

// Option A (see LightenPressLook).
export function LightenDemo() {
  return <PressDemo look={PressLooks.LIGHTEN} states={[StillStates.AT_REST, StillStates.POINTED_AT, StillStates.PRESSED]} />;
}
