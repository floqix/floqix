import type { SentFile } from '@/lib/bridge';
import { ImagePreview } from '@/lib/imagePreview';
import { SentFileCard } from './SentFileCard';

// An image you sent with a message (file), as a thumbnail 64px tall, between 64px and
// 128px wide, cropped to fill, with 8px corners and a faint border: an empty square while
// it's being read, and a card, as any other file is, when there's nothing left to show it
// from (see ImagePreview). A click on the thumbnail opens the image large, through
// onOpenImage. Keyboard focus shows a 2px grey outline 2px out.
interface SentImageProps {
  file: SentFile;
  onOpenImage: (name: string, url: string) => void;
}

export function SentImage({ file, onOpenImage }: SentImageProps) {
  const { url, missing } = ImagePreview.useImagePreview(file);

  if (missing) return <SentFileCard file={file} />;
  return (
    <li title={file.name}>
      {url ? (
        <button
          type="button"
          aria-label={`Open ${file.name}`}
          onClick={() => onOpenImage(file.name, url)}
          className="block cursor-zoom-in rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <img
            src={url}
            alt=""
            className="block h-16 w-auto max-w-32 min-w-16 rounded-md border border-border bg-background object-cover"
          />
        </button>
      ) : (
        <span className="block size-16 rounded-md border border-border bg-background" />
      )}
    </li>
  );
}
