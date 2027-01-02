// What a filled button is for, which sets its size, corners and fill, as the app has them, where
// its PressLook sets how it answers. className carries their classes, written out in full.
export class ButtonKind {
  readonly className: string;

  constructor(className: string) {
    this.className = className;
  }
}
