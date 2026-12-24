import { useRef, useState } from 'react';
import { RemoveButton } from '@/components/claude-input/components/text-box/components/attached-files/components/RemoveButton';
import { ImageFiles } from '../../lib/imageFiles';
import type { DemoImage } from '../../lib/interfaces/DemoImage';
import { TextBlocks } from '../../lib/textBlocks';
import { DemoPage } from '../demo-page/DemoPage';
import { ImageDialog } from '../ImageDialog';
import { ThumbnailButton } from '../ThumbnailButton';
import { TextBlockField } from './components/TextBlockField';

// Option C: each image in the description itself, at the cursor, with the text going on
// under it.
export function ImagesInTextDemo() {
  const [blocks, setBlocks] = useState(() => [
    TextBlocks.text('The permission prompt is easy to miss when several sessions are open. Make the waiting session stand out in the sidebar here:'),
    TextBlocks.image(ImageFiles.windowSample()),
    TextBlocks.text('Done when I can tell which session needs me without opening it.'),
  ]);
  const [opened, setOpened] = useState<DemoImage>();
  // Where the cursor last was: at the end of the text, until you click into it.
  const cursor = useRef<{ id: number; at: number }>(undefined);

  // The text under the images last added, which the cursor goes on to.
  const [typeOnIn, setTypeOnIn] = useState<number>();

  function handleAdd(images: DemoImage[]) {
    const last = blocks[blocks.length - 1];
    const at = blocks.some((block) => block.id === cursor.current?.id) ? cursor.current : undefined;
    const into = at?.id ?? last.id;
    const next = TextBlocks.insert(blocks, into, at?.at ?? last.text.length, images);
    setBlocks(next);
    setTypeOnIn(next[next.findIndex((block) => block.id === into) + 2 * images.length].id);
    cursor.current = undefined;
  }

  function handleType(id: number, text: string) {
    setBlocks(blocks.map((block) => (block.id === id ? { ...block, text } : block)));
  }

  function handleCursor(id: number, at: number) {
    cursor.current = { id, at };
  }

  return (
    <DemoPage onAdd={handleAdd}>
      <div className="flex min-h-[6lh] flex-col gap-3">
        {blocks.map((block) =>
          block.image ? (
            <div key={block.id} className="relative w-fit max-w-full">
              <ThumbnailButton image={block.image} whole onOpen={setOpened} />
              <RemoveButton name={block.image.name} onRemove={() => setBlocks(TextBlocks.removeImage(blocks, block.id))} />
            </div>
          ) : (
            <TextBlockField key={block.id} block={block} startsHere={block.id === typeOnIn} onType={handleType} onCursor={handleCursor} />
          ),
        )}
      </div>
      <ImageDialog image={opened} onClose={() => setOpened(undefined)} />
    </DemoPage>
  );
}
