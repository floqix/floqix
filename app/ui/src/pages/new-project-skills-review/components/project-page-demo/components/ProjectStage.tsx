import { useState } from 'react';
import type { DemoApp } from '../../../lib/demo-app/demoApp';
import { DemoStage } from '../../demo-stage/DemoStage';
import { ProjectDialog } from '../../project-dialog/ProjectDialog';
import { ProjectPage } from './ProjectPage';

// The dialog that creates a project, as it is now, or the project's page, which opens on its skills.
// Which tab of the page is open is kept here, so that Save, on its Settings tab, stays there.
interface ProjectStageProps {
  demo: DemoApp;
}

export function ProjectStage({ demo }: ProjectStageProps) {
  const [tab, setTab] = useState('Skills');

  function openPage() {
    setTab('Skills');
    demo.openSettings();
  }

  return (
    <DemoStage
      demo={demo}
      dialog={demo.isNew()}
      form={(draft) => (demo.isNew() ? <ProjectDialog demo={demo} draft={draft} onSaved={openPage} /> : <ProjectPage demo={demo} draft={draft} tab={tab} onTabChange={setTab} />)}
    />
  );
}
