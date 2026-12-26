import { BookOpen, ChevronRight } from '@mynaui/icons-react';
import { DropdownMenu } from 'radix-ui';

// The add menu's "Skills" row, which opens the list of skills in the menu's place
// (onOpen) and keeps the menu open: drawn as the Files row (FilesItem), with a 14px book,
// "Skills" in near-black and what it does, "Install skills in this session", in grey,
// and at its right end, how many the session has (installed), in faint grey, once it has
// any, and the chevron of a row that opens more. A session in a container or on an SSH host
// (onHost) can't have the local machine's skills, so there it's disabled, faded, and says
// so in place of what it does.
interface SkillsItemProps {
  installed: number;
  onHost: boolean;
  onOpen: () => void;
}

export function SkillsItem({ installed, onHost, onOpen }: SkillsItemProps) {
  function handleSelect(event: Event) {
    // The menu stays open, showing the list.
    event.preventDefault();
    onOpen();
  }

  return (
    <DropdownMenu.Item
      disabled={onHost}
      onSelect={handleSelect}
      className="relative isolate flex min-w-0 cursor-default items-center gap-2 px-2 py-1.5 text-control whitespace-nowrap text-muted-foreground outline-none data-disabled:opacity-40 before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:rounded-md data-highlighted:text-foreground data-highlighted:before:bg-interactive-hover"
    >
      <BookOpen size={14} stroke={1.35} aria-hidden="true" className="shrink-0" />
      <span className="shrink-0 text-foreground">Skills</span>
      <span className="min-w-0 flex-1 truncate">{onHost ? 'Only for sessions on the local machine' : 'Install skills in this session'}</span>
      {installed > 0 && !onHost && <span className="shrink-0 text-small text-passive">{installed} installed</span>}
      <ChevronRight size={14} aria-hidden="true" className="shrink-0" />
    </DropdownMenu.Item>
  );
}
