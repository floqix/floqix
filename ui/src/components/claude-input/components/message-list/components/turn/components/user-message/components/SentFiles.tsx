import type { SentFile } from '@/lib/bridge';
import { Attachments } from '@/components/claude-input/lib/attachments/attachments';

// The files you sent with a message, in a row above its bubble, ending where the bubble
// does, and in more rows where they don't fit in one, so every file shows however narrow
// the window: 8px apart, each 64px tall. An image shows as a thumbnail, between 64px and
// 128px wide, cropped to fill, with 8px corners and a faint border. Any other file is a
// 128px card with 8px corners, a faint border and a 4% fill: its name in 11px near-black,
// up to two lines, and under it its type as a small bordered tag ("PDF") and its size,
// both 10px in the chat's grey. Each file is { name, size, path, preview }, where preview
// is an image's thumbnail.
interface SentFilesProps {
  files: SentFile[];
}

export function SentFiles({ files }: SentFilesProps) {
  return (
    <ul aria-label="Attached files" className="flex flex-wrap items-start justify-end gap-2">
      {files.map((file) => {
        const type = Attachments.fileTypeLabel(file.name);
        return Attachments.isImageFile(file.name) && file.preview ? (
          <li key={file.path} title={file.name}>
            <img
              src={file.preview}
              alt={file.name}
              className="block h-16 w-auto max-w-32 min-w-16 rounded-md border border-border bg-background object-cover"
            />
          </li>
        ) : (
          <li
            key={file.path}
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
      })}
    </ul>
  );
}
