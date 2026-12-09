import type { SentFile } from '../../../../../../../lib/bridge.ts';

// What steerMessage needs of a message: its ID, its text and its files.
export interface SteerableMessage {
  id: string;
  text: string;
  files: SentFile[];
}
