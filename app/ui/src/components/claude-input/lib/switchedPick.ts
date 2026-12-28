// Its imports come by their path rather than through @/, and with their extension, so the
// main process, and the test beside this file, which Node runs, can load it.
import type { ModelPick, PickSwitch } from '../../../lib/bridge.ts';

// A model and effort level picked in a chat, once one of claude's own commands, such as
// /effort max, has switched the chat's claude: the text box shows it for the next message, and
// a message queued behind the command goes with it, as one typed after it in a terminal would.
export class SwitchedPick {
  // pick once the switch has been made: with the model and the effort level that it switched
  // to in place of those it switched from. One that's another stays, as you've picked it
  // since you sent the command.
  static of(pick: ModelPick, { id, from, to }: PickSwitch): ModelPick {
    return {
      model: pick.model === from.model ? to.model : pick.model,
      effort: pick.effort === from.effort ? to.effort : pick.effort,
      afterSwitch: id,
    };
  }

  // pick once those of switches, which were made in that order, that it doesn't take in yet
  // have been made (see ModelPick.afterSwitch).
  static afterAll(pick: ModelPick, switches: PickSwitch[]) {
    const last = switches.findIndex((each) => each.id === pick.afterSwitch);
    return switches.slice(last + 1).reduce((picked, each) => SwitchedPick.of(picked, each), pick);
  }
}
