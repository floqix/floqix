import { PressLooks } from '../lib/press-look/pressLooks';
import { StillStates } from '../lib/still-state/stillStates';
import { PressDemo } from './press-demo/PressDemo';

// Option D (see RingPressLook), whose sign comes after the press, so it's drawn still from the
// pointer on the button to just after the click.
export function RingDemo() {
  return <PressDemo look={PressLooks.RING} states={[StillStates.POINTED_AT, StillStates.PRESSED, StillStates.JUST_AFTER]} />;
}
