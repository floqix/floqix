import type { ModelPick } from './ModelPick.ts';

// A switch of the model or effort level that one of claude's own commands, such as
// /effort max, has made in a chat, with an ID of its own (id): from the pick that the chat's
// claude worked with until then, which the command went with (from), to the one that it works
// with since (to).
export interface PickSwitch {
  id: string;
  from: ModelPick;
  to: ModelPick;
}
