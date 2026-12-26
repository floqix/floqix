import { useState } from 'react';
import { DemoSkillLibrary } from '../../lib/demoSkillLibrary';
import { DemoTask } from '../../lib/demoTask';
import { DemoTaskFrame } from '../DemoTaskFrame';
import { SkillTextarea } from '../SkillTextarea';

// Option A: the skill menu as you type a slash, and nothing once the menu has closed:
// the description stays plain text, as it is now.
export function MenuOnlyDemo() {
  const library = DemoSkillLibrary.useDemoSkillLibrary();
  const [text, setText] = useState(DemoTask.DESCRIPTION);

  return (
    <DemoTaskFrame hint="Type / at the end of a line, or after a space, then a few letters. Pick another project to see its skills, or staging, whose SSH host is offline." library={library}>
      <SkillTextarea library={library} text={text} onTextChange={setText} />
    </DemoTaskFrame>
  );
}
