import { BookOpen, DangerTriangle } from '@mynaui/icons-react';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import type { SkillReference } from '@/components/task-editor/lib/interfaces/SkillReference';

// What a task's description says about a skill it names (reference), under the chip or
// name the cursor is on: for a skill the project has, its /name with what it takes after
// it in grey, what it is, and its description; for a typo, that the project has no such
// skill, and a button that changes it to the closest one (onReplace); and for a name the
// project has no skill for, that Claude will read it as text, with where (whereLabel),
// such as "in floqix". A card in the look of the app's menus, 340px wide at most, with a
// 14px book, or a warning triangle in amber. Only its button takes the pointer, so the
// text under it can still be clicked, and pressing it keeps the focus in the description.
interface SkillCardProps {
  reference: SkillReference;
  whereLabel: string;
  onReplace: (name: string) => void;
}

const KINDS = { builtin: 'Built-in', skill: 'Skill', plugin: 'Plugin', mcp: 'MCP' };

export function SkillCard({ reference, whereLabel, onReplace }: SkillCardProps) {
  const { skill, suggestion } = reference;

  return (
    <div className="pointer-events-none flex w-max max-w-[340px] min-w-0 gap-2.5 rounded-lg border border-border-overlay bg-popover px-3 py-2.5 shadow-popover">
      {skill ? (
        <>
          <BookOpen size={14} aria-hidden="true" className="mt-0.5 shrink-0 text-muted-foreground" />
          <div className="flex min-w-0 flex-col gap-0.5">
            <p className="text-control text-foreground">
              /{skill.name}
              {skill.argumentHint && <span className="text-passive"> {skill.argumentHint}</span>}
              <span className="text-small text-passive"> · {KINDS[skill.kind]}</span>
            </p>
            {skill.description && <p className="text-small-relaxed text-muted-foreground">{skill.description}</p>}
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
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => onReplace(suggestion.name)}
                className={`${DIALOG_BUTTONS_SMALL.secondary} pointer-events-auto`}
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
