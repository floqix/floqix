import { useState } from 'react';
import { DemoSelection } from '@/pages/project-skills-review/lib/demoSelection';
import { DemoSkills } from '@/pages/project-skills-review/lib/demoSkills';
import type { DemoSkill } from '@/pages/project-skills-review/lib/interfaces/DemoSkill';
import { DemoFrame } from '@/pages/project-skills-review/components/DemoFrame';
import { GroupHeading } from '@/pages/project-skills-review/components/GroupHeading';
import { ProjectIcon } from '@/pages/project-skills-review/components/ProjectIcon';
import { SkillDetailsDemo } from '@/pages/project-skills-review/components/SkillDetailsDemo';
import { SkillGroup } from '@/pages/project-skills-review/components/SkillGroup';

// Option A: a section for each project with skills, after yours, each under a line with
// the project's icon and name that folds it away, as the system skills fold.
export function SectionsDemo() {
  const [selected, setSelected] = useState<DemoSkill | undefined>(undefined);

  function handleSelect(skill: DemoSkill) {
    setSelected((current) => DemoSelection.toggled(current, skill));
  }

  function handleClose() {
    setSelected(undefined);
  }
  const [folded, setFolded] = useState<Set<string>>(new Set(['system']));

  function openChange(key: string) {
    return (open: boolean) => {
      setFolded((current) => {
        const next = new Set(current);
        if (open) next.delete(key);
        else next.add(key);
        return next;
      });
    };
  }

  const yours = DemoSkills.yours();
  const system = DemoSkills.system();

  return (
    <DemoFrame
      hint="Click a project's line to fold its skills away, and a skill to see its details. api-server's write-tests shares its name with one of yours."
      panel={selected && <SkillDetailsDemo skill={selected} onClose={handleClose} />}
    >
      <div className="flex flex-col gap-3">
        <SkillGroup
          label="Your skills"
          heading={<GroupHeading label="Your skills" count={`${yours.length}`} open={!folded.has('yours')} onOpenChange={openChange('yours')} />}
          skills={yours}
          open={!folded.has('yours')}
          selected={selected}
          onSelect={handleSelect}
        />
        {DemoSkills.projectsWithSkills().map((project) => {
          const skills = DemoSkills.ofProject(project);
          const key = `project-${project.id}`;
          const where = project.host ? `, in the container ${project.host}` : '';
          return (
            <SkillGroup
              key={key}
              label={`${project.name}'s project skills`}
              heading={
                <GroupHeading
                  icon={<ProjectIcon project={project} />}
                  label={project.name}
                  count={`Project skills · ${skills.length}`}
                  note={`In ${project.name}'s .claude/skills${where}. Claude loads them in that project's sessions.`}
                  open={!folded.has(key)}
                  onOpenChange={openChange(key)}
                />
              }
              skills={skills}
              open={!folded.has(key)}
              selected={selected}
              onSelect={handleSelect}
            />
          );
        })}
        <SkillGroup
          label="System skills"
          heading={
            <GroupHeading
              label={system.length === 1 ? '1 system skill' : `${system.length} system skills`}
              count=""
              note="They come with Floqix, and Claude has them in every session."
              open={!folded.has('system')}
              onOpenChange={openChange('system')}
            />
          }
          skills={system}
          open={!folded.has('system')}
          selected={selected}
          onSelect={handleSelect}
        />
      </div>
    </DemoFrame>
  );
}
