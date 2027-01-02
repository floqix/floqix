import { PressLook } from './pressLook';

// Option D: A's fill, and once it's clicked, a ring that spreads from the button's edge and fades
// (see ClickRing). One drawn still just after a click has data-just-after, and the ring partway.
export class RingPressLook extends PressLook {
  readonly name = 'D';
  readonly summary = "A's colours, and leaves a ring";
  readonly className = `${PressLook.SHAPE} ${PressLook.FILL} ${PressLook.SHADES} ${PressLook.EASE} relative transition-[background-color,border-color] after:pointer-events-none after:absolute after:-inset-px after:rounded-[inherit] after:text-press-ring data-just-after:after:shadow-[0_0_0_3px_currentColor]`;
  override readonly rings = true;
}
