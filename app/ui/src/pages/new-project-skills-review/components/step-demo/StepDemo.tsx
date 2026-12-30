import { DemoFrame } from '../demo-frame/DemoFrame';
import { DemoStage } from '../demo-stage/DemoStage';
import { StepDialog } from './components/StepDialog';
import { TabsDialog } from './components/TabsDialog';

// Option B: the dialog asks for the skills on a step of their own, after the name and folder, and
// Project settings has the two as tabs.
export function StepDemo() {
  return (
    <DemoFrame hint="It starts on the last step, with the name and folder filled in. The arrow goes back to them. In Project settings, the two steps are tabs.">
      {(demo) => (
        <DemoStage
          demo={demo}
          dialog
          form={(draft) => (demo.isNew() ? <StepDialog demo={demo} draft={draft} /> : <TabsDialog demo={demo} draft={draft} />)}
        />
      )}
    </DemoFrame>
  );
}
