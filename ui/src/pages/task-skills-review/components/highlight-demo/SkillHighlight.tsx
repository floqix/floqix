import { CaretPoint } from '../../lib/caretPoint';
import type { SkillDecorationProps } from '../../lib/interfaces/SkillDecorationProps';
import type { SkillReference } from '../../lib/interfaces/SkillReference';
import { SkillReferences } from '../../lib/skillReferences';
import { SkillCard } from '../SkillCard';

// Option B's marks, drawn behind the description's text, in the same place, with the
// text itself, as the description's own is transparent: a skill the project has in the
// link blue on a faint blue fill, a typo of one with an amber wavy underline, and a name
// written as a skill's that the project has no skill for with a grey dotted one. While the
// cursor is in or just after one of them, its card opens under its line (SkillCard), and
// a screen reader hears what it says. Nothing is marked while the skills are loading or
// can't be read.
const MARKS = {
  skill: '-mx-[2px] rounded-[3px] bg-drop-target px-[2px] text-link',
  typo: 'underline decoration-caution decoration-wavy underline-offset-[3px]',
  unknown: 'underline decoration-passive decoration-dotted underline-offset-[3px]',
};

export function SkillHighlight({ text, cursor, focused, box, library, onReplace }: SkillDecorationProps) {
  const references = SkillReferences.in(text, library.skillsKnown());
  const current = focused ? references.find((reference) => cursor > reference.start && cursor <= reference.end) : undefined;
  const anchor = current && box ? CaretPoint.of(box, current.start) : undefined;

  function handleReplace(reference: SkillReference, name: string) {
    onReplace(reference.start, reference.end, `/${name}`);
  }

  return (
    <>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 text-body whitespace-pre-wrap wrap-break-word text-foreground">
        {pieces(text, references)}
      </div>
      <div aria-live="polite" className="absolute inset-x-0 top-0 z-20 h-0">
        {current && anchor && (
          <div style={{ left: Math.max(0, anchor.left - 8), top: anchor.top + anchor.height + 4 }} className="pointer-events-none absolute max-w-full">
            <SkillCard reference={current} whereLabel={library.whereLabel()} onReplace={handleReplace} />
          </div>
        )}
      </div>
    </>
  );
}

// The text, cut where each reference starts and ends, each reference in its mark, and a
// last space after a closing line break, which a text box draws as a line of its own.
function pieces(text: string, references: SkillReference[]) {
  const parts = [];
  let from = 0;
  for (const reference of references) {
    parts.push(text.slice(from, reference.start));
    parts.push(
      <span key={reference.start} className={MARKS[reference.status]}>
        {text.slice(reference.start, reference.end)}
      </span>,
    );
    from = reference.end;
  }
  parts.push(`${text.slice(from)}${text.endsWith('\n') ? ' ' : ''}`);
  return parts;
}
