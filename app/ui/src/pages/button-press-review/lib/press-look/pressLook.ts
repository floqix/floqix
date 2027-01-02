// How a filled button looks at rest, pointed at and pressed, in one option of the review, or as
// the app has it now (NowPressLook). className carries the button's classes, written out in full,
// as Tailwind only finds those, for all but its size, corners and fill, which are its kind's
// (ButtonKind). A button pointed at takes them by itself, as does one drawn still, which has
// data-pointed-at, and a button that's pressed has data-pressed. PressLooks has one of each.
//
// name is what the review calls it, over its buttons: Now, or the option's letter. summary says
// what pressing does in a few words, beside it. holds says whether a press shows however quick the
// click, and with Enter, as it does in every option (see Press), rather than only while CSS's
// :active holds. rings says whether a click leaves a ring around the button (see ClickRing).
export abstract class PressLook {
  // What every look shares: the content in the middle, 6px apart, and the grey outline of
  // keyboard focus 2px out. While what it does is under way, it fades to half and takes no clicks.
  protected static readonly SHAPE =
    'inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 font-normal whitespace-nowrap outline-none select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-disabled:pointer-events-none aria-disabled:opacity-50';

  // The fill of a look that draws it on the button itself, with its edge and bevel.
  protected static readonly FILL = 'border border-button-edge bg-button bg-clip-padding shadow-control';

  // That fill and its edge as A and D have them: a step away while pointed at, and a bigger one, at
  // once, while pressed.
  protected static readonly SHADES =
    'hover:border-press-hover-edge hover:bg-press-hover data-pointed-at:border-press-hover-edge data-pointed-at:bg-press-hover data-pressed:border-press-active-edge data-pressed:bg-press-active data-pressed:transition-none';

  // How a look eases back once the button is let go.
  protected static readonly EASE = 'duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none';

  abstract readonly name: string;
  abstract readonly summary: string;
  abstract readonly className: string;
  readonly holds: boolean = true;
  readonly rings: boolean = false;
}
