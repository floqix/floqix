import { Attachments } from '@/components/claude-input/lib/attachments/attachments';
import type { SentFile } from '@/lib/bridge';

// A file you sent with a message (file) that isn't shown as an image: a 128px card, 64px
// tall, with 8px corners, a faint border and a 4% fill: its name in 11px near-black, up to
// two lines, and under it its type as a small bordered tag ("PDF") and its size, both 10px
// in the chat's grey.
interface SentFileCardProps {
  file: SentFile;
}

export function SentFileCard({ file }: SentFileCardProps) {
  const type = Attachments.fileTypeLabel(file.name);

  return (
    <li
      title={file.name}
      className="relative flex h-16 w-32 min-w-0 flex-col justify-between overflow-hidden rounded-md border border-border bg-interactive-hover p-2 text-left text-caption-tight break-all text-chat-muted select-none"
    >
      <span className="line-clamp-2 text-foreground">{file.name}</span>
      <span className="flex min-w-0 items-center gap-1.5 overflow-hidden">
        {type && (
          <span className="inline-flex h-4 shrink-0 items-center rounded-[4px] border border-border px-1.5 text-micro whitespace-nowrap">
            {type}
          </span>
        )}
        <span className="text-micro whitespace-nowrap tabular-nums">{Attachments.formatFileSize(file.size)}</span>
      </span>
    </li>
  );
}
