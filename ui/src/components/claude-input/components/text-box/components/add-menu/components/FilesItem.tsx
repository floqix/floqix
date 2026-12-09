import { Paperclip } from '@mynaui/icons-react';
import { DropdownMenu } from 'radix-ui';

// The add menu's "Files" row, which opens the file picker (onPick): a 14px paperclip,
// "Files" in near-black, and 8px on what it does, "Attach files to this message", in
// grey, cut short to fit, all in 13px on one line. The row under the pointer or keyboard
// is filled 4% with 8px corners.
interface FilesItemProps {
  onPick: () => void;
}

export function FilesItem({ onPick }: FilesItemProps) {
  function handleSelect() {
    onPick();
  }

  return (
    <DropdownMenu.Item
      onSelect={handleSelect}
      className="relative isolate flex min-w-0 cursor-default items-center gap-2 px-2 py-1.5 text-control whitespace-nowrap text-muted-foreground outline-none before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:rounded-md data-highlighted:text-foreground data-highlighted:before:bg-interactive-hover"
    >
      <Paperclip size={14} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} aria-hidden="true" className="shrink-0" />
      <span className="shrink-0 text-foreground">Files</span>
      <span className="min-w-0 truncate">Attach files to this message</span>
    </DropdownMenu.Item>
  );
}
