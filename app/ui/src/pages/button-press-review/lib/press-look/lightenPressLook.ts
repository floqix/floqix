import { PressLook } from './pressLook';

// Option A: the fill alone answers, with its edge, moved by the same amount of lightness whatever
// its colour, so a near-black one gets lighter. It changes at once when pressed, and eases back over
// 200ms.
export class LightenPressLook extends PressLook {
  readonly name = 'A';
  readonly summary = 'Black gets lighter';
  readonly className = `${PressLook.SHAPE} ${PressLook.FILL} ${PressLook.SHADES} ${PressLook.EASE} transition-[background-color,border-color]`;
}
