import type { SentFile } from '@/lib/bridge';
import { ImagePreview } from '@/lib/imagePreview';
import { SentFileCard } from './SentFileCard';

// An image you sent with a message (file), as a thumbnail 64px tall, between 64px and
// 128px wide, cropped to fill, with 8px corners and a faint border: an empty square while
// it's being read, and a card, as any other file is, when there's nothing left to show it
// from (see ImagePreview).
interface SentImageProps {
  file: SentFile;
}

export function SentImage({ file }: SentImageProps) {
  const url = ImagePreview.useImagePreview(file.path, file.preview);

  if (url === null) return <SentFileCard file={file} />;
  return (
    <li title={file.name}>
      {url ? (
        <img
          src={url}
          alt={file.name}
          className="block h-16 w-auto max-w-32 min-w-16 rounded-md border border-border bg-background object-cover"
        />
      ) : (
        <span className="block size-16 rounded-md border border-border bg-background" />
      )}
    </li>
  );
}
