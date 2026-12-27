import type { PermissionMode } from '@/lib/bridge';
import type { PermissionModeTable } from '@/lib/interfaces/PermissionModeTable';

// The permission mode last picked, in any chat, kept between runs, which a new chat starts
// in (see NextMessagePicks), as it starts with the model and effort level last picked (see
// LastPick).
export class LastPermissionMode {
  // Where the mode is kept in the page's storage.
  private static readonly KEY = 'permission-mode';

  // The modes there are, for telling whether what's kept is one: the type has the type check
  // report one that's missing. And Claude Code's own default mode.
  private static readonly MODES: PermissionModeTable<true> = { auto: true, manual: true, acceptEdits: true, dontAsk: true, bypassPermissions: true };
  private static readonly DEFAULT: PermissionMode = 'manual';

  // The mode a new chat starts in: the one last picked, even in an earlier run, or before
  // the first pick, or if what's kept isn't one of ours, the default.
  static starting(): PermissionMode {
    const kept = localStorage.getItem(LastPermissionMode.KEY);
    return kept !== null && LastPermissionMode.isMode(kept) ? kept : LastPermissionMode.DEFAULT;
  }

  // Keeps mode as the mode last picked.
  static remember(mode: PermissionMode) {
    localStorage.setItem(LastPermissionMode.KEY, mode);
  }

  private static isMode(value: string): value is PermissionMode {
    return Object.hasOwn(LastPermissionMode.MODES, value);
  }
}
