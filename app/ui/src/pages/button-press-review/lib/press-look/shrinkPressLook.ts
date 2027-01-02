import { PressLook } from './pressLook';

// Option B: A's fill, drawn behind the button's words rather than on the button, so that it can
// draw in by 2px a side while pressed, over 80ms, and ease back over 200ms. The words stay still
// and sharp, and the button takes clicks over its whole size throughout, where one that was scaled
// down would leave its edge. Under reduced motion it stays its size.
export class ShrinkPressLook extends PressLook {
  readonly name = 'B';
  readonly summary = "A's colours, and draws in";
  readonly className = `${PressLook.SHAPE} relative isolate border border-transparent before:pointer-events-none before:absolute before:-inset-px before:-z-10 before:rounded-[inherit] before:border before:border-button-edge before:bg-button before:bg-clip-padding before:shadow-control before:transition-[background-color,border-color,inset] before:duration-200 before:ease-[cubic-bezier(0.23,1,0.32,1)] hover:before:border-press-hover-edge hover:before:bg-press-hover data-pointed-at:before:border-press-hover-edge data-pointed-at:before:bg-press-hover data-pressed:before:inset-px data-pressed:before:border-press-active-edge data-pressed:before:bg-press-active data-pressed:before:transition-[inset] data-pressed:before:duration-80 motion-reduce:before:transition-none motion-reduce:data-pressed:before:-inset-px`;
}
