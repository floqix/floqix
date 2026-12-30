import { useId, useState } from 'react';
import { RadioGroup } from 'radix-ui';
import { FormStyles } from '@/components/common/lib/formStyles';
import type { DemoApp } from '../../../lib/demo-app/demoApp';
import { PickWords } from '../../../lib/pickWords';
import type { ProjectDraft } from '../../../lib/projectDraft';
import { CopyProblems } from '../../CopyProblems';
import { PickField } from '../../pick-field/PickField';
import { StartingPoints } from '../lib/starting-point/startingPoints';
import { StartingPointTile } from './StartingPointTile';

// What the project's skills start the same as (StartingPoints), as tiles to pick one of, which puts
// all of its skills in the field under them, in place of what was there, and the field, to change
// them one by one. The line under it says what you've changed since.
interface StartingSkillsProps {
  demo: DemoApp;
  draft: ProjectDraft;
}

export function StartingSkills({ demo, draft }: StartingSkillsProps) {
  const id = useId();
  const library = demo.library();
  const points = StartingPoints.of(draft.started, library, demo.isNew());
  const [name, setName] = useState(points[0].name);
  const point = points.find((each) => each.name === name) ?? points[0];
  const changes = PickWords.changes(library, new Set(point.picks), draft.picks());

  function handleValueChange(next: string) {
    setName(next);
    draft.replacePicks(points.find((each) => each.name === next)?.picks ?? []);
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <p id={`${id}-start`} className={FormStyles.LABEL}>
          {demo.isNew() ? 'Start with the same as' : 'Change to the same as'}
        </p>
        <RadioGroup.Root value={point.name} onValueChange={handleValueChange} aria-labelledby={`${id}-start`} className="grid grid-cols-3 gap-1.5 @max-[640px]:grid-cols-2 @max-md:grid-cols-1">
          {points.map((each) => (
            <StartingPointTile key={each.name} point={each} />
          ))}
        </RadioGroup.Root>
      </div>
      <div className="flex flex-col gap-2">
        <label htmlFor={id} className={FormStyles.LABEL}>
          Then change what's different
        </label>
        <PickField demo={demo} draft={draft} inputId={id} noteId={`${id}-note`} />
        <p id={`${id}-note`} role="status" className={FormStyles.HINT}>
          {changes ? `${point.changed} ${point.changed && changes}`.trim() : point.same}
        </p>
        <CopyProblems demo={demo} draft={draft} />
      </div>
    </div>
  );
}
