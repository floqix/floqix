// The buttons that answer Claude's questions in the demos, as a permission request's
// (see PermissionPrompt): 28px tall pills, 10px in at the sides, 12px text, a fill with a
// 1px edge 13% darker and the filled buttons' bevel. Hover darkens the fill 7% and
// pressing 14%; keyboard focus shows a 2px grey outline 2px out; disabled, they fade to
// half. Each is used whole, kept whole for Tailwind to find.
export class QuestionButtons {
  private static readonly BUTTON =
    'inline-flex h-7 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-button-edge bg-button bg-clip-padding px-2.5 text-small font-normal whitespace-nowrap shadow-control outline-none transition-[background-color,border-color,color,box-shadow,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] select-none hover:bg-button-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:bg-button-active disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none';

  // Skip, in the grey of a permission request's Deny, with black text.
  static readonly SKIP = `${QuestionButtons.BUTTON} [--button-color:var(--color-secondary)] text-on-light`;

  // Next and Send answers, in the accent blue of Allow once, with white text.
  static readonly GO_ON = `${QuestionButtons.BUTTON} [--button-color:var(--color-accent-blue)] text-on-dark`;

  // The key on Skip, Esc, on a faint darker pill inside it.
  static readonly KEY = 'rounded-full bg-key-hint px-1.5 font-sans text-caption text-chat-muted';
}
