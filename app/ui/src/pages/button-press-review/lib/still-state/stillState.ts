// One moment of a click that the demos draw a button still at, by what it says over it (label):
// whether the button is pointed at, pressed, or just clicked, with the ring that option D leaves.
export class StillState {
  readonly label: string;
  readonly pointedAt: boolean;
  readonly pressed: boolean;
  readonly justAfter: boolean;

  constructor(label: string, pointedAt: boolean, pressed: boolean, justAfter: boolean) {
    this.label = label;
    this.pointedAt = pointedAt;
    this.pressed = pressed;
    this.justAfter = justAfter;
  }
}
