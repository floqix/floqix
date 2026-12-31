import { BookOpen, DangerTriangle } from '@mynaui/icons-react';
import type { CustomizationStore } from '@/lib/customization-store/customizationStore';
import { LoadingCustomizations } from '@/lib/customization-store/loadingCustomizations';
import { ReadCustomizations } from '@/lib/customization-store/readCustomizations';
import { UnreadableCustomizations } from '@/lib/customization-store/unreadableCustomizations';
import type { SkillReference } from '../lib/interfaces/SkillReference';

// The skills a task's description names, under it, as the user picked from a design
// review: Named skills, so they aren't taken for all the project has, which are under it
// (see ProjectField), then a pill for each, once each, in the order the description names
// them (references): a skill the task's project has with a book, and a typo or a name it
// has no skill for with an amber warning triangle and a dashed edge. Clicking one puts the
// cursor on it in the description, which opens its card there (onShowSkill). While the
// skills are being read, or can't be (customizations), it says so in the pills' place, with
// Try again, and with none named, how to name one.
//
// Its look: a row that wraps, 8px under a hairline, Named skills in 12px medium grey, and
// pills 24px tall and fully round, with 12px text and 12px icons, 6px apart.
interface SkillListProps {
  customizations: CustomizationStore;
  references: SkillReference[];
  whereLabel: string;
  onShowSkill: (name: string) => void;
}

const PILL = 'flex h-6 max-w-full min-w-0 cursor-pointer items-center gap-1.5 rounded-full border px-2 text-small outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring';

export function SkillList({ customizations, references, whereLabel, onShowSkill }: SkillListProps) {
  const list = customizations.state();
  const named = references.filter((reference, index) => references.findIndex((each) => each.name.toLowerCase() === reference.name.toLowerCase()) === index);

  return (
    <div className="flex flex-wrap items-center gap-1.5 border-t border-divider pt-2">
      <span className="mr-1 text-small font-medium text-muted-foreground">Named skills</span>
      {list instanceof LoadingCustomizations && <span className="text-small text-passive">Loading skills…</span>}
      {list instanceof UnreadableCustomizations && (
        <span className="text-small text-passive">
          Couldn't read the skills Claude has {whereLabel}.{' '}
          <button type="button" onClick={customizations.retry} className="cursor-pointer text-link underline decoration-link-underline underline-offset-2 hover:text-link-hover">
            Try again
          </button>
        </span>
      )}
      {list instanceof ReadCustomizations && named.length === 0 && <span className="text-small text-passive">None named yet. Type / in the description to name one.</span>}
      {list instanceof ReadCustomizations &&
        named.map((reference) => (
          <button
            key={reference.name}
            type="button"
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => onShowSkill(reference.name)}
            className={`${PILL} ${reference.skill ? 'border-border bg-card text-foreground' : 'border-dashed border-border-strong bg-transparent text-muted-foreground'}`}
          >
            {reference.skill ? (
              <BookOpen size={12} aria-hidden="true" className="shrink-0 text-muted-foreground" />
            ) : (
              <DangerTriangle size={12} aria-label={`No skill named /${reference.name} ${whereLabel}`} className="shrink-0 text-caution" />
            )}
            <span className="min-w-0 truncate">/{reference.name}</span>
          </button>
        ))}
    </div>
  );
}
