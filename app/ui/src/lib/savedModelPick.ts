import type { ModelPick } from './interfaces/ModelPick.ts';

// A model and effort level picked (see ModelPick) as the page or the app saves it: in the
// page's storage, with a queued message in a saved conversation, or with a claude at work on a
// host (see HostClaudeRecord). A file has null for what the pick leaves to Claude Code's
// settings (withNulls), and so does what the page's storage kept before a pick left it out.
// Anything kept may be anything, so each field is read back only when it's a name (of).
export class SavedModelPick {
  // The pick that saved holds, with what isn't a name left out.
  static of(saved: unknown): ModelPick {
    if (typeof saved !== 'object' || saved === null) return {};
    // What's kept may be anything, so each field is checked below before it's used.
    const { model, effort, afterSwitch } = saved as { model?: unknown; effort?: unknown; afterSwitch?: unknown };
    return {
      ...(SavedModelPick.isName(model) ? { model } : {}),
      ...(SavedModelPick.isName(effort) ? { effort } : {}),
      ...(SavedModelPick.isName(afterSwitch) ? { afterSwitch } : {}),
    };
  }

  // What a file holds of pick: the same, with null for what it leaves to Claude Code's
  // settings, as 1.8.0 wrote it. Go back (see RecentVersions) has 1.8.0 open the files this
  // version wrote, and it refuses to send a queued message whose pick leaves out either. The
  // switch that it takes in is left out, as the app remembers none once it has quit.
  static withNulls(pick: ModelPick) {
    return { model: pick.model ?? null, effort: pick.effort ?? null };
  }

  private static isName(value: unknown): value is string {
    return typeof value === 'string' && value !== '';
  }
}
