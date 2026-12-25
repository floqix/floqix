import { useState } from 'react';
import type { ChangeEvent } from 'react';
import { DemoSelection } from '@/pages/project-skills-review/lib/demoSelection';
import { DemoSkills } from '@/pages/project-skills-review/lib/demoSkills';
import type { DemoSkill } from '@/pages/project-skills-review/lib/interfaces/DemoSkill';
import { DemoFrame } from '@/pages/project-skills-review/components/DemoFrame';
import { ProjectIcon } from '@/pages/project-skills-review/components/ProjectIcon';
import { SkillDetailsDemo } from '@/pages/project-skills-review/components/SkillDetailsDemo';
import { SkillGroup } from '@/pages/project-skills-review/components/SkillGroup';
import { StaticHeading } from '@/pages/project-skills-review/components/StaticHeading';

// Option D: a project picker beside the title, which turns the page into what Claude has
// in that project's sessions: its project skills first, then yours, then the system
// skills.
export function ProjectPickerDemo() {
  const [selected, setSelected] = useState<DemoSkill | undefined>(undefined);
  const [projectId, setProjectId] = useState(1);
  const project = DemoSkills.PROJECTS.find((each) => each.id === projectId) ?? DemoSkills.PROJECTS[0];
  const skills = DemoSkills.ofProject(project);

  function handleSelect(skill: DemoSkill) {
    setSelected((current) => DemoSelection.toggled(current, skill));
  }

  function handleClose() {
    setSelected(undefined);
  }

  function handleProject(event: ChangeEvent<HTMLSelectElement>) {
    setProjectId(Number(event.target.value));
    setSelected(undefined);
  }

  return (
    <DemoFrame
      hint="Pick another project beside the title: the page lists what Claude has in its sessions. notes has no skills of its own."
      line={`The skills Claude has in ${project.name}'s sessions.`}
      toolbar={
        <label className="flex shrink-0 items-center gap-1.5 rounded-md border border-border px-2 text-small text-foreground focus-within:outline-2 focus-within:outline-ring">
          <ProjectIcon project={project} />
          <span className="sr-only">Project</span>
          <select value={projectId} onChange={handleProject} className="h-7 cursor-pointer bg-transparent outline-none">
            {DemoSkills.PROJECTS.map((each) => (
              <option key={each.id} value={each.id}>
                {each.name}
              </option>
            ))}
          </select>
        </label>
      }
      panel={selected && <SkillDetailsDemo skill={selected} onClose={handleClose} />}
    >
      <div className="flex flex-col gap-3">
        <section aria-label={`${project.name}'s project skills`} className="flex flex-col gap-0.5">
          <StaticHeading icon={<ProjectIcon project={project} />} label={`${project.name}'s project skills`} count={`${skills.length}`} />
          {skills.length === 0 && <p className="px-2 pb-1 text-caption text-passive">None: {project.name} has no .claude/skills folder.</p>}
          <SkillGroup label={`${project.name}'s skills`} skills={skills} selected={selected} onSelect={handleSelect} />
        </section>
        <SkillGroup
          label="Your skills"
          heading={<StaticHeading label="Your skills" count={`${DemoSkills.yours().length}`} />}
          skills={DemoSkills.yours()}
          selected={selected}
          onSelect={handleSelect}
        />
        <SkillGroup
          label="System skills"
          heading={<StaticHeading label="System skills" count={`${DemoSkills.system().length}`} />}
          skills={DemoSkills.system()}
          selected={selected}
          onSelect={handleSelect}
        />
      </div>
    </DemoFrame>
  );
}
