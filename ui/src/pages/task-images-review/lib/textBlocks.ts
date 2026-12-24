import { IdSource } from '@/lib/idSource';
import type { DemoImage } from './interfaces/DemoImage';
import type { TextBlock } from './interfaces/TextBlock';

// A description with images in its text, as a list of blocks: text, and images between it.
// There's always text after an image, so there's somewhere to type on.
export class TextBlocks {
  private static readonly ids = new IdSource();

  static text(text: string): TextBlock {
    return { id: TextBlocks.ids.newId(), text };
  }

  static image(image: DemoImage): TextBlock {
    return { id: TextBlocks.ids.newId(), text: '', image };
  }

  // The blocks with images put in the text block whose ID is id, at the cursor (at), which
  // splits its text in two.
  static insert(blocks: TextBlock[], id: number, at: number, images: DemoImage[]): TextBlock[] {
    return blocks.flatMap((block) => {
      if (block.id !== id) return [block];
      const before = { ...block, text: block.text.slice(0, at).trimEnd() };
      const after = TextBlocks.text(block.text.slice(at).trimStart());
      const between = images.flatMap((image, index) => (index === 0 ? [TextBlocks.image(image)] : [TextBlocks.text(''), TextBlocks.image(image)]));
      return [before, ...between, after];
    });
  }

  // The blocks without the image in the block whose ID is id, with the text on either side
  // of it joined.
  static removeImage(blocks: TextBlock[], id: number): TextBlock[] {
    const removed = blocks.findIndex((block) => block.id === id);
    const before = blocks[removed - 1];
    const after = blocks[removed + 1];
    const joined = { ...before, text: [before.text, after.text].filter(Boolean).join('\n') };
    return [...blocks.slice(0, removed - 1), joined, ...blocks.slice(removed + 2)];
  }
}
