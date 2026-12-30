import { useState } from 'react';
import type { DemoSync } from '../lib/demo-sync/demoSync';
import type { DemoSkill } from '../lib/interfaces/DemoSkill';
import { ChangesList } from './ChangesList';
import { DemoFrame } from './DemoFrame';
import { ListThenPage } from './ListThenPage';
import { NoProjects } from './NoProjects';
import { ProjectChanges } from './ProjectChanges';
import { ResyncAllButton } from './ResyncAllButton';
import { SkillPageFrame } from './SkillPageFrame';

// Option H: a skill opens as a page that shows what a resync would change: its projects at the
// left (ChangesList), and for the one picked, each file's diff from its copy to your version
// (ProjectChanges), before you resync it or all of them.
export function ChangesPageDemo() {
  return (
    <DemoFrame hint="Pick mobile-app: someone added a line to its copy, and the diff shows that Resync takes it out. After a resync, Next leads to the next project.">
      {(sync) => (
        <ListThenPage
          sync={sync}
          page={(skill, focusOnOpen, onBack) => (
            <SkillPageFrame key={skill.name} skill={skill.name} focusOnOpen={focusOnOpen} onBack={onBack} action={<ResyncAllButton sync={sync} skill={skill.name} />}>
              <ChangesPage sync={sync} skill={skill} />
            </SkillPageFrame>
          )}
        />
      )}
    </DemoFrame>
  );
}

// The page's two parts, side by side where there's room and one over the other where there isn't,
// with the project that's picked, the first to start with, and whether Next led there.
interface ChangesPageProps {
  sync: DemoSync;
  skill: DemoSkill;
}

function ChangesPage({ sync, skill }: ChangesPageProps) {
  const copies = sync.copiesOf(skill.name);
  const [picked, setPicked] = useState({ project: copies[0]?.project.name, byNext: false });
  const copy = copies.find((each) => each.project.name === picked.project);
  const next = copies.find((each) => each.state.needsResync && each.project.name !== picked.project);

  function handlePick(project: string) {
    setPicked({ project, byNext: false });
  }

  function handleNext(project: string) {
    setPicked({ project, byNext: true });
  }

  return (
    <div data-sync-area tabIndex={-1} className="flex min-h-0 flex-1 flex-col border-t border-border outline-none">
      <header className="flex flex-col gap-0.5 px-4 py-3">
        <h1 className="truncate text-subtitle text-foreground">{skill.name}</h1>
        <p className="text-small text-pretty text-muted-foreground">What Resync changes in each project's copy, from what's there to your version.</p>
      </header>
      {copy ? (
        <div className="flex min-h-0 flex-1 flex-col border-t border-border @2xl:flex-row">
          <ChangesList skill={skill} copies={copies} picked={copy.project.name} onPick={handlePick} />
          <ProjectChanges
            key={copy.project.name}
            skill={skill}
            copy={copy}
            next={next?.project.name}
            focusOnOpen={picked.byNext}
            onNext={handleNext}
            onResync={() => sync.resync(skill.name, [copy.project.name])}
          />
        </div>
      ) : (
        <div className="px-4">
          <NoProjects skill={skill.name} />
        </div>
      )}
    </div>
  );
}
