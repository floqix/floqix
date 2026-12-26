import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';

// The buttons of a page in the chat's place, such as the Skills page's and the Tasks
// page's, at the size for a page rather than a dialog: 28px tall, 10px in at the sides,
// 12px text, as the Performance page's Clear is. Tailwind only finds class names written
// out in full, so keep them whole.
export class PageButtons {
  // The page's one main action, such as Add skills or New task: near-black with
  // near-white text.
  static readonly PRIMARY_SM = DIALOG_BUTTONS_SMALL.primary;

  // A second action, such as Show in folder: light grey with black text.
  static readonly SECONDARY_SM = DIALOG_BUTTONS_SMALL.secondary;

  // What a quiet action is, whether or not it can be used: grey text, with a 14px icon
  // 6px before it.
  private static readonly QUIET_SHAPE =
    'relative isolate inline-flex h-7 shrink-0 items-center justify-center gap-1.5 rounded-md px-2.5 text-small whitespace-nowrap text-muted-foreground outline-none select-none';

  // A quiet action, such as Remove beside Show in folder: grey text that turns near-black
  // on hover or keyboard focus, over a hover pill, a fill 4px inside the button that
  // shows at once and grows to its edge over 150ms, goes at once when the pointer leaves,
  // and darkens from 4% to 7% while pressed.
  static readonly QUIET_SM = `${PageButtons.QUIET_SHAPE} cursor-pointer transition-[color] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] before:pointer-events-none before:absolute before:inset-1 before:-z-10 before:rounded-[inherit] before:bg-interactive-hover before:opacity-0 before:transition-none before:duration-150 before:ease-[cubic-bezier(0.23,1,0.32,1)] hover:text-foreground hover:before:inset-0 hover:before:opacity-100 hover:before:transition-[inset] focus-visible:text-foreground focus-visible:before:inset-0 focus-visible:before:opacity-100 focus-visible:before:transition-[inset] active:before:inset-0 active:before:bg-interactive-active active:before:opacity-100 active:before:transition-[inset] motion-reduce:transition-none motion-reduce:before:inset-0 motion-reduce:before:transition-none!`;

  // A quiet action that can't be used, such as Remove on a system skill: faded to 40%,
  // with no hover pill, as the Fork button is while it's busy. It still takes the pointer
  // and keyboard focus, for the tooltip that says why.
  static readonly QUIET_SM_UNAVAILABLE = `${PageButtons.QUIET_SHAPE} cursor-default opacity-40`;
}
