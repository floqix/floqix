import { DemoFrame } from './DemoFrame';
import { ListThenPage } from './ListThenPage';
import { NoProjects } from './NoProjects';
import { SkillPageFrame } from './SkillPageFrame';
import { SyncMap } from './SyncMap';

// Option I: a skill opens as a page with a map of where it goes, from your version to each project
// on each host (SyncMap).
export function MapPageDemo() {
  return (
    <DemoFrame hint="Press Resync 4 projects and follow the arrows. ml-training stays dotted, as its host is offline.">
      {(sync) => (
        <ListThenPage
          sync={sync}
          page={(skill, focusOnOpen, onBack) => (
            <SkillPageFrame key={skill.name} skill={skill.name} focusOnOpen={focusOnOpen} onBack={onBack}>
              <div className="min-h-0 flex-1 overflow-y-auto pr-8.5 pl-4 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-gutter:stable] [scrollbar-width:thin]">
                <div className="centre-column flex flex-col gap-4 pt-1 pb-8">
                  <header className="flex flex-col gap-0.5">
                    <h1 className="truncate text-subtitle text-foreground">{skill.name}</h1>
                    <p className="text-small text-pretty text-muted-foreground">Copies go one way, from your version to each project's .floqix folder.</p>
                  </header>
                  {sync.copiesOf(skill.name).length === 0 ? <NoProjects skill={skill.name} /> : <SyncMap sync={sync} skill={skill} />}
                </div>
              </div>
            </SkillPageFrame>
          )}
        />
      )}
    </DemoFrame>
  );
}
