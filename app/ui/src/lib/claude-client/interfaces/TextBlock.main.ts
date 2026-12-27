import type { ContentBlock } from './ContentBlock.main.ts';

// What Claude wrote, as a block of one of its messages (see ContentBlock), or what you wrote,
// in one sent to it.
export interface TextBlock extends ContentBlock {
  type: 'text';
  text?: string;
}
