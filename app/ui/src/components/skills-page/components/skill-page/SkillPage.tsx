import { useCallback, useEffect, useRef, type KeyboardEvent } from 'react';
import { ChevronLeft } from '@mynaui/icons-react';
import { PageButtons } from '@/components/common/lib/pageButtons';
import type { Host, Project, Skill } from '@/lib/bridge';
import { ColumnArea } from '@/lib/columnArea';
import { InstructionSections } from '../../lib/instructionSections';
import { SkillActions } from '../SkillActions';
import { SkillFacts } from '../SkillFacts';
import { SkillInstructions } from './components/SkillInstructions';
import { SkillOutline } from './components/SkillOutline';

// A skill's page, which Read SKILL.md, or a section, in its details (SkillDetails) opens in
// the Skills page's place, as the user picked from a design review, so its instructions
// have the room to be read: what it is (where it is, as its details say it: Personal,
// "Project skill in" a project, Comes with Floqix or its folder), its name as the page's
// heading, its description, Show in folder and Remove (see SkillActions), and what it's
// made of (SkillFacts); then its instructions, drawn from their Markdown
// (SkillInstructions), with their outline (SkillOutline) beside them where there's room,
// which scrolls to a section. It opens at a section with startAt, a section's id, and
// otherwise at its top. Skills, over it, or Escape, goes back to the Skills page as you
// left it (onBack).
//
// Its look follows a task's page (see TaskEditor): Skills is a quiet button with a chevron
// before it, in a 40px bar across the top, 8px in. Under it, the page scrolls on its own,
// in the panel's column (centre-column), whose whole width it takes, 32px from the bar.
// The label is in 12px medium grey, the name in the pages' 21px semibold heading 6px
// under it, and the description in the chat's reading size in grey, with the buttons 12px
// under it. A hairline under them, then the instructions, in a reply's text. Where the
// column is 44rem wide or more, the outline and the facts sit in a column of 14rem at its right,
// 40px from the instructions, the outline staying in view as the page scrolls; otherwise
// the facts sit over the hairline, and there's no outline.
interface SkillPageProps {
  skill: Skill;
  project: { project: Project; host: Host | undefined } | undefined;
  startAt: string | undefined;
  onBack: () => void;
  onRemove: () => void;
}

export function SkillPage({ skill, project, startAt, onBack, onRemove }: SkillPageProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const backRef = useRef<HTMLButtonElement>(null);
  const sections = InstructionSections.of(skill.instructions);
  const outline = sections.filter((section) => section.level === 2);
  // The element that scrolls the page, which also keeps the column in its place (see
  // ColumnArea.ref).
  const keepScroller = useCallback((element: HTMLDivElement | null) => {
    scrollerRef.current = element;
    return ColumnArea.ref(element);
  }, []);
  const label = project ? `Project skill in ${project.project.name}` : skill.place;

  useEffect(() => {
    backRef.current?.focus({ preventScroll: true });
    if (startAt) scrollTo(startAt, false);
  }, [startAt]);

  // Scrolls the page, and nothing around it, to the section with the id given.
  function scrollTo(id: string, smooth: boolean) {
    const scroller = scrollerRef.current;
    const section = scroller?.querySelector(`[data-section="${id}"]`);
    if (!scroller || !section) return;
    const top = section.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop - 16;
    scroller.scrollTo({ top, behavior: smooth ? 'smooth' : 'instant' });
  }

  function handleBack() {
    onBack();
  }

  function handlePick(id: string) {
    scrollTo(id, true);
  }

  // Escape goes back, unless something on the page took it first, such as a tooltip.
  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== 'Escape' || event.defaultPrevented) return;
    event.preventDefault();
    onBack();
  }

  return (
    // Focusable from a click, so Escape goes back from wherever you clicked in it.
    <div tabIndex={-1} onKeyDown={handleKeyDown} aria-label={skill.name} className="flex h-full min-h-0 flex-col outline-none">
      <div className="flex h-10 shrink-0 items-center pr-4 pl-2">
        <button ref={backRef} type="button" onClick={handleBack} className={PageButtons.QUIET_SM}>
          <ChevronLeft size={14} aria-hidden="true" />
          Skills
        </button>
      </div>
      <div
        ref={keepScroller}
        className="min-h-0 flex-1 overflow-y-auto pr-8.5 pl-4 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-gutter:stable] [scrollbar-width:thin]"
      >
        <div className="centre-column @container pt-8 pb-12">
          <div className="flex gap-10">
            <article className="flex min-w-0 flex-1 flex-col gap-5">
              <header className="flex flex-col gap-3">
                <div className="flex flex-col gap-1.5">
                  <p className="truncate text-small font-medium text-muted-foreground">{label}</p>
                  <h1 className="text-heading wrap-anywhere text-foreground">{skill.name}</h1>
                </div>
                {skill.description && <p className="text-reply text-muted-foreground">{skill.description}</p>}
                <div className="flex flex-wrap items-center gap-1">
                  <SkillActions skill={skill} project={project} onRemove={onRemove} />
                </div>
              </header>
              <div className="@min-[44rem]:hidden">
                <SkillFacts skill={skill} />
              </div>
              <div className="h-px bg-divider" />
              <SkillInstructions sections={sections} folder={project?.host ? undefined : skill.path} />
            </article>
            <aside className="hidden w-56 shrink-0 @min-[44rem]:block">
              <div className="sticky top-0 flex flex-col gap-6 pt-1">
                {outline.length > 0 && <SkillOutline sections={outline} onPick={handlePick} />}
                <SkillFacts skill={skill} />
              </div>
            </aside>
          </div>
        </div>
      </div>
    </div>
  );
}
