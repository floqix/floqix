import type { ReactNode } from 'react';
import { File } from '@mynaui/icons-react';
import { Attachments } from '@/components/claude-input/lib/attachments/attachments';

// A file other than an image, attached to the message you're writing (name, and size in
// bytes): a 200px card as tall as an image's tile, 56px, with 10px corners, a faint
// border and a 4% fill. In it, a 44px square with a file icon in the chat's grey, then
// the name in 13px near-black and its type and size under it in 11.5px grey ("PDF ·
// 12.3 KB"), each cut short to fit. children is its remove button.
interface FileCardProps {
  name: string;
  size: number;
  children?: ReactNode;
}

export function FileCard({ name, size, children }: FileCardProps) {
  const details = [Attachments.fileTypeLabel(name), Attachments.formatFileSize(size)].filter(Boolean).join(' · ');

  return (
    <li
      title={name}
      className="relative flex h-14 w-50 shrink-0 items-center gap-2.5 rounded-lg border border-border bg-interactive-hover p-1.5 pr-4"
    >
      <span
        aria-hidden="true"
        className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-md bg-interactive-hover"
      >
        <File size={20} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} className="text-chat-muted" />
      </span>
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="truncate text-control-tight text-foreground">{name}</span>
        <span className="truncate text-detail-tight text-chat-muted tabular-nums">{details}</span>
      </span>
      {children}
    </li>
  );
}
