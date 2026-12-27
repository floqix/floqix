import { PermissionModes } from '../permission-mode/permissionModes';

// The permission mode last picked, in any chat, kept between runs, which a new chat starts
// in (see NextMessagePicks), as it starts with the model and effort level last picked (see
// LastPick).
export class LastPermissionMode {
  // Where the mode is kept in the page's storage.
  private static readonly KEY = 'permission-mode';

  // The mode a new chat starts in, by its text: the one last picked, even in an earlier run,
  // or before the first pick, or if what's kept isn't one of ours, Claude Code's own default,
  // Manual (see PermissionModes.of).
  static starting() {
    return PermissionModes.of(localStorage.getItem(LastPermissionMode.KEY) ?? '').text;
  }

  // Keeps mode, by its text, as the mode last picked.
  static remember(mode: string) {
    localStorage.setItem(LastPermissionMode.KEY, mode);
  }
}
