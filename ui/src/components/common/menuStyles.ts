// How the app's menus look, for Radix's ContextMenu and DropdownMenu alike: a tab's
// right-click menu (TabMenu), a project's "⋯" menu (ProjectMenu) and the menu of more
// ways to allow under a permission prompt's Allow (PermissionPrompt). Tailwind only
// finds class names written out in full, so keep them whole. A row takes MENU_ROW and
// one of its colours, joined with a space; none of them sets what another does.
export class MenuStyles {
  // The panel: white, 192px wide, with 10px corners, a faint edge and a soft shadow, 4px
  // of padding and 1px between rows. It grows in from 98% and fades in over 150ms, and
  // fades out over 100ms; give it its menu's transform origin too, such as
  // origin-(--radix-dropdown-menu-content-transform-origin). It can open over the title
  // bar, where it takes clicks rather than dragging the window (see WindowTitlebar).
  static readonly PANEL =
    'z-50 flex w-48 min-w-[10rem] flex-col gap-px overflow-hidden rounded-lg border border-border-overlay bg-popover p-1 text-foreground shadow-popover outline-none [-webkit-app-region:no-drag] data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-98 data-[state=closed]:duration-100 data-[state=closed]:ease-[cubic-bezier(0.4,0,1,1)] data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-98 data-[state=open]:duration-150 data-[state=open]:ease-[cubic-bezier(0.23,1,0.32,1)]';

  // A row: a 15px icon 10px before 13px text, 8px in at the sides, getting a 4% fill when
  // you point at it or move to it with the keyboard. Then one of its colours: grey that
  // turns near-black with the fill, or red that stays red, for a row that removes
  // something.
  static readonly ROW =
    'relative flex cursor-default select-none items-center gap-2.5 rounded-md px-2 py-1.5 text-control outline-none focus:bg-interactive-hover [&_svg]:shrink-0';
  static readonly ROW_GREY =
    'text-muted-foreground focus:text-foreground [&_svg]:text-muted-foreground focus:[&_svg]:text-foreground';
  static readonly ROW_RED = 'text-destructive focus:text-destructive [&_svg]:text-destructive focus:[&_svg]:text-destructive';

  // The hairline between groups of rows, at 8% black, out to the panel's edges.
  static readonly SEPARATOR = '-mx-1 my-1 h-px bg-border';
}
