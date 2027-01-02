import { LightenPressLook } from './lightenPressLook';
import { NowPressLook } from './nowPressLook';
import type { PressLook } from './pressLook';
import { RingPressLook } from './ringPressLook';
import { ShrinkPressLook } from './shrinkPressLook';
import { SinkPressLook } from './sinkPressLook';

// One of each PressLook, for a demo to name the one it shows, as in <PressDemo look={PressLooks.SINK}>,
// and all of them in the review's order, after how the app is now.
export class PressLooks {
  static readonly NOW: PressLook = new NowPressLook();
  static readonly LIGHTEN: PressLook = new LightenPressLook();
  static readonly SHRINK: PressLook = new ShrinkPressLook();
  static readonly SINK: PressLook = new SinkPressLook();
  static readonly RING: PressLook = new RingPressLook();
  static readonly ALL = [PressLooks.NOW, PressLooks.LIGHTEN, PressLooks.SHRINK, PressLooks.SINK, PressLooks.RING];
}
