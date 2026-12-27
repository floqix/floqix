import { SkillRow } from '@/components/skills-page/components/SkillRow';
import { SampleSkills } from '../lib/sampleSkills';

// The Skills page's list, as the page draws it: its title, the line under it, and a row
// for each sample skill (SkillRow), the one open (selected) filled. A click on a row
// opens it, or closes it while it's open, through onSelect.
interface SkillListProps {
  selected: string | undefined;
  onSelect: (name: string | undefined) => void;
}

export function SkillList({ selected, onSelect }: SkillListProps) {
  return (
    <div className="h-full min-w-0 flex-1 overflow-y-auto px-5 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
      <div className="flex flex-col gap-5 pt-6 pb-8">
        <header className="flex flex-col gap-1">
          <h1 className="text-heading text-foreground">Skills</h1>
          <p className="text-control text-pretty text-muted-foreground">Skills you've found on your local machine, and those in your projects' own .claude/skills.</p>
        </header>
        <div className="-mx-2 flex flex-col gap-0.5">
          {SampleSkills.ALL.map((skill) => (
            <SkillRow key={skill.name} skill={skill} selected={selected === skill.name} onSelect={() => onSelect(selected === skill.name ? undefined : skill.name)} />
          ))}
        </div>
      </div>
    </div>
  );
}
