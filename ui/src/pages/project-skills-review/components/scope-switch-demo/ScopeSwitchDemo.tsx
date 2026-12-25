import { useState } from 'react';
import { DemoSelection } from '@/pages/project-skills-review/lib/demoSelection';
import { DemoSkills } from '@/pages/project-skills-review/lib/demoSkills';
import type { DemoSkill } from '@/pages/project-skills-review/lib/interfaces/DemoSkill';
import { DemoFrame } from '@/pages/project-skills-review/components/DemoFrame';
import { ProjectIcon } from '@/pages/project-skills-review/components/ProjectIcon';
import { SkillDetailsDemo } from '@/pages/project-skills-review/components/SkillDetailsDemo';
import { SkillGroup } from '@/pages/project-skills-review/components/SkillGroup';
import { StaticHeading } from '@/pages/project-skills-review/components/StaticHeading';

// The two views the switch picks between.
const VIEWS = { yours: 'Yours', projects: 'Project skills' } as const;
type View = keyof typeof VIEWS;

// Option C: a switch under the tabs between your skills and the projects' skills, which
// lists them under a line for each project.
export function ScopeSwitchDemo() {
  const [selected, setSelected] = useState<DemoSkill | undefined>(undefined);
  const [view, setView] = useState<View>('yours');
  const yours = DemoSkills.yours();
  const projectCount = DemoSkills.allProjectSkills().length;

  function handleSelect(skill: DemoSkill) {
    setSelected((current) => DemoSelection.toggled(current, skill));
  }

  function handleClose() {
    setSelected(undefined);
  }

  function handleView(next: View) {
    setView(next);
    setSelected(undefined);
  }

  return (
    <DemoFrame
      hint="Switch between Yours and Project skills, under the tabs. Click a skill to see its details."
      panel={selected && <SkillDetailsDemo skill={selected} onClose={handleClose} />}
    >
      <div role="radiogroup" aria-label="Whose skills" className="mx-2 flex w-fit gap-1">
        {(Object.keys(VIEWS) as View[]).map((each) => (
          <button
            key={each}
            type="button"
            role="radio"
            aria-checked={view === each}
            onClick={() => handleView(each)}
            className={[
              'flex h-7 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-small font-medium outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
              view === each ? 'border-foreground bg-foreground text-background' : 'border-border text-muted-foreground hover:text-foreground',
            ].join(' ')}
          >
            {VIEWS[each]}
            <span className="font-normal opacity-70">{each === 'yours' ? yours.length : projectCount}</span>
          </button>
        ))}
      </div>
      {view === 'yours' ? (
        <SkillGroup label="Your skills" skills={yours} selected={selected} onSelect={handleSelect} />
      ) : (
        <div className="flex flex-col gap-3">
          {DemoSkills.projectsWithSkills().map((project) => (
            <SkillGroup
              key={project.id}
              label={`${project.name}'s project skills`}
              heading={<StaticHeading icon={<ProjectIcon project={project} />} label={project.name} count={project.host ? `in ${project.host}` : undefined} />}
              skills={DemoSkills.ofProject(project)}
              selected={selected}
              onSelect={handleSelect}
            />
          ))}
        </div>
      )}
    </DemoFrame>
  );
}
