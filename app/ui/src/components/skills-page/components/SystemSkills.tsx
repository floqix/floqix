import { CollapseChevron } from '@/components/common/CollapseChevron';
import type { Skill } from '@/lib/bridge';
import { SkillRow } from '@/components/skills-page/components/SkillRow';

// What the system skills are, said over them once they're unfolded.
const WHAT = 'They come with Floqix, and Claude has them in every session.';

// The skills that come with the app, its system skills, at the end of the Skills page's
// list, after yours: folded away under a quiet line that says how many there are, or how
// many a search finds, such as "2 system skills". A click on the line unfolds them under
// it, after a line saying what they are, and another folds them away again (open, said
// through onOpenChange). Each is a row as yours are, and a click on one opens its
// details (onSelect; selectedPath is the skill whose details are open).
//
// The user picked this from a design review: they're hidden until you ask for them, but
// the line says they're there, right where they'd show, and a search finds them too. It
// was picked over a row in a ⋮ menu, a checkbox beside the search and a setting in
// Settings. "System" is the word the review recommended with it: what Codex calls the
// skills it ships, and Android, Docker and pgAdmin what they hide until you ask.
//
// Its look: a 32px row as wide as the skills' rows, 8px in, with the sidebar's 14px
// chevron, pointing right while folded and down while open and turning over 150ms, 6px
// before 12px medium grey text. Pointing at it darkens its text and, with a mouse only,
// tints it 4%, at once; keyboard focus shows the tint alone, as the sidebar's headings
// do. Under it, once open, what they are in 11px faint grey, 8px in.
interface SystemSkillsProps {
  skills: Skill[];
  open: boolean;
  selectedPath: string | undefined;
  onOpenChange: (open: boolean) => void;
  onSelect: (path: string) => void;
}

export function SystemSkills({ skills, open, selectedPath, onOpenChange, onSelect }: SystemSkillsProps) {
  function handleToggle() {
    onOpenChange(!open);
  }

  return (
    <section aria-label="System skills" className="-mx-2 flex flex-col gap-0.5">
      <button
        type="button"
        aria-expanded={open}
        onClick={handleToggle}
        className="flex h-8 w-full cursor-pointer items-center gap-1.5 rounded-md px-2 text-left text-small font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:bg-interactive-hover [@media(hover:hover)_and_(pointer:fine)]:hover:bg-interactive-hover"
      >
        <CollapseChevron open={open} animated />
        {skills.length === 1 ? '1 system skill' : `${skills.length} system skills`}
      </button>
      {open && (
        <>
          <p className="px-2 pb-1 text-caption text-passive">{WHAT}</p>
          {skills.map((skill) => (
            <SkillRow key={skill.path} skill={skill} selected={skill.path === selectedPath} onSelect={() => onSelect(skill.path)} />
          ))}
        </>
      )}
    </section>
  );
}
