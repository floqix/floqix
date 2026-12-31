import { BookOpen, ChevronRight } from '@mynaui/icons-react';
import { DropdownMenu } from 'radix-ui';

// The add menu's "Skills" row, which opens the list of skills in the menu's place
// (onOpen) and keeps the menu open: drawn as the Files row (FilesItem), with a 14px book,
// "Skills" in near-black and what it does, "Install skills in this session", in grey,
// and at its right end, how many the session has (installed), in faint grey, once it has
// any, and the chevron of a row that opens more. A skill can't be installed in a session in a
// container or on an SSH host (onHost), so there it says "Turn skills on or off in this project",
// and opens the project's page, which does (onOpenProject), with the menu closing.
interface SkillsItemProps {
  installed: number;
  onHost: boolean;
  onOpen: () => void;
  onOpenProject: () => void;
}

export function SkillsItem({ installed, onHost, onOpen, onOpenProject }: SkillsItemProps) {
  function handleSelect(event: Event) {
    if (onHost) {
      onOpenProject();
      return;
    }
    // The menu stays open, showing the list.
    event.preventDefault();
    onOpen();
  }

  return (
    <DropdownMenu.Item
      onSelect={handleSelect}
      className="relative isolate flex min-w-0 cursor-default items-center gap-2 px-2 py-1.5 text-control whitespace-nowrap text-muted-foreground outline-none before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:rounded-md data-highlighted:text-foreground data-highlighted:before:bg-interactive-hover"
    >
      <BookOpen size={14} stroke={1.35} aria-hidden="true" className="shrink-0" />
      <span className="shrink-0 text-foreground">Skills</span>
      <span className="min-w-0 flex-1 truncate">{onHost ? 'Turn skills on or off in this project' : 'Install skills in this session'}</span>
      {installed > 0 && !onHost && <span className="shrink-0 text-small text-passive">{installed} installed</span>}
      <ChevronRight size={14} aria-hidden="true" className="shrink-0" />
    </DropdownMenu.Item>
  );
}
