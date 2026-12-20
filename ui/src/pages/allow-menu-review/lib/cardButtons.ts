// The permission prompt's buttons, as PermissionPrompt draws them (see the top of
// src/components/claude-input/components/text-box/components/permission-prompt/PermissionPrompt.tsx),
// for the demos to draw the card's answers with. Kept whole for Tailwind to find.
export class CardButtons {
  // What the buttons share: 28px tall, 12px text, a fill (--button-color) with a 1px edge
  // 13% darker and the filled buttons' bevel, darker while pointed at and pressed, and the
  // app's grey focus outline.
  private static readonly BUTTON =
    'inline-flex h-7 shrink-0 cursor-pointer items-center justify-center gap-1.5 border border-button-edge bg-button bg-clip-padding text-small font-normal whitespace-nowrap shadow-control outline-none transition-[background-color,border-color,color,box-shadow,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] select-none hover:bg-button-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:bg-button-active disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none';

  // Deny: the grey pill with black text.
  static readonly DENY = `${CardButtons.BUTTON} rounded-full px-2.5 [--button-color:var(--color-secondary)] text-on-light`;

  // Allow on its own: the blue pill with white text.
  static readonly ALLOW = `${CardButtons.BUTTON} rounded-full px-2.5 [--button-color:var(--color-accent-blue)] text-on-dark`;

  // Allow as the left half of a split pill, and the chevron as its right, a white line at
  // 20% between them.
  static readonly ALLOW_SPLIT = `${CardButtons.BUTTON} rounded-l-full px-2.5 [--button-color:var(--color-accent-blue)] text-on-dark`;
  static readonly ALLOW_CHEVRON = `${CardButtons.BUTTON} w-7 rounded-r-full border-l-split-line [--button-color:var(--color-accent-blue)] text-on-dark`;
}
