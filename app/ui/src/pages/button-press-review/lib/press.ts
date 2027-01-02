// Whether a button shows as pressed, which it tells onChange: from the moment it's pressed until
// it's let go, and for 120ms at least, so that a quick tap shows too. CSS's :active shows only
// what lasts until the next frame is drawn, and never comes for Enter, which clicks a button as
// it goes down.
export class Press {
  private static readonly SHORTEST = 120;

  private readonly onChange: (pressed: boolean) => void;
  private startedAt = 0;
  private ending?: number;

  constructor(onChange: (pressed: boolean) => void) {
    this.onChange = onChange;
  }

  start() {
    window.clearTimeout(this.ending);
    this.startedAt = performance.now();
    this.onChange(true);
  }

  // Let go, which shows once the press has shown for long enough.
  end() {
    window.clearTimeout(this.ending);
    const left = this.startedAt + Press.SHORTEST - performance.now();
    if (left <= 0) this.onChange(false);
    else this.ending = window.setTimeout(this.onChange, left, false);
  }

  // Called off, as when the pointer slides off the button: letting go there clicks nothing, so the
  // button stops looking pressed at once. Also as the button goes.
  readonly cancel = () => {
    window.clearTimeout(this.ending);
    this.onChange(false);
  };
}
