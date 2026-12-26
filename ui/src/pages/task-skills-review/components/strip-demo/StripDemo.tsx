import { useState } from 'react';
import { DemoSkillLibrary } from '../../lib/demoSkillLibrary';
import { DemoTask } from '../../lib/demoTask';
import type { SkillReference } from '../../lib/interfaces/SkillReference';
import { SkillReferences } from '../../lib/skillReferences';
import { TextSelection } from '../../lib/textSelection';
import { DemoTaskFrame } from '../DemoTaskFrame';
import { SkillTextarea } from '../SkillTextarea';
import { SkillStrip } from './SkillStrip';

// Option D: the skill menu, a plain description, and under it a list of the skills it
// names, each to click for its card.
export function StripDemo() {
  const library = DemoSkillLibrary.useDemoSkillLibrary();
  const [text, setText] = useState(DemoTask.DESCRIPTION);
  const [opened, setOpened] = useState<string | undefined>(undefined);
  const [selection, setSelection] = useState<TextSelection | undefined>(undefined);
  const references = SkillReferences.in(text, library.skillsKnown());

  function handleSelect(reference: SkillReference) {
    setOpened(opened === reference.name ? undefined : reference.name);
    setSelection(new TextSelection(reference.start, reference.end));
  }

  function handleReplace(reference: SkillReference, name: string) {
    const value = `/${name}`;
    setText(`${text.slice(0, reference.start)}${value}${text.slice(reference.end)}`);
    setOpened(name);
    setSelection(new TextSelection(reference.start, reference.start + value.length));
  }

  return (
    <DemoTaskFrame
      hint="Click a skill under the description to see its card and find it in the text. Change the typo with its card's button, type / to add one, or pick another project."
      library={library}
      below={<SkillStrip library={library} references={references} opened={opened} onSelect={handleSelect} onReplace={handleReplace} />}
    >
      <SkillTextarea library={library} text={text} onTextChange={setText} selection={selection} />
    </DemoTaskFrame>
  );
}
