import { DemoSkillLibrary } from '../../lib/demoSkillLibrary';
import { DemoTask } from '../../lib/demoTask';
import { DemoTaskFrame } from '../DemoTaskFrame';
import { ChipEditor } from './ChipEditor';

// Option C: the skill menu, and each skill the description names as a chip in its text.
export function ChipDemo() {
  const library = DemoSkillLibrary.useDemoSkillLibrary();

  return (
    <DemoTaskFrame hint="Click a chip for its card, or put the cursor after one and press Backspace. Type / to add one. Pick docker project: floqix's chips stay, struck through." library={library}>
      <ChipEditor library={library} initialText={DemoTask.DESCRIPTION} />
    </DemoTaskFrame>
  );
}
