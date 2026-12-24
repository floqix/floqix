import { useState } from 'react';
import { RemoveButton } from '@/components/claude-input/components/text-box/components/attached-files/components/RemoveButton';
import { ImageFiles } from '../lib/imageFiles';
import type { DemoImage } from '../lib/interfaces/DemoImage';
import { DemoPage } from './demo-page/DemoPage';
import { DescriptionField } from './DescriptionField';
import { ImageDialog } from './ImageDialog';
import { ThumbnailButton } from './ThumbnailButton';

// Option B: larger thumbnails under the description, each with the number to call it by in
// the text.
export function ImagesSectionDemo() {
  const [images, setImages] = useState(() => [ImageFiles.windowSample()]);
  const [opened, setOpened] = useState<DemoImage>();

  return (
    <DemoPage onAdd={(added) => setImages([...images, ...added])}>
      <DescriptionField imageName="Image 1" />
      {images.length > 0 && (
        <ul aria-label="Images" className="grid grid-cols-[repeat(auto-fill,minmax(136px,1fr))] gap-3">
          {images.map((image, index) => (
            <li key={image.id} className="relative flex min-w-0 flex-col gap-1">
              <div className="aspect-[4/3] min-h-0">
                <ThumbnailButton image={image} onOpen={setOpened} />
              </div>
              <span title={image.name} className="truncate text-small text-muted-foreground">
                Image {index + 1}
              </span>
              <RemoveButton name={`Image ${index + 1}`} onRemove={() => setImages(images.filter((each) => each !== image))} />
            </li>
          ))}
        </ul>
      )}
      <ImageDialog image={opened} onClose={() => setOpened(undefined)} />
    </DemoPage>
  );
}
