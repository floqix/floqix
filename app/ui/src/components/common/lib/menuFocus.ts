// Where focus goes as one of the app's menus closes: a session's right-click menu
// (TabMenu), and the ⋮ menus of a project, a host and a task (ProjectActionsMenu, HostMenu,
// TaskMenu). Once a menu has gone, Radix puts focus back on what opened it, a moment
// later. A choice may have moved focus on by then, such as to the field to rename
// something in, or to the dialog that asks before deleting it, and then focus stays there
// instead.
export class MenuFocus {
  // For a menu's onCloseAutoFocus: keeps focus where a choice moved it, outside the menu
  // (the event's currentTarget), rather than letting Radix put it back. Focus still in the
  // menu, or on nothing, goes back as Radix puts it.
  static keepWhereChoiceMovedIt(event: Event) {
    const active = document.activeElement;
    const menu = event.currentTarget;
    if (active && active !== document.body && menu instanceof Node && !menu.contains(active)) event.preventDefault();
  }
}
