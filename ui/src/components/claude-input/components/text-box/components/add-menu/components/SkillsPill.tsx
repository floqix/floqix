import { BookOpen } from '@mynaui/icons-react';

// The pill after the + that says how many skills are installed in the session
// (installed), shown once there's one: a click opens the add menu's list of skills
// (onOpen), and pointing at it reads the list beforehand (onPrepare), so it opens on
// what it shows. For a session on a host (onHost), it counts those synced to the project.
//
// Its look is the agents pill's (AgentsPill), as the user picked from a design review:
// 18px tall and fully round, on a quiet grey that darkens while pointed at, the Skills
// page's book at 13px in the chat's grey, with the count after it in 11px, 8px in at the
// sides, or 6px in a row under 28rem wide. Pointing at it says what it counts.
interface SkillsPillProps {
  installed: number;
  onHost: boolean;
  onOpen: () => void;
  onPrepare: () => void;
}

export function SkillsPill({ installed, onHost, onOpen, onPrepare }: SkillsPillProps) {
  if (installed === 0) return null;
  const label = `${installed} ${installed === 1 ? 'skill' : 'skills'} ${onHost ? 'synced to this project' : 'installed in this session'}`;

  function handleClick() {
    onOpen();
  }

  function handlePointerEnter() {
    onPrepare();
  }

  return (
    <button
      type="button"
      aria-haspopup="menu"
      aria-label={label}
      title={label}
      onClick={handleClick}
      onPointerEnter={handlePointerEnter}
      onFocus={handlePointerEnter}
      className="ml-1 flex h-[18px] shrink-0 cursor-pointer items-center gap-1 rounded-full bg-secondary text-chat-muted outline-none select-none transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-agents-pill-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none @md:px-2 @max-md:px-1.5"
    >
      <BookOpen size={13} aria-hidden="true" className="shrink-0" />
      <span className="text-caption tabular-nums">{installed}</span>
    </button>
  );
}
