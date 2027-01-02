import { useRef, useState } from 'react';
import { ImageTile } from '@/components/common/ImageTile';
import { RemoveButton } from '@/components/common/RemoveButton';
import { ImageDialog } from '@/components/common/dialog/ImageDialog';
import type { TaskImage } from '@/lib/bridge';
import { ImagePreview } from '@/lib/imagePreview';

// An image you added to a task (image), as a tile like those of the images attached in a chat
// (ImageTile), which a click opens large, in a dialog (ImageDialog), with a button in its corner
// that removes it from the task (onRemove).
interface TaskImageTileProps {
  image: TaskImage;
  onRemove: (image: TaskImage) => void;
}

export function TaskImageTile({ image, onRemove }: TaskImageTileProps) {
  const [open, setOpen] = useState(false);
  const tileRef = useRef<HTMLButtonElement>(null);
  const { url } = ImagePreview.useImagePreview(image);

  function handleOpen() {
    setOpen(true);
  }

  function handleRemove() {
    onRemove(image);
  }

  return (
    <ImageTile ref={tileRef} name={image.name} src={url} onOpen={handleOpen}>
      <RemoveButton name={image.name} onRemove={handleRemove} />
      {url && <ImageDialog open={open} name={image.name} src={url} returnFocusTo={tileRef} onOpenChange={setOpen} />}
    </ImageTile>
  );
}
