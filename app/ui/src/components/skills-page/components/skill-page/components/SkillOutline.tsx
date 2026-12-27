import type { InstructionSection } from '@/components/skills-page/lib/InstructionSection';

// The ## headings of a skill's instructions (sections), under "On this page", each a
// button that scrolls the page to its section (onPick, with its id), as GitHub outlines
// a Markdown file.
//
// Its look: the heading in 12px medium grey, and the sections in 12px grey, darkening as
// you point at one, each truncated to its line, filled while pointed at or focused.
interface SkillOutlineProps {
  sections: InstructionSection[];
  onPick: (id: string) => void;
}

export function SkillOutline({ sections, onPick }: SkillOutlineProps) {
  return (
    <nav aria-label="On this page" className="flex flex-col gap-0.5">
      <p className="pb-1 text-small font-medium text-muted-foreground">On this page</p>
      {sections.map((section) => (
        <button
          key={section.id}
          type="button"
          onClick={() => onPick(section.id)}
          className="-mx-2 cursor-pointer truncate rounded-md px-2 py-1 text-left text-small text-muted-foreground outline-none hover:bg-interactive-hover hover:text-foreground focus-visible:bg-interactive-hover focus-visible:text-foreground"
        >
          {section.title}
        </button>
      ))}
    </nav>
  );
}
