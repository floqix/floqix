// What the pickers under every chat's text box show (see ModelPicker and EffortPicker): the
// models claude offers and what Claude Code's settings give, where each chat's claude works,
// and what each chat's claude says it works with, as each of the chat's messages starts and
// after each turn (see TabClaude). So the pickers show it as it is, on the local machine as
// on a host. While a chat has no claude to say, as before its first message, or once its
// claude has closed with nothing to do, claude is asked where the chat's next one would work,
// on which host and in which folder, each time you open the chat (see ask), so a change made
// to Claude Code's settings there meanwhile shows too.
//
// One ClaudeModels keeps them for the whole page, a service that components are handed rather
// than import: renderer.tsx makes it as the page loads and provides it (ClaudeModels.Context),
// and a chat's text box gets what its pickers show with ClaudeModels.useChatModels.
import { useContext, useEffect, useLayoutEffect } from 'react';
import type { ModelOptions, ModelPick, PickSwitch, SettingsInUse } from '@/lib/bridge';
import { ChangeNotifier } from '@/lib/changeNotifier';
import { ServiceContext } from '@/lib/serviceContext';
import { ChatModels } from '../lib/chatModels';
import type { ChatPlace } from '../lib/interfaces/ChatPlace';

export class ClaudeModels {
  // Hands the one ClaudeModels down from renderer.tsx to every part of the page.
  static readonly Context = ServiceContext.create<ClaudeModels>();

  // What claude last answered where chats' claudes work, by the place, and by the model picked
  // when it was asked about one (see keyOf and askAt): the models it offers, and what it works
  // with there.
  private readonly answers = new Map<string, ModelOptions>();
  // The keys of what claude is being asked now.
  private readonly asking = new Set<string>();
  // What the claude of a chat with neither a model nor an effort level picked last said it
  // works with, by the place it works, which stands in for claude's answer there until there
  // is one, as where claude can't be asked (see saidAt).
  private readonly standIns = new Map<string, ModelOptions>();
  // Where each chat's claude works, by its tab's ID, as its text box said (see follow).
  private readonly placeOfTab = new Map<number, string>();
  // What each chat's claude last said it works with, by its tab's ID, while the chat has one.
  private readonly inUse = new Map<number, SettingsInUse>();
  // The switches that a chat's claude has made with its own commands, in order, by its tab's
  // ID, until the chat's text box has taken them (see takeSwitches).
  private readonly switches = new Map<number, PickSwitch[]>();
  // Whether it follows what chats' claudes say they work with (see follow).
  private following = false;
  private readonly changes = new ChangeNotifier();

  // What the pickers under the text box of the chat of the tab with the ID tabId show, for
  // the model and effort level picked there (pick), where the chat's claude works (place). The
  // text box is drawn again each time that changes. canSend says whether the chat can send, as
  // it can't while its session's host is offline, where nothing can be asked: claude there is
  // asked once it's back. When the chat's claude has switched to another model or effort level
  // with one of its own commands, such as /effort max, onSwitch is called with the switch,
  // once, for the text box to take.
  static useChatModels(tabId: number, place: ChatPlace, canSend: boolean, pick: ModelPick, onSwitch: (switched: PickSwitch) => void): ChatModels {
    const models = useContext(ClaudeModels.Context);
    if (!models) throw new Error('useChatModels found no ClaudeModels.Context above it (see renderer.tsx).');
    ChangeNotifier.useChanges(models.changes);
    const key = ClaudeModels.keyOf(place);
    const hasClaude = models.inUse.has(tabId);
    useEffect(() => models.follow(tabId, key), [models, tabId, key]);
    // It runs again each time you open the chat, as a chat you leave pauses its effects (see
    // ClaudeInput).
    useEffect(() => {
      if (canSend) models.ask(tabId, place, pick);
    }, [models, tabId, key, canSend, hasClaude, pick.model, pick.effort]);
    const switches = models.switches.get(tabId);
    useLayoutEffect(() => models.takeSwitches(tabId, onSwitch), [models, tabId, switches]);
    const options = models.optionsAt(place);
    return new ChatModels(pick, {
      choices: options?.choices,
      defaults: options?.settings,
      unpickedEffort: models.optionsAt(place, pick.model)?.settings.effort,
      effortLocked: options?.effortLocked,
      inUse: models.inUseFor(tabId, place, pick),
    });
  }

  // The host and the folder of a place, and the model picked when claude is asked about one
  // (model), as a key to keep what claude says by.
  private static keyOf({ folder, hostId }: ChatPlace, model?: string) {
    return JSON.stringify([hostId ?? null, folder ?? null, model ?? null]);
  }

  // Whether pick leaves the effort level of the model picked to Claude Code's settings.
  private static leavesLevel(pick: ModelPick) {
    return pick.model !== undefined && pick.effort === undefined;
  }

