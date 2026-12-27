import { MouseButton } from './mouseButton.ts';

export class LeftButton extends MouseButton {
  readonly name = 'left';
  readonly bit = 1;
}
