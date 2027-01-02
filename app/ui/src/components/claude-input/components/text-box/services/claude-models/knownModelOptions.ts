// Its imports come by their path rather than through @/, and with their extension, so the tests
// beside this file, which Node runs, can load it.
import type { ClaudeBridge, ClaudeSettings, ModelOptions } from '../../../../../../lib/bridge.ts';
import type { ChangeNotifier } from '../../../../../../lib/changeNotifier.ts';
import type { ChatPlace } from '../../lib/interfaces/ChatPlace.ts';

// What claude has said where chats' claudes work, by the place, and by the model picked when it was
// asked about one: the models it offers, and what it works with there (see ModelOptions). It's kept
// for the page's life, so a chat's pickers show it at once, while claude is asked again. It asks
// claude through askClaude, and tells changes of each answer.
export class KnownModelOptions {
  private readonly askClaude: ClaudeBridge['settings'];
  private readonly changes: ChangeNotifier;
  // What claude last answered, by where it was asked, and about which model (see keyOf).
  private readonly answers = new Map<string, ModelOptions>();
  // The keys of what claude is being asked now.
  private readonly asking = new Set<string>();
  // What stands in for claude's answer at a place until there is one (see standIn), by its key.
  private readonly standIns = new Map<string, ModelOptions>();

  constructor(askClaude: ClaudeBridge['settings'], changes: ChangeNotifier) {
    this.askClaude = askClaude;
    this.changes = changes;
  }

  // The host and the folder of a place, and the model picked when claude is asked about one
  // (model), as a key to keep what claude says by.
  static keyOf({ folder, hostId }: ChatPlace, model?: string) {
    return JSON.stringify([hostId ?? null, folder ?? null, model ?? null]);
  }

  // What claude said at a place, with model picked when it's given, or undefined until it has.
  // A fork's worktree starts with the files of the folder it was forked from, the project's
  // settings for Claude Code among them, so what claude said there stands until it has said in
  // the worktree.
  at({ folder, hostId, forkedFrom }: ChatPlace, model?: string) {
    const said = this.saidAt(KnownModelOptions.keyOf({ folder, hostId }, model));
    return said || forkedFrom === undefined ? said : this.saidAt(KnownModelOptions.keyOf({ folder: forkedFrom, hostId }, model));
  }

  // What claude itself last answered at a place, with model picked when it's given, or undefined
  // until it has, whatever stands in for it there.
  answeredAt(place: ChatPlace, model?: string) {
    return this.answers.get(KnownModelOptions.keyOf(place, model));
  }

  // Asks claude at a place, with model picked when it's given, unless it's being asked that
  // already. When claude doesn't say, as where it isn't installed, what it answered before
  // stands, if it has.
  ask({ folder, hostId }: ChatPlace, model?: string) {
    const key = KnownModelOptions.keyOf({ folder, hostId }, model);
    if (this.asking.has(key)) return;
    this.asking.add(key);
    void this.askClaude(folder, hostId, model).then(({ options }) => {
      this.asking.delete(key);
      if (!options) return;
      this.answers.set(key, options);
      this.changes.notify();
    });
  }

  // Has what the claude of a chat with neither a model nor an effort level picked says it works
  // with (settings) stand in for claude's answer at the place it works until there is one, as
  // where claude can't be asked.
  standIn(place: ChatPlace, settings: ClaudeSettings) {
    this.standIns.set(KnownModelOptions.keyOf(place), { settings, effortLocked: false, choices: [] });
  }

  private saidAt(key: string) {
    return this.answers.get(key) ?? this.standIns.get(key);
  }
}
