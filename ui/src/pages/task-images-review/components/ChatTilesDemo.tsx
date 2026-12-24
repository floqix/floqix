import { useState } from 'react';
import { RemoveButton } from '@/components/claude-input/components/text-box/components/attached-files/components/RemoveButton';
import { ImageFiles } from '../lib/imageFiles';
import type { DemoImage } from '../lib/interfaces/DemoImage';
import { DemoPage } from './demo-page/DemoPage';
import { DescriptionField } from './DescriptionField';
import { ImageDialog } from './ImageDialog';
import { ThumbnailButton } from './ThumbnailButton';

// Option A: the chat's row of 56px tiles, over the description.
export function ChatTilesDemo() {
  const [images, setImages] = useState(() => [ImageFiles.windowSample()]);
  const [opened, setOpened] = useState<DemoImage>();

  return (
    <DemoPage onAdd={(added) => setImages([...images, ...added])}>
      {images.length > 0 && (
        <ul aria-label="Images" className="flex flex-wrap gap-2">
          {images.map((image) => (
            <li key={image.id} className="relative size-14">
              <ThumbnailButton image={image} onOpen={setOpened} />
              <RemoveButton name={image.name} onRemove={() => setImages(images.filter((each) => each !== image))} />
            </li>
          ))}
        </ul>
      )}
      <DescriptionField imageName="the screenshot" />
      <ImageDialog image={opened} onClose={() => setOpened(undefined)} />
    </DemoPage>
  );
}
