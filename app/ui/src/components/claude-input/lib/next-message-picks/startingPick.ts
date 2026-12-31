import type { ModelPick } from '@/lib/bridge';
import { JsonStorage } from '@/lib/jsonStorage';
import { SavedModelPick } from '@/lib/savedModelPick';

// The model and effort level that a new chat starts with (see NextMessagePicks), kept between
// runs: the model last picked, in any chat, and the effort level set as the default for new
// sessions (see DefaultEffortPicker). Each is left out while it's left to Claude Code's
// settings, and a change of one leaves the other as it was.
export class StartingPick {
  // Where they're kept in the page's storage. The effort level was the one last picked, in any
  // chat, before a default could be set, so the one kept then is the default now.
  private static readonly KEY = 'model-pick';

  // What a new chat starts with: neither before either is set, or when what's kept isn't a pick
  // (see SavedModelPick).
  static kept(): ModelPick {
    return SavedModelPick.of(JsonStorage.read(localStorage, StartingPick.KEY));
  }

  // Keeps model as the model last picked (left out for Default).
  static keepModel(model?: string) {
    JsonStorage.write(localStorage, StartingPick.KEY, { ...StartingPick.kept(), model });
  }

  // Keeps effort as the default effort level, or when it's left out, leaves that to Claude
  // Code's settings.
  static keepEffort(effort?: string) {
    JsonStorage.write(localStorage, StartingPick.KEY, { ...StartingPick.kept(), effort });
  }
}
