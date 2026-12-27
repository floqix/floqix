import type { ContentBlock } from './ContentBlock.main.ts';

// An image inside a message, as claude takes it on its stdin (see ContentBlock): its type and
// its bytes in base64.
export interface ImageBlock extends ContentBlock {
  type: 'image';
  source: { type: 'base64'; media_type: string; data: string };
}
