import type { FormEvent } from 'react';
import { PageButtons } from '@/components/common/lib/pageButtons';
import type { DemoApp } from '../../../lib/demo-app/demoApp';
import { FirstProblem } from '../../../lib/firstProblem';
import type { ProjectDraft } from '../../../lib/projectDraft';
import { ProjectFields } from '../../ProjectFields';

// The Settings tab of a project's page: what the Project settings dialog has now, with its Save, which
// stays on the page.
interface ProjectSettingsTabProps {
  demo: DemoApp;
  draft: ProjectDraft;
}

export function ProjectSettingsTab({ demo, draft }: ProjectSettingsTabProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (demo.save()) demo.openSettings();
    else FirstProblem.focusIn(event.currentTarget);
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      <ProjectFields draft={draft} />
      <div className="flex justify-end">
        <button type="submit" className={PageButtons.PRIMARY_SM}>
          Save
        </button>
      </div>
    </form>
  );
}
