import { DemoFrame } from '../demo-frame/DemoFrame';
import { ProjectStage } from './components/ProjectStage';

// Option F: New project stays as it is, and a project gets a page of its own, which opens once it's
// created, and which Project settings opens too. Its skills are switches there, with nothing to save.
export function ProjectPageDemo() {
  return (
    <DemoFrame hint="Create project makes it as it does now, and then opens the project's own page, where each switch works at once." newProjectPicks={[]}>
      {(demo) => <ProjectStage demo={demo} />}
    </DemoFrame>
  );
}
