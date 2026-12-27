import { useEffect, useRef, type KeyboardEvent } from 'react';
import type { Skill } from '@/lib/bridge';
import { SectionScroll } from '../lib/sectionScroll';
import { BackButton } from './BackButton';
import { SkillActions } from './SkillActions';
import { SkillFacts } from './SkillFacts';
import { SkillInstructions } from './SkillInstructions';
import { SkillOutline } from './SkillOutline';

// A skill on a page of its own, in the list's place: a bar with the way back (backLabel,
// onBack, which Escape takes too, and which takes the focus with focusOnOpen), then the skill's name, its description as the lead,
// its actions, and its instructions drawn from their Markdown in a column about 70
// characters wide, as reading guidelines advise. Where there's room, its outline and
// facts sit in a column at the right; otherwise the facts come under the description.
// With startAt, a section's id, it opens scrolled to that section.
interface SkillReaderProps {
  skill: Skill;
  backLabel: string;
  focusOnOpen: boolean;
  startAt?: string;
  onBack: () => void;
}

export function SkillReader({ skill, backLabel, focusOnOpen, startAt, onBack }: SkillReaderProps) {
  const viewRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (startAt && viewRef.current) SectionScroll.toSection(viewRef.current, startAt, false);
  }, [startAt]);

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    onBack();
  }

  return (
    <div ref={viewRef} data-skill-view onKeyDown={handleKeyDown} className="flex h-full min-h-0 flex-col">
      <div className="flex h-11 shrink-0 items-center gap-2 border-b border-border px-3">
        <BackButton label={backLabel} focusOnOpen={focusOnOpen} onBack={onBack} />
        <span className="truncate text-small text-passive">/ {skill.name}</span>
      </div>
      <div data-section-scroll className="min-h-0 flex-1 overflow-y-auto px-6 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
        <div className="mx-auto flex max-w-[60rem] gap-10 pt-6 pb-10">
          <article className="flex max-w-[70ch] min-w-0 flex-1 flex-col gap-5">
            <header className="flex flex-col gap-2">
              <h2 className="text-heading text-foreground">{skill.name}</h2>
              <p className="text-reply text-muted-foreground">{skill.description}</p>
              <div className="flex flex-wrap gap-1 pt-1">
                <SkillActions />
              </div>
            </header>
            <div className="@3xl:hidden">
              <SkillFacts skill={skill} />
            </div>
            <div className="h-px bg-divider" />
            <SkillInstructions skill={skill} />
          </article>
          <aside className="hidden w-56 shrink-0 @3xl:block">
            <div className="sticky top-0 flex flex-col gap-6">
              <SkillOutline skill={skill} />
              <SkillFacts skill={skill} />
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
