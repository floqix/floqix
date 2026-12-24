import type { ModelPick } from '@/lib/bridge';

// The model and effort level last picked, in any chat, kept between runs, which a new
// chat starts with (see NextMessagePicks), as it starts in the permission mode last picked
// (see PermissionModePicker). A pick of one leaves the other as it was.
export class LastPick {
  // Where the pick is kept in the page's storage.
  private static readonly KEY = 'model-pick';

  // Neither picked: Claude Code's own settings choose both.
  private static readonly NONE: ModelPick = { model: null, effort: null };

  // What a new chat starts with: the model and effort level last picked, or neither,
  // before anything is picked, or when what's kept isn't a pick.
  static starting(): ModelPick {
    try {
      // What's kept comes in as JSON: its fields are checked below before it's used.
      const kept = JSON.parse(localStorage.getItem(LastPick.KEY) ?? 'null') as Partial<ModelPick> | null;
      return { model: LastPick.nameOrNull(kept?.model), effort: LastPick.nameOrNull(kept?.effort) };
    } catch {
      return LastPick.NONE;
    }
  }

  // Keeps model as the model last picked (null for Default).
  static rememberModel(model: string | null) {
    localStorage.setItem(LastPick.KEY, JSON.stringify({ ...LastPick.starting(), model }));
  }

  // Keeps effort as the effort level last picked.
  static rememberEffort(effort: string | null) {
    localStorage.setItem(LastPick.KEY, JSON.stringify({ ...LastPick.starting(), effort }));
  }

  // A kept name (value), or null for anything else.
  private static nameOrNull(value: unknown) {
    return typeof value === 'string' && value !== '' ? value : null;
  }
}
