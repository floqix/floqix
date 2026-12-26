import { BookOpen, DangerTriangle } from '@mynaui/icons-react';
import type { SkillReference } from '../lib/interfaces/SkillReference';

// What a demo says about a skill the description names (reference): for a skill the
// project has, its /name with what it takes after it in grey, what it is, and its
// description; for a typo, that the project has no such skill, and a button that
// changes it to the closest one (onReplace); and for a name the project has no skill
// for, only that, with where (whereLabel), such as "in floqix". A card in the look of the
// app's menus, 340px wide at most, with a 14px book, or a warning triangle in amber.
// Pressing its button keeps the focus in the description.
interface SkillCardProps {
  reference: SkillReference;
  whereLabel: string;
  onReplace: (reference: SkillReference, name: string) => void;
}

const KINDS = { builtin: 'Built-in', skill: 'Skill', plugin: 'Plugin', mcp: 'MCP' };

export function SkillCard({ reference, whereLabel, onReplace }: SkillCardProps) {
  const { skill, suggestion } = reference;

  return (
    <div onMouseDown={(event) => event.preventDefault()} className="flex w-max max-w-[340px] min-w-0 cursor-default gap-2.5 rounded-lg border border-border-overlay bg-popover px-3 py-2.5 shadow-popover">
      {skill ? (
        <>
          <BookOpen size={14} aria-hidden="true" className="mt-0.5 shrink-0 text-muted-foreground" />
          <div className="flex min-w-0 flex-col gap-0.5">
            <p className="text-control text-foreground">
              /{skill.name}
              {skill.argumentHint && <span className="text-passive"> {skill.argumentHint}</span>}
              <span className="text-small text-passive"> · {KINDS[skill.kind]}</span>
            </p>
            <p className="text-small-relaxed text-muted-foreground">{skill.description}</p>
          </div>
        </>
      ) : (
        <>
          <DangerTriangle size={14} aria-hidden="true" className="mt-0.5 shrink-0 text-caution" />
          <div className="flex min-w-0 flex-col items-start gap-1.5">
            <p className="text-small-relaxed text-muted-foreground">
              No skill named /{reference.name} {whereLabel}.{suggestion ? '' : ' Claude will read it as text.'}
            </p>
            {suggestion && (
              <button
                type="button"
                onClick={() => onReplace(reference, suggestion.name)}
                className="pointer-events-auto rounded-md bg-secondary px-2 py-1 text-control text-foreground hover:bg-interactive-hover focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              >
                Change to /{suggestion.name}
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
