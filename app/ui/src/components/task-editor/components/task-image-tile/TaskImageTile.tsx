import { useRef, useState } from 'react';
import { RemoveButton } from '@/components/common/RemoveButton';
import type { TaskImage } from '@/lib/bridge';
import { ImagePreview } from '@/lib/imagePreview';
import { ImageDialog } from './components/ImageDialog';

// An image you added to a task (image), as a tile like those of the images attached in a
// chat (ImageTile, under the text box): a 56px square thumbnail, cropped to fill the
// square, with 10px corners, a faint border, and a button in its corner that removes it
// from the task (onRemove). As a task's images are looked at long after they're added, a
// click on it, unlike the chat's, shows the whole image larger, in a dialog (ImageDialog).
interface TaskImageTileProps {
  image: TaskImage;
  onRemove: (image: TaskImage) => void;
}

export function TaskImageTile({ image, onRemove }: TaskImageTileProps) {
  const [open, setOpen] = useState(false);
  const tileRef = useRef<HTMLButtonElement>(null);
  const url = ImagePreview.useImagePreview(image.path);

  function handleClick() {
    setOpen(true);
  }

  function handleRemove() {
    onRemove(image);
  }

  return (
    <li className="relative size-14 shrink-0">
      <button
        ref={tileRef}
        type="button"
        aria-label={`Open ${image.name}`}
        title={image.name}
        disabled={!url}
        onClick={handleClick}
        className="block size-full cursor-zoom-in overflow-hidden rounded-lg border border-border bg-interactive-hover outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-default"
      >
        {url && <img src={url} alt="" className="block size-full object-cover" />}
      </button>
      <RemoveButton name={image.name} onRemove={handleRemove} />
      {url && <ImageDialog open={open} name={image.name} src={url} returnFocusTo={tileRef} onOpenChange={setOpen} />}
    </li>
  );
}
