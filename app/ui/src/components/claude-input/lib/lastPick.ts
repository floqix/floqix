import type { ModelPick } from '@/lib/bridge';
import { JsonStorage } from '@/lib/jsonStorage';

// The model and effort level last picked, in any chat, kept between runs, which a new
// chat starts with (see NextMessagePicks), as it starts in the permission mode last picked
// (see LastPermissionMode). A pick of one leaves the other as it was.
export class LastPick {
  // Where the pick is kept in the page's storage.
  private static readonly KEY = 'model-pick';

  // What a new chat starts with: the model and effort level last picked, or neither, as
  // Claude Code's own settings choose both, before anything is picked, or when what's kept
  // isn't a pick.
  static starting(): ModelPick {
    // What's kept may be anything, so its fields are checked before they're used.
    const kept = JsonStorage.read(localStorage, LastPick.KEY) as Partial<ModelPick> | undefined;
    return { model: LastPick.nameOrNull(kept?.model), effort: LastPick.nameOrNull(kept?.effort) };
  }

  // Keeps model as the model last picked (null for Default).
  static rememberModel(model: string | null) {
    JsonStorage.write(localStorage, LastPick.KEY, { ...LastPick.starting(), model });
  }

  // Keeps effort as the effort level last picked.
  static rememberEffort(effort: string | null) {
    JsonStorage.write(localStorage, LastPick.KEY, { ...LastPick.starting(), effort });
  }

  // A kept name (value), or null for anything else.
  private static nameOrNull(value: unknown) {
    return typeof value === 'string' && value !== '' ? value : null;
  }
}
