// What the pickers under every chat's text box show (see ModelPicker and EffortPicker): the
// models claude offers and what Claude Code's settings give, where each chat's claude works,
// and what each chat's claude says it works with. claude is asked once for each place a
// chat's claude works, on which host and in which folder (see ask), as it takes a few seconds
// to start there, and again later where it didn't say. Then each chat's claude says what it
// works with as each of the chat's messages starts and after each turn (see TabClaude), so
// the pickers show it as it is, on the local machine as on a host, and a chat that has
// picked neither the model nor the effort level says what Claude Code's settings give there,
// so a change made to them shows from the next message on.
//
// One ClaudeModels keeps them for the whole page, a service that components are handed rather
// than import: renderer.tsx makes it as the page loads and provides it (ClaudeModels.Context),
// and a chat's text box gets what its pickers show with ClaudeModels.useChatModels.
import { useContext, useEffect, useLayoutEffect } from 'react';
import type { ModelOptions, ModelPick, PickSwitch, SettingsInUse } from '@/lib/bridge';
import { ChangeNotifier } from '@/lib/changeNotifier';
import { ServiceContext } from '@/lib/serviceContext';
import { ChatModels } from '../lib/chatModels';

export class ClaudeModels {
  // Hands the one ClaudeModels down from renderer.tsx to every part of the page.
  static readonly Context = ServiceContext.create<ClaudeModels>();

  // What claude said where chats' claudes work, by place (see placeOf): the models it offers,
  // and what Claude Code's settings give there.
  private readonly places = new Map<string, ModelOptions>();
  // The places claude is being asked about, or has said what it offers in (see ask).
  private readonly asked = new Set<string>();
  // Where each chat's claude works, by its tab's ID, as its text box said (see ask).
  private readonly placeOfTab = new Map<number, string>();
  // What each chat's claude last said it works with, by its tab's ID.
  private readonly inUse = new Map<number, SettingsInUse>();
  // The switches that a chat's claude has made with its own commands, in order, by its tab's
  // ID, until the chat's text box has taken them (see takeSwitches).
  private readonly switches = new Map<number, PickSwitch[]>();
  // Whether it follows what chats' claudes say they work with (see ask).
  private following = false;
  private readonly changes = new ChangeNotifier();

  // What the pickers under the text box of the chat of the tab with the ID tabId show, for
  // the model and effort level picked there (pick), where the chat's claude works: in folder,
  // or where the app started when it's left out, on the host with the ID hostId, or the local
  // machine when it's left out. The text box is drawn again each time that changes. The first
  // to ask for a place has claude asked there. When the chat's claude has switched to another
  // model or effort level with one of its own commands, such as /effort max, onSwitch is
  // called with the switch, once, for the text box to take.
  static useChatModels(tabId: number, pick: ModelPick, onSwitch: (switched: PickSwitch) => void, folder?: string, hostId?: number): ChatModels {
    const models = useContext(ClaudeModels.Context);
    if (!models) throw new Error('useChatModels found no ClaudeModels.Context above it (see renderer.tsx).');
    ChangeNotifier.useChanges(models.changes);
    const place = ClaudeModels.placeOf(folder, hostId);
    useEffect(() => models.ask(tabId, place, folder, hostId), [models, tabId, place]);
    const switches = models.switches.get(tabId);
    useLayoutEffect(() => models.takeSwitches(tabId, onSwitch), [models, tabId, switches]);
    return models.chatModels(tabId, place, pick);
  }

  // The place where a chat's claude works, in folder on the host with the ID hostId, each
  // left out as for useChatModels, as a key to keep what claude says there by.
  private static placeOf(folder?: string, hostId?: number) {
    return JSON.stringify([hostId ?? null, folder ?? null]);
  }

  // What the pickers of the chat of the tab with the ID tabId show, which works at place,
  // for pick.
  private chatModels(tabId: number, place: string, pick: ModelPick) {
    const options = this.places.get(place);
    return new ChatModels(pick, options?.choices ?? [], options?.settings, this.inUse.get(tabId));
  }

  // Notes that the claude of the chat of the tab with the ID tabId works at place, in folder
  // on the host with the ID hostId, and asks claude there, once, for the models it offers and
  // what Claude Code's settings give, and follows what each chat's claude says it works with
  // from then on. A place where claude didn't say, as where it isn't installed or the host
  // couldn't be reached, is asked again by the next text box there. A chat's claude that has
  // said what Claude Code's settings give there already is newer than claude's answer.
  private ask(tabId: number, place: string, folder?: string, hostId?: number) {
    this.placeOfTab.set(tabId, place);
    if (!this.following) {
      this.following = true;
      window.claude.onSettings(this.takeInUse);
    }
    if (this.asked.has(place)) return;
    this.asked.add(place);
    void window.claude.settings(folder, hostId).then(({ options }) => {
      if (!options) {
        this.asked.delete(place);
        return;
      }
      this.places.set(place, { settings: this.places.get(place)?.settings ?? options.settings, choices: options.choices });
      this.changes.notify();
    });
  }

  // Keeps what the claude of the chat of the tab with the ID tabId says it works with
  // (inUse). With neither a model nor an effort level picked, that's what Claude Code's
  // settings give where it works, for every chat there.
  private readonly takeInUse = (tabId: number, inUse: SettingsInUse) => {
    this.inUse.set(tabId, inUse);
    if (inUse.switched) this.switches.set(tabId, [...(this.switches.get(tabId) ?? []), inUse.switched]);
    const place = this.placeOfTab.get(tabId);
    if (place !== undefined && inUse.pick.model === undefined && inUse.pick.effort === undefined) {
      this.places.set(place, { settings: inUse.settings, choices: this.places.get(place)?.choices ?? [] });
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
