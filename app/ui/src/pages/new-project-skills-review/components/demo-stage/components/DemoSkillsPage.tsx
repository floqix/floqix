import { ChevronLeft } from '@mynaui/icons-react';
import { PageButtons } from '@/components/common/lib/pageButtons';
import type { DemoApp } from '../../../lib/demo-app/demoApp';

// The Skills page, small, once you've gone there from a form for want of skills to pick. Add skills
// adds twelve at once here, with no folder to pick. While the form is kept, as a page is, the bar
// over it goes back to it; a dialog has closed by then, so the bar goes back to the session.
interface DemoSkillsPageProps {
  demo: DemoApp;
}

export function DemoSkillsPage({ demo }: DemoSkillsPageProps) {
  const skills = demo.library().items;
  const back = demo.form() ? (demo.isNew() ? 'New project' : 'Project settings') : 'Session 1';

  function handleBack() {
    demo.leaveSkillsPage();
  }

  function handleAddSkills() {
    demo.addSkills();
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex h-10 shrink-0 items-center pl-2">
        <button type="button" onClick={handleBack} className={PageButtons.QUIET_SM}>
          <ChevronLeft size={14} aria-hidden="true" />
          {back}
        </button>
      </div>
      <div className="relative min-h-0 flex-1 overflow-y-auto pr-8.5 pl-4 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-gutter:stable] [scrollbar-width:thin]">
        <div className="centre-column flex flex-col gap-6 pt-8 pb-8">
          <header className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-4 gap-y-1">
            <h1 className="text-heading text-foreground">Skills</h1>
            <button type="button" autoFocus onClick={handleAddSkills} className={PageButtons.PRIMARY_SM}>
              Add skills
            </button>
            <p className="col-span-2 text-control text-pretty text-muted-foreground">Skills you've added from your local machine.</p>
          </header>
          {skills.length === 0 ? (
            <p className="text-control text-pretty text-muted-foreground">
              No skills yet. Add skills searches a folder you pick for skill folders, and you choose which to add. In this demo, it adds twelve at once.
            </p>
          ) : (
            <ul className="-mx-2 flex flex-col">
              {skills.map((skill) => (
                <li key={skill.id} className="px-2 py-2.5">
                  <p className="truncate text-control font-medium text-foreground">{skill.name}</p>
                  <p className="truncate text-caption text-muted-foreground">{skill.description}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
