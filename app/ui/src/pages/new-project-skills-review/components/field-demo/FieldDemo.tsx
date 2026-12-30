import { DemoFrame } from '../demo-frame/DemoFrame';
import { DemoStage } from '../demo-stage/DemoStage';
import { ProjectDialog } from '../project-dialog/ProjectDialog';
import { SkillsField } from './components/SkillsField';

// Option A: New project and Project settings stay the dialogs they are, with one more field.
export function FieldDemo() {
  return (
    <DemoFrame hint="Click in Skills, or type to search. The list stays open as you pick, with the mouse or with the arrow keys and Enter.">
      {(demo) => (
        <DemoStage
          demo={demo}
          dialog
          form={(draft) => (
            <ProjectDialog demo={demo} draft={draft}>
              <SkillsField demo={demo} draft={draft} />
            </ProjectDialog>
          )}
        />
      )}
    </DemoFrame>
  );
}
