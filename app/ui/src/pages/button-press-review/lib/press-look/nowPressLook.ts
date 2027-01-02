import { PressLook } from './pressLook';

// As the app's filled buttons are now (see Dialog): the fill 7% darker while pointed at and 14%
// while pressed, easing over 200ms both ways, for as long as CSS's :active holds.
export class NowPressLook extends PressLook {
  readonly name = 'Now';
  readonly summary = 'Gets darker';
  readonly className = `${PressLook.SHAPE} ${PressLook.FILL} ${PressLook.EASE} transition-[background-color,border-color,color,box-shadow,opacity] hover:bg-button-hover data-pointed-at:bg-button-hover active:bg-button-active data-pressed:bg-button-active`;
  override readonly holds = false;
}
