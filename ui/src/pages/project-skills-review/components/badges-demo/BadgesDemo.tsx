import { useState } from 'react';
import { DemoSelection } from '@/pages/project-skills-review/lib/demoSelection';
import { DemoSkills } from '@/pages/project-skills-review/lib/demoSkills';
import type { DemoSkill } from '@/pages/project-skills-review/lib/interfaces/DemoSkill';
import { DemoFrame } from '@/pages/project-skills-review/components/DemoFrame';
import { GroupHeading } from '@/pages/project-skills-review/components/GroupHeading';
import { ProjectIcon } from '@/pages/project-skills-review/components/ProjectIcon';
import { SkillDetailsDemo } from '@/pages/project-skills-review/components/SkillDetailsDemo';
import { SkillGroup } from '@/pages/project-skills-review/components/SkillGroup';

// The label at the end of a project skill's row: its project's icon and name, in a grey
// pill. Yours have none.
function projectLabel(skill: DemoSkill) {
  const project = DemoSkills.projectOf(skill);
  if (!project) return null;
  return (
    <span className="flex max-w-[40%] shrink-0 items-center gap-1 rounded-md bg-secondary px-1.5 py-0.5 text-caption text-muted-foreground">
      <ProjectIcon project={project} />
      <span className="truncate">{project.name}</span>
      <span className="sr-only"> project skill</span>
    </span>
  );
}

// Option B: one list of yours and the projects' skills together, by name, each project
// skill's row ending with its project's name.
export function BadgesDemo() {
  const [selected, setSelected] = useState<DemoSkill | undefined>(undefined);

  function handleSelect(skill: DemoSkill) {
    setSelected((current) => DemoSelection.toggled(current, skill));
  }

  function handleClose() {
    setSelected(undefined);
  }
  const [systemOpen, setSystemOpen] = useState(false);
  const all = [...DemoSkills.yours(), ...DemoSkills.allProjectSkills()].sort((a, b) => a.name.localeCompare(b.name) || a.place.localeCompare(b.place));
  const system = DemoSkills.system();

  return (
    <DemoFrame
      hint="Every skill in one list by name. A project skill's row ends with its project. Click one to see its details."
      panel={selected && <SkillDetailsDemo skill={selected} onClose={handleClose} />}
    >
      <div className="flex flex-col gap-3">
        <SkillGroup label="Skills" skills={all} selected={selected} end={projectLabel} onSelect={handleSelect} />
        <SkillGroup
          label="System skills"
          heading={
            <GroupHeading
              label={system.length === 1 ? '1 system skill' : `${system.length} system skills`}
              count=""
              note="They come with Floqix, and Claude has them in every session."
              open={systemOpen}
              onOpenChange={setSystemOpen}
            />
          }
          skills={system}
          open={systemOpen}
          selected={selected}
          onSelect={handleSelect}
        />
      </div>
    </DemoFrame>
  );
}
