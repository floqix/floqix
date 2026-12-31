// How the rows in the model and effort menus look (see ModelPicker and EffortPicker),
// for Radix's DropdownMenu. Tailwind only finds class names written out in full, so keep
// them whole. Each element takes one of them, used whole.
export class PickerStyles {
  // A menu's small grey heading, as the + menu's "Add" is drawn (see AddMenu).
  static readonly HEADING = 'px-2 py-1.5 text-micro-wide text-passive';

  // A row with a name over what it's for, as the permission mode menu's rows are (see
  // PermissionModePicker): 8px in at the sides, a 4% tint on the row under the pointer or
  // keyboard and on the one in use, and room at its end for the check on the one in use.
  // A row that can't be picked is drawn at half strength. One that the keyboard moves to in a
  // menu that scrolls comes into view clear of the menu's foot (see PickerFold), 42px high.
  static readonly ROW =
    'flex min-w-0 scroll-mb-10.5 cursor-default items-start gap-3 rounded-md px-2 py-1.5 outline-none data-highlighted:bg-interactive-hover data-[state=checked]:bg-interactive-hover data-disabled:opacity-50';

  // A row of one line, such as an older model's: ROW, with its name and check centred on
  // each other.
  static readonly ROW_LINE =
    'flex min-w-0 cursor-default items-center gap-3 rounded-md px-2 py-1.5 outline-none data-highlighted:bg-interactive-hover data-[state=checked]:bg-interactive-hover data-disabled:opacity-50';

  // A row's name, near-black 12px, and what it's for under it, grey 11px.
  static readonly NAME = 'text-small text-foreground';
  static readonly DESCRIPTION = 'text-caption-snug text-muted-foreground';

  // A row that opens or folds more rows, such as More models (see PickerFold): grey 12px that
  // turns near-black under the pointer or keyboard, with its chevron at its end.
  static readonly FOLD_ROW =
    'flex cursor-default items-center gap-3 rounded-md px-2 py-1.5 text-small text-muted-foreground outline-none data-highlighted:bg-interactive-hover data-highlighted:text-foreground';

  // A note at the top of a menu, such as why its rows can't be picked, in grey 11px.
  static readonly NOTE = 'px-2 pb-1.5 text-caption-snug text-muted-foreground';
}
