import { MouseButton } from './mouseButton.ts';

export class RightButton extends MouseButton {
  readonly name = 'right';
  readonly bit = 2;
}
