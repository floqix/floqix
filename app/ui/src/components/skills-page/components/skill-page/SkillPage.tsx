import { useMemo, useRef } from 'react';
import type { ProjectCopy } from '@/components/skills-page/lib/project-copies/interfaces/ProjectCopy';
import type { Skill } from '@/lib/bridge';
import { InstructionSections } from './lib/instructionSections';
import { CustomizationPage } from '../customization-page/CustomizationPage';
import { SkillActions } from './components/SkillActions';
import { SkillFacts } from './components/SkillFacts';
import { SkillInstructions } from './components/SkillInstructions';
import { SkillOutline } from './components/SkillOutline';

// A skill's page (skill), which a click on its row opens in the Skills page's place (see
// CustomizationPage): where it is (Personal, the project or the folder it's in, or Comes with
// Floqix), its name, what it's for, Show in folder and Remove (see SkillActions, onRemove), and two
// tabs. Instructions, which it opens on, has its instructions, drawn from their Markdown
// (SkillInstructions), with their outline (SkillOutline) beside them where there's room, which
// scrolls to a section, and what the skill is made of (SkillFacts). Projects has how its copy in
// each project is (copies, onResync), but for a system skill, which isn't copied and so has no
// tabs. A skill whose folder is gone has none either, and says so, with what to do about it.
// Skills, over the page, or Escape, goes back to the list (onBack).
//
// Its look is CustomizationPage's, with the instructions in a reply's text. Where the column is
// 44rem wide or more, the outline and the facts sit in a column of 14rem at its right, 40px from
// the instructions, and stay in view as the page scrolls; otherwise the facts sit over the
// instructions, with a hairline between them, and there's no outline.
interface SkillPageProps {
  skill: Skill;
  copies?: ProjectCopy[];
  onResync: (projectIds: number[]) => Promise<ProjectCopy[]>;
  onBack: () => void;
  onRemove: () => void;
}

export function SkillPage({ skill, copies, onResync, onBack, onRemove }: SkillPageProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const sections = useMemo(() => InstructionSections.of(skill.instructions), [skill.instructions]);
  const outline = sections.filter((section) => section.level === 2);

  // Scrolls the page, and nothing around it, to the section with the id given.
  function handlePick(id: string) {
    const scroller = scrollerRef.current;
    const section = scroller?.querySelector(`[data-section="${id}"]`);
    if (!scroller || !section) return;
    const top = section.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop - 16;
    scroller.scrollTo({ top, behavior: 'smooth' });
  }

  return (
    <CustomizationPage
      back="Skills"
      place={skill.place}
      name={skill.name}
      description={skill.description}
      actions={<SkillActions skill={skill} onRemove={onRemove} />}
      detailsTab="Instructions"
      copies={copies}
      onResync={onResync}
      onBack={onBack}
      scrollerRef={scrollerRef}
    >
      {skill.missing ? (
        <p className="text-body wrap-anywhere text-foreground">Its folder isn't there anymore, at {skill.path}. Remove it from the list, or put the folder back.</p>
      ) : (
        <div className="flex gap-10">
          <div className="flex min-w-0 flex-1 flex-col gap-5">
            <div className="border-b border-divider pb-5 @min-[44rem]:hidden">
              <SkillFacts skill={skill} />
            </div>
            {skill.instructions.trim() ? (
              <SkillInstructions sections={sections} folder={skill.path} />
            ) : (
              <p className="text-control text-muted-foreground">Its SKILL.md has no instructions.</p>
            )}
          </div>
          <aside aria-label="About the skill" className="hidden w-56 shrink-0 @min-[44rem]:block">
            <div className="sticky top-0 flex flex-col gap-6 pt-1">
              {outline.length > 0 && <SkillOutline sections={outline} onPick={handlePick} />}
              <SkillFacts skill={skill} />
            </div>
          </aside>
        </div>
      )}
    </CustomizationPage>
  );
}
