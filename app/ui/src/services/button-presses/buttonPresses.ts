import { ButtonPress } from './buttonPress';

// Shows each press of a button: it marks the button you press with data-pressed for as long
// as the press shows (see ButtonPress), and a filled button's classes draw that (see
// "Colours" in src/styles/CLAUDE.md). One ButtonPresses does it for the whole page, which
// renderer.tsx makes as the page loads. It starts as it's made, and never stops.
//
// It listens to the page rather than each button to itself, as about fifty components draw a
// filled button of their own, and a press is the same on all of them. The browser's own state
// for it, :active, isn't enough: a quick click can be over before the screen has shown it,
// Enter never sets it, and it stays while you hold the button down but have slid off it,
// where letting go clicks nothing.
export class ButtonPresses {
  // What can be pressed: a button, unless it's disabled in either of the ways there are to
  // say so, and a link, as some look like a button.
  private static readonly PRESSABLE = 'button:enabled:not([aria-disabled="true"]), a[href]';

  // The button or link pressed last, and its press.
  private button?: Element;
  private press?: ButtonPress;

  // Hears each event before anything else on the page does (true), as a component may keep
  // one to itself. But not blur, or it would hear every field lose the focus too, rather
  // than the window alone.
  constructor() {
    window.addEventListener('pointerdown', this.pointerDown, true);
    window.addEventListener('pointerover', this.pointerOver, true);
    window.addEventListener('pointerup', this.letGo, true);
    window.addEventListener('pointercancel', this.letGo, true);
    window.addEventListener('keydown', this.keyDown, true);
    window.addEventListener('keyup', this.keyUp, true);
    window.addEventListener('click', this.clicked, true);
    window.addEventListener('blur', this.letGo);
  }

  private readonly pointerDown = (event: PointerEvent) => {
    if (event.button === 0) this.begin(event);
  };

  // Shows the press only while you're on the button, for as long as you hold the mouse's
  // left button down, which is what buttons is 1 for. A menu that the button opens as you
  // press it takes the mouse from the rest of the page, which ends the press too.
  private readonly pointerOver = ({ buttons, target }: PointerEvent) => {
    if (buttons !== 1) return;
    if (target instanceof Node && this.button?.contains(target)) this.press?.show();
    else this.press?.hide();
  };

  // Space presses the button that has the focus until you let go of it. It presses no link.
  private readonly keyDown = (event: KeyboardEvent) => {
    if (event.key === ' ' && !event.repeat && event.target instanceof HTMLButtonElement) this.begin(event);
  };

  private readonly keyUp = (event: KeyboardEvent) => {
    if (event.key === ' ') this.letGo();
  };

  // A click that no pointer made (its detail is 0): Enter's, on the button or in a field of
  // the form that the button submits, a screen reader's, or Space's, as you let go of it.
  // It's over as it comes, so its press shows for the shortest time. Enter's own events
  // wouldn't tell, as a component may keep Enter from clicking, as Allow once does.
  private readonly clicked = (event: MouseEvent) => {
    if (event.detail !== 0) return;
    this.begin(event);
    this.letGo();
  };

  private readonly letGo = () => {
    this.press?.hide();
  };

  // Begins a press of the button or link that the event is on, or in, if it is. The press
  // before it ends first, as it would otherwise stop this one early on the same button.
  private begin({ target }: Event) {
    this.press?.end();
    this.press = undefined;
    this.button = undefined;
    const button = target instanceof Element && target.closest(ButtonPresses.PRESSABLE);
    if (!button) return;
    this.button = button;
    this.press = new ButtonPress((shows) => button.toggleAttribute('data-pressed', shows));
  }
}
