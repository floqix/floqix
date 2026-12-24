import { Attachments } from '@/components/claude-input/lib/attachments/attachments';
import type { SentFile } from '@/lib/bridge';
import { SentFileCard } from './components/SentFileCard';
import { SentImage } from './components/SentImage';

// The files you sent with a message, in a row above its bubble, ending where the bubble
// does: 8px apart, each 64px tall, an image as a thumbnail (SentImage) and any other file
// as a card (SentFileCard). Each file is { name, size, path, preview }, where preview is an
// image's thumbnail.
interface SentFilesProps {
  files: SentFile[];
}

export function SentFiles({ files }: SentFilesProps) {
  return (
    <ul aria-label="Attached files" className="flex w-max items-start gap-2">
      {files.map((file) => (Attachments.isImageFile(file.name) ? <SentImage key={file.path} file={file} /> : <SentFileCard key={file.path} file={file} />))}
    </ul>
  );
}
