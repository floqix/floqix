import type { ContentBlock } from './ContentBlock.main.ts';

// The summary of Claude's thinking, as a block of one of its messages (see ContentBlock).
export interface ThinkingBlock extends ContentBlock {
  type: 'thinking';
  thinking?: string;
}
