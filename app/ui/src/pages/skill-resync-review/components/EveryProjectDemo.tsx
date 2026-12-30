import { DemoFrame } from './DemoFrame';
import { ListWithPanel } from './ListWithPanel';
import { ProjectsSection } from './ProjectsSection';
import { SkillPanel } from './SkillPanel';

// Option A: the side panel as it is, with a section that lists every project and how its copy is,
// a Resync on each that needs it, and one for all of them (ProjectsSection).
export function EveryProjectDemo() {
  return (
    <DemoFrame sidePanel hint="Resync one project, or every one that needs it from the button over them. Click another skill to see its projects.">
      {(sync) => (
        <ListWithPanel
          sync={sync}
          panel={(skill, covering, onClose) => (
            <SkillPanel key={skill.name} skill={skill} storageKey="review-skill-resync-a" covering={covering} onClose={onClose}>
              <ProjectsSection sync={sync} skill={skill.name} />
            </SkillPanel>
          )}
        />
      )}
    </DemoFrame>
  );
}
