import { PressLook } from './pressLook';

// Option C: the bevel that makes the button look raised gives way to a shadow inside its top edge,
// and its words move down 1px, as a key does when it goes in. The fill moves 12 points of
// lightness rather than 16, as the shadow does the rest. Under reduced motion the words stay put.
export class SinkPressLook extends PressLook {
  readonly name = 'C';
  readonly summary = 'Sinks in';
  readonly className = `${PressLook.SHAPE} ${PressLook.FILL} ${PressLook.EASE} transition-[background-color,border-color,box-shadow] hover:border-press-hover-edge hover:bg-press-hover data-pointed-at:border-press-hover-edge data-pointed-at:bg-press-hover data-pressed:border-press-active-edge data-pressed:bg-press-sunk data-pressed:pt-0.5 data-pressed:shadow-press-sunk data-pressed:transition-none motion-reduce:data-pressed:pt-0`;
}
