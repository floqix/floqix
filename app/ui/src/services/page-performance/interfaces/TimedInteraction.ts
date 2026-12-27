import type { Interaction } from '../../../lib/interfaces/Interaction.ts';

// An interaction as its slowest event has it, before its time is split into its parts (see
// InteractionParts): its ID, when it happened, whether it was a key or a click, and how long
// until the screen showed it, as in Interaction.
export interface TimedInteraction {
  id: number;
  at: number;
  kind: Interaction['kind'];
  ms: number;
}
