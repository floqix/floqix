// How the app's menus look, for Radix's ContextMenu and DropdownMenu alike: a tab's
// right-click menu (TabMenu), a project's "⋮" menu (ProjectActionsMenu), a task's (TaskMenu),
// the menu of more ways to allow under a permission prompt's Allow (PermissionButtons) and
// a commit's menu in the chat's side panel (CommitRow). Tailwind only finds class names
// written out in full, so keep them whole. A panel is PANEL, or PANEL_EDGED over the chat.
// A row takes ROW, or ROW_WITH_NOTE, and one of its colours, joined with a space; none of
// them sets what another does.
export class MenuStyles {
  // The panel, but for its edge's colour: white, 192px wide, with 10px corners, a 1px
  // edge and a soft shadow, 4px of padding and 1px between rows. It grows in from 98% and
  // fades in over 150ms, and fades out over 100ms; give it its menu's transform origin
  // too, such as origin-(--radix-dropdown-menu-content-transform-origin). It can open
  // over the title bar, where it takes clicks rather than dragging the window (see
  // WindowTitlebar).
  private static readonly PANEL_SHAPE =
    'z-50 flex w-48 min-w-[10rem] flex-col gap-px overflow-hidden rounded-lg border bg-popover p-1 text-foreground shadow-popover outline-none [-webkit-app-region:no-drag] data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-98 data-[state=closed]:duration-100 data-[state=closed]:ease-[cubic-bezier(0.4,0,1,1)] data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-98 data-[state=open]:duration-150 data-[state=open]:ease-[cubic-bezier(0.23,1,0.32,1)]';

  // The panel with the faint edge of what floats (border-overlay), as the sidebar's menus
  // have it.
  static readonly PANEL = `${MenuStyles.PANEL_SHAPE} border-border-overlay`;

  // The panel with a card's hairline (border) for an edge, for a menu that opens over the
  // chat, whose near-white the faint edge can't be told from: the menu of more ways to
  // allow, which the user found hard to see.
  static readonly PANEL_EDGED = `${MenuStyles.PANEL_SHAPE} border-border`;

  // A row, but for how its icon lines up with its text.
  private static readonly ROW_SHAPE =
    'relative flex cursor-default select-none gap-2.5 rounded-md px-2 py-1.5 text-control outline-none focus:bg-interactive-hover [&_svg]:shrink-0';

  // A row: a 15px icon 10px before 13px text, 8px in at the sides, getting a 4% fill when
  // you point at it or move to it with the keyboard. Then one of its colours: grey that
  // turns near-black with the fill, or red that stays red, for a row that removes
  // something.
  static readonly ROW = `${MenuStyles.ROW_SHAPE} items-center`;

  // A row with a note under its text, such as what To do does in the menu of a task's
  // statuses. Its icon goes in a box as tall as the text's one line, 20px, to line up with
  // that rather than with the two together.
  static readonly ROW_WITH_NOTE = `${MenuStyles.ROW_SHAPE} items-start`;
  static readonly ROW_GREY =
    'text-muted-foreground focus:text-foreground [&_svg]:text-muted-foreground focus:[&_svg]:text-foreground';

  // The grey of a row that picks a value in a menu of them (Radix's RadioItem), near-black
  // on the 7% fill of what's picked while it's the one picked.
  static readonly ROW_PICK = `${MenuStyles.ROW_GREY} data-[state=checked]:bg-interactive-active data-[state=checked]:text-foreground data-[state=checked]:[&_svg]:text-foreground`;
  static readonly ROW_RED = 'text-destructive focus:text-destructive [&_svg]:text-destructive focus:[&_svg]:text-destructive';

  // Light grey, icon and all, for a row that can't be chosen yet, which the keyboard
  // passes over, such as a commit's Open on GitHub until it's pushed, with a note under
  // it that says why.
  static readonly ROW_UNAVAILABLE = 'text-passive [&_svg]:text-passive';

  // The hairline between groups of rows, at 8% black, out to the panel's edges. A menu too tall
  // for the window, which scrolls, keeps it.
  static readonly SEPARATOR = '-mx-1 my-1 h-px shrink-0 bg-border';
}
