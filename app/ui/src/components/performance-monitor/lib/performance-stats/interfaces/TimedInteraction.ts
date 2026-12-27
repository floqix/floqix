// A key press or a click, as pagePerformance.ts measures it (Interaction there): whether
// it was a key or a click (kind, as Interaction has it), and its time in all, its input
// delay, its processing duration and its presentation delay, in ms.
export interface TimedInteraction {
  kind: string;
  ms: number;
  inputDelay: number;
  processingDuration: number;
  presentationDelay: number;
}
