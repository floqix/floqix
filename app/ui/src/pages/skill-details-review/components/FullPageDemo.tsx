import { useState } from 'react';
import { DemoFrame } from './DemoFrame';
import { SkillList } from './SkillList';
import { SkillReader } from './SkillReader';
import { SampleSkills } from '../lib/sampleSkills';

// Option C: no side panel. A click on a skill opens it as a page in the list's place, as
// an extension opens in an editor tab; Back, or Escape, returns to the list as you left
// it.
export function FullPageDemo() {
  const [open, setOpen] = useState<string | undefined>(SampleSkills.FIRST);
  const [clicked, setClicked] = useState(false);

  function handleSelect(name: string | undefined) {
    setClicked(true);
    setOpen(name);
  }
  const skill = open ? SampleSkills.named(open) : undefined;
  return (
    <DemoFrame hint="It opens on ui_ux_design's page. Back or Escape shows the list; click a skill to open its page.">
      <div hidden={skill !== undefined} className="h-full">
        <SkillList selected={undefined} onSelect={handleSelect} />
      </div>
      {skill && <SkillReader skill={skill} backLabel="Skills" focusOnOpen={clicked} onBack={() => setOpen(undefined)} />}
    </DemoFrame>
  );
}
