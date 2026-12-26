import { BookOpen, DangerTriangle } from '@mynaui/icons-react';
import type { DemoSkillLibrary } from '../../lib/demoSkillLibrary';
import type { SkillReference } from '../../lib/interfaces/SkillReference';
import { SkillCard } from '../SkillCard';

// Option D's list, under the description: "Skills", then a pill for each skill the
// description names (references), once each, in the order it names them: a skill the
// project has with a book, and a typo or a name it has no skill for with an amber
// warning triangle and a dashed edge. Clicking one selects it in the text (onSelect), and
// opens its card under the list (SkillCard), and the card's button changes a typo to the
// closest skill (onReplace). While the skills are loading or can't be read, it says so in
// place of the pills, and with none named, how to add one.
interface SkillStripProps {
  library: DemoSkillLibrary;
  references: SkillReference[];
  opened: string | undefined;
  onSelect: (reference: SkillReference) => void;
  onReplace: (reference: SkillReference, name: string) => void;
}

const PILL = 'flex h-6 max-w-full min-w-0 cursor-pointer items-center gap-1.5 rounded-full border px-2 text-small outline-none focus-visible:ring-2 focus-visible:ring-ring';

export function SkillStrip({ library, references, opened, onSelect, onReplace }: SkillStripProps) {
  const skills = library.skills();
  const unique = references.filter((reference, index) => references.findIndex((each) => each.name === reference.name) === index);
  const current = unique.find((reference) => reference.name === opened);

  return (
    <div className="flex flex-col gap-2 border-t border-divider pt-3">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="mr-1 text-small font-medium text-muted-foreground">Skills</span>
        {skills === 'loading' && <span className="text-small text-passive">Loading skills…</span>}
        {skills === 'unreadable' && <span className="text-small text-passive">{library.unreadableNote()}</span>}
        {Array.isArray(skills) && unique.length === 0 && <span className="text-small text-passive">None named yet. Type / in the description to add one.</span>}
        {Array.isArray(skills) &&
          unique.map((reference) => (
            <button
              key={reference.name}
              type="button"
              aria-expanded={reference.name === opened}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => onSelect(reference)}
              className={[
                PILL,
                reference.status === 'skill' ? 'border-border bg-card text-foreground' : 'border-dashed border-border-strong bg-transparent text-muted-foreground',
                reference.name === opened ? 'bg-interactive-hover' : '',
              ].join(' ')}
            >
              {reference.status === 'skill' ? (
                <BookOpen size={12} aria-hidden="true" className="shrink-0 text-muted-foreground" />
              ) : (
                <DangerTriangle size={12} aria-label="Not a skill here" className="shrink-0 text-caution" />
              )}
              <span className="min-w-0 truncate">/{reference.name}</span>
            </button>
          ))}
      </div>
      {current && <SkillCard reference={current} whereLabel={library.whereLabel()} onReplace={onReplace} />}
    </div>
  );
}
