import type { ModelPick } from '../../../lib/interfaces/ModelPick.ts';

// A model and effort level picked (see ModelPick) as the page or the app saved it: in the
// page's storage, or with a queued message in a saved conversation. One saved before a pick
// left out what it left to Claude Code's settings has null there instead, and anything kept
// may be anything, so each field is read back only when it's a name.
export class SavedModelPick {
  // The pick that saved holds, with what isn't a name left out.
  static of(saved: unknown): ModelPick {
    if (typeof saved !== 'object' || saved === null) return {};
    // What's kept may be anything, so each field is checked below before it's used.
    const { model, effort } = saved as { model?: unknown; effort?: unknown };
    return { ...(SavedModelPick.isName(model) ? { model } : {}), ...(SavedModelPick.isName(effort) ? { effort } : {}) };
  }

  private static isName(value: unknown): value is string {
    return typeof value === 'string' && value !== '';
  }
}