  // Follows what each chat's claude says it works with, from the first chat on, and notes that
  // the claude of the chat of the tab with the ID tabId works at the place with the key key.
  private follow(tabId: number, key: string) {
    this.placeOfTab.set(tabId, key);
    if (this.following) return;
    this.following = true;
    window.claude.onSettings(this.takeInUse);
  }

  // Asks claude what the pickers of the chat of the tab with the ID tabId need to know of where
  // its claude works (place): which models it offers and what Claude Code's settings give,
  // unless the chat's own claude says what it works with and that's in line with what claude
  // last answered there; and for a model picked (pick), the effort level it works at with none
  // picked, which the settings may leave to claude and which differs from one model to
  // another: while none is picked, unless the chat's own claude says that, and otherwise once,
  // for the effort menu to say what a new session with the model starts at (see
  // DefaultEffortPicker).
  private ask(tabId: number, place: ChatPlace, pick: ModelPick) {
    const inUse = this.inUse.get(tabId);
    const answer = this.answers.get(ClaudeModels.keyOf(place));
    if (!inUse || !answer || ClaudeModels.saysOtherwise(inUse, answer)) this.askAt(place);
    const isLevelKnown = ClaudeModels.leavesLevel(pick) ? ChatModels.isFor(pick, inUse) : this.answers.has(ClaudeModels.keyOf(place, pick.model));
    if (pick.model !== undefined && !isLevelKnown) this.askAt(place, pick.model);
  }

  // Whether a chat's claude works with another model, with none picked (inUse), than claude
  // answered there that Claude Code's settings give (answer), as when they've changed since
  // claude was asked, or the chat's claude started.
  private static saysOtherwise({ pick, settings }: SettingsInUse, answer: ModelOptions) {
    return pick.model === undefined && settings.model !== answer.settings.model;
  }

  // Asks claude at a place, with model picked when it's given, unless it's being asked that
  // already. When claude doesn't say, as where it isn't installed, what it answered before
  // stands, if it has.
  private askAt({ folder, hostId }: ChatPlace, model?: string) {
    const key = ClaudeModels.keyOf({ folder, hostId }, model);
    if (this.asking.has(key)) return;
    this.asking.add(key);
    void window.claude.settings(folder, hostId, model).then(({ options }) => {
      this.asking.delete(key);
      if (!options) return;
      this.answers.set(key, options);
      this.changes.notify();
    });
  }

  // What claude said at a place, with model picked when it's given, or undefined until it has.
  // A fork's worktree starts with the files of the folder it was forked from, the project's
  // settings for Claude Code among them, so what claude said there stands until it has said in
  // the worktree.
  private optionsAt({ folder, hostId, forkedFrom }: ChatPlace, model?: string) {
    const said = this.saidAt(ClaudeModels.keyOf({ folder, hostId }, model));
    return said || forkedFrom === undefined ? said : this.saidAt(ClaudeModels.keyOf({ folder: forkedFrom, hostId }, model));
  }

  private saidAt(key: string) {
    return this.answers.get(key) ?? this.standIns.get(key);
  }

  // What the claude of the chat of the tab with the ID tabId last said it works with, while the
  // chat has one, or, for a model picked since, with no effort level (pick), what claude said it
  // works with then where the chat's claude works (place), once it has (see ask).
  private inUseFor(tabId: number, place: ChatPlace, pick: ModelPick) {
    const inUse = this.inUse.get(tabId);
    if (!ClaudeModels.leavesLevel(pick) || ChatModels.isFor(pick, inUse)) return inUse;
    const answer = this.optionsAt(place, pick.model);
    return answer ? { settings: answer.settings, pick } : inUse;
  }

  // Keeps what the claude of the chat of the tab with the ID tabId says it works with (inUse),
  // until that claude has ended, which it hears of with inUse left out.
  private readonly takeInUse = (tabId: number, inUse?: SettingsInUse) => {
    if (inUse) this.inUse.set(tabId, inUse);
    else this.inUse.delete(tabId);
    if (inUse?.switched) this.switches.set(tabId, [...(this.switches.get(tabId) ?? []), inUse.switched]);
    const key = this.placeOfTab.get(tabId);
    if (key !== undefined && inUse && inUse.pick.model === undefined && inUse.pick.effort === undefined) {
      this.standIns.set(key, { settings: inUse.settings, effortLocked: false, choices: [] });
    }
    this.changes.notify();
  };

  // Hands onSwitch each switch that the claude of the chat of the tab with the ID tabId has
  // made with one of its own commands since the chat's text box last took one.
  private takeSwitches(tabId: number, onSwitch: (switched: PickSwitch) => void) {
    const switches = this.switches.get(tabId) ?? [];
    this.switches.delete(tabId);
    for (const each of switches) onSwitch(each);
  }
}
