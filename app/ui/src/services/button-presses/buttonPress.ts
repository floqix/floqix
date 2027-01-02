// One press of a button, for as long as it shows: while you hold the button down, and for
// SHORTEST_MS at the least, as a quick click can be over before the screen has shown it
// once. It only keeps the time. onChange, which it tells whether the press shows, draws it,
// and may be told the same twice.
export class ButtonPress {
  // Long enough to be seen for a tenth of a second, whenever the screen draws its next
  // frame, and too short to seem to hold anything up.
  private static readonly SHORTEST_MS = 120;

  private readonly onChange: (shows: boolean) => void;
  private readonly timer: ReturnType<typeof setTimeout>;
  // Whether you hold the button down, and whether the press has shown for SHORTEST_MS.
  private held = true;
  private seen = false;

  // Shows the press from now on.
  constructor(onChange: (shows: boolean) => void) {
    this.onChange = onChange;
    this.timer = setTimeout(this.shownForShortest, ButtonPress.SHORTEST_MS);
    this.update();
  }

  // You've slid back onto the button, which you still hold down.
  show() {
    this.held = true;
    this.update();
  }

  // You've let go of the button, or slid off it.
  hide() {
    this.held = false;
    this.update();
  }

  // Stops showing the press at once, however short it was, as another takes its place.
  end() {
    clearTimeout(this.timer);
    this.seen = true;
    this.hide();
  }

  private readonly shownForShortest = () => {
    this.seen = true;
    this.update();
  };

  private update() {
    this.onChange(this.held || !this.seen);
  }
}
