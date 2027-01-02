// What the pickers under every chat's text box show (see ModelPicker and EffortPicker): the
// models claude offers and what Claude Code's settings give, where each chat's claude works,
// and what each chat's claude says it works with, as each of the chat's messages starts and
// after each turn (see TabClaude). So the pickers show it as it is, on the local machine as
// on a host. While a chat has no claude to say, as before its first message, or once its
// claude has closed with nothing to do, claude is asked where the chat's next one would work,
// on which host and in which folder, each time you open the chat (see ChatSettingsInUse), so a
// change made to Claude Code's settings there meanwhile shows too.
//
// One ClaudeModels keeps them for the whole page, a service that components are handed rather
// than import: renderer.tsx makes it as the page loads and provides it (ClaudeModels.Context),
// and a chat's text box gets what its pickers show with ClaudeModels.useChatModels.
import { useContext, useEffect, useLayoutEffect } from 'react';
import type { ModelPick, PickSwitch, SettingsInUse } from '@/lib/bridge';
import { ChangeNotifier } from '@/lib/changeNotifier';
import { ServiceContext } from '@/lib/serviceContext';
import { ChatModels } from '../../lib/chatModels';
import type { ChatPlace } from '../../lib/interfaces/ChatPlace';
import { ChatSettingsInUse } from './chatSettingsInUse';
import { KnownModelOptions } from './knownModelOptions';

export class ClaudeModels {
  // Hands the one ClaudeModels down from renderer.tsx to every part of the page.
  static readonly Context = ServiceContext.create<ClaudeModels>();

  private readonly changes = new ChangeNotifier();
  // What claude has said where chats' claudes work.
  private readonly known = new KnownModelOptions(window.claude.settings, this.changes);
  // What each chat's claude says it works with, by its tab's ID.
  private readonly chats = new Map<number, ChatSettingsInUse>();
  // Whether it follows what chats' claudes say they work with (see follow).
  private following = false;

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
    const chat = models.of(tabId);
    const key = KnownModelOptions.keyOf(place);
    useEffect(() => {
      models.follow();
      chat.worksAt(place);
    }, [models, chat, key]);
    // It runs again each time you open the chat, as a chat you leave pauses its effects (see
    // ClaudeInput).
    useEffect(() => {
      if (canSend) chat.ask(place, pick);
    }, [chat, key, canSend, chat.hasClaude(), pick.model, pick.effort]);
    useLayoutEffect(() => chat.takeSwitches(onSwitch), [chat, chat.newSwitches()]);
    const options = models.known.at(place);
    return new ChatModels(pick, {
      choices: options?.choices,
      defaults: options?.settings,
      unpickedEffort: models.known.at(place, pick.model)?.settings.effort,
      effortLocked: options?.effortLocked,
      inUse: chat.inUseFor(place, pick),
    });
  }

  // What the claude of the chat of the tab with the ID tabId says it works with.
  private of(tabId: number) {
    const chat = this.chats.get(tabId) ?? new ChatSettingsInUse(this.known);
    this.chats.set(tabId, chat);
    return chat;
  }

  // Follows what each chat's claude says it works with, from the first chat on.
  private follow() {
    if (this.following) return;
    this.following = true;
    window.claude.onSettings(this.take);
  }

  // Keeps what the claude of the chat of the tab with the ID tabId says it works with (inUse),
  // until that claude has ended, which it hears of with inUse left out.
  private readonly take = (tabId: number, inUse?: SettingsInUse) => {
    this.of(tabId).take(inUse);
    this.changes.notify();
  };
}
