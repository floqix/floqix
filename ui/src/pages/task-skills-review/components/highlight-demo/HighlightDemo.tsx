import { useState } from 'react';
import { DemoSkillLibrary } from '../../lib/demoSkillLibrary';
import { DemoTask } from '../../lib/demoTask';
import { DemoTaskFrame } from '../DemoTaskFrame';
import { SkillTextarea } from '../SkillTextarea';
import { SkillHighlight } from './SkillHighlight';

// Option B: the skill menu, and the skills the description names marked in its text,
// which stays plain text, with a card for the one the cursor is in.
export function HighlightDemo() {
  const library = DemoSkillLibrary.useDemoSkillLibrary();
  const [text, setText] = useState(DemoTask.DESCRIPTION);

  return (
    <DemoTaskFrame hint="Click into /ui_ux_design or the typo /code-revew to see its card. Switch to No project: the project's skills lose their mark. Type / for the menu." library={library}>
      <SkillTextarea library={library} text={text} onTextChange={setText} Decoration={SkillHighlight} textBehind />
    </DemoTaskFrame>
  );
}
