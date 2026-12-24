import type { DemoImage } from '../lib/interfaces/DemoImage';

// An image's thumbnail, which opens it larger (onOpen): cropped to fill what it's in, or
// whole, up to 320px tall, for one in the text.
interface ThumbnailButtonProps {
  image: DemoImage;
  whole?: boolean;
  onOpen: (image: DemoImage) => void;
}

export function ThumbnailButton({ image, whole = false, onOpen }: ThumbnailButtonProps) {
  function handleClick() {
    onOpen(image);
  }

  return (
    <button
      type="button"
      aria-label={`Open ${image.name}`}
      title={image.name}
      onClick={handleClick}
      className={`block cursor-zoom-in overflow-hidden rounded-lg border border-border bg-interactive-hover outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${whole ? 'max-w-full' : 'size-full'}`}
    >
      <img src={image.src} alt="" className={whole ? 'block max-h-80 max-w-full' : 'block size-full object-cover'} />
    </button>
  );
}
