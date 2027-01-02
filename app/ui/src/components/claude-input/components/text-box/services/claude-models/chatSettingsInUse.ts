// Its imports come by their path rather than through @/, and with their extension, so the tests
// beside this file, which Node runs, can load it.
import type { ModelOptions, ModelPick, PickSwitch, SettingsInUse } from '../../../../../../lib/bridge.ts';
import { ChatModels } from '../../lib/chatModels.ts';
import type { ChatPlace } from '../../lib/interfaces/ChatPlace.ts';
import type { KnownModelOptions } from './knownModelOptions.ts';

// What the claude of one chat says it works with, as each of the chat's messages starts and after
// each turn (see TabClaude), for the pickers under the chat's text box (see ClaudeModels). What they
// need to know besides, it has claude asked where the chat's claude works (see ask), and finds among
// what claude has said there (known).
export class ChatSettingsInUse {
  private readonly known: KnownModelOptions;
  // Where the chat's claude works, as the chat's text box last said.
  private place?: ChatPlace;
  // What the chat's claude last said it works with, while the chat has one.
  private inUse?: SettingsInUse;
  // The switches that the chat's claude has made with its own commands, in order, until the
  // chat's text box has taken them (see takeSwitches).
  private switches?: PickSwitch[];

  constructor(known: KnownModelOptions) {
    this.known = known;
  }

  // Whether pick leaves the effort level of the model picked to Claude Code's settings.
  private static leavesLevel(pick: ModelPick) {
    return pick.model !== undefined && pick.effort === undefined;
  }

  // Whether a chat's claude works with another model, with none picked (inUse), than claude
  // answered there that Claude Code's settings give (answer), as when they've changed since
  // claude was asked, or the chat's claude started.
  private static saysOtherwise({ pick, settings }: SettingsInUse, answer: ModelOptions) {
    return pick.model === undefined && settings.model !== answer.settings.model;
  }

  // Whether the chat has a claude, which has said what it works with.
  hasClaude() {
    return this.inUse !== undefined;
  }

  // The switches that the chat's claude has made with its own commands since the chat's text box
  // last took one, or undefined when there are none. It's the same list until it makes another, so
  // an effect can depend on it.
  newSwitches() {
    return this.switches;
  }

  // Notes where the chat's claude works (place).
  worksAt(place: ChatPlace) {
    this.place = place;
  }

  // Keeps what the chat's claude says it works with (inUse), until that claude has ended, which
  // it hears of with inUse left out. With nothing picked, that's what claude would answer where it
  // works, so it stands in for the answer there.
  take(inUse?: SettingsInUse) {
    this.inUse = inUse;
    if (!inUse) return;
    if (inUse.switched) this.switches = [...(this.switches ?? []), inUse.switched];
    if (this.place && inUse.pick.model === undefined && inUse.pick.effort === undefined) this.known.standIn(this.place, inUse.settings);
  }

  // Hands onSwitch each switch that the chat's claude has made with one of its own commands since
  // the chat's text box last took one.
  takeSwitches(onSwitch: (switched: PickSwitch) => void) {
    const switches = this.switches ?? [];
    this.switches = undefined;
    for (const each of switches) onSwitch(each);
  }

  // Asks claude what the chat's pickers need to know of where its claude works (place): which
  // models it offers and what Claude Code's settings give, unless the chat's own claude says what
  // it works with and that's in line with what claude last answered there; and for a model picked
  // (pick), the effort level it works at with none picked, which the settings may leave to claude
  // and which differs from one model to another: while none is picked, unless the chat's own claude
  // says that, and otherwise once, for the effort menu to say what a new session with the model
  // starts at (see DefaultEffortPicker).
  ask(place: ChatPlace, pick: ModelPick) {
    const answer = this.known.answeredAt(place);
    if (!this.inUse || !answer || ChatSettingsInUse.saysOtherwise(this.inUse, answer)) this.known.ask(place);
    const isLevelKnown = ChatSettingsInUse.leavesLevel(pick) ? ChatModels.isFor(pick, this.inUse) : this.known.answeredAt(place, pick.model) !== undefined;
    if (pick.model !== undefined && !isLevelKnown) this.known.ask(place, pick.model);
  }

  // What the chat's claude last said it works with, while the chat has one, or, for a model picked
  // since, with no effort level (pick), what claude said it works with then where the chat's claude
  // works (place), once it has (see ask).
  inUseFor(place: ChatPlace, pick: ModelPick) {
    if (!ChatSettingsInUse.leavesLevel(pick) || ChatModels.isFor(pick, this.inUse)) return this.inUse;
    const said = this.known.at(place, pick.model);
    return said ? { settings: said.settings, pick } : this.inUse;
  }
}
