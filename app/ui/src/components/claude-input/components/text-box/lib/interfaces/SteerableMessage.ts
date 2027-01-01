import type { SentFile } from '../../../../../../lib/bridge.ts';

// What RunningTurn needs of a message to steer it: its ID, its text and its files.
export interface SteerableMessage {
  id: string;
  text: string;
  files: SentFile[];
}
