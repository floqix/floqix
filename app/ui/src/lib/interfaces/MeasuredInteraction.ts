// A key press or a click (an interaction) as its slowest event has it, before its time is
// split into its parts (see InteractionParts and Interaction): its ID (id), when it happened
// (at, a performance.now() time), whether it was a key or a click (kind, 'key' or 'click'), and how long until the
// screen showed what it did (ms).
export interface MeasuredInteraction {
  id: number;
  at: number;
  kind: string;
  ms: number;
}
