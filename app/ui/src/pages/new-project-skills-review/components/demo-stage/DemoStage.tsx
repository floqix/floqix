import { Fragment, type ReactNode } from 'react';
import type { DemoApp } from '../../lib/demo-app/demoApp';
import type { ProjectDraft } from '../../lib/projectDraft';
import { DemoSkillsPage } from './components/DemoSkillsPage';
import { SessionScene } from './components/SessionScene';

// What a demo's centre panel shows: New project or Project settings while either is open, which the
// option draws, given what's filled in (form), as a page in the session's place, or as a dialog over
// it (dialog); the Skills page, once you've gone there from the form; and otherwise the session.
interface DemoStageProps {
  demo: DemoApp;
  dialog?: boolean;
  form: (draft: ProjectDraft) => ReactNode;
}

export function DemoStage({ demo, dialog = false, form }: DemoStageProps) {
  const draft = demo.form();

  if (demo.onSkillsPage()) return <DemoSkillsPage demo={demo} />;
  return (
    <>
      {(dialog || !draft) && <SessionScene demo={demo} covered={draft !== undefined} />}
      {draft && <Fragment key={draft.id}>{form(draft)}</Fragment>}
    </>
  );
}
