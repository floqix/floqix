import type { ReactNode } from 'react';
import type { DemoApp } from '../lib/demo-app/demoApp';
import { PickWords } from '../lib/pickWords';
import type { ProjectDraft } from '../lib/projectDraft';
import { EmptyLibrary } from './EmptyLibrary';
import { ProjectNotes } from './ProjectNotes';

// A project's skills on a page: their heading, the line that says what picking them does, and a
// button at its end where the option has one (action), then what you pick from (children), or the way
// to the Skills page while that has none, and what there is to say of where the project is.
interface SkillsSectionProps {
  demo: DemoApp;
  draft: ProjectDraft;
  action?: ReactNode;
  children: ReactNode;
}

export function SkillsSection({ demo, draft, action, children }: SkillsSectionProps) {
  function handleOpenSkills() {
    demo.openSkillsPage(true);
  }

  return (
    <section aria-label="Skills" className="flex flex-col gap-3">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <h2 className="text-label font-medium text-foreground">Skills</h2>
          <p className="text-control text-pretty text-muted-foreground">{PickWords.about(demo.isNew())}</p>
        </div>
        {!demo.library().isEmpty() && action}
      </div>
      {demo.library().isEmpty() ? <EmptyLibrary onOpen={handleOpenSkills} /> : children}
      <ProjectNotes draft={draft} />
    </section>
  );
}
