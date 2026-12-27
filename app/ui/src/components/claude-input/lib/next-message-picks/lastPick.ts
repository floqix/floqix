import type { ModelPick } from '@/lib/bridge';
import { JsonStorage } from '@/lib/jsonStorage';
import { SavedModelPick } from '@/lib/savedModelPick';

// The model and effort level last picked, in any chat, kept between runs, which a new
// chat starts with (see NextMessagePicks), as it starts in the permission mode last picked
// (see LastPermissionMode). A pick of one leaves the other as it was.
export class LastPick {
  // Where the pick is kept in the page's storage.
  private static readonly KEY = 'model-pick';

  // What a new chat starts with: the model and effort level last picked, or neither, as
  // Claude Code's own settings choose both, before anything is picked, or when what's kept
  // isn't a pick (see SavedModelPick).
  static starting(): ModelPick {
    return SavedModelPick.of(JsonStorage.read(localStorage, LastPick.KEY));
  }

  // Keeps model as the model last picked (left out for Default).
  static rememberModel(model?: string) {
    const { effort } = LastPick.starting();
    JsonStorage.write(localStorage, LastPick.KEY, { ...(model ? { model } : {}), ...(effort ? { effort } : {}) });
  }

  // Keeps effort as the effort level last picked.
  static rememberEffort(effort: string) {
    JsonStorage.write(localStorage, LastPick.KEY, { ...LastPick.starting(), effort });
  }
}
