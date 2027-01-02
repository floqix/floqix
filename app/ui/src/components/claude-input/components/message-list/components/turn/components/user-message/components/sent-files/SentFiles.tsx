import { Attachments } from '@/components/claude-input/lib/attachments/attachments';
import type { SentFile } from '@/lib/bridge';
import { SentFileCard } from './components/SentFileCard';
import { SentImage } from './components/SentImage';

// The files you sent with a message, in a row above its bubble, ending where the bubble
// does, and in more rows where they don't fit in one, so every file shows however narrow
// the window: 8px apart, each 64px tall, an image as a thumbnail (SentImage), which a click
// opens large, through onOpenImage, with its name and URL, and any other file as a card
// (SentFileCard). Each file is { name, size, path, preview }, where preview is an image's
// URL.
interface SentFilesProps {
  files: SentFile[];
  onOpenImage: (name: string, url: string) => void;
}

export function SentFiles({ files, onOpenImage }: SentFilesProps) {
  return (
    <ul aria-label="Attached files" className="flex flex-wrap items-start justify-end gap-2">
      {files.map((file) =>
        Attachments.isImageFile(file.name) ? (
          <SentImage key={file.path} file={file} onOpenImage={onOpenImage} />
        ) : (
          <SentFileCard key={file.path} file={file} />
        ),
      )}
    </ul>
  );
}
