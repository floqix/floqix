import { useState } from 'react';
import { CollapseChevron } from '@/components/common/CollapseChevron';
import type { SkillCopy } from '../lib/interfaces/SkillCopy';
import { CopyStatus } from './CopyStatus';
import { PlaceIcon } from './PlaceIcon';

// Projects that need nothing of you, folded away under a quiet line that counts them (label, such
// as "3 synced"), as the system skills are under theirs. A click unfolds them, a line each.
interface CopyFoldProps {
  label: string;
  copies: SkillCopy[];
}

export function CopyFold({ label, copies }: CopyFoldProps) {
  const [open, setOpen] = useState(false);

  function handleToggle() {
    setOpen(!open);
  }

  if (copies.length === 0) return null;
  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        onClick={handleToggle}
        className="flex h-7 w-full cursor-pointer items-center gap-1.5 rounded-md text-left text-small text-muted-foreground outline-none hover:text-foreground focus-visible:text-foreground focus-visible:underline"
      >
        <CollapseChevron open={open} animated />
        {label}
      </button>
      {open && (
        <ul className="flex flex-col pb-1 pl-5">
          {copies.map((copy) => (
            <li key={copy.project.name} className="flex min-h-7 min-w-0 items-center justify-between gap-3">
              <span className="flex min-w-0 items-center gap-1.5">
                <span className="truncate text-small text-foreground">{copy.project.name}</span>
                <PlaceIcon host={copy.project.host} />
              </span>
              <CopyStatus copy={copy} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
