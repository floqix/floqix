// How a button of the Tasks page's toolbar that opens a menu looks, such as Group by and
// Show: 28px tall with a grey fill, which darkens while you point at it and while its menu
// is open. Tailwind only finds class names written out in full, so keep them whole.
export class ToolbarButton {
  static readonly LOOK =
    'flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-md bg-secondary px-2.5 text-small text-foreground outline-none hover:bg-interactive-active focus-visible:bg-interactive-active data-[state=open]:bg-interactive-active';
}
