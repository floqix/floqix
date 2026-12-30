import { useId } from 'react';
import { FormStyles } from '@/components/common/lib/formStyles';
import type { DemoApp } from '../../../lib/demo-app/demoApp';
import { PickWords } from '../../../lib/pickWords';
import type { ProjectDraft } from '../../../lib/projectDraft';
import { CopyProblems } from '../../CopyProblems';
import { EmptyLibrary } from '../../EmptyLibrary';
import { PickField } from '../../pick-field/PickField';
import { ProjectNotes } from '../../ProjectNotes';

// A project's Skills field in the dialog: its label, the field you pick them in (PickField), what
// picking does as its hint, and what needs a look. With nothing on the Skills page, it has the way
// there instead, which closes the dialog, as every way out of one does.
interface SkillsFieldProps {
  demo: DemoApp;
  draft: ProjectDraft;
}

export function SkillsField({ demo, draft }: SkillsFieldProps) {
  const id = useId();

  function handleOpenSkills() {
    demo.openSkillsPage(false);
  }

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className={FormStyles.LABEL}>
        Skills
      </label>
      {demo.library().isEmpty() ? (
        <EmptyLibrary onOpen={handleOpenSkills} />
      ) : (
        <>
          <PickField demo={demo} draft={draft} inputId={id} noteId={`${id}-note`} />
          <p id={`${id}-note`} className={FormStyles.HINT}>
            {PickWords.about(demo.isNew())}
          </p>
          <CopyProblems demo={demo} draft={draft} />
        </>
      )}
      <ProjectNotes draft={draft} />
    </div>
  );
}
